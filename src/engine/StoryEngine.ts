// src/engine/StoryEngine.ts
//
// Plays any Story. It knows nothing about a particular story, gems or the
// network: the screen decides whether a premium choice has been paid for and
// tells the engine with `choose(id, { paid: true })`. Saving goes through an
// injected storage adapter so the engine can be unit-tested without a device.

import {
  Beat,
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
} from './types';
import { conditionPasses, resolveText } from './conditions';

export interface SaveStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export const SAVE_KEY_PREFIX = 'story-save:';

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

export function freshState(story: Story): SaveState {
  return {
    version: 3,
    storyId: story.id,
    currentSceneId: story.startSceneId,
    beatIndex: 0,
    stats: initialStatsFor(story),
    history: [story.startSceneId],
    completed: false,
    choicePoints: [],
    choicesMade: [],
    gemChoices: [],
  };
}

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
      this.state = {
        ...freshState(story),
        ...savedState,
        version: 3,
        stats: { ...initialStatsFor(story), ...savedState.stats },
        choicePoints: savedState.choicePoints ?? [],
        choicesMade: savedState.choicesMade ?? [],
        gemChoices: savedState.gemChoices ?? [],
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
    return new StoryEngine(story, null, storage);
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
    } catch (e) {
      console.warn('[StoryEngine] could not save progress', e);
    }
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
    return beat.background ?? this.getCurrentScene().background;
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

  private isOnFirstBeat(): boolean {
    return this.previousPlayableIndex(this.state.beatIndex - 1) === -1;
  }

  // ── choices ───────────────────────────────────────────────────────────────

  getAvailableChoices(): Choice[] {
    const scene = this.getCurrentScene();
    return (scene.choices ?? []).filter((c) => conditionPasses(c.condition, this.state.stats));
  }

  shouldShowChoices(): boolean {
    return this.isOnLastBeat() && this.getAvailableChoices().length > 0;
  }

  meetsRequirement(choice: Choice): boolean {
    if (!choice.statRequirement) return true;
    return (this.state.stats[choice.statRequirement.stat] ?? 0) >= choice.statRequirement.minValue;
  }

  // ── navigation ────────────────────────────────────────────────────────────

  /** Move to the next beat, or the next scene for linear scenes. */
  advance() {
    const scene = this.getCurrentScene();
    const next = this.nextPlayableIndex(this.state.beatIndex + 1);
    if (next !== -1) {
      this.state.beatIndex = next;
      this.changed();
      return;
    }
    if (this.getAvailableChoices().length > 0) return; // waiting on a choice
    const branch = scene.branches?.find((b) => conditionPasses(b.condition, this.state.stats));
    const target = branch?.nextSceneId ?? scene.nextSceneId;
    if (target) this.goToScene(target);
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
    this.state.choicesMade.push({ sceneId: scene.id, choiceId, choiceText: choice.text });

    for (const [key, delta] of Object.entries(choice.effects ?? {})) {
      this.state.stats[key] = (this.state.stats[key] ?? 0) + delta;
    }
    for (const [key, value] of Object.entries(choice.set ?? {})) {
      this.state.stats[key] = value;
    }

    this.goToScene(choice.nextSceneId);
  }

  private goToScene(sceneId: string) {
    if (!this.story.scenes[sceneId]) throw new Error(`Scene "${sceneId}" not found in ${this.story.id}`);
    this.state.currentSceneId = sceneId;
    this.state.beatIndex = 0;
    this.state.history.push(sceneId);
    this.snapToValidBeat();
    if (this.story.scenes[sceneId].isEnding) this.state.completed = true;
    this.changed();
  }

  /** Back is blocked across a choice: choices are final, like the genre expects. */
  canGoBack(): boolean {
    if (this.state.completed) return false;
    if (!this.isOnFirstBeat()) return true;
    if (this.state.history.length < 2) return false;
    const previousSceneId = this.state.history[this.state.history.length - 2];
    const previous = this.story.scenes[previousSceneId];
    // Only linear scenes can be re-entered from the next one.
    return !!previous && !previous.choices?.length;
  }

  goBack() {
    if (!this.canGoBack()) return;
    if (!this.isOnFirstBeat()) {
      this.state.beatIndex = this.previousPlayableIndex(this.state.beatIndex - 1);
    } else {
      this.state.history.pop();
      const previousSceneId = this.state.history[this.state.history.length - 1];
      this.state.currentSceneId = previousSceneId;
      const scene = this.getCurrentScene();
      const last = this.previousPlayableIndex(scene.beats.length - 1, scene);
      this.state.beatIndex = last !== -1 ? last : 0;
    }
    this.changed();
  }

  restart() {
    this.state = freshState(this.story);
    this.snapToValidBeat();
    this.changed();
  }

  async clearSave() {
    await this.storage?.removeItem(SAVE_KEY_PREFIX + this.story.id);
  }

  // ── progress & endings ────────────────────────────────────────────────────

  /** Rough percentage through the chapter, based on scenes visited. */
  getProgressPercent(): number {
    if (this.state.completed) return 100;
    const total = Object.keys(this.story.scenes).length;
    const visited = new Set(this.state.history).size;
    // A single path visits roughly half the scenes in a branching chapter.
    return Math.min(95, Math.round((visited / Math.max(1, total * 0.5)) * 100));
  }

  getUnlocked(): UnlockDef[] {
    return (this.story.unlocks ?? []).filter((u) => conditionPasses(u.condition, this.state.stats));
  }

  getEndingSummary(): EndingSummary | null {
    if (!this.state.completed) return null;
    const scene = this.getCurrentScene();
    const endingId = scene.endingId ?? scene.id;
    const ending = this.story.endings[endingId];
    const stats = this.story.stats
      .filter((def) => !def.hidden)
      .map((def) => ({ def, value: this.state.stats[def.id] ?? 0 }));

    return {
      endingId,
      title: ending?.title ?? 'To be continued…',
      description: ending
        ? resolveText(ending.description, ending.variants, this.state.stats)
        : 'Your story continues in the next chapter.',
      stats,
      unlocked: this.getUnlocked(),
      choicesMade: this.getChoicesMade(),
      gemsSpent: this.getTotalGemsSpent(),
    };
  }
}
