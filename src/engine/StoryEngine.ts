// src/engine/StoryEngine.ts
//
// Plays any Story. It knows nothing about a particular story, gems or the
// network: the screen decides whether a premium choice has been paid for and
// tells the engine with `choose(id, { paid: true })`. Saving goes through an
// injected storage adapter so the engine can be unit-tested without a device.
//
// Stories run over several chapters and stats carry across them. When a
// chapter's last scene finishes, the engine pauses on a chapter break so the
// app can show a summary; continueToNextChapter() starts the next chapter.
//
// The reader plays one character at a time: the story's protagonist, or the
// `pov` of the current scene. Whenever that changes, needsPovIntro() is true
// until the app has shown "Now playing as …" and called acknowledgePov().

import {
  applyCarryRules,
  Beat,
  ChapterDef,
  ChapterProgress,
  ChapterStart,
  ChapterSummary,
  CharacterDef,
  Choice,
  ChoicePoint,
  ChoiceRecord,
  EndingSummary,
  GemChoiceTransaction,
  SaveState,
  Scene,
  Stats,
  Story,
  UnlockDef,
  WardrobeDef,
} from './types';
import { conditionPasses, resolveText } from './conditions';

export interface SaveStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export const SAVE_KEY_PREFIX = 'story-save:';

export class OutfitNotPaidError extends Error {
  constructor(
    public outfitId: string,
    public cost: number,
  ) {
    super(`Outfit "${outfitId}" costs ${cost} gems`);
    this.name = 'OutfitNotPaidError';
  }
}

export class PremiumChoiceNotPaidError extends Error {
  constructor(public readonly choice: Choice) {
    super(`Choice "${choice.id}" costs ${choice.gemCost} gems and was not paid for`);
    this.name = 'PremiumChoiceNotPaidError';
  }
}

export function initialStatsFor(story: Story): Stats {
  const stats: Stats = {};
  for (const def of story.stats) stats[def.id] = def.initial ?? 0;
  return stats;
}

export function isGemChoice(choice: Choice): boolean {
  return choice.premium === true && (choice.gemCost ?? 0) > 0;
}

/** A deep copy of the state, minus the chapter snapshots themselves. */
function snapshotOf(state: SaveState): ChapterStart {
  const { chapterStarts: _starts, updatedAt: _at, ...rest } = state;
  // Replaying a chapter should always open with "You are playing as …".
  return JSON.parse(JSON.stringify({ ...rest, povAnnounced: null, chapterBreak: null, completed: false }));
}

export function freshState(story: Story, carried?: Stats, carriedAt?: string): SaveState {
  const start = story.chapters[0]?.startSceneId;
  const state: SaveState = {
    version: 4,
    storyId: story.id,
    currentSceneId: start,
    beatIndex: 0,
    stats: { ...initialStatsFor(story), ...(carried ?? {}) },
    ...(carried ? { carriedStats: carried, ...(carriedAt ? { carriedAt } : {}) } : {}),
    history: [start],
    completed: false,
    choicePoints: [],
    choicesMade: [],
    gemChoices: [],
    pov: story.scenes[start]?.pov ?? story.protagonist,
    povAnnounced: null,
    chapterBreak: null,
    // The first scene can put clothes on too.
    ...(story.scenes[start]?.change ? { outfits: { ...story.scenes[start].change } } : {}),
  };
  const first = story.chapters[0]?.number ?? 1;
  state.chapterStarts = { [first]: snapshotOf(state) };
  return state;
}

/**
 * For a sequel: reads the reader's finished save of the earlier story and
 * turns it into starting stats (see Story.continues). Null if they never
 * finished it, so the sequel asks them instead.
 */
async function carriedFromEarlierStory(
  story: Story,
  storage?: SaveStorage,
): Promise<{ stats: Stats; finishedAt: string } | null> {
  if (!story.continues || !storage) return null;
  try {
    // The permanent record first: it survives replays and restarts.
    const finishedRaw = await storage.getItem(FINISHED_KEY_PREFIX + story.continues.storyId);
    if (finishedRaw) {
      const f = JSON.parse(finishedRaw) as FinishedRecord;
      return {
        stats: { ...applyCarryRules(story.continues.carry, { stats: f.stats ?? {}, endingScene: f.endingScene }), carried: 1 },
        finishedAt: f.finishedAt ?? '',
      };
    }
    // Saves from before that record existed: a save that is sitting on its ending.
    const raw = await storage.getItem(SAVE_KEY_PREFIX + story.continues.storyId);
    if (!raw) return null;
    const earlier = JSON.parse(raw) as Partial<SaveState>;
    if (!earlier.completed || !earlier.currentSceneId) return null;
    return {
      stats: { ...applyCarryRules(story.continues.carry, { stats: earlier.stats ?? {}, endingScene: earlier.currentSceneId }), carried: 1 },
      finishedAt: earlier.updatedAt ?? '',
    };
  } catch {
    return null;
  }
}

function sameStats(a: Stats, b: Stats): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].every((k) => (a[k] ?? 0) === (b[k] ?? 0));
}

/** Where the last finish of each story is kept: '@elsewise:finished:<storyId>'. */
export const FINISHED_KEY_PREFIX = '@elsewise:finished:';
type FinishedRecord = { stats: Stats; endingScene: string; finishedAt?: string };

function isUsableSave(story: Story, saved: Partial<SaveState> | null | undefined): saved is SaveState {
  return (
    !!saved &&
    saved.storyId === story.id &&
    typeof saved.currentSceneId === 'string' &&
    !!story.scenes[saved.currentSceneId] &&
    Array.isArray(saved.history)
  );
}

export class StoryEngine {
  private readonly story: Story;
  private state: SaveState;
  private readonly storage?: SaveStorage;
  private listeners: Array<() => void> = [];

  constructor(story: Story, savedState?: SaveState | null, storage?: SaveStorage) {
    this.story = story;
    this.storage = storage;
    if (isUsableSave(story, savedState)) {
      // Fill in anything older saves lack, and any stats added since.
      const scene = story.scenes[savedState.currentSceneId];
      this.state = {
        ...freshState(story),
        ...savedState,
        version: 4,
        stats: { ...initialStatsFor(story), ...savedState.stats },
        choicePoints: savedState.choicePoints ?? [],
        choicesMade: savedState.choicesMade ?? [],
        gemChoices: savedState.gemChoices ?? [],
        pov: savedState.pov ?? scene.pov ?? story.protagonist,
        povAnnounced: savedState.povAnnounced ?? null,
        chapterBreak: savedState.chapterBreak ?? null,
        // Saves from before chapter select only know where chapter 1 starts.
        chapterStarts: savedState.chapterStarts ?? freshState(story).chapterStarts,
      };
    } else {
      this.state = freshState(story);
    }
    this.snapToValidBeat();
  }

  static async load(story: Story, storage?: SaveStorage): Promise<StoryEngine> {
    if (storage) {
      try {
        const raw = await storage.getItem(SAVE_KEY_PREFIX + story.id);
        if (raw) return new StoryEngine(story, JSON.parse(raw), storage);
      } catch (e) {
        console.warn('[StoryEngine] could not load save, starting fresh', e);
      }
    }
    const engine = new StoryEngine(story, null, storage);
    const carried = await carriedFromEarlierStory(story, storage);
    if (carried) engine.state = freshState(story, carried.stats, carried.finishedAt);
    return engine;
  }

  // ── subscriptions ─────────────────────────────────────────────────────────

  subscribe(fn: () => void): () => void {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn);
    };
  }

  private changed() {
    this.state.updatedAt = new Date().toISOString();
    this.listeners.forEach((fn) => fn());
    void this.persist();
  }

  private async persist() {
    if (!this.storage) return;
    try {
      await this.storage.setItem(SAVE_KEY_PREFIX + this.story.id, JSON.stringify(this.state));
      // Remember a finished story for good, so a sequel can still read it
      // after the reader replays or restarts this one.
      if (this.state.completed) {
        const finished: FinishedRecord = {
          stats: this.state.stats,
          endingScene: this.state.currentSceneId,
          finishedAt: this.state.updatedAt ?? new Date().toISOString(),
        };
        await this.storage.setItem(FINISHED_KEY_PREFIX + this.story.id, JSON.stringify(finished));
      }
    } catch (e) {
      console.warn('[StoryEngine] could not save progress', e);
    }
  }

  /**
   * For a sequel: has the reader finished the earlier story since this one
   * took its choices (or finished it for the first time)?
   * - 'none': nothing new.
   * - 'applied': no choices made here yet, so the new ones were simply used.
   * - 'ask': this story is under way; ask whether to start again with the
   *   new choices (acceptEarlierUpdate) or keep going (declineEarlierUpdate).
   */
  async checkEarlierStory(): Promise<'none' | 'applied' | 'ask'> {
    const newer = await this.newerEarlierFinish();
    if (!newer) return 'none';
    // No choices made yet: nothing to lose, so just use the new ones.
    if (!this.state.completed && !this.state.choicesMade?.length) {
      this.state = freshState(this.story, newer.stats, newer.finishedAt);
      this.changed();
      return 'applied';
    }
    return 'ask';
  }

  /** Start this sequel again from the beginning with the earlier story's latest choices. */
  async acceptEarlierUpdate(): Promise<void> {
    const newer = await carriedFromEarlierStory(this.story, this.storage);
    if (!newer) return;
    this.state = freshState(this.story, newer.stats, newer.finishedAt);
    this.changed();
  }

  /**
   * Keep going with the old choices. The newer finish is thrown away so the
   * question isn't asked again; this story keeps its own copy of what it uses.
   */
  async declineEarlierUpdate(): Promise<void> {
    if (!this.story.continues || !this.storage) return;
    try {
      await this.storage.removeItem(FINISHED_KEY_PREFIX + this.story.continues.storyId);
    } catch {
      // nothing to clear
    }
  }

  /** After a restart, use the earlier story's latest finish if it is newer. */
  async applyCarryOver(): Promise<boolean> {
    const newer = await this.newerEarlierFinish();
    if (!newer) return false;
    this.state = freshState(this.story, newer.stats, newer.finishedAt);
    this.changed();
    return true;
  }

  private async newerEarlierFinish(): Promise<{ stats: Stats; finishedAt: string } | null> {
    const latest = await carriedFromEarlierStory(this.story, this.storage);
    if (!latest) return null;
    const current = this.state.carriedStats;
    if (current && (this.state.carriedAt ?? '') === latest.finishedAt) return null;
    // Finished again, but it comes to exactly the same thing here: no need to
    // ask or restart. Just note the newer finish.
    if (current && sameStats(current, latest.stats)) {
      this.state.carriedAt = latest.finishedAt;
      this.changed();
      return null;
    }
    return latest;
  }


  // ── read state ────────────────────────────────────────────────────────────

  getStory(): Story {
    return this.story;
  }

  getStoryId(): string {
    return this.story.id;
  }

  getState(): Readonly<SaveState> {
    return this.state;
  }

  getStats(): Stats {
    return { ...this.state.stats };
  }

  getCurrentScene(): Scene {
    const scene = this.story.scenes[this.state.currentSceneId];
    if (!scene) throw new Error(`Scene "${this.state.currentSceneId}" not found in ${this.story.id}`);
    return scene;
  }

  getCurrentSceneId(): string {
    return this.state.currentSceneId;
  }

  getBeatIndex(): number {
    return this.state.beatIndex;
  }

  getCurrentBeat(): Beat {
    const scene = this.getCurrentScene();
    const beat = scene.beats[this.state.beatIndex];
    if (!beat) throw new Error(`No playable beat in scene "${scene.id}"`);
    return beat;
  }

  /** The current beat's text with any variant for the current stats applied. */
  getCurrentText(): string {
    const beat = this.getCurrentBeat();
    return resolveText(beat.text, beat.variants, this.state.stats);
  }

  getCurrentBackground(): string {
    const beat = this.getCurrentBeat();
    const scene = this.getCurrentScene();
    if (beat.background) return beat.background;
    const variant = scene.backgroundVariants?.find((v) => conditionPasses(v.condition, this.state.stats));
    return variant?.background ?? scene.background;
  }

  getSpeaker(speakerId: string | undefined): CharacterDef | undefined {
    if (!speakerId) return undefined;
    return this.story.characters[speakerId];
  }

  getHistory(): string[] {
    return [...this.state.history];
  }

  getChoicesMade(): ChoiceRecord[] {
    return [...this.state.choicesMade];
  }

  getChoicePoints(): ChoicePoint[] {
    return [...this.state.choicePoints];
  }

  getGemChoices(): GemChoiceTransaction[] {
    return [...this.state.gemChoices];
  }

  getTotalGemsSpent(): number {
    return this.state.gemChoices.reduce((total, gc) => total + gc.cost, 0);
  }

  isCompleted(): boolean {
    return this.state.completed;
  }

  // ── chapters ──────────────────────────────────────────────────────────────

  getChapter(): ChapterDef {
    const n = this.getCurrentScene().chapter ?? 1;
    return this.story.chapters.find((c) => c.number === n) ?? this.story.chapters[0];
  }

  /** True while the "Chapter N complete" summary should be showing. */
  isChapterBreak(): boolean {
    return this.state.chapterBreak !== null;
  }

  getChapterSummary(): ChapterSummary | null {
    const brk = this.state.chapterBreak;
    if (!brk) return null;
    const chapter = this.story.chapters.find((c) => c.number === brk.chapter) ?? this.getChapter();
    const next = this.story.chapters.find((c) => c.number === brk.chapter + 1) ?? null;
    return {
      chapter,
      next,
      stats: this.visibleStats(),
      choicesMade: this.state.choicesMade.filter((c) => c.chapter === brk.chapter),
      unlocked: this.getUnlocked(),
    };
  }

  continueToNextChapter() {
    const brk = this.state.chapterBreak;
    if (!brk) return;
    this.state.chapterBreak = null;
    this.state.outfits = {}; // picked outfits last one chapter
    this.goToScene(brk.nextSceneId);
    const n = this.getChapter().number;
    this.state.chapterStarts = { ...(this.state.chapterStarts ?? {}), [n]: snapshotOf(this.state) };
    this.changed();
  }

  // ── chapter select ────────────────────────────────────────────────────────

  /**
   * Every chapter and where the reader stands with it. A chapter is 'done'
   * once the reader has moved past it, 'current' while they're in it, and
   * 'locked' until they reach it. Any chapter they've reached can be replayed.
   */
  getChapterProgress(): ChapterProgress[] {
    const starts = this.state.chapterStarts ?? {};
    const finishedStory = this.state.completed;
    const brk = this.state.chapterBreak;
    const current = brk ? brk.chapter : this.getChapter().number;
    return this.story.chapters.map((chapter) => {
      const reached = !!starts[chapter.number] || chapter.number <= current;
      let status: ChapterProgress['status'] = 'locked';
      if (finishedStory || chapter.number < current || (brk && chapter.number === brk.chapter)) status = 'done';
      else if (chapter.number === current) status = 'current';
      else if (brk && chapter.number === brk.chapter + 1) return { chapter, status: 'next', canReplay: false };
      return { chapter, status: reached ? status : 'locked', canReplay: !!starts[chapter.number] };
    });
  }

  canReplayChapter(n: number): boolean {
    return !!this.state.chapterStarts?.[n];
  }

  /**
   * Go back to the start of chapter n. Everything the reader did from that
   * point on is undone, and later chapters lock until they're reached again.
   */
  replayChapter(n: number) {
    const start: ChapterStart | undefined = this.state.chapterStarts?.[n];
    if (!start) throw new Error(`Chapter ${n} hasn't been reached yet`);
    const kept: Record<string, ChapterStart> = {};
    for (const [k, v] of Object.entries(this.state.chapterStarts ?? {})) if (Number(k) <= n) kept[k] = v;
    this.state = { ...JSON.parse(JSON.stringify(start)), chapterStarts: kept };
    this.snapToValidBeat();
    this.changed();
  }

  // ── viewpoint ─────────────────────────────────────────────────────────────

  /** The character the reader is playing right now. */
  getPov(): CharacterDef | undefined {
    return this.story.characters[this.state.pov];
  }

  /** True when the app should show "You are playing as …" / "Now playing as …". */
  needsPovIntro(): boolean {
    return !this.state.chapterBreak && !this.state.completed && this.state.povAnnounced !== this.state.pov;
  }

  /** True if the reader has already played as someone else in this story. */
  isPovSwitch(): boolean {
    return this.state.povAnnounced !== null;
  }

  acknowledgePov() {
    if (this.state.povAnnounced === this.state.pov) return;
    this.state.povAnnounced = this.state.pov;
    this.changed();
  }

  // ── beats ─────────────────────────────────────────────────────────────────

  private beatPlays(beat: Beat): boolean {
    return conditionPasses(beat.condition, this.state.stats);
  }

  private nextPlayableIndex(from: number, scene = this.getCurrentScene()): number {
    for (let i = from; i < scene.beats.length; i++) {
      if (this.beatPlays(scene.beats[i])) return i;
    }
    return -1;
  }

  private previousPlayableIndex(from: number, scene = this.getCurrentScene()): number {
    for (let i = Math.min(from, scene.beats.length - 1); i >= 0; i--) {
      if (this.beatPlays(scene.beats[i])) return i;
    }
    return -1;
  }

  private snapToValidBeat() {
    const scene = this.getCurrentScene();
    const forward = this.nextPlayableIndex(Math.max(0, this.state.beatIndex), scene);
    if (forward !== -1) {
      this.state.beatIndex = forward;
      return;
    }
    const back = this.previousPlayableIndex(this.state.beatIndex, scene);
    this.state.beatIndex = back !== -1 ? back : 0;
  }

  isOnLastBeat(): boolean {
    return this.nextPlayableIndex(this.state.beatIndex + 1) === -1;
  }

  /** True on the first line of a scene (before the reader has tapped on). */
  isAtSceneStart(): boolean {
    return this.isOnFirstBeat();
  }

  private isOnFirstBeat(): boolean {
    return this.previousPlayableIndex(this.state.beatIndex - 1) === -1;
  }

  // ── choices ───────────────────────────────────────────────────────────────

  getAvailableChoices(): Choice[] {
    const scene = this.getCurrentScene();
    return (scene.choices ?? []).filter((c) => conditionPasses(c.condition, this.state.stats));
  }

  shouldShowChoices(): boolean {
    return !this.state.chapterBreak && this.isOnLastBeat() && this.getAvailableChoices().length > 0;
  }

  meetsRequirement(choice: Choice): boolean {
    const stats = this.state.stats;
    if (choice.statRequirement && (stats[choice.statRequirement.stat] ?? 0) < choice.statRequirement.minValue) return false;
    if (choice.statCost && (stats[choice.statCost.stat] ?? 0) < choice.statCost.amount) return false;
    return true;
  }

  // ── navigation ────────────────────────────────────────────────────────────

  /** Move to the next beat, or the next scene for linear scenes. */
  advance() {
    if (this.state.chapterBreak) return;
    const scene = this.getCurrentScene();
    const next = this.nextPlayableIndex(this.state.beatIndex + 1);
    if (next !== -1) {
      // Ending scenes are marked complete as soon as they start, but their
      // lines still need to play through to the last one.
      this.state.beatIndex = next;
      this.changed();
      return;
    }
    if (this.state.completed) return;
    if (this.getAvailableChoices().length > 0) return; // waiting on a choice
    if (scene.wardrobe) return; // waiting on an outfit
    const branch = scene.branches?.find((b) => conditionPasses(b.condition, this.state.stats));
    const target = branch?.nextSceneId ?? scene.nextSceneId;
    if (!target) return;
    if (scene.chapterEnd) {
      this.state.chapterBreak = { chapter: scene.chapter ?? this.getChapter().number, nextSceneId: target };
      this.changed();
      return;
    }
    this.goToScene(target);
  }

  choose(choiceId: string, opts: { paid?: boolean } = {}) {
    const scene = this.getCurrentScene();
    const choice = this.getAvailableChoices().find((c) => c.id === choiceId);
    if (!choice) throw new Error(`Choice "${choiceId}" is not available on scene "${scene.id}"`);
    if (!this.meetsRequirement(choice)) throw new Error(`Choice "${choiceId}" is still locked`);

    if (isGemChoice(choice)) {
      if (!opts.paid) throw new PremiumChoiceNotPaidError(choice);
      this.state.gemChoices.push({
        choiceId,
        choiceText: choice.text,
        cost: choice.gemCost ?? 0,
        sceneId: scene.id,
        timestamp: new Date().toISOString(),
      });
    }

    this.state.choicePoints.push({ sceneId: scene.id, beatIndex: this.state.beatIndex, choiceId });
    this.state.choicesMade.push({ sceneId: scene.id, choiceId, choiceText: choice.text, chapter: scene.chapter });

    if (choice.statCost) {
      const { stat, amount } = choice.statCost;
      this.state.stats[stat] = (this.state.stats[stat] ?? 0) - amount;
    }
    for (const [key, delta] of Object.entries(choice.effects ?? {})) {
      this.state.stats[key] = (this.state.stats[key] ?? 0) + delta;
    }
    for (const [key, value] of Object.entries(choice.set ?? {})) {
      this.state.stats[key] = value;
    }

    this.goToScene(choice.nextSceneId);
  }

  // ── outfits ──────────────────────────────────────────────────────────────

  /**
   * What a character is wearing right now: the scene's scripted outfit,
   * else what the reader picked this chapter, else undefined (usual clothes).
   */
  getOutfit(characterId: string): string | undefined {
    const scene = this.getCurrentScene();
    const outfit = scene.wear?.[characterId] ?? this.state.outfits?.[characterId];
    return outfit && outfit !== 'default' ? outfit : undefined;
  }

  /** True when the last beat of a wardrobe scene is showing and an outfit must be picked. */
  isWardrobeOpen(): boolean {
    const scene = this.getCurrentScene();
    return !!scene.wardrobe && this.isOnLastBeat() && !this.state.chapterBreak && !this.state.completed;
  }

  getWardrobe(): WardrobeDef | undefined {
    return this.getCurrentScene().wardrobe;
  }

  /** Pick an outfit. Gem outfits need paid: true (bought now, or owned already). */
  chooseOutfit(outfitId: string, opts: { paid?: boolean; boughtNow?: boolean } = {}) {
    const scene = this.getCurrentScene();
    const wardrobe = scene.wardrobe;
    if (!wardrobe) throw new Error(`Scene "${scene.id}" has no wardrobe`);
    const option = wardrobe.options.find((o) => o.outfitId === outfitId);
    if (!option) throw new Error(`Outfit "${outfitId}" isn't offered on scene "${scene.id}"`);
    const cost = option.gemCost ?? 0;
    if (cost > 0 && !opts.paid) throw new OutfitNotPaidError(outfitId, cost);

    const character = this.story.characters[wardrobe.character];
    const outfitName = character?.outfits?.[outfitId]?.name ?? (outfitId === 'default' ? 'their usual clothes' : outfitId);
    if (cost > 0 && opts.boughtNow) {
      this.state.gemChoices.push({
        choiceId: `outfit:${outfitId}`,
        choiceText: `Outfit: ${outfitName}`,
        cost,
        sceneId: scene.id,
        timestamp: new Date().toISOString(),
      });
    }
    this.state.outfits = { ...(this.state.outfits ?? {}), [wardrobe.character]: outfitId };
    this.state.choicesMade.push({
      sceneId: scene.id,
      choiceId: `outfit:${outfitId}`,
      choiceText: `${character?.name ?? wardrobe.character} wore ${outfitName}`,
      chapter: scene.chapter,
    });
    for (const [key, delta] of Object.entries(option.effects ?? {})) this.state.stats[key] = (this.state.stats[key] ?? 0) + delta;
    for (const [key, value] of Object.entries(option.set ?? {})) this.state.stats[key] = value;
    if (!scene.nextSceneId) throw new Error(`Wardrobe scene "${scene.id}" needs a next scene`);
    this.goToScene(scene.nextSceneId);
  }

  private goToScene(sceneId: string) {
    const scene = this.story.scenes[sceneId];
    if (!scene) throw new Error(`Scene "${sceneId}" not found in ${this.story.id}`);
    this.state.currentSceneId = sceneId;
    this.state.beatIndex = 0;
    this.state.history.push(sceneId);
    const stack = [...(this.state.backStack ?? []), { outfits: this.state.outfits ? { ...this.state.outfits } : undefined, pov: this.state.pov }];
    // Only recent scenes can be gone back to; keep the stack small in saves.
    this.state.backStack = stack.slice(-50);
    if (scene.pov) this.state.pov = scene.pov;
    if (scene.change) this.state.outfits = { ...(this.state.outfits ?? {}), ...scene.change };
    this.snapToValidBeat();
    if (scene.isEnding) this.state.completed = true;
    this.changed();
  }

  /** Back is blocked across a choice: choices are final, like the genre expects. */
  canGoBack(): boolean {
    if (this.state.completed || this.state.chapterBreak) return false;
    if (!this.isOnFirstBeat()) return true;
    if (this.state.history.length < 2) return false;
    const previousSceneId = this.state.history[this.state.history.length - 2];
    const previous = this.story.scenes[previousSceneId];
    const current = this.getCurrentScene();
    // Only linear scenes in the same chapter and viewpoint can be re-entered.
    return (
      !!previous &&
      !previous.choices?.length &&
      !previous.chapterEnd &&
      !current.pov &&
      previous.chapter === current.chapter
    );
  }

  goBack() {
    if (!this.canGoBack()) return;
    if (!this.isOnFirstBeat()) {
      this.state.beatIndex = this.previousPlayableIndex(this.state.beatIndex - 1);
    } else {
      this.state.history.pop();
      // Undo what entering that scene changed: clothes (e.g. the reception gown) and viewpoint.
      const before = this.state.backStack?.pop();
      if (before) {
        this.state.outfits = before.outfits;
        this.state.pov = before.pov;
      }
      const previousSceneId = this.state.history[this.state.history.length - 1];
      this.state.currentSceneId = previousSceneId;
      const scene = this.getCurrentScene();
      const last = this.previousPlayableIndex(scene.beats.length - 1, scene);
      this.state.beatIndex = last !== -1 ? last : 0;
    }
    this.changed();
  }

  restart() {
    // A sequel keeps what it carried over from the earlier story.
    this.state = freshState(this.story, this.state.carriedStats, this.state.carriedAt);
    this.snapToValidBeat();
    this.changed();
  }

  async clearSave() {
    await this.storage?.removeItem(SAVE_KEY_PREFIX + this.story.id);
  }

  // ── progress & endings ────────────────────────────────────────────────────

  /** Rough percentage through the whole story, by chapter. */
  getProgressPercent(): number {
    if (this.state.completed) return 100;
    const total = Math.max(1, this.story.chapters.length);
    const chapter = this.getChapter().number;
    const inChapter = Object.values(this.story.scenes).filter((s) => s.chapter === chapter).length || 1;
    const visited = new Set(this.state.history.filter((id) => this.story.scenes[id]?.chapter === chapter)).size;
    const within = Math.min(0.95, visited / Math.max(1, inChapter * 0.5));
    const done = this.state.chapterBreak ? chapter : chapter - 1 + within;
    return Math.min(99, Math.round((done / total) * 100));
  }

  getUnlocked(): UnlockDef[] {
    return (this.story.unlocks ?? []).filter((u) => conditionPasses(u.condition, this.state.stats));
  }

  private visibleStats() {
    return this.story.stats
      .filter((def) => !def.hidden)
      .map((def) => ({ def, value: this.state.stats[def.id] ?? 0 }));
  }

  getEndingSummary(): EndingSummary | null {
    if (!this.state.completed) return null;
    const scene = this.getCurrentScene();
    const endingId = scene.endingId ?? scene.id;
    const ending = this.story.endings[endingId];
    const stats = this.visibleStats();

    return {
      endingId,
      title: ending?.title ?? 'The End',
      description: ending
        ? resolveText(ending.description, ending.variants, this.state.stats)
        : '',
      stats,
      unlocked: this.getUnlocked(),
      choicesMade: this.getChoicesMade(),
      gemsSpent: this.getTotalGemsSpent(),
    };
  }
}
