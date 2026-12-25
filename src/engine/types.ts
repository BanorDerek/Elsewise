// src/engine/types.ts
//
// Story data model (engine v3).
//
// Everything a story needs lives in its data: stats, endings, unlocks and
// text variants are all declared in the story file, so the engine and the
// screens never need to know which story is being played. Every field is
// plain JSON (no functions), which means a story can be bundled in the app,
// exported to the backend, or downloaded later without any code changes.

// ─────────────────────────────────────────────────────────────────────────────
// Conditions
// ─────────────────────────────────────────────────────────────────────────────

/** Compare one stat. All bounds given must pass. */
export interface StatCondition {
  stat: string;
  min?: number;
  max?: number;
  equals?: number;
}

/**
 * A serialisable condition. Combine with all / any / not, e.g.
 *   { any: [{ stat: 'pathChoice', equals: 3 }, { stat: 'hasCard', equals: 1 }] }
 */
export type Condition =
  | StatCondition
  | { all: Condition[] }
  | { any: Condition[] }
  | { not: Condition };

// ─────────────────────────────────────────────────────────────────────────────
// Beats, choices, scenes
// ─────────────────────────────────────────────────────────────────────────────

export type BeatEffect = 'flash' | 'glitch' | 'shake' | 'pulse' | 'fade' | 'none';

/** Alternative text for a beat. The first variant whose condition passes wins. */
export interface TextVariant {
  condition: Condition;
  text: string;
}

export interface Beat {
  id: string;
  type: 'narration' | 'dialogue';
  text: string;
  variants?: TextVariant[];
  speakerId?: string;
  expression?: string;
  /** Overrides the scene background for this beat only. */
  background?: string;
  /** The beat is skipped when this fails. */
  condition?: Condition;
  effect?: BeatEffect;
  /**
   * The speaker is on the phone, not in the room. They show as a small
   * call card instead of standing in the scene.
   */
  phone?: boolean;
}

export interface StatRequirement {
  stat: string;
  minValue: number;
}

/** A power move: picking the choice uses up this much of a stat. */
export interface StatCost {
  stat: string;
  amount: number;
}

export interface Choice {
  id: string;
  text: string;
  nextSceneId: string;
  /** Added to stats, e.g. { trustKelechi: 2 }. */
  effects?: Record<string, number>;
  /** Overwrites stats, e.g. { pathChoice: 3 }. Use for flags and paths. */
  set?: Record<string, number>;
  /** The choice is hidden when this fails. */
  condition?: Condition;
  /** Gem-gated choice. Requires gemCost. */
  premium?: boolean;
  gemCost?: number;
  /** Shown but locked until the stat is high enough. */
  statRequirement?: StatRequirement;
  /**
   * A power move: costs this much of a stat (e.g. 3 Ancestral Bond), which
   * goes down when picked. Locked while the reader has less than that.
   */
  statCost?: StatCost;
}

/** Automatic routing at the end of a linear scene: the first passing branch wins. */
export interface SceneBranch {
  condition: Condition;
  nextSceneId: string;
}

export interface Scene {
  id: string;
  background: string;
  /**
   * A different background depending on earlier choices, e.g. the wedding
   * indoors or on the lawn. The first passing one wins; otherwise
   * `background` is used. A beat's own background still wins over these.
   */
  backgroundVariants?: { condition: Condition; background: string }[];
  /**
   * Show a character head to toe, full screen, before this scene's first line,
   * e.g. the bride in her gown before the wedding chapter. Uses
   * characters/<artId>/<outfit>/full.png; skipped if there's no art yet.
   */
  reveal?: { character: string; outfit?: string; caption: string };
  /**
   * Timed choice: seconds the reader has to choose. When time runs out, a
   * random free choice is taken (never a gem choice or a locked one).
   */
  timer?: number;
  beats: Beat[];
  /** Filled in by defineStory: which chapter this scene belongs to. */
  chapter?: number;
  /**
   * The character the reader plays in this scene. Leave out to keep the
   * previous scene's viewpoint. When it changes, the app shows a
   * "Now playing as …" screen before the scene starts.
   */
  pov?: string;
  /** Last scene of a chapter: after its last beat the chapter summary shows, then nextSceneId starts the next chapter. */
  chapterEnd?: boolean;
  /**
   * Outfits the story puts characters in for this scene only, e.g.
   * { chioma: 'waitress' }. Use 'default' for their usual clothes.
   */
  wear?: Record<string, string>;
  /**
   * Outfits that go on in this scene and stay on until the chapter ends or
   * another scene changes them, e.g. { osaro: 'caterer' } at the gala.
   */
  change?: Record<string, string>;
  /** A wardrobe moment: after the last beat the reader picks an outfit instead of a choice. */
  wardrobe?: WardrobeDef;
  choices?: Choice[];
  /** Checked before nextSceneId when the scene has no choices. */
  branches?: SceneBranch[];
  nextSceneId?: string;
  isEnding?: boolean;
  endingId?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Story-level definitions
// ─────────────────────────────────────────────────────────────────────────────

export type StatIconName =
  | 'bond'
  | 'heart'
  | 'star'
  | 'spark'
  | 'eye'
  | 'shield'
  | 'flame'
  | 'coin'
  | 'key'
  | 'mask';

export interface StatDef {
  id: string;
  label: string;
  color: string;
  icon: StatIconName;
  /** Plain-language explanation, used in the docs and ending summary. */
  description?: string;
  /** Flags and path markers: never shown to the player. */
  hidden?: boolean;
  /** Show in the in-story header (max 4 are shown). */
  hud?: boolean;
  initial?: number;
}

/** A look a character can wear. Its art lives in characters/<artId>/<outfit id>/. */
export interface OutfitDef {
  id: string;
  name: string;
  /** One line for the wardrobe picker. */
  description?: string;
}

export interface WardrobeOption {
  outfitId: string;
  /** Gems to unlock it. Bought once, it's free for that story from then on. */
  gemCost?: number;
  /** Stat changes, like a choice (e.g. heads turn when you wear the gold). */
  effects?: Record<string, number>;
  set?: Record<string, number>;
}

export interface WardrobeDef {
  /** Who is dressing. */
  character: string;
  /** The question at the top of the picker, e.g. "What will Ada wear to the wedding?" */
  prompt: string;
  /** At least one option must be free. */
  options: WardrobeOption[];
}

export interface CharacterDef {
  id: string;
  name: string;
  /** Extra looks besides their usual clothes. */
  outfits?: Record<string, OutfitDef>;
  /** The reader can play as this character. */
  playable?: boolean;
  /** Shown on the "You are playing as …" screen, in second person. */
  intro?: string;
  /** One line about who they are (used in docs and prompts). */
  role?: string;
  /**
   * Folder under assets/stories/<storyId>/characters/ holding this
   * character's face cards. Defaults to the character id.
   */
  artId?: string;
}

export interface EndingDef {
  id: string;
  title: string;
  description: string;
  variants?: TextVariant[];
}

export interface UnlockDef {
  id: string;
  name: string;
  description: string;
  icon?: string;
  condition: Condition;
}

export interface StoryTransition {
  type: 'vortex' | 'fade' | 'blood' | 'dream' | 'none';
  duration?: number;
  colors?: {
    primary: string;
    secondary: string;
    accent: string;
  };
  title?: string;
  subtitle?: string;
}

export interface ChapterDef {
  number: number;
  title: string;
  startSceneId: string;
  /** One or two lines shown on the chapter summary as "Next: …". */
  teaser?: string;
}

export interface Story {
  id: string;
  title: string;
  tagline: string;
  synopsis: string;
  genre: string[];
  /** Background key used as the cover in lists. */
  coverImage: string;
  chapters: ChapterDef[];
  /** The character the reader plays at the start. */
  protagonist: string;
  estimatedPlayTime: number;
  matureContent?: boolean;
  stats: StatDef[];
  characters: Record<string, CharacterDef>;
  scenes: Record<string, Scene>;
  endings: Record<string, EndingDef>;
  unlocks?: UnlockDef[];
  /**
   * A sequel. When the reader has finished the earlier story, carry() turns
   * their last stats and the scene they ended on into starting stats here
   * (and sets 'carried' to 1). Otherwise the sequel asks them, usually in a
   * recap scene.
   */
  continues?: {
    storyId: string;
    /**
     * How each starting stat is worked out from the earlier story. Plain
     * data, so a downloaded story carries its own rules.
     */
    carry: Record<string, CarryRule>;
  };
  /** Engine version this story needs (stamped by stories:export). */
  engine?: number;
  /** Music and ambience map. Downloaded stories bring their own. */
  sound?: import('../sound/types').StorySound;
  transition?: StoryTransition;
}

export type Stats = Record<string, number>;

/** One starting stat for a sequel, worked out from the earlier story. */
export type CarryRule =
  /** A fixed value. */
  | { value: number }
  /** Copy a stat (missing counts as 0), optionally capped. */
  | { from: string; max?: number; min?: number }
  /** One value if a stat equals something, another if not. */
  | { ifStat: string; equals: number; then: number; else: number }
  /** By the scene the earlier story ended on. */
  | { ending: Record<string, number>; else: number };

export function applyCarryRules(rules: Record<string, CarryRule>, earlier: { stats: Stats; endingScene: string }): Stats {
  const out: Stats = {};
  for (const [stat, rule] of Object.entries(rules)) {
    if ('value' in rule) out[stat] = rule.value;
    else if ('from' in rule) {
      let v = earlier.stats[rule.from] ?? 0;
      if (rule.max !== undefined) v = Math.min(v, rule.max);
      if (rule.min !== undefined) v = Math.max(v, rule.min);
      out[stat] = v;
    } else if ('ifStat' in rule) out[stat] = (earlier.stats[rule.ifStat] ?? 0) === rule.equals ? rule.then : rule.else;
    else out[stat] = rule.ending[earlier.endingScene] ?? rule.else;
  }
  return out;
}

// ─────────────────────────────────────────────────────────────────────────────
// Save state and summaries
// ─────────────────────────────────────────────────────────────────────────────

export interface ChoiceRecord {
  sceneId: string;
  choiceId: string;
  choiceText: string;
  chapter?: number;
}

export interface ChoicePoint {
  sceneId: string;
  beatIndex: number;
  choiceId: string;
}

export interface GemChoiceTransaction {
  choiceId: string;
  choiceText: string;
  cost: number;
  sceneId: string;
  timestamp: string;
}

export interface SaveState {
  version: 4;
  storyId: string;
  currentSceneId: string;
  beatIndex: number;
  stats: Stats;
  history: string[];
  completed: boolean;
  choicePoints: ChoicePoint[];
  choicesMade: ChoiceRecord[];
  gemChoices: GemChoiceTransaction[];
  /** Who the reader is playing right now. */
  pov: string;
  /** The viewpoint the reader has already been shown the "playing as" screen for. */
  povAnnounced: string | null;
  /** Set when a chapter has just finished and the summary is showing. */
  chapterBreak: { chapter: number; nextSceneId: string } | null;
  /** Outfits picked in a wardrobe moment. They last until the chapter ends. */
  outfits?: Record<string, string>;
  /** A sequel's starting stats carried over from the earlier story (kept for restarts). */
  carriedStats?: Stats;
  /** When the earlier story was finished, for the carried stats above (to spot a newer finish). */
  carriedAt?: string;
  /**
   * Outfits and viewpoint as they were before each scene was entered, one per
   * scene change, so going Back puts the old clothes back on. Older saves
   * don't have it; Back then keeps the current clothes.
   */
  backStack?: { outfits?: Record<string, string>; pov: string }[];
  /**
   * The state as it was when each chapter started, keyed by chapter number.
   * Replaying a chapter restores its snapshot and drops every later one, so
   * later chapters lock again until the reader plays through to them.
   */
  chapterStarts?: Record<string, ChapterStart>;
  updatedAt?: string;
}

/** A saved copy of the story state at the first scene of a chapter. */
export type ChapterStart = Omit<SaveState, 'chapterStarts' | 'updatedAt'>;

/** 'next': the chapter just finished and this one is about to start. */
export type ChapterStatus = 'done' | 'current' | 'next' | 'locked';

export interface ChapterProgress {
  chapter: ChapterDef;
  status: ChapterStatus;
  /** True when the reader can jump back to the start of this chapter. */
  canReplay: boolean;
}

export interface ChapterSummary {
  chapter: ChapterDef;
  next: ChapterDef | null;
  stats: { def: StatDef; value: number }[];
  choicesMade: ChoiceRecord[];
  unlocked: UnlockDef[];
}

export interface EndingSummary {
  endingId: string;
  title: string;
  description: string;
  stats: { def: StatDef; value: number }[];
  unlocked: UnlockDef[];
  choicesMade: ChoiceRecord[];
  gemsSpent: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Catalog, user data, progress (shared with services)
// ─────────────────────────────────────────────────────────────────────────────

export interface StoryMetadata {
  id: string;
  title: string;
  tagline: string;
  synopsis?: string;
  coverImage: string;
  accessType: 'base' | 'free' | 'premium' | 'subscription' | 'live';
  offlineCapable: boolean;
  downloadable: boolean;
  downloadSize: number;
  requiresInternetOnPlay: boolean;
  price: number;
  subscriptionTier: 'none' | 'silver' | 'gold' | 'platinum';
  version: string;
  lastUpdated: string;
  updateType: 'optional' | 'required';
  chapters: number;
  estimatedPlayTime: number;
  genre: string[];
  matureContent: boolean;
  isDownloaded: boolean;
  /** builtin: inside the app. free: download it. paid: unlock, then download. */
  group: 'builtin' | 'free' | 'paid';
  /** For paid stories: has this reader unlocked it? Always true otherwise. */
  owned: boolean;
  /** Paid stories: gems to unlock (null if gems can't be used). */
  gemPrice: number | null;
  /** Paid stories: App Store / Google Play product (null if not sold there). */
  productId: string | null;
  /** The server's newest version of the story. */
  contentVersion: number;
  /** The version saved on this phone, if it's downloaded. */
  downloadedVersion?: number;
  featured: boolean;
  sortOrder: number;
}

export interface UserData {
  userId: string;
  gems: number;
  totalGemsEarned: number;
  totalGemsSpent: number;
  createdAt: string;
  lastActiveAt: string;
  purchasedStories: string[];
  /** "storyId/characterId/outfitId" for outfits bought with gems. */
  ownedOutfits?: string[];
  /**
   * Gem choices already paid for, as "<storyId>/<sceneId>/<choiceId>". They
   * stay unlocked when the story is restarted or a chapter is replayed.
   */
  ownedChoices?: string[];
  ownedStories: string[];
}

export interface GemTransaction {
  id: string;
  userId: string;
  amount: number;
  reason: string;
  storyId: string;
  sceneId?: string;
  choiceId?: string;
  timestamp: string;
  synced: boolean;
}

export interface StoryProgress {
  storyId: string;
  currentSceneId: string;
  beatIndex: number;
  stats: Stats;
  choicesMade: ChoicePoint[];
  completed: boolean;
  completedAt: string | null;
  gemChoices: GemChoiceTransaction[];
  unlockedCharacters: string[];
  lastPlayedAt: string;
}
