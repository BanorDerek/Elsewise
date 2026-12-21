import { BUNDLED_STORIES } from '../src/stories';
import { artUsedBy } from '../src/engine/validateStory';
import { STORY_SOUND, resolveSound } from '../src/sound';

describe('story sound maps', () => {
  for (const [storyId, sound] of Object.entries(STORY_SOUND)) {
    const story = BUNDLED_STORIES.find(s => s.story.id === storyId)?.story;

    it(`${storyId}: belongs to a real story`, () => {
      expect(story).toBeDefined();
    });

    it(`${storyId}: every background has music and ambience set`, () => {
      const used = artUsedBy(story!).backgrounds;
      expect(used.filter(bg => !(bg in sound.musicByBackground))).toEqual([]);
      expect(used.filter(bg => !(bg in sound.ambienceByBackground))).toEqual(
        [],
      );
    });

    it(`${storyId}: every key points at a real track`, () => {
      const music = [
        ...Object.values(sound.musicByBackground),
        ...Object.values(sound.musicByScene ?? {}),
        sound.defaultMusic,
      ];
      const amb = [
        ...Object.values(sound.ambienceByBackground),
        ...Object.values(sound.ambienceByScene ?? {}),
      ];
      expect(music.filter(k => k && !sound.music[k])).toEqual([]);
      expect(amb.filter(k => k && !sound.ambience[k])).toEqual([]);
      for (const id of Object.keys(sound.musicByScene ?? {}))
        expect(story!.scenes[id]).toBeDefined();
    });
  }
});

test('reaction lines follow the scene they came from', () => {
  const sound = STORY_SOUND['owambe-season'];
  expect(resolveSound(sound, 'ow6_end_boss', 'ceremony_night_carpark')).toEqual(
    { music: 'triumph', ambience: 'night_lagoon' },
  );
  expect(resolveSound(sound, 'ow_suya__keep_light', 'suya_shop_night')).toEqual(
    { music: 'romance', ambience: 'street_night' },
  );
  expect(
    resolveSound(sound, 'ow6_storm__indoors', 'wedding_setup_inside'),
  ).toEqual({ music: 'tension', ambience: 'rain_inside' });
  expect(resolveSound(undefined, 'x', 'y')).toEqual({
    music: null,
    ambience: null,
  });
});
