// src/services/SoundService.ts
//
// Plays a story's music and ambience. Two looping layers:
//   music    – one track per mood (romance, tension, party…)
//   ambience – the sound of the place (rain, traffic, market…), quieter
// When a scene changes mood or place, the old loop fades out and the new one
// fades in. Files come from the art server via RemoteArtService and are saved
// on the phone; a missing file just means silence.
//
// Respects the iPhone silent switch and mixes politely with other apps'
// audio (the "ambient" audio session), like most story games.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';
import {
  AudioBuffer,
  AudioBufferSourceNode,
  AudioContext,
  AudioManager,
  GainNode,
} from 'react-native-audio-api';
import RemoteArtService from './RemoteArtService';
import { STORY_SOUND, SoundCue, resolveSound } from '../sound';

const SETTINGS_KEY = '@storyloom:sound';
const FADE_SECONDS = 1.6;
/** Ambience sits under the music. */
const AMBIENCE_BASE = 0.55;
const MAX_CACHED_BUFFERS = 6;

export interface SoundSettings {
  /** 0–1 */
  music: number;
  /** 0–1 */
  ambience: number;
  muted: boolean;
}

const DEFAULTS: SoundSettings = { music: 0.7, ambience: 0.7, muted: false };

type Layer = 'music' | 'ambience';

interface Playing {
  key: string;
  source: AudioBufferSourceNode;
  gain: GainNode;
  level: number;
}

type Listener = (s: SoundSettings) => void;

class SoundServiceImpl {
  private ctx: AudioContext | null = null;
  private settings: SoundSettings = { ...DEFAULTS };
  private loaded: Promise<void> | null = null;
  private playing: Record<Layer, Playing | null> = {
    music: null,
    ambience: null,
  };
  private wanted: Record<Layer, string | null> = {
    music: null,
    ambience: null,
  };
  private storyId: string | null = null;
  private buffers = new Map<string, AudioBuffer>();
  private loading = new Set<Layer>();
  private listeners = new Set<Listener>();
  private appStateHooked = false;

  // ------------------------------------------------------------ settings

  private loadSettings(): Promise<void> {
    if (!this.loaded) {
      this.loaded = (async () => {
        try {
          const raw = await AsyncStorage.getItem(SETTINGS_KEY);
          if (raw) this.settings = { ...DEFAULTS, ...JSON.parse(raw) };
        } catch {
          this.settings = { ...DEFAULTS };
        }
      })();
    }
    return this.loaded;
  }

  async getSettings(): Promise<SoundSettings> {
    await this.loadSettings();
    return { ...this.settings };
  }

  async updateSettings(patch: Partial<SoundSettings>) {
    await this.loadSettings();
    this.settings = { ...this.settings, ...patch };
    void AsyncStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify(this.settings),
    ).catch(() => {});
    this.applyVolumes();
    this.listeners.forEach(l => l({ ...this.settings }));
  }

  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private layerVolume(layer: Layer, level: number) {
    if (this.settings.muted) return 0;
    const base =
      layer === 'music'
        ? this.settings.music
        : this.settings.ambience * AMBIENCE_BASE;
    return Math.max(0, Math.min(1, base * level));
  }

  private applyVolumes() {
    const ctx = this.ctx;
    if (!ctx) return;
    for (const layer of ['music', 'ambience'] as Layer[]) {
      const p = this.playing[layer];
      if (!p) continue;
      const g = p.gain.gain;
      g.cancelScheduledValues(ctx.currentTime);
      g.setValueAtTime(g.value, ctx.currentTime);
      g.linearRampToValueAtTime(
        this.layerVolume(layer, p.level),
        ctx.currentTime + 0.3,
      );
    }
  }

  // ------------------------------------------------------------ context

  private context(): AudioContext | null {
    if (this.ctx) return this.ctx;
    try {
      AudioManager.setSystemOptions({
        ios: {
          category: 'ambient',
          mode: 'default',
          options: ['mixWithOthers'],
        },
      });
      this.ctx = new AudioContext();
    } catch {
      this.ctx = null; // no audio on this device: stay silent
    }
    if (!this.appStateHooked) {
      this.appStateHooked = true;
      AppState.addEventListener('change', state => {
        if (!this.ctx) return;
        if (state === 'active') void this.ctx.resume().catch(() => {});
        else void this.ctx.suspend().catch(() => {});
      });
    }
    return this.ctx;
  }

  // ------------------------------------------------------------ playback

  /** Call when the story screen opens. */
  async enterStory(storyId: string) {
    await this.loadSettings();
    this.storyId = storyId;
    await this.context()
      ?.resume()
      .catch(() => {});
  }

  /** Call on every scene or background change. Cheap when nothing changes. */
  update(storyId: string, sceneId: string, background: string) {
    if (storyId !== this.storyId) return;
    const cue: SoundCue = resolveSound(
      STORY_SOUND[storyId],
      sceneId,
      background,
    );
    void this.setLayer('music', cue.music);
    void this.setLayer('ambience', cue.ambience);
  }

  /** Call when the reader leaves the story. Fades everything out. */
  leaveStory() {
    this.storyId = null;
    void this.setLayer('music', null);
    void this.setLayer('ambience', null);
  }

  private async setLayer(layer: Layer, key: string | null) {
    // Already playing (or already silent): nothing to do. If the file wasn't
    // available last time, asking again retries it.
    if (
      this.wanted[layer] === key &&
      (key === null ||
        this.playing[layer]?.key === key ||
        this.loading.has(layer))
    )
      return;
    this.wanted[layer] = key;
    const ctx = this.context();
    if (!ctx) return;

    let next: Playing | null = null;
    if (key && this.storyId) {
      this.loading.add(layer);
      const buffer = await this.load(this.storyId, layer, key).finally(() =>
        this.loading.delete(layer),
      );
      // Another change arrived while this file was loading: let that one win.
      if (this.wanted[layer] !== key) return;
      // Not available yet: fade the old track out rather than play the wrong
      // mood. The next update tries this file again.
      if (buffer) next = this.start(ctx, layer, key, buffer);
    }

    const old = this.playing[layer];
    this.playing[layer] = next;
    if (old) this.fadeOut(ctx, old);
  }

  private start(
    ctx: AudioContext,
    layer: Layer,
    key: string,
    buffer: AudioBuffer,
  ): Playing {
    const level = STORY_SOUND[this.storyId ?? '']?.[layer]?.[key]?.level ?? 1;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(
      this.layerVolume(layer, level),
      ctx.currentTime + FADE_SECONDS,
    );
    gain.connect(ctx.destination);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(gain);
    source.start(ctx.currentTime);
    return { key, source, gain, level };
  }

  private fadeOut(ctx: AudioContext, p: Playing) {
    const g = p.gain.gain;
    g.cancelScheduledValues(ctx.currentTime);
    g.setValueAtTime(g.value, ctx.currentTime);
    g.linearRampToValueAtTime(0, ctx.currentTime + FADE_SECONDS);
    try {
      p.source.stop(ctx.currentTime + FADE_SECONDS + 0.05);
    } catch {
      // already stopped
    }
  }

  private async load(
    storyId: string,
    layer: Layer,
    key: string,
  ): Promise<AudioBuffer | null> {
    const cacheKey = `${storyId}/${layer}/${key}`;
    const cached = this.buffers.get(cacheKey);
    if (cached) return cached;
    const uri = RemoteArtService.sound(storyId, layer, key);
    const ctx = this.context();
    if (!uri || !ctx) return null;
    try {
      const buffer = await ctx.decodeAudioData(uri);
      this.buffers.set(cacheKey, buffer);
      while (this.buffers.size > MAX_CACHED_BUFFERS) {
        const oldest = this.buffers.keys().next().value as string;
        this.buffers.delete(oldest);
      }
      return buffer;
    } catch {
      return null; // file missing or unreadable: silence, never an error
    }
  }
}

const SoundService = new SoundServiceImpl();
export default SoundService;
