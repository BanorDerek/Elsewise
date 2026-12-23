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

  // Chapters
  if (!story.chapters?.length) err('story has no chapters');
  story.chapters.forEach((c, i) => {
    if (c.number !== i + 1) err(`chapter ${i + 1} is numbered ${c.number}`);
    const start = story.scenes[c.startSceneId];
    if (!start) err(`chapter ${c.number} start scene "${c.startSceneId}" does not exist`);
    else if (start.chapter !== c.number) err(`chapter ${c.number} starts in a scene from chapter ${start.chapter}`);
  });
  const lastChapter = story.chapters.length;

  // Viewpoint
  const protagonist = story.characters[story.protagonist];
  if (!protagonist) err(`protagonist "${story.protagonist}" is not a character`);
  else if (!protagonist.playable) err(`protagonist "${story.protagonist}" is not marked playable`);
  for (const c of Object.values(story.characters)) {
    if (c.playable && !c.intro) warn(`playable character "${c.id}" has no intro text`);
  }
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
    if (scene.timer !== undefined) {
      if (!scene.choices?.length) err(`${where} has a timer but no choices`);
      if (scene.timer < 5) err(`${where} has a timer under 5 seconds`);
      const free = (scene.choices ?? []).filter((c) => !c.premium && !c.statRequirement && !c.statCost);
      if (scene.choices?.length && !free.length) err(`${where} has a timer but no free choice to fall back on`);
    }
    if (!scene.chapter) err(`${where} has no chapter (build the story with defineStory)`);
    for (const [charId, outfitId] of Object.entries({ ...(scene.wear ?? {}), ...(scene.change ?? {}) })) {
      const c = story.characters[charId];
      if (!c) err(`${where} wear: "${charId}" is not a character`);
      else if (outfitId !== 'default' && !c.outfits?.[outfitId]) err(`${where} wear: ${charId} has no outfit "${outfitId}"`);
    }
    if (scene.reveal) {
      const c = story.characters[scene.reveal.character];
      const o = scene.reveal.outfit;
      if (!c) err(`${where} reveal: "${scene.reveal.character}" is not a character`);
      else if (o && o !== 'default' && !c.outfits?.[o]) err(`${where} reveal: ${scene.reveal.character} has no outfit "${o}"`);
    }
    if (scene.wardrobe) {
      const w = scene.wardrobe;
      const c = story.characters[w.character];
      if (!c) err(`${where} wardrobe: "${w.character}" is not a character`);
      if (scene.choices?.length) err(`${where} has both a wardrobe and choices`);
      if (!scene.nextSceneId) err(`${where} wardrobe needs a next scene`);
      if (!w.options.some((o) => !o.gemCost)) err(`${where} wardrobe needs at least one free outfit`);
      for (const o of w.options) {
        if (o.outfitId !== 'default' && !c?.outfits?.[o.outfitId]) err(`${where} wardrobe: ${w.character} has no outfit "${o.outfitId}"`);
        if (o.gemCost !== undefined && (!Number.isInteger(o.gemCost) || o.gemCost < 0)) err(`${where} wardrobe: bad gem cost for "${o.outfitId}"`);
      }
    }
    if (scene.pov) {
      const c = story.characters[scene.pov];
      if (!c) err(`${where} pov "${scene.pov}" is not a character`);
      else if (!c.playable) err(`${where} pov "${scene.pov}" is not marked playable`);
    }
    if (scene.chapterEnd) {
      if (scene.choices?.length) err(`${where} ends a chapter but has choices`);
      const nextChapter = story.chapters.find((c) => c.number === (scene.chapter ?? 0) + 1);
      if (!nextChapter) err(`${where} ends chapter ${scene.chapter}, but there is no next chapter`);
      const targets = [scene.nextSceneId, ...(scene.branches ?? []).map((b) => b.nextSceneId)];
      for (const t of targets) {
        if (t && story.scenes[t] && story.scenes[t].chapter !== (scene.chapter ?? 0) + 1) {
          err(`${where} ends a chapter but leads to "${t}" in chapter ${story.scenes[t].chapter}`);
        }
      }
    }
    for (const next of [...(scene.choices ?? []).map((c) => c.nextSceneId), ...(scene.chapterEnd ? [] : [scene.nextSceneId, ...(scene.branches ?? []).map((b) => b.nextSceneId)])]) {
      const target = next ? story.scenes[next] : undefined;
      if (target && target.chapter !== scene.chapter) {
        err(`${where} jumps to "${next}" in chapter ${target.chapter} without a chapter break`);
      }
    }
    if (scene.isEnding) {
      if (exits.length) err(`${where} is an ending but also has exits`);
      if (!scene.endingId || !story.endings[scene.endingId]) err(`${where} ending "${scene.endingId}" is not in endings`);
      if (scene.chapter !== lastChapter) err(`${where} is a final ending but is in chapter ${scene.chapter} of ${lastChapter}`);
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
      if (beat.closeup) {
        if (!/^[a-z0-9_]+$/.test(beat.closeup.item)) err(`${bw} close-up item "${beat.closeup.item}" must be lower_snake_case`);
        if (!beat.closeup.caption.trim()) err(`${bw} close-up has no caption`);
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
      if (choice.statCost) {
        checkStats(cw, [choice.statCost.stat]);
        if (!(choice.statCost.amount > 0)) err(`${cw} power cost must be more than 0`);
        if (choice.premium) err(`${cw} cannot cost both gems and a stat`);
        const def = story.stats.find((d) => d.id === choice.statCost!.stat);
        if (def?.hidden) err(`${cw} spends hidden stat "${def.id}"; readers can't see how much they have`);
      }
      if (choice.premium) {
        const cost = choice.gemCost ?? 0;
        if (cost < MIN_GEM_COST || cost > MAX_GEM_COST) {
          err(`${cw} gem cost ${cost} is outside ${MIN_GEM_COST}-${MAX_GEM_COST}`);
        }
      }
    }
    if (scene.choices?.length) {
      const free = scene.choices.filter((c) => !c.premium && !c.condition && !c.statRequirement && !c.statCost);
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
  const queue = [story.chapters[0]?.startSceneId].filter(Boolean) as string[];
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
  /** artId → outfit ids. Each outfit needs the full set of standard expressions. */
  outfits: Record<string, string[]>;
  /** artId → outfit ids picked in a wardrobe moment ('default' = usual clothes). Each needs a full-length image. */
  wardrobeLooks: Record<string, string[]>;
  /** Clue close-up keys (items/<key>.png). */
  items: string[];
} {
  const items = new Set<string>();
  const backgrounds = new Set<string>([story.coverImage]);
  const faces: Record<string, Set<string>> = {};
  for (const scene of Object.values(story.scenes)) {
    backgrounds.add(scene.background);
    for (const v of scene.backgroundVariants ?? []) backgrounds.add(v.background);
    for (const beat of scene.beats) {
      if (beat.background) backgrounds.add(beat.background);
      if (beat.closeup) items.add(beat.closeup.item);
      if (beat.type === 'dialogue' && beat.speakerId) {
        const artId = story.characters[beat.speakerId]?.artId ?? beat.speakerId;
        (faces[artId] ??= new Set()).add(beat.expression ?? 'normal');
      }
    }
  }
  const outfits: Record<string, string[]> = {};
  for (const c of Object.values(story.characters)) {
    const ids = Object.keys(c.outfits ?? {});
    if (ids.length) outfits[c.artId ?? c.id] = ids.sort();
  }
  const looks: Record<string, Set<string>> = {};
  for (const scene of Object.values(story.scenes)) {
    if (scene.reveal) {
      const artId = story.characters[scene.reveal.character]?.artId ?? scene.reveal.character;
      (looks[artId] ??= new Set()).add(scene.reveal.outfit ?? 'default');
    }
    if (!scene.wardrobe) continue;
    const artId = story.characters[scene.wardrobe.character]?.artId ?? scene.wardrobe.character;
    for (const o of scene.wardrobe.options) (looks[artId] ??= new Set()).add(o.outfitId);
  }
  return {
    backgrounds: [...backgrounds].sort(),
    faces: Object.fromEntries(Object.entries(faces).map(([k, v]) => [k, [...v].sort()])),
    outfits,
    wardrobeLooks: Object.fromEntries(Object.entries(looks).map(([k, v]) => [k, [...v].sort()])),
    items: [...items].sort(),
  };
}
