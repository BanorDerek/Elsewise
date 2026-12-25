// src/services/SoundService.ts
//
// Plays a story's music and ambience. Two looping layers:
//   music    – one track per mood (romance, tension, party…)
//   ambience – the sound of the place (rain, traffic, market…), quieter
// Each track loops without a seam: the fade-in and fade-out the AI put on the
// song are trimmed off and every pass crossfades into the next.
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
import { SHARED_ART } from '../assets/shared';
import RemoteArtService from './RemoteArtService';
import { STORY_SOUND, SoundCue, StorySound, resolveSound } from '../sound';
import StoryStorageService from './StoryStorageService';

/** A downloaded story brings its own sound map; built-in ones have theirs in the app. */
function soundFor(storyId: string): StorySound | undefined {
  return StoryStorageService.getLoadedStory(storyId)?.sound ?? STORY_SOUND[storyId];
}

const SETTINGS_KEY = '@elsewise:sound';
const FADE_SECONDS = 1.6;
/** Ambience sits under the music. */
const AMBIENCE_BASE = 0.55;
const MAX_CACHED_BUFFERS = 6;
/** Each time a track goes round, its end and its start overlap by this much. */
const LOOP_CROSSFADE = 4;

/**
 * AI-made songs usually build in and fade out like a real song, so a plain
 * loop sounds like "the song ended and started again". This finds the part to
 * loop: from where the sound really starts to just before the fade-out, by
 * measuring loudness in quarter-second steps. Times in seconds.
 */
export function findLoopRegion(
  samples: Float32Array,
  sampleRate: number,
): { start: number; end: number } {
  const duration = samples.length / sampleRate;
  const win = Math.max(1, Math.floor(sampleRate * 0.25));
  const rms: number[] = [];
  for (let i = 0; i < samples.length; i += win) {
    let sum = 0;
    const stop = Math.min(samples.length, i + win);
    for (let j = i; j < stop; j++) sum += samples[j] * samples[j];
    rms.push(Math.sqrt(sum / (stop - i)));
  }
  const heard = rms.filter(v => v > 1e-4).sort((a, b) => a - b);
  if (heard.length < 8) return { start: 0, end: duration };
  const median = heard[Math.floor(heard.length / 2)];
  const first = rms.findIndex(v => v >= median * 0.08);
  let last = rms.length - 1;
  while (last > first && rms[last] < median * 0.3) last--;
  const start = Math.max(0, first) * 0.25;
  const end = Math.min(duration, (last + 1) * 0.25);
  // Something odd (very short, or mostly quiet): just loop the whole file.
  if (end - start < Math.min(10, duration * 0.5)) return { start: 0, end: duration };
  return { start, end };
}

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
  layer: Layer;
  buffer: AudioBuffer;
  region: { start: number; end: number };
  /** The layer's volume and fade in/out. Each pass of the loop feeds into it. */
  gain: GainNode;
  level: number;
  /** The passes still sounding (at most two while they overlap). */
  sources: AudioBufferSourceNode[];
  timer: ReturnType<typeof setTimeout> | null;
  stopped: boolean;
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
  private regions = new WeakMap<AudioBuffer, { start: number; end: number }>();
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
      soundFor(storyId),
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
    const level = soundFor(this.storyId ?? '')?.[layer]?.[key]?.level ?? 1;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(
      this.layerVolume(layer, level),
      ctx.currentTime + FADE_SECONDS,
    );
    gain.connect(ctx.destination);
    let region = this.regions.get(buffer);
    if (!region) {
      try {
        region = findLoopRegion(buffer.getChannelData(0), buffer.sampleRate);
      } catch {
        region = { start: 0, end: buffer.duration };
      }
      this.regions.set(buffer, region);
    }
    const p: Playing = {
      key,
      layer,
      buffer,
      region,
      gain,
      level,
      sources: [],
      timer: null,
      stopped: false,
    };
    this.playPass(ctx, p, ctx.currentTime, true);
    return p;
  }

  /**
   * Plays the loop region once. Shortly before it ends, the next pass starts
   * and the two crossfade, so the music never stops and restarts.
   */
  private playPass(ctx: AudioContext, p: Playing, when: number, first: boolean) {
    if (p.stopped) return;
    const { start, end } = p.region;
    const length = end - start;
    const xf = Math.min(LOOP_CROSSFADE, length / 4);
    const passGain = ctx.createGain();
    const g = passGain.gain;
    if (first) {
      g.setValueAtTime(1, when);
    } else {
      g.setValueAtTime(0, when);
      g.linearRampToValueAtTime(1, when + xf);
    }
    g.setValueAtTime(1, when + length - xf);
    g.linearRampToValueAtTime(0, when + length);
    passGain.connect(p.gain);
    const source = ctx.createBufferSource();
    source.buffer = p.buffer;
    source.connect(passGain);
    source.start(when, start, length);
    p.sources = [...p.sources.slice(-1), source];

    const next = when + length - xf;
    const arm = () => {
      if (p.stopped || this.playing[p.layer] !== p) return;
      const wait = next - ctx.currentTime - 1.5;
      // Timers can fire early or late (the app was in the background):
      // wait again if early, start straight away if late.
      if (wait > 0.5) {
        p.timer = setTimeout(arm, wait * 1000);
        return;
      }
      this.playPass(ctx, p, Math.max(next, ctx.currentTime + 0.05), false);
    };
    p.timer = setTimeout(arm, Math.max(0, (next - ctx.currentTime - 1.5) * 1000));
  }

  private fadeOut(ctx: AudioContext, p: Playing) {
    p.stopped = true;
    if (p.timer) clearTimeout(p.timer);
    const g = p.gain.gain;
    g.cancelScheduledValues(ctx.currentTime);
    g.setValueAtTime(g.value, ctx.currentTime);
    g.linearRampToValueAtTime(0, ctx.currentTime + FADE_SECONDS);
    for (const source of p.sources) {
      try {
        source.stop(ctx.currentTime + FADE_SECONDS + 0.05);
      } catch {
        // already ended
      }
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
    const uri = (RemoteArtService.sound(storyId, layer, key) ??
      (SHARED_ART[storyId] ? RemoteArtService.sound(SHARED_ART[storyId], layer, key) : null));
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
