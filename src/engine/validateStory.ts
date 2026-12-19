// src/engine/validateStory.ts
//
// Checks a story for the mistakes that break a playthrough: missing scenes,
// dead ends, unknown speakers or stats, unreachable scenes, endings with no
// summary, and choice points where every option costs gems.
// Run with `npm run stories:check`, and in the Jest suite.

import { Condition, Story } from './types';
import { statsInCondition } from './conditions';

export interface ValidationResult {
  errors: string[];
  warnings: string[];
}

export const MIN_GEM_COST = 5;
export const MAX_GEM_COST = 40;

export function validateStory(story: Story): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const err = (m: string) => errors.push(`${story.id}: ${m}`);
  const warn = (m: string) => warnings.push(`${story.id}: ${m}`);

  const declaredStats = new Set(story.stats.map((s) => s.id));
  const checkStats = (where: string, ids: string[]) => {
    for (const id of ids) if (!declaredStats.has(id)) err(`${where} uses undeclared stat "${id}"`);
  };
  const checkCondition = (where: string, c: Condition | undefined) => checkStats(where, statsInCondition(c));

  if (!story.scenes[story.startSceneId]) err(`startSceneId "${story.startSceneId}" does not exist`);
  if (story.stats.filter((s) => s.hud).length > 4) warn('more than 4 stats marked hud; only 4 fit');

  const statIds = story.stats.map((s) => s.id);
  if (new Set(statIds).size !== statIds.length) err('duplicate stat ids');

  for (const scene of Object.values(story.scenes)) {
    const where = `scene "${scene.id}"`;
    if (scene.beats.length === 0) err(`${where} has no beats`);

    const exits = [
      scene.nextSceneId,
      ...(scene.choices ?? []).map((c) => c.nextSceneId),
      ...(scene.branches ?? []).map((b) => b.nextSceneId),
    ].filter(Boolean);
    scene.branches?.forEach((b) => {
      checkCondition(`${where} branch`, b.condition);
      if (!story.scenes[b.nextSceneId]) err(`${where} branch goes to missing scene "${b.nextSceneId}"`);
    });
    if (scene.branches?.length && !scene.nextSceneId) {
      err(`${where} has branches but no nextSceneId fallback`);
    }
    if (scene.branches?.length && scene.choices?.length) err(`${where} has both branches and choices`);
    if (scene.isEnding) {
      if (exits.length) err(`${where} is an ending but also has exits`);
      if (!scene.endingId || !story.endings[scene.endingId]) err(`${where} ending "${scene.endingId}" is not in endings`);
    } else if (exits.length === 0) {
      err(`${where} is a dead end (no choices, no nextSceneId, not an ending)`);
    }
    if (scene.choices?.length && scene.nextSceneId) {
      warn(`${where} has both choices and nextSceneId; nextSceneId is only used if every choice is hidden`);
    }

    scene.beats.forEach((beat) => {
      const bw = `${where} beat ${beat.id}`;
      if (!beat.text.trim()) err(`${bw} is empty`);
      checkCondition(bw, beat.condition);
      beat.variants?.forEach((v) => checkCondition(`${bw} variant`, v.condition));
      if (beat.type === 'dialogue') {
        if (!beat.speakerId) err(`${bw} is dialogue with no speaker`);
        else if (!story.characters[beat.speakerId]) err(`${bw} speaker "${beat.speakerId}" is not a character`);
      }
    });
    if (scene.beats.length && scene.beats.every((b) => b.condition)) {
      warn(`${where} has a condition on every beat; it could show nothing`);
    }

    const choiceIds = new Set<string>();
    for (const choice of scene.choices ?? []) {
      const cw = `${where} choice "${choice.id}"`;
      if (choiceIds.has(choice.id)) err(`${cw} is duplicated`);
      choiceIds.add(choice.id);
      if (!story.scenes[choice.nextSceneId]) err(`${cw} goes to missing scene "${choice.nextSceneId}"`);
      checkStats(cw, Object.keys(choice.effects ?? {}));
      checkStats(cw, Object.keys(choice.set ?? {}));
      checkCondition(cw, choice.condition);
      if (choice.statRequirement) checkStats(cw, [choice.statRequirement.stat]);
      if (choice.premium) {
        const cost = choice.gemCost ?? 0;
        if (cost < MIN_GEM_COST || cost > MAX_GEM_COST) {
          err(`${cw} gem cost ${cost} is outside ${MIN_GEM_COST}-${MAX_GEM_COST}`);
        }
      }
    }
    if (scene.choices?.length) {
      const free = scene.choices.filter((c) => !c.premium && !c.condition && !c.statRequirement);
      if (free.length === 0) err(`${where} has no always-available free choice`);
    }
    if (scene.nextSceneId && !story.scenes[scene.nextSceneId]) {
      err(`${where} nextSceneId "${scene.nextSceneId}" does not exist`);
    }
  }

  for (const [id, ending] of Object.entries(story.endings)) {
    if (ending.id !== id) err(`ending key "${id}" does not match its id "${ending.id}"`);
    ending.variants?.forEach((v) => checkCondition(`ending "${id}" variant`, v.condition));
  }
  for (const unlock of story.unlocks ?? []) checkCondition(`unlock "${unlock.id}"`, unlock.condition);

  // Reachability and "can every scene reach an ending?"
  const reachable = new Set<string>();
  const queue = [story.startSceneId];
  while (queue.length) {
    const id = queue.shift()!;
    if (reachable.has(id) || !story.scenes[id]) continue;
    reachable.add(id);
    const s = story.scenes[id];
    if (s.nextSceneId) queue.push(s.nextSceneId);
    s.choices?.forEach((c) => queue.push(c.nextSceneId));
    s.branches?.forEach((b) => queue.push(b.nextSceneId));
  }
  for (const id of Object.keys(story.scenes)) {
    if (!reachable.has(id)) warn(`scene "${id}" can never be reached`);
  }

  const reachesEnding = new Map<string, boolean>();
  const canEnd = (id: string, seen: Set<string>): boolean => {
    if (reachesEnding.has(id)) return reachesEnding.get(id)!;
    const s = story.scenes[id];
    if (!s || seen.has(id)) return false;
    if (s.isEnding) return true;
    seen.add(id);
    const nexts = [
      s.nextSceneId,
      ...(s.choices ?? []).map((c) => c.nextSceneId),
      ...(s.branches ?? []).map((b) => b.nextSceneId),
    ].filter(Boolean) as string[];
    const result = nexts.some((nx) => canEnd(nx, seen));
    reachesEnding.set(id, result);
    return result;
  };
  for (const id of reachable) {
    if (!canEnd(id, new Set())) err(`scene "${id}" can never reach an ending`);
  }

  const endingsUsed = new Set(
    Object.values(story.scenes).filter((s) => s.isEnding).map((s) => s.endingId),
  );
  for (const id of Object.keys(story.endings)) {
    if (!endingsUsed.has(id)) warn(`ending "${id}" is never used by a scene`);
  }

  return { errors, warnings };
}

/** Every background key and character expression a story uses. */
export function artUsedBy(story: Story): {
  backgrounds: string[];
  faces: Record<string, string[]>;
} {
  const backgrounds = new Set<string>([story.coverImage]);
  const faces: Record<string, Set<string>> = {};
  for (const scene of Object.values(story.scenes)) {
    backgrounds.add(scene.background);
    for (const beat of scene.beats) {
      if (beat.background) backgrounds.add(beat.background);
      if (beat.type === 'dialogue' && beat.speakerId) {
        const artId = story.characters[beat.speakerId]?.artId ?? beat.speakerId;
        (faces[artId] ??= new Set()).add(beat.expression ?? 'normal');
      }
    }
  }
  return {
    backgrounds: [...backgrounds].sort(),
    faces: Object.fromEntries(Object.entries(faces).map(([k, v]) => [k, [...v].sort()])),
  };
}
