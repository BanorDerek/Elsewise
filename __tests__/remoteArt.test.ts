import NetInfo from '@react-native-community/netinfo';
import { FileSystem } from 'react-native-file-access';
import RemoteArtService from '../src/services/RemoteArtService';
import { getBackground, getFace } from '../src/assets';
import type { ArtManifest } from '../src/assets/manifest';

const manifest: ArtManifest = {
  version: 1,
  stories: {
    'blood-of-orisha': {
      updatedAt: '2026-12-20T00:00:00Z',
      totalBytes: 30,
      backgrounds: {
        suya_spot_night: { path: 'stories/blood-of-orisha/backgrounds/suya_spot_night.aaaa.webp', bytes: 10 },
        brand_new_place: { path: 'stories/blood-of-orisha/backgrounds/brand_new_place.bbbb.webp', bytes: 10 },
      },
      faces: {
        'amaka/red_gown': { normal: { path: 'stories/blood-of-orisha/characters/amaka/red_gown/normal.cccc.webp', bytes: 10, cutout: true } },
      },
    },
  },
};

const files = (FileSystem as unknown as { __files: Map<string, string> }).__files;

beforeEach(() => {
  RemoteArtService._reset();
  files.clear();
  (NetInfo.fetch as jest.Mock).mockResolvedValue({ isConnected: true, type: 'cellular' });
  global.fetch = jest.fn(async () => ({ ok: true, json: async () => manifest })) as unknown as typeof fetch;
});

test('without the art list, bundled art is used', () => {
  const bg = getBackground('blood-of-orisha', 'brand_new_place');
  expect(bg.missing).toBe(true);
});

test('online: art comes from the art server, then from the saved copy', async () => {
  await RemoteArtService.initialize();
  const first = getBackground('blood-of-orisha', 'brand_new_place');
  expect(first.missing).toBe(false);
  expect(first.source).toEqual({ uri: 'https://assets.banorinc.com/stories/blood-of-orisha/backgrounds/brand_new_place.bbbb.webp' });

  await RemoteArtService.downloadStory('blood-of-orisha');
  const saved = getBackground('blood-of-orisha', 'brand_new_place');
  expect(saved.source).toEqual({ uri: 'file:///cache/storyloom-art/stories__blood-of-orisha__backgrounds__brand_new_place.bbbb.webp' });
});

test('outfit faces and cut-outs come from the art list', async () => {
  await RemoteArtService.initialize();
  const face = getFace('blood-of-orisha', 'amaka', 'normal', 'red_gown');
  expect(face?.missing).toBe(false);
  expect(face?.cutout).toBe(true);
  // An expression with no art falls back to the outfit's normal face.
  expect(getFace('blood-of-orisha', 'amaka', 'angry', 'red_gown')?.missing).toBe(true);
});

test('offline and not saved: falls back to the bundled art', async () => {
  (NetInfo.fetch as jest.Mock).mockResolvedValue({ isConnected: false });
  await RemoteArtService.initialize();
  expect(getBackground('blood-of-orisha', 'brand_new_place').missing).toBe(true);
});

test('downloadStory reports progress and skips saved files', async () => {
  await RemoteArtService.initialize();
  const seen: number[] = [];
  const done = await RemoteArtService.downloadStory('blood-of-orisha', (p) => seen.push(p.done));
  expect(done).toEqual({ done: 3, total: 3 });
  expect(seen[seen.length - 1]).toBe(3);
  const fetches = (FileSystem.fetch as jest.Mock).mock.calls.length;
  await RemoteArtService.downloadStory('blood-of-orisha');
  expect((FileSystem.fetch as jest.Mock).mock.calls.length).toBe(fetches);
  await RemoteArtService.clearSaved();
  expect(await RemoteArtService.savedBytes()).toBe(0);
});
