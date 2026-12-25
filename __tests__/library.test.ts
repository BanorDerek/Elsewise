// The library: built-in, free and paid stories, downloads, unlocking, updates.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StoryStorageService } from '../src/services/StoryStorageService';
import { PAID, startFakeServer } from './helpers/fakeServer';

// A fresh install each test: new library, empty phone storage.
function freshApp() {
  void AsyncStorage.clear();
  const library = new StoryStorageService();
  const server = startFakeServer();
  return { library, server };
}

describe('library', () => {
  it('first launch offline: the built-in story is there and plays', async () => {
    const { library, server } = freshApp();
    server.setOnline(false);
    await library.initialize();
    const ids = library.getAllMetadata().map(m => m.id);
    expect(ids).toEqual(['owambe-season']);
    expect(await library.action('owambe-season')).toEqual({ kind: 'play' });
    expect(library.getLoadedStory('owambe-season')?.title).toBeTruthy();
  });

  it('online: lists every story, free ones download, paid ones need unlocking', async () => {
    const { library } = freshApp();
    await library.initialize();
    expect(library.getAllMetadata().length).toBe(7);
    expect(await library.action('neon-lagoon')).toEqual({
      kind: 'download',
      size: 1000,
    });
    expect(await library.action(PAID)).toEqual({
      kind: 'unlock',
      gemPrice: 150,
      productId: null,
    });

    expect(await library.download('neon-lagoon')).toEqual({ ok: true });
    expect(await library.action('neon-lagoon')).toEqual({ kind: 'play' });
    expect(library.getMetadata('neon-lagoon')?.isDownloaded).toBe(true);
  });

  it('unlocking with gems: refused when short, then charged once and downloadable', async () => {
    const { library, server } = freshApp();
    await library.initialize();
    const short = await library.unlockWithGems(PAID);
    expect(short).toEqual({
      ok: false,
      message: "You don't have enough gems yet.",
    });
    server.setGems(200);
    expect(await library.unlockWithGems(PAID)).toEqual({ ok: true });
    expect(library.getMetadata(PAID)?.owned).toBe(true);
    expect(await library.download(PAID)).toEqual({ ok: true });
    expect(library.getLoadedStory(PAID)?.continues?.carry.heart).toBeTruthy();
  });

  it('a downloaded story keeps playing offline after the app restarts', async () => {
    let { library, server } = freshApp();
    await library.initialize();
    await library.download('the-bronze-job');
    // Restart: a new library, same phone storage, no internet.
    library = new StoryStorageService();
    server.setOnline(false);
    await library.initialize();
    expect(await library.action('the-bronze-job')).toEqual({ kind: 'play' });
    expect(library.getAllMetadata().some(m => m.id === 'neon-lagoon')).toBe(
      true,
    ); // the remembered list
    expect(await library.action('neon-lagoon')).toEqual({ kind: 'offline' });
  });

  it('a newer version on the server replaces the saved one', async () => {
    const { library, server } = freshApp();
    await library.initialize();
    await library.download('neon-lagoon');
    expect(library.getMetadata('neon-lagoon')?.downloadedVersion).toBe(1);
    server.bump('neon-lagoon');
    await library.refresh();
    await new Promise(r => setTimeout(r, 0));
    await new Promise(r => setTimeout(r, 0));
    expect(library.getMetadata('neon-lagoon')?.downloadedVersion).toBe(2);
  });

  it('a story you hide disappears, even on phones that downloaded it', async () => {
    let { library, server } = freshApp();
    await library.initialize();
    await library.download('neon-lagoon');
    server.hide('neon-lagoon');
    server.hide('the-bronze-job');
    await library.refresh();
    const ids = () => library.getAllMetadata().map(m => m.id);
    expect(ids()).not.toContain('neon-lagoon');
    expect(ids()).not.toContain('the-bronze-job');
    expect(library.getLoadedStory('neon-lagoon')).toBeNull();
    expect(await library.download('the-bronze-job')).not.toEqual({ ok: true });
    // Still hidden after a restart with no internet.
    library = new StoryStorageService();
    server.setOnline(false);
    await library.initialize();
    expect(ids()).not.toContain('neon-lagoon');
    expect(library.getLoadedStory('neon-lagoon')).toBeNull();
    // Shown again: back, and still downloaded.
    server.setOnline(true);
    server.show('neon-lagoon');
    await library.refresh();
    expect(await library.action('neon-lagoon')).toEqual({ kind: 'play' });
  });

  it('removing a download frees it but keeps the built-in story', async () => {
    const { library } = freshApp();
    await library.initialize();
    await library.download('neon-lagoon');
    await library.remove('neon-lagoon');
    expect(library.getLoadedStory('neon-lagoon')).toBeNull();
    expect(await library.action('neon-lagoon')).toEqual({
      kind: 'download',
      size: 1000,
    });
    await library.remove('owambe-season');
    expect(library.getLoadedStory('owambe-season')).not.toBeNull();
  });
});

it('builtin.json (whose art is bundled) matches the built-in stories', () => {
  const { BUILTIN_STORIES } = require('../src/stories');
  expect(require('../src/stories/builtin.json')).toEqual(
    BUILTIN_STORIES.map((s: { id: string }) => s.id),
  );
});
