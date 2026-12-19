import { BUNDLED_STORIES } from '../src/stories';
import { validateStory } from '../src/engine/validateStory';
import { StoryEngine, isGemChoice } from '../src/engine/StoryEngine';
import { Story } from '../src/engine/types';

/** Play every distinct path (paying for premium choices) and collect the endings reached. */
function endingsReachable(story: Story): Set<string> {
  const endings = new Set<string>();
  const seen = new Set<string>();
  const walk = (choices: string[], depth: number) => {
    if (depth > 40) throw new Error(`${story.id}: path too deep, probable loop`);
    const e = new StoryEngine(story);
    for (const c of choices) {
      while (!e.shouldShowChoices()) e.advance();
      const ch = e.getAvailableChoices().find((x) => x.id === c)!;
      e.choose(c, { paid: isGemChoice(ch) });
    }
    let guard = 0;
    while (!e.isCompleted() && !e.shouldShowChoices()) {
      e.advance();
      if (++guard > 500) throw new Error(`${story.id}: stuck at ${e.getCurrentSceneId()}`);
    }
    if (e.isCompleted()) {
      endings.add(e.getEndingSummary()!.endingId);
      return;
    }
    const key = JSON.stringify([e.getCurrentSceneId(), e.getStats()]);
    if (seen.has(key)) return;
    seen.add(key);
    for (const ch of e.getAvailableChoices()) {
      if (!e.meetsRequirement(ch)) continue;
      walk([...choices, ch.id], depth + 1);
    }
  };
  walk([], 0);
  return endings;
}

describe.each(BUNDLED_STORIES.map(({ story }) => [story.id, story] as const))('%s', (_id, story) => {
  it('passes validation', () => {
    const { errors } = validateStory(story);
    expect(errors).toEqual([]);
  });

  it('every ending can be reached by actually playing', () => {
    const reached = endingsReachable(story);
    expect([...reached].sort()).toEqual(Object.keys(story.endings).sort());
  });

  it('has a free path all the way to an ending', () => {
    const e = new StoryEngine(story);
    let guard = 0;
    while (!e.isCompleted()) {
      if (e.shouldShowChoices()) {
        const free = e.getAvailableChoices().find((c) => !c.premium && e.meetsRequirement(c));
        expect(free).toBeDefined();
        e.choose(free!.id);
      } else e.advance();
      if (++guard > 1000) throw new Error('stuck');
    }
  });
});
