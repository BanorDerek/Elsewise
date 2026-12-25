// A pretend Elsewise backend for tests: the catalog, story downloads (as JSON,
// exactly as the server sends them), gem unlocks and sign-in.
import NetInfo from '@react-native-community/netinfo';
import { ALL_STORIES } from '../../src/stories/all';
import { STORY_SOUND } from '../../src/sound';

export const PAID = 'owambe-season-2';

export function startFakeServer(opts: { gems?: number } = {}) {
  let gems = opts.gems ?? 100;
  let online = true;
  const owned = new Set<string>();
  const hidden = new Set<string>();
  const versions: Record<string, number> = {};
  const group = (id: string) =>
    id === 'owambe-season' ? 'builtin' : id === PAID ? 'paid' : 'free';
  const calls: string[] = [];

  (NetInfo.fetch as jest.Mock).mockImplementation(async () => ({
    isConnected: online,
    isInternetReachable: online,
  }));
  global.fetch = jest.fn(async (url: string, init?: RequestInit) => {
    if (!online) throw new Error('offline');
    const path = String(url).replace(/^.*\/api/, '');
    calls.push(`${init?.method ?? 'GET'} ${path}`);
    const reply = (status: number, body: unknown) => ({
      ok: status < 400,
      status,
      json: async () => body,
    });
    if (path === '/auth/device')
      return reply(200, {
        success: true,
        data: { token: 't', user: { gems } },
      });
    if (path === '/catalog') {
      return reply(200, {
        success: true,
        data: {
          stories: ALL_STORIES.filter(({ story }) => !hidden.has(story.id)).map(
            ({ story }, i) => ({
              id: story.id,
              title: story.title,
              tagline: story.tagline,
              synopsis: story.synopsis,
              coverImage: story.coverImage,
              group: group(story.id),
              gemPrice: group(story.id) === 'paid' ? 150 : null,
              productId: null,
              version: versions[story.id] ?? 1,
              sizeBytes: 1000,
              chapters: story.chapters.length,
              estimatedPlayTime: story.estimatedPlayTime,
              genre: story.genre,
              matureContent: false,
              featured: i === 0,
              sortOrder: i,
              continuesFrom: null,
              minEngine: 1,
              owned: group(story.id) !== 'paid' || owned.has(story.id),
            }),
          ),
        },
      });
    }
    const content = /^\/catalog\/([a-z0-9-]+)\/content$/.exec(path);
    if (content) {
      const id = content[1];
      if (hidden.has(id))
        return reply(404, {
          success: false,
          error: { message: 'Story not found' },
        });
      if (group(id) === 'paid' && !owned.has(id))
        return reply(403, {
          success: false,
          error: { message: 'Unlock this story first' },
        });
      const story = ALL_STORIES.find(s => s.story.id === id)!.story;
      // What really travels: plain JSON, no functions.
      const sent = JSON.parse(
        JSON.stringify({ ...story, sound: STORY_SOUND[id], engine: 1 }),
      );
      return reply(200, {
        success: true,
        data: { version: versions[id] ?? 1, story: sent },
      });
    }
    const unlock = /^\/catalog\/([a-z0-9-]+)\/unlock$/.exec(path);
    if (unlock) {
      if (gems < 150)
        return reply(400, {
          success: false,
          error: { message: 'Not enough gems', code: 'insufficient_gems' },
        });
      if (!owned.has(unlock[1])) gems -= 150;
      owned.add(unlock[1]);
      return reply(200, {
        success: true,
        data: { owned: true, newBalance: gems },
      });
    }
    return reply(404, { success: false, error: { message: 'Not found' } });
  }) as unknown as typeof fetch;

  return {
    calls,
    setGems: (n: number) => (gems = n),
    setOnline: (v: boolean) => (online = v),
    hide: (id: string) => hidden.add(id),
    show: (id: string) => hidden.delete(id),
    bump: (id: string) => (versions[id] = (versions[id] ?? 1) + 1),
  };
}
