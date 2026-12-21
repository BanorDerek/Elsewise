import { StoryEngine, PremiumChoiceNotPaidError, OutfitNotPaidError, SaveStorage, SAVE_KEY_PREFIX } from '../src/engine/StoryEngine';
import { validateStory } from '../src/engine/validateStory';
import { conditionPasses } from '../src/engine/conditions';
import { branch, choice, defineStory, gemChoice, is, atLeast, n, outfit, powerChoice, say, scene, wardrobe } from '../src/stories/dsl';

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
    estimatedPlayTime: 1,
    protagonist: 'hero',
    chapters: [{ number: 1, title: 'One', startSceneId: 'a' }],
    stats: [
      { id: 'trust', label: 'Trust', color: '#fff', icon: 'heart', hud: true },
      { id: 'path', label: 'Path', color: '#fff', icon: 'mask', hidden: true },
    ],
    characters: { hero: { id: 'hero', name: 'Hero', playable: true, intro: 'You are the hero.' } },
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

const twoChapters = defineStory(
  {
    id: 'two-chapters',
    title: 'Two',
    tagline: 't',
    synopsis: 's',
    genre: [],
    coverImage: 'bg',
    estimatedPlayTime: 1,
    protagonist: 'hero',
    chapters: [
      { number: 1, title: 'One', startSceneId: 'a' },
      { number: 2, title: 'Two', startSceneId: 'b' },
    ],
    stats: [{ id: 'trust', label: 'Trust', color: '#fff', icon: 'heart', hud: true }],
    characters: {
      hero: { id: 'hero', name: 'Hero', playable: true, intro: 'You are the hero.' },
      sidekick: { id: 'sidekick', name: 'Sidekick', playable: true, intro: 'You are the sidekick.' },
    },
    endings: { done: { id: 'done', title: 'Done', description: 'd' } },
    unlocks: [],
  },
  {
    1: [
      scene('a', 'bg', [n('chapter one')], [choice('go', 'Go', 'a2', { effects: { trust: 1 } })]),
      scene('a2', 'bg', [n('end of one')], { chapterEnd: 'b' }),
    ],
    2: [
      scene('b', 'bg', [n('chapter two, sidekick')], 'b2', { pov: 'sidekick' }),
      scene('b2', 'bg', [n('hero again')], 'b3', { pov: 'hero' }),
      scene('b3', 'bg', [n('fin')], { ending: 'done' }),
    ],
  },
);

describe('chapters and viewpoints', () => {
  it('announces the protagonist first, then each switch', () => {
    const e = new StoryEngine(twoChapters);
    expect(e.needsPovIntro()).toBe(true);
    expect(e.isPovSwitch()).toBe(false);
    expect(e.getPov()?.id).toBe('hero');
    e.acknowledgePov();
    expect(e.needsPovIntro()).toBe(false);

    e.choose('go');
    e.advance();
    expect(e.isChapterBreak()).toBe(true);
    expect(e.needsPovIntro()).toBe(false);
    const summary = e.getChapterSummary();
    expect(summary?.chapter.number).toBe(1);
    expect(summary?.next?.number).toBe(2);
    expect(e.canGoBack()).toBe(false);

    e.continueToNextChapter();
    expect(e.isChapterBreak()).toBe(false);
    expect(e.getChapter().number).toBe(2);
    expect(e.getPov()?.id).toBe('sidekick');
    expect(e.needsPovIntro()).toBe(true);
    expect(e.isPovSwitch()).toBe(true);
    e.acknowledgePov();
    expect(e.canGoBack()).toBe(false);

    e.advance();
    expect(e.getPov()?.id).toBe('hero');
    expect(e.needsPovIntro()).toBe(true);
  });

  it('stamps each scene with its chapter', () => {
    expect(twoChapters.scenes.a2.chapter).toBe(1);
    expect(twoChapters.scenes.b.chapter).toBe(2);
    expect(twoChapters.scenes.a2.chapterEnd).toBe(true);
    expect(twoChapters.scenes.a2.nextSceneId).toBe('b');
  });

  it('replays a finished chapter, resets what came after, and locks later chapters', () => {
    const e = new StoryEngine(twoChapters);
    e.acknowledgePov();
    expect(e.getChapterProgress().map((c) => c.status)).toEqual(['current', 'locked']);

    e.choose('go');
    expect(e.getStats().trust).toBe(1);
    e.advance();
    expect(e.getChapterProgress().map((c) => c.status)).toEqual(['done', 'next']);
    e.continueToNextChapter();
    expect(e.getChapterProgress().map((c) => c.status)).toEqual(['done', 'current']);
    expect(e.canReplayChapter(2)).toBe(true);

    // Replaying chapter 1 restores its starting stats and locks chapter 2 again.
    e.replayChapter(1);
    expect(e.getCurrentSceneId()).toBe('a');
    expect(e.getStats().trust).toBe(0);
    expect(e.needsPovIntro()).toBe(true);
    expect(e.getChapterProgress().map((c) => c.status)).toEqual(['current', 'locked']);
    expect(e.canReplayChapter(2)).toBe(false);
    expect(() => e.replayChapter(2)).toThrow();

    // Playing through again unlocks chapter 2.
    e.acknowledgePov();
    e.choose('go');
    e.advance();
    e.continueToNextChapter();
    expect(e.canReplayChapter(2)).toBe(true);
  });

  it('replays the current chapter from its start, keeping earlier choices', () => {
    const e = new StoryEngine(twoChapters);
    e.choose('go');
    e.advance();
    e.continueToNextChapter();
    e.advance();
    expect(e.getCurrentSceneId()).toBe('b2');
    e.replayChapter(2);
    expect(e.getCurrentSceneId()).toBe('b');
    expect(e.getStats().trust).toBe(1);
    expect(e.getPov()?.id).toBe('sidekick');
  });

  it('marks every reached chapter done once the story is finished', () => {
    const e = new StoryEngine(twoChapters);
    e.choose('go');
    e.advance();
    e.continueToNextChapter();
    e.advance();
    e.advance();
    expect(e.isCompleted()).toBe(true);
    expect(e.getChapterProgress().map((c) => c.status)).toEqual(['done', 'done']);
    e.replayChapter(2);
    expect(e.isCompleted()).toBe(false);
  });
});

const dressUp = defineStory(
  {
    id: 'dress-up',
    title: 'Dress',
    tagline: 't',
    synopsis: 's',
    genre: [],
    coverImage: 'bg',
    estimatedPlayTime: 1,
    protagonist: 'hero',
    chapters: [
      { number: 1, title: 'One', startSceneId: 'a' },
      { number: 2, title: 'Two', startSceneId: 'c' },
    ],
    stats: [{ id: 'charm', label: 'Charm', color: '#fff', icon: 'star', hud: true }],
    characters: {
      hero: {
        id: 'hero',
        name: 'Hero',
        playable: true,
        intro: 'You.',
        outfits: { plain: { id: 'plain', name: 'Plain' }, gold: { id: 'gold', name: 'Gold' }, disguise: { id: 'disguise', name: 'Disguise' } },
      },
      pal: { id: 'pal', name: 'Pal', outfits: { uniform: { id: 'uniform', name: 'Uniform' } } },
    },
    endings: { done: { id: 'done', title: 'Done', description: 'd' } },
    unlocks: [],
  },
  {
    1: [
      wardrobe('a', 'bg', [n('pick')], { character: 'hero', prompt: 'Wear?', options: [outfit('plain'), outfit('gold', 20, { effects: { charm: 2 } })] }, 'b'),
      scene('b', 'bg', [n('party')], 'b2', { wear: { pal: 'uniform' } }),
      scene('b2', 'bg', [n('after')], { chapterEnd: 'c' }),
    ],
    2: [
      scene('c', 'bg', [n('next day')], 'd', { change: { hero: 'disguise' } }),
      scene('d', 'bg', [n('still disguised')], { ending: 'done' }),
    ],
  },
);

describe('outfits', () => {
  it('waits for an outfit at a wardrobe, and gem outfits need paying', () => {
    const e = new StoryEngine(dressUp);
    expect(e.isWardrobeOpen()).toBe(true);
    e.advance();
    expect(e.getCurrentSceneId()).toBe('a');
    expect(() => e.chooseOutfit('gold')).toThrow(OutfitNotPaidError);
    e.chooseOutfit('gold', { paid: true, boughtNow: true });
    expect(e.getCurrentSceneId()).toBe('b');
    expect(e.getStats().charm).toBe(2);
    expect(e.getOutfit('hero')).toBe('gold');
  });

  it('scene outfits last one scene; picked outfits last the chapter; changes last until the chapter ends', () => {
    const e = new StoryEngine(dressUp);
    e.chooseOutfit('plain');
    expect(e.getOutfit('pal')).toBe('uniform');
    e.advance();
    expect(e.getCurrentSceneId()).toBe('b2');
    expect(e.getOutfit('pal')).toBeUndefined();
    expect(e.getOutfit('hero')).toBe('plain');
    e.advance();
    e.continueToNextChapter();
    expect(e.getOutfit('hero')).toBe('disguise');
    e.advance();
    expect(e.getOutfit('hero')).toBe('disguise');
  });

  it('going Back out of a scene with a change restores the earlier outfit', () => {
    const changing = defineStory(
      { ...dressUp, id: 'changing', chapters: [{ number: 1, title: 'One', startSceneId: 'x' }] },
      {
        1: [
          scene('x', 'bg', [say('pal', 'happy', 'In my uniform')], 'y', { change: { pal: 'uniform' } }),
          scene('y', 'bg', [say('pal', 'happy', 'Changed for the party')], 'z', { change: { pal: 'gala' } }),
          scene('z', 'bg', [n('end')], { ending: 'done' }),
        ],
      },
    );
    const e = new StoryEngine(changing);
    expect(e.getOutfit('pal')).toBe('uniform');
    e.advance();
    expect(e.getCurrentSceneId()).toBe('y');
    expect(e.getOutfit('pal')).toBe('gala');
    e.goBack();
    expect(e.getCurrentSceneId()).toBe('x');
    expect(e.getOutfit('pal')).toBe('uniform');
  });

  it('counts gems spent on outfits in the summary', () => {
    const e = new StoryEngine(dressUp);
    e.chooseOutfit('gold', { paid: true, boughtNow: true });
    e.advance();
    e.advance();
    e.continueToNextChapter();
    e.advance();
    expect(e.getEndingSummary()?.gemsSpent).toBe(20);
  });

  it('rejects wardrobes without a free option', () => {
    const bad = { ...dressUp, scenes: { ...dressUp.scenes, a: { ...dressUp.scenes.a, wardrobe: { character: 'hero', prompt: 'x', options: [outfit('gold', 20)] } } } };
    expect(validateStory(bad).errors.join(' ')).toMatch(/at least one free outfit/);
  });
});


describe('power moves (statCost)', () => {
  const powerStory = defineStory(
    {
      id: 'power-story',
      title: 'Power',
      tagline: 't',
      synopsis: 's',
      genre: [],
      coverImage: 'bg',
      estimatedPlayTime: 1,
      protagonist: 'hero',
      chapters: [{ number: 1, title: 'One', startSceneId: 'start' }],
      stats: [{ id: 'power', label: 'Power', color: '#FFB547', icon: 'bond', hud: true }],
      characters: { hero: { id: 'hero', name: 'Hero', playable: true, intro: 'You.' } },
      endings: { end: { id: 'end', title: 'End', description: 'd' } },
    },
    [
      scene('start', 'bg', [n('train')], [choice('train', 'Train', 'fight', { effects: { power: 3 } }), choice('rest', 'Rest', 'fight')]),
      scene('fight', 'bg', [n('fight')], [
        powerChoice('blast', 'Blast', 'won', 'power', 2),
        choice('shield', 'Shield', 'won'),
      ]),
      scene('won', 'bg', [n('won')], { ending: 'end' }),
    ],
  );

  const play = (first: string) => {
    const e = new StoryEngine(powerStory, null, memoryStorage());
    e.acknowledgePov();
    e.choose(first);
    return e;
  };

  it('validates', () => {
    expect(validateStory(powerStory).errors).toEqual([]);
  });

  it('uses up the stat when picked', () => {
    const e = play('train');
    expect(e.meetsRequirement(e.getAvailableChoices()[0])).toBe(true);
    e.choose('blast');
    expect(e.getStats().power).toBe(1);
  });

  it('is locked without enough', () => {
    const e = play('rest');
    expect(e.meetsRequirement(e.getAvailableChoices()[0])).toBe(false);
    expect(() => e.choose('blast')).toThrow(/locked/);
    e.choose('shield');
    expect(e.getCurrentSceneId()).toBe('won');
  });

  it('a scene with only power moves is rejected', () => {
    const bad = { ...powerStory, scenes: { ...powerStory.scenes, fight: { ...powerStory.scenes.fight, choices: [powerStory.scenes.fight.choices![0]] } } };
    expect(validateStory(bad).errors.join(' ')).toMatch(/no always-available free choice/);
  });
});

describe('ending scenes', () => {
  it('play every line of a multi-line ending', () => {
    const s = defineStory(
      {
        id: 'end-story', title: 'E', tagline: 't', synopsis: 's', genre: [], coverImage: 'bg', estimatedPlayTime: 1,
        protagonist: 'hero', chapters: [{ number: 1, title: 'One', startSceneId: 'start' }], stats: [],
        characters: { hero: { id: 'hero', name: 'Hero', playable: true, intro: 'You.' } },
        endings: { end: { id: 'end', title: 'End', description: 'd' } },
      },
      [scene('start', 'bg', [n('go')], 'fin'), scene('fin', 'bg', [n('one'), n('two'), n('three')], { ending: 'end' })],
    );
    const e = new StoryEngine(s, null, memoryStorage());
    e.acknowledgePov();
    e.advance();
    expect(e.isCompleted()).toBe(true);
    expect(e.getCurrentText()).toBe('one');
    e.advance();
    e.advance();
    expect(e.getCurrentText()).toBe('three');
    expect(e.isOnLastBeat()).toBe(true);
    e.advance();
    expect(e.getCurrentText()).toBe('three');
  });
});

describe('background variants', () => {
  it('picks the scene background from earlier choices', () => {
    const s = defineStory(
      {
        id: 'bg-story', title: 'B', tagline: 't', synopsis: 's', genre: [], coverImage: 'bg', estimatedPlayTime: 1,
        protagonist: 'hero', chapters: [{ number: 1, title: 'One', startSceneId: 'start' }],
        stats: [{ id: 'plan', label: 'Plan', color: '#888', icon: 'mask', hidden: true }],
        characters: { hero: { id: 'hero', name: 'Hero', playable: true, intro: 'You.' } },
        endings: { end: { id: 'end', title: 'End', description: 'd' } },
      },
      [
        scene('start', 'bg', [n('go')], [
          choice('inside', 'Inside', 'wedding', { set: { plan: 1 } }),
          choice('tents', 'Tents', 'wedding', { set: { plan: 2 }, then: [n('Calling tent companies.')] }),
        ]),
        scene('wedding', 'hall', [n('vows'), n('rings', { background: 'rings_closeup' })], { ending: 'end' }, {
          backgroundVariants: [{ condition: is('plan', 2), background: 'lawn_tents' }],
        }),
      ],
    );
    const play = (pick: string) => {
      const e = new StoryEngine(s, null, memoryStorage());
      e.acknowledgePov();
      e.choose(pick);
      return e;
    };
    const inside = play('inside');
    expect(inside.getCurrentBackground()).toBe('hall');
    const tents = play('tents');
    expect(tents.getCurrentBackground()).toBe('bg'); // the reaction lines stay where the choice was made
    tents.advance();
    expect(tents.getCurrentBackground()).toBe('lawn_tents');
    tents.advance();
    expect(tents.getCurrentBackground()).toBe('rings_closeup');
    expect(validateStory(s).errors).toEqual([]);
  });
});
