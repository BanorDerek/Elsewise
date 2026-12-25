import { ALL_STORIES as BUNDLED_STORIES } from '../src/stories/all';
import { artUsedBy } from '../src/engine/validateStory';
import { STORY_SOUND, resolveSound } from '../src/sound';

describe('story sound maps', () => {
  for (const [storyId, sound] of Object.entries(STORY_SOUND)) {
    const story = BUNDLED_STORIES.find(s => s.story.id === storyId)?.story;

    it(`${storyId}: belongs to a real story`, () => {
      expect(story).toBeDefined();
    });

    it(`${storyId}: every background has music set`, () => {
      const used = artUsedBy(story!).backgrounds;
      expect(used.filter(bg => !(bg in sound.musicByBackground))).toEqual([]);
      const amb = sound.ambienceByBackground;
      if (amb) expect(used.filter(bg => !(bg in amb))).toEqual([]);
    });

    it(`${storyId}: every key points at a real track`, () => {
      const music = [
        ...Object.values(sound.musicByBackground),
        ...Object.values(sound.musicByScene ?? {}),
        sound.defaultMusic,
      ];
      const amb = [
        ...Object.values(sound.ambienceByBackground ?? {}),
        ...Object.values(sound.ambienceByScene ?? {}),
      ];
      expect(music.filter(k => k && !sound.music[k])).toEqual([]);
      expect(amb.filter(k => k && !sound.ambience?.[k])).toEqual([]);
      for (const id of Object.keys(sound.musicByScene ?? {}))
        expect(story!.scenes[id]).toBeDefined();
    });
  }
});

test('reaction lines follow the scene they came from', () => {
  const sound = STORY_SOUND['owambe-season'];
  expect(resolveSound(sound, 'ow6_end_boss', 'ceremony_night_carpark')).toEqual(
    { music: 'triumph', ambience: null },
  );
  expect(resolveSound(sound, 'ow_suya__keep_light', 'suya_shop_night')).toEqual(
    { music: 'romance', ambience: null },
  );
  expect(
    resolveSound(sound, 'ow6_storm__indoors', 'wedding_setup_inside'),
  ).toEqual({ music: 'tension', ambience: null });
  expect(resolveSound(undefined, 'x', 'y')).toEqual({
    music: null,
    ambience: null,
  });
});

describe('findLoopRegion', () => {
  const { findLoopRegion } = require('../src/services/SoundService');
  const rate = 8000;
  // 1s silence, 3s fade in, 60s steady, 8s fade out, 2s silence.
  const song = (() => {
    const parts: number[] = [];
    const tone = (t: number, amp: number) => amp * Math.sin(2 * Math.PI * 220 * t);
    let t = 0;
    const push = (secs: number, amp: (x: number) => number) => {
      for (let i = 0; i < secs * rate; i++, t += 1 / rate) parts.push(tone(t, amp(i / (secs * rate))));
    };
    push(1, () => 0);
    push(3, x => 0.5 * x);
    push(60, () => 0.5);
    push(8, x => 0.5 * (1 - x));
    push(2, () => 0);
    return new Float32Array(parts);
  })();

  it('loops from where the music starts to before the fade-out', () => {
    const { start, end } = findLoopRegion(song, rate);
    expect(start).toBeGreaterThanOrEqual(1);
    expect(start).toBeLessThan(2);
    expect(end).toBeGreaterThan(64);
    expect(end).toBeLessThan(70);
  });

  it('loops the whole file when it is silent or tiny', () => {
    expect(findLoopRegion(new Float32Array(rate * 5), rate)).toEqual({ start: 0, end: 5 });
  });
});
