import {
  StoryEngine,
  SAVE_KEY_PREFIX,
  FINISHED_KEY_PREFIX,
} from '../src/engine/StoryEngine';
import { STORIES_BY_ID } from '../src/stories/all';

const part2 = STORIES_BY_ID['owambe-season-2'];

function storageWith(saves: Record<string, object>) {
  const data: Record<string, string> = {};
  for (const [id, save] of Object.entries(saves))
    data[SAVE_KEY_PREFIX + id] = JSON.stringify(save);
  return {
    getItem: async (k: string) => data[k] ?? null,
    setItem: async (k: string, v: string) => {
      data[k] = v;
    },
    removeItem: async (k: string) => {
      delete data[k];
    },
  };
}

describe('Owambe Season, Part 2 carries Part 1 over', () => {
  it('reads a finished Part 1 save: Kelechi, Mummy invested', async () => {
    const storage = storageWith({
      'owambe-season': {
        storyId: 'owambe-season',
        currentSceneId: 'ow6_end_kelechi',
        completed: true,
        stats: { business: 1, romanceKelechi: 9, reputation: 4, composure: 2 },
      },
    });
    const e = await StoryEngine.load(part2, storage);
    const s = e.getState().stats;
    expect(s.carried).toBe(1);
    expect(s.office).toBe(1);
    expect(s.partner).toBe(1);
    expect(s.heart).toBe(1);
    expect(s.romanceKelechi).toBe(6); // capped
    // Restarting keeps what was carried over.
    e.restart();
    expect(e.getState().stats.heart).toBe(1);
  });

  it('reads a Damola ending where Ada stayed independent', async () => {
    const storage = storageWith({
      'owambe-season': {
        storyId: 'owambe-season',
        currentSceneId: 'ow6_end_damola',
        completed: true,
        stats: { business: 2 },
      },
    });
    const s = (await StoryEngine.load(part2, storage)).getState().stats;
    expect(s.office).toBe(2);
    expect(s.partner).toBe(1);
    expect(s.heart).toBe(2);
  });

  it('asks instead when Part 1 was never finished', async () => {
    const storage = storageWith({
      'owambe-season': {
        storyId: 'owambe-season',
        currentSceneId: 'ow3_title',
        completed: false,
        stats: {},
      },
    });
    const e = await StoryEngine.load(part2, storage);
    expect(e.getState().stats.carried ?? 0).toBe(0);
    // Title card, then the route scene sends them to the recap.
    while (!e.shouldShowChoices()) {
      if (e.needsPovIntro()) e.acknowledgePov();
      else e.advance();
    }
    expect(e.getCurrentSceneId()).toBe('dd1_recap1');
  });

  it('remembers a finished Part 1 even after it is replayed', async () => {
    const storage = storageWith({});
    await storage.setItem(
      FINISHED_KEY_PREFIX + 'owambe-season',
      JSON.stringify({ stats: { business: 2 }, endingScene: 'ow6_end_boss' }),
    );
    // Part 1's own save is back at the start (the reader replayed it).
    await storage.setItem(
      SAVE_KEY_PREFIX + 'owambe-season',
      JSON.stringify({
        storyId: 'owambe-season',
        currentSceneId: 'ow_title',
        completed: false,
        stats: {},
      }),
    );
    const s = (await StoryEngine.load(part2, storage)).getState().stats;
    expect(s.carried).toBe(1);
    expect(s.heart).toBe(3);
    expect(s.office).toBe(2);
  });

  it('picks Part 1 up on restart if Part 2 was started first', async () => {
    const storage = storageWith({});
    const e = await StoryEngine.load(part2, storage);
    expect(e.getState().stats.carried ?? 0).toBe(0);
    // The reader goes back and finishes Part 1...
    await storage.setItem(
      FINISHED_KEY_PREFIX + 'owambe-season',
      JSON.stringify({ stats: { business: 1 }, endingScene: 'ow6_end_damola' }),
    );
    // ...then restarts Part 2.
    e.restart();
    expect(await e.applyCarryOver()).toBe(true);
    expect(e.getState().stats.heart).toBe(2);
    expect(e.getState().stats.office).toBe(1);
  });

  it('asks when Part 1 is finished again after Part 2 is under way', async () => {
    const storage = storageWith({});
    await storage.setItem(
      FINISHED_KEY_PREFIX + 'owambe-season',
      JSON.stringify({
        stats: { business: 1 },
        endingScene: 'ow6_end_kelechi',
        finishedAt: '2026-12-01T00:00:00Z',
      }),
    );
    const e = await StoryEngine.load(part2, storage);
    expect(e.getState().stats.heart).toBe(1);
    expect(await e.checkEarlierStory()).toBe('none');

    // Play into Part 2 until a choice is made.
    while (!e.shouldShowChoices())
      e.needsPovIntro() ? e.acknowledgePov() : e.advance();
    e.choose(e.getAvailableChoices()[0].id);

    // Part 1 replayed and finished with Damola.
    await storage.setItem(
      FINISHED_KEY_PREFIX + 'owambe-season',
      JSON.stringify({
        stats: { business: 2 },
        endingScene: 'ow6_end_damola',
        finishedAt: '2026-12-20T00:00:00Z',
      }),
    );
    expect(await e.checkEarlierStory()).toBe('ask');

    // Keep my progress: nothing changes, and the newer finish is thrown away.
    await e.declineEarlierUpdate();
    expect(e.getState().stats.heart).toBe(1);
    expect(await e.checkEarlierStory()).toBe('none');
  });

  it('starts again with the new Part 1 choices when the reader agrees', async () => {
    const storage = storageWith({});
    await storage.setItem(
      FINISHED_KEY_PREFIX + 'owambe-season',
      JSON.stringify({
        stats: { business: 1 },
        endingScene: 'ow6_end_kelechi',
        finishedAt: 'a',
      }),
    );
    const e = await StoryEngine.load(part2, storage);
    while (!e.shouldShowChoices())
      e.needsPovIntro() ? e.acknowledgePov() : e.advance();
    e.choose(e.getAvailableChoices()[0].id);
    await storage.setItem(
      FINISHED_KEY_PREFIX + 'owambe-season',
      JSON.stringify({
        stats: { business: 2 },
        endingScene: 'ow6_end_damola',
        finishedAt: 'b',
      }),
    );
    expect(await e.checkEarlierStory()).toBe('ask');
    await e.acceptEarlierUpdate();
    expect(e.getState().stats.heart).toBe(2);
    expect(e.getState().choicesMade).toEqual([]);
    expect(e.getCurrentSceneId()).toBe('dd1_title');
  });

  it('does not ask when Part 1 is finished again with the same choices', async () => {
    const storage = storageWith({});
    const same = { stats: { business: 1, romanceKelechi: 9 }, endingScene: 'ow6_end_kelechi' };
    await storage.setItem(FINISHED_KEY_PREFIX + 'owambe-season', JSON.stringify({ ...same, finishedAt: 'first' }));
    const e = await StoryEngine.load(part2, storage);
    while (!e.shouldShowChoices()) e.needsPovIntro() ? e.acknowledgePov() : e.advance();
    e.choose(e.getAvailableChoices()[0].id);
    const scene = e.getCurrentSceneId();
    await storage.setItem(FINISHED_KEY_PREFIX + 'owambe-season', JSON.stringify({ ...same, finishedAt: 'second' }));
    expect(await e.checkEarlierStory()).toBe('none');
    expect(e.getCurrentSceneId()).toBe(scene);
    expect(await e.checkEarlierStory()).toBe('none');
  });
});
