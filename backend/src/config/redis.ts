// src/config/redis.ts
//
// Short-lived keys: rate-limit counters and the daily-reward fast path.
// With REDIS_HOST set they live in Redis, shared by every server. Without it
// they live in this process's memory, which is right for a single server
// (shared hosting). Nothing here holds money: gems are always settled in
// Postgres, so losing these keys on a restart is harmless.

import { createClient } from 'redis';
import { config } from './environment';

export interface KeyStore {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSeconds?: number): Promise<void>;
  /** Set only if absent. Returns true if this call set it. */
  setIfAbsent(key: string, value: string, ttlSeconds: number): Promise<boolean>;
  del(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;
  /** Increment, and start the expiry window on the first hit. */
  hit(key: string, windowSeconds: number): Promise<number>;
}

function redisStore(): KeyStore {
  const redisClient = createClient({
    socket: { host: config.redis.host, port: config.redis.port },
    password: config.redis.password,
  });
  redisClient.on('connect', () => console.log('🔴 Connected to Redis'));
  redisClient.on('error', (err: unknown) => console.error('❌ Redis connection error:', err));
  let connecting: Promise<unknown> | null = null;
  async function client() {
    if (!redisClient.isOpen) {
      connecting ??= redisClient.connect();
      await connecting;
    }
    return redisClient;
  }
  return {
    async get(key) {
      return (await client()).get(key);
    },
    async set(key, value, ttlSeconds) {
      const c = await client();
      if (ttlSeconds) await c.set(key, value, { EX: ttlSeconds });
      else await c.set(key, value);
    },
    async setIfAbsent(key, value, ttlSeconds) {
      return (await (await client()).set(key, value, { EX: ttlSeconds, NX: true })) === 'OK';
    },
    async del(key) {
      await (await client()).del(key);
    },
    async exists(key) {
      return (await (await client()).exists(key)) === 1;
    },
    async hit(key, windowSeconds) {
      const c = await client();
      const count = await c.incr(key);
      if (count === 1) await c.expire(key, windowSeconds);
      return count;
    },
  };
}

/** In-process keys with expiry. Swept once a minute so memory stays small. */
export function memoryStore(now: () => number = Date.now): KeyStore {
  const keys = new Map<string, { value: string; expires: number }>();
  const live = (key: string) => {
    const e = keys.get(key);
    if (e && e.expires <= now()) {
      keys.delete(key);
      return undefined;
    }
    return e;
  };
  const sweep = setInterval(() => {
    const t = now();
    for (const [k, e] of keys) if (e.expires <= t) keys.delete(k);
  }, 60_000);
  sweep.unref?.();
  const put = (key: string, value: string, ttlSeconds?: number) =>
    keys.set(key, { value, expires: ttlSeconds ? now() + ttlSeconds * 1000 : Infinity });
  return {
    async get(key) {
      return live(key)?.value ?? null;
    },
    async set(key, value, ttlSeconds) {
      put(key, value, ttlSeconds);
    },
    async setIfAbsent(key, value, ttlSeconds) {
      if (live(key)) return false;
      put(key, value, ttlSeconds);
      return true;
    },
    async del(key) {
      keys.delete(key);
    },
    async exists(key) {
      return !!live(key);
    },
    async hit(key, windowSeconds) {
      const e = live(key);
      if (!e) {
        put(key, '1', windowSeconds);
        return 1;
      }
      e.value = String(Number(e.value) + 1);
      return Number(e.value);
    },
  };
}

export const cacheMode: 'redis' | 'memory' = config.redis.enabled ? 'redis' : 'memory';
export const redis: KeyStore = config.redis.enabled ? redisStore() : memoryStore();
