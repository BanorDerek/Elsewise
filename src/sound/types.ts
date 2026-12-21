// src/sound/types.ts
//
// Each story has a sound map: its music tracks, its ambience loops, and
// which ones play where. Sound files live on the art server (R2), uploaded
// with `npm run art:upload` from:
//   assets/stories/<storyId>/music/<key>.mp3
//   assets/stories/<storyId>/ambience/<key>.mp3
// A story with no sound map, or a file not made yet, simply plays silently.

export interface SoundTrack {
  /** What to type into a music or sound generator to make this file. */
  prompt: string;
  /** Playback level for this file, 0–1, so loud and quiet files sit together. Default 1. */
  level?: number;
}

export interface StorySound {
  /** Looping music, one per mood: romance, tension, party… */
  music: Record<string, SoundTrack>;
  /** Looping background sound for places: rain, traffic, market… */
  /** Optional background sound. Leave out for music only. */
  ambience?: Record<string, SoundTrack>;
  /** Music for a background, used unless a scene says otherwise. null = no music. */
  musicByBackground: Record<string, string | null>;
  /** Ambience for a background. null = none. */
  ambienceByBackground?: Record<string, string | null>;
  /** Music for particular scenes (and their reaction lines), overriding the background. */
  musicByScene?: Record<string, string | null>;
  /** Ambience for particular scenes, overriding the background. */
  ambienceByScene?: Record<string, string | null>;
  /** Music when nothing above matches. */
  defaultMusic?: string | null;
}

export interface SoundCue {
  music: string | null;
  ambience: string | null;
}

/**
 * What should be playing right now. Reaction lines after a choice (scene ids
 * like "ow_suya__keep_light") follow the scene they came from.
 */
export function resolveSound(
  sound: StorySound | undefined,
  sceneId: string,
  background: string,
): SoundCue {
  if (!sound) return { music: null, ambience: null };
  const base = sceneId.split('__')[0];
  const pick = (
    byScene: Record<string, string | null> | undefined,
    byBg: Record<string, string | null>,
    fallback: string | null,
  ) => {
    if (byScene && base in byScene) return byScene[base];
    if (background in byBg) return byBg[background];
    return fallback;
  };
  return {
    music: pick(
      sound.musicByScene,
      sound.musicByBackground,
      sound.defaultMusic ?? null,
    ),
    ambience: pick(
      sound.ambienceByScene,
      sound.ambienceByBackground ?? {},
      null,
    ),
  };
}
