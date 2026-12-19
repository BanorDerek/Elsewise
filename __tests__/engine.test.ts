import { StoryEngine, PremiumChoiceNotPaidError, SaveStorage, SAVE_KEY_PREFIX } from '../src/engine/StoryEngine';
import { conditionPasses } from '../src/engine/conditions';
import { branch, choice, defineStory, gemChoice, is, atLeast, n, say, scene } from '../src/stories/dsl';

function memoryStorage(): SaveStorage & { data: Record<string, string> } {
  const data: Record<string, string> = {};
  return {
    data,
    getItem: async (k) => data[k] ?? null,
    setItem: async (k, v) => {
      data[k] = v;
    },
    removeItem: async (k) => {
      delete data[k];
    },
  };
}

const story = defineStory(
  {
    id: 'test-story',
    title: 'Test',
    tagline: 't',
    synopsis: 's',
    genre: [],
    coverImage: 'bg',
    chapter: { number: 1, title: 'One' },
    estimatedPlayTime: 1,
    startSceneId: 'a',
    stats: [
      { id: 'trust', label: 'Trust', color: '#fff', icon: 'heart', hud: true },
      { id: 'path', label: 'Path', color: '#fff', icon: 'mask', hidden: true },
    ],
    characters: { hero: { id: 'hero', name: 'Hero' } },
    endings: {
      good: { id: 'good', title: 'Good', description: 'default', variants: [{ condition: is('path', 2), text: 'took the gem path' }] },
    },
    unlocks: [{ id: 'trusted', name: 'Trusted', description: '', condition: atLeast('trust', 2) }],
  },
  [
    scene('a', 'bg', [n('one'), n('only if trust', { condition: atLeast('trust', 1) }), say('hero', 'happy', 'two')], [
      choice('free', 'Free', 'b', { effects: { trust: 2 }, set: { path: 1 } }),
      gemChoice('paid', 'Paid', 'b', 10, { set: { path: 2 } }),
      choice('locked', 'Locked', 'b', { statRequirement: { stat: 'trust', minValue: 5 } }),
    ]),
    scene('b', 'bg2', [n('in b', { variants: [{ condition: is('path', 2), text: 'paid text' }] })], {
      branches: [branch(is('path', 2), 'end')],
      otherwise: 'c',
    }),
    scene('c', 'bg', [n('linear')], 'end'),
    scene('end', 'bg', [n('fin')], { ending: 'good' }),
  ],
);

describe('conditions', () => {
  it('handles all / any / not', () => {
    const stats = { a: 1, b: 5 };
    expect(conditionPasses({ all: [{ stat: 'a', equals: 1 }, { stat: 'b', min: 5 }] }, stats)).toBe(true);
    expect(conditionPasses({ any: [{ stat: 'a', equals: 2 }, { stat: 'b', max: 4 }] }, stats)).toBe(false);
    expect(conditionPasses({ not: { stat: 'missing', min: 1 } }, stats)).toBe(true);
  });
});

describe('StoryEngine', () => {
  it('skips beats whose condition fails and shows choices on the last beat', () => {
    const e = new StoryEngine(story);
    expect(e.getCurrentText()).toBe('one');
    e.advance();
    expect(e.getCurrentBeat().speakerId).toBe('hero');
    expect(e.shouldShowChoices()).toBe(true);
  });

  it('applies effects and set, then auto-routes through branches', () => {
    const e = new StoryEngine(story);
    e.advance();
    e.choose('free');
    expect(e.getStats()).toEqual({ trust: 2, path: 1 });
    expect(e.getCurrentSceneId()).toBe('b');
    e.advance();
    expect(e.getCurrentSceneId()).toBe('c');
  });

  it('refuses an unpaid premium choice and records a paid one', () => {
    const e = new StoryEngine(story);
    e.advance();
    expect(() => e.choose('paid')).toThrow(PremiumChoiceNotPaidError);
    e.choose('paid', { paid: true });
    expect(e.getTotalGemsSpent()).toBe(10);
    expect(e.getCurrentText()).toBe('paid text');
    e.advance(); // branch straight to the ending
    expect(e.isCompleted()).toBe(true);
    const summary = e.getEndingSummary()!;
    expect(summary.description).toBe('took the gem path');
    expect(summary.stats.map((s) => s.def.id)).toEqual(['trust']); // hidden flags stay hidden
    expect(summary.gemsSpent).toBe(10);
  });

  it('refuses a stat-locked choice', () => {
    const e = new StoryEngine(story);
    e.advance();
    expect(() => e.choose('locked')).toThrow(/locked/);
  });

  it('cannot go back across a choice, but can within a linear stretch', () => {
    const e = new StoryEngine(story);
    e.advance();
    e.choose('free');
    expect(e.canGoBack()).toBe(false);
    e.advance(); // b -> c (b is linear)
    expect(e.canGoBack()).toBe(true);
    e.goBack();
    expect(e.getCurrentSceneId()).toBe('b');
  });

  it('reports unlocks from stats', () => {
    const e = new StoryEngine(story);
    e.advance();
    e.choose('free');
    expect(e.getUnlocked().map((u) => u.id)).toEqual(['trusted']);
  });

  it('saves and restores progress, and ignores a save for a missing scene', async () => {
    const storage = memoryStorage();
    const e = await StoryEngine.load(story, storage);
    e.advance();
    e.choose('free');
    await new Promise<void>((r) => setTimeout(r, 0));
    const restored = await StoryEngine.load(story, storage);
    expect(restored.getCurrentSceneId()).toBe('b');
    expect(restored.getStats().trust).toBe(2);

    storage.data[SAVE_KEY_PREFIX + story.id] = JSON.stringify({ storyId: story.id, currentSceneId: 'deleted_scene', history: [] });
    const fresh = await StoryEngine.load(story, storage);
    expect(fresh.getCurrentSceneId()).toBe('a');
  });
});
