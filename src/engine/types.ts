// src/engine/types.ts

export interface Condition {
  stat: string;
  min?: number;
  max?: number;
  equals?: number;
}

export interface Beat {
  id: string;
  type: 'narration' | 'dialogue';
  text: string;
  speakerId?: string;
  expression?: string;
  background?: string;
  condition?: Condition;
  effect?: 'flash' | 'glitch' | 'shake' | 'pulse' | 'fade' | 'none';
  statChange?: StatChange; // NEW: Show stat change on this beat
}

export interface StatChange {
  stat: string;
  value: number;
  icon?: string;
  color?: string;
}

export interface Choice {
  id: string;
  text: string;
  nextSceneId: string;
  effects?: Record<string, number>;
  condition?: Condition;
  premium?: boolean;
  gemCost?: number;
  statRequirement?: StatRequirement; // NEW: Require a stat to choose this
}

export interface StatRequirement {
  stat: string;
  minValue: number;
  alternativeCost?: number; // If not enough stat, alternative gem cost
  alternativeText?: string; // Text for alternative
}

export interface Scene {
  id: string;
  background: string;
  beats: Beat[];
  choices?: Choice[];
  nextSceneId?: string;
  isEnding?: boolean;
  endingId?: string;
}

export interface CharacterDef {
  id: string;
  name: string;
  expressions: Record<string, string>;
}

export interface StoryTransition {
  type: 'vortex' | 'fade' | 'particle' | 'glitch' | 'ink' | 'blood' | 'dream' | 'none';
  duration?: number;
  colors?: {
    primary: string;
    secondary: string;
    accent: string;
  };
  title?: string;
  subtitle?: string;
}

export interface CharacterUnlock {
  id: string;
  name: string;
  description: string;
  icon?: string;
  condition: (stats: Stats) => boolean;
}

export interface StoryMetadata {
  id: string;
  title: string;
  tagline: string;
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
}

export interface Story {
  id: string;
  title: string;
  tagline?: string;
  coverImage?: string;
  startSceneId: string;
  initialStats: Stats;
  characters?: Record<string, CharacterDef>;
  scenes: Record<string, Scene>;
  transition?: StoryTransition;
  characterUnlocks?: CharacterUnlock[];
}

export interface Stats {
  [key: string]: number;
}

export interface SaveState {
  storyId: string;
  currentSceneId: string;
  beatIndex: number;
  stats: Stats;
  history: string[];
  completed: boolean;
  choicePoints: ChoicePoint[];
  choicesMade?: {
    sceneId: string;
    choiceId: string;
    choiceText: string;
  }[];
  gemChoices?: GemChoiceTransaction[];
}

export interface ChoicePoint {
  sceneId: string;
  beatIndex: number;
  choiceId: string;
}

export interface EndingSummary {
  stats: Stats;
  unlockedCharacters: CharacterUnlock[];
  pathName: string;
  pathDescription: string;
  choicesMade: {
    sceneId: string;
    choiceId: string;
    choiceText: string;
  }[];
}

export interface UserData {
  userId: string;
  gems: number;
  totalGemsEarned: number;
  totalGemsSpent: number;
  createdAt: string;
  lastActiveAt: string;
  purchasedStories: string[];
  ownedStories: string[];
}

export interface GemTransaction {
  id: string;
  userId: string;
  amount: number;
  reason: string;
  storyId: string;
  choiceId?: string;
  timestamp: string;
  synced: boolean;
}

export interface GemChoiceTransaction {
  choiceId: string;
  choiceText: string;
  cost: number;
  sceneId: string;
  timestamp: string;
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