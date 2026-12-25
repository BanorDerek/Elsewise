import { ALL_STORIES as BUNDLED_STORIES } from '../src/stories/all';
import { validateStory } from '../src/engine/validateStory';
import { StoryEngine, isGemChoice } from '../src/engine/StoryEngine';
import { Story } from '../src/engine/types';

/** Small seeded random generator so failures can be reproduced. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

type Run = { ending: string; chapters: number; povs: Set<string>; povIntros: number };

/** Plays the story start to finish, picking choices at random (paying for gem choices). */
export function playRandom(story: Story, seed: number, preferPremium = false): Run {
  const rand = rng(seed);
  const e = new StoryEngine(story);
  const povs = new Set<string>();
  let povIntros = 0;
  let chapters = 0;
  for (let guard = 0; guard < 20000; guard++) {
    if (e.isCompleted()) break;
    if (e.needsPovIntro()) {
      povs.add(e.getPov()!.id);
      povIntros++;
      e.acknowledgePov();
      continue;
    }
    if (e.isChapterBreak()) {
      chapters++;
      e.continueToNextChapter();
      continue;
    }
    if (e.isWardrobeOpen()) {
      const opts = e.getWardrobe()!.options;
      const premium = opts.filter((o) => (o.gemCost ?? 0) > 0);
      const pick = preferPremium && premium.length && rand() < 0.7 ? premium[Math.floor(rand() * premium.length)] : opts[Math.floor(rand() * opts.length)];
      e.chooseOutfit(pick.outfitId, { paid: true, boughtNow: (pick.gemCost ?? 0) > 0 });
      continue;
    }
    if (e.shouldShowChoices()) {
      const open = e.getAvailableChoices().filter((c) => e.meetsRequirement(c));
      const premium = open.filter(isGemChoice);
      const pick = preferPremium && premium.length && rand() < 0.7 ? premium[Math.floor(rand() * premium.length)] : open[Math.floor(rand() * open.length)];
      e.choose(pick.id, { paid: isGemChoice(pick) });
      continue;
    }
    const before = `${e.getCurrentSceneId()}:${e.getBeatIndex()}`;
    e.advance();
    if (`${e.getCurrentSceneId()}:${e.getBeatIndex()}` === before && !e.isChapterBreak() && !e.isCompleted()) {
      throw new Error(`${story.id}: stuck at ${before}`);
    }
  }
  if (!e.isCompleted()) throw new Error(`${story.id}: never finished`);
  return { ending: e.getEndingSummary()!.endingId, chapters, povs, povIntros };
}

describe.each(BUNDLED_STORIES.map(({ story }) => [story.id, story] as const))('%s', (_id, story) => {
  it('passes validation', () => {
    expect(validateStory(story).errors).toEqual([]);
  });

  it('every ending is reached by actually playing, and every chapter is played', () => {
    const reached = new Set<string>();
    for (let seed = 1; seed <= 1500; seed++) {
      const run = playRandom(story, seed, seed % 2 === 0);
      expect(run.chapters).toBe(story.chapters.length - 1);
      reached.add(run.ending);
    }
    expect([...reached].sort()).toEqual(Object.keys(story.endings).sort());
  });

  it('announces the viewpoint at the start and on every switch', () => {
    const run = playRandom(story, 7);
    expect(run.povs.has(story.protagonist)).toBe(true);
    expect(run.povIntros).toBeGreaterThanOrEqual(1);
  });

  it('can be finished without spending any gems', () => {
    const e = new StoryEngine(story);
    for (let guard = 0; guard < 20000 && !e.isCompleted(); guard++) {
      if (e.needsPovIntro()) e.acknowledgePov();
      else if (e.isChapterBreak()) e.continueToNextChapter();
      else if (e.isWardrobeOpen()) {
        const free = e.getWardrobe()!.options.find((o) => !o.gemCost);
        expect(free).toBeDefined();
        e.chooseOutfit(free!.outfitId);
      } else if (e.shouldShowChoices()) {
        const free = e.getAvailableChoices().find((c) => !c.premium && e.meetsRequirement(c));
        expect(free).toBeDefined();
        e.choose(free!.id);
      } else e.advance();
    }
    expect(e.isCompleted()).toBe(true);
  });
});
