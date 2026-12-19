// src/config/redis.ts
import { createClient } from 'redis';
import { config } from './environment';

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

export const redis = {
  async get(key: string): Promise<string | null> {
    return (await client()).get(key);
  },
  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    const c = await client();
    if (ttlSeconds) await c.set(key, value, { EX: ttlSeconds });
    else await c.set(key, value);
  },
  /** Set only if absent. Returns true if this call set it. */
  async setIfAbsent(key: string, value: string, ttlSeconds: number): Promise<boolean> {
    const result = await (await client()).set(key, value, { EX: ttlSeconds, NX: true });
    return result === 'OK';
  },
  async del(key: string): Promise<void> {
    await (await client()).del(key);
  },
  async exists(key: string): Promise<boolean> {
    return (await (await client()).exists(key)) === 1;
  },
  /** Increment, and start the expiry window on the first hit. */
  async hit(key: string, windowSeconds: number): Promise<number> {
    const c = await client();
    const count = await c.incr(key);
    if (count === 1) await c.expire(key, windowSeconds);
    return count;
  },
};

export default redisClient;
