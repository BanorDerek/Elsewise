import { StoryEngine, SAVE_KEY_PREFIX } from '../src/engine/StoryEngine';
import { STORIES_BY_ID } from '../src/stories';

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

describe('Owambe Season 2 carries Part 1 over', () => {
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
});
