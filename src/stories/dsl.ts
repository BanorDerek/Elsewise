// src/stories/dsl.ts
//
// Small helpers that make story files short and readable:
//
//   scene('ch1_intro', 'lagos_rain', [
//     n('Lagos. Three days of rain.'),
//     say('ada', 'sad', 'I should have stayed in bed.'),
//   ], [
//     choice('answer', 'Answer the phone.', 'ch1_call', { effects: { trust: 1 } }),
//     choice('ignore', 'Let it ring.', 'ch1_silence'),
//   ])
//
// Beat ids (b1, b2, ...) are filled in for you. The result is the same plain
// JSON the engine has always used, so nothing else needs to know about this.

import {
  Beat,
  BeatEffect,
  Choice,
  WardrobeDef,
  WardrobeOption,
  Condition,
  Scene,
  SceneBranch,
  Story,
  TextVariant,
} from '../engine/types';

type BeatOpts = {
  background?: string;
  condition?: Condition;
  effect?: BeatEffect;
  variants?: TextVariant[];
};

type BeatInput = Omit<Beat, 'id'>;

/** Narration beat. */
export function n(text: string, opts: BeatOpts = {}): BeatInput {
  return { type: 'narration', text, ...opts };
}

/** Dialogue beat: speaker id, expression, line. */
export function say(speakerId: string, expression: string, text: string, opts: BeatOpts = {}): BeatInput {
  return { type: 'dialogue', speakerId, expression, text, ...opts };
}

type ChoiceOpts = Omit<Choice, 'id' | 'text' | 'nextSceneId'>;

export function choice(id: string, text: string, nextSceneId: string, opts: ChoiceOpts = {}): Choice {
  return { id, text, nextSceneId, ...opts };
}

/**
 * A power move: costs `amount` of a stat (the story's power bar), which goes
 * down when picked. Locked while the reader has less. Always offer a free
 * choice beside it.
 */
export function powerChoice(id: string, text: string, nextSceneId: string, stat: string, amount: number, opts: ChoiceOpts = {}): Choice {
  return { id, text, nextSceneId, ...opts, statCost: { stat, amount } };
}

/** A gem-gated choice. */
export function gemChoice(
  id: string,
  text: string,
  nextSceneId: string,
  gemCost: number,
  opts: ChoiceOpts = {},
): Choice {
  return { id, text, nextSceneId, premium: true, gemCost, ...opts };
}

type SceneExit =
  | string
  | Choice[]
  | { ending: string }
  | { chapterEnd: string }
  | { branches: SceneBranch[]; otherwise: string };

type SceneOpts = {
  /** The reader plays this character from this scene on. */
  pov?: string;
  /** Outfits for this scene only, e.g. { chioma: 'waitress' }. */
  wear?: Record<string, string>;
  /** Outfits that stay on until the chapter ends, e.g. { osaro: 'caterer' }. */
  change?: Record<string, string>;
};

export function scene(id: string, background: string, beats: BeatInput[], exit: SceneExit, opts: SceneOpts = {}): Scene {
  const withIds: Beat[] = beats.map((b, i) => ({ id: `b${i + 1}`, ...b }));
  const base: Scene = {
    id,
    background,
    beats: withIds,
    ...(opts.pov ? { pov: opts.pov } : {}),
    ...(opts.wear ? { wear: opts.wear } : {}),
    ...(opts.change ? { change: opts.change } : {}),
  };
  if (typeof exit === 'string') return { ...base, nextSceneId: exit };
  if (Array.isArray(exit)) return { ...base, choices: exit };
  if ('branches' in exit) return { ...base, branches: exit.branches, nextSceneId: exit.otherwise };
  if ('chapterEnd' in exit) return { ...base, chapterEnd: true, nextSceneId: exit.chapterEnd };
  return { ...base, isEnding: true, endingId: exit.ending };
}

/** Route automatically at the end of a linear scene. */
export function branch(condition: Condition, nextSceneId: string): SceneBranch {
  return { condition, nextSceneId };
}

/** Chapter title card: two big lines, then on to the first scene. */
export function titleCard(
  id: string,
  background: string,
  chapterLabel: string,
  chapterTitle: string,
  next: string,
  opts: SceneOpts = {},
): Scene {
  return scene(id, background, [n(chapterLabel, { effect: 'fade' }), n(chapterTitle)], next, opts);
}

/**
 * A wardrobe moment: the beats play, then the reader picks what `character`
 * wears for the rest of the chapter. At least one option must be free.
 */
export function wardrobe(
  id: string,
  background: string,
  beats: BeatInput[],
  def: WardrobeDef,
  next: string,
  opts: SceneOpts = {},
): Scene {
  return { ...scene(id, background, beats, next, opts), wardrobe: def };
}

/** An outfit option for wardrobe(): free unless a gem cost is given. */
export function outfit(outfitId: string, gemCost = 0, extra: Omit<WardrobeOption, 'outfitId' | 'gemCost'> = {}): WardrobeOption {
  return { outfitId, ...(gemCost > 0 ? { gemCost } : {}), ...extra };
}

/**
 * Build a story from its chapters: { 1: [...scenes], 2: [...scenes] }.
 * Every scene is stamped with its chapter number.
 */
export function defineStory(meta: Omit<Story, 'scenes'>, chapters: Record<number, Scene[]> | Scene[]): Story {
  const byChapter: Record<number, Scene[]> = Array.isArray(chapters) ? { 1: chapters } : chapters;
  const record: Record<string, Scene> = {};
  for (const [num, scenes] of Object.entries(byChapter)) {
    for (const s of scenes) {
      if (record[s.id]) throw new Error(`${meta.id}: duplicate scene id "${s.id}"`);
      record[s.id] = { ...s, chapter: Number(num) };
    }
  }
  return { ...meta, scenes: record };
}

// Condition shorthands
export const is = (stat: string, equals: number): Condition => ({ stat, equals });
export const atLeast = (stat: string, min: number): Condition => ({ stat, min });
export const atMost = (stat: string, max: number): Condition => ({ stat, max });
export const all = (...conditions: Condition[]): Condition => ({ all: conditions });
export const any = (...conditions: Condition[]): Condition => ({ any: conditions });
export const not = (condition: Condition): Condition => ({ not: condition });
