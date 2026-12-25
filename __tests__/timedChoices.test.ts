import { validateStory } from '../src/engine/validateStory';
import { STORIES_BY_ID } from '../src/stories/all';

const STORIES = Object.values(STORIES_BY_ID);
import { Story } from '../src/engine/types';

describe('timed choices', () => {
  it('every timed scene in the stories is valid', () => {
    const timed = STORIES.flatMap(s =>
      Object.values(s.scenes).filter(sc => sc.timer),
    );
    expect(timed.length).toBeGreaterThan(0);
    for (const s of STORIES) expect(validateStory(s).errors).toEqual([]);
  });

  it('every timed scene has a free choice to fall back on', () => {
    for (const story of STORIES)
      for (const sc of Object.values(story.scenes))
        if (sc.timer) {
          const free = (sc.choices ?? []).filter(
            c => !c.premium && !c.statRequirement && !c.statCost,
          );
          expect(free.length).toBeGreaterThan(0);
        }
  });

  it('rejects a timer with only gem choices', () => {
    const story = STORIES[0];
    const first = Object.values(story.scenes).find(sc => sc.choices?.length)!;
    const broken: Story = {
      ...story,
      scenes: {
        ...story.scenes,
        [first.id]: {
          ...first,
          timer: 10,
          choices: first.choices!.map(c => ({
            ...c,
            premium: true,
            gemCost: 10,
          })),
        },
      },
    };
    expect(validateStory(broken).errors.join('\n')).toMatch(/no free choice/);
  });
});
