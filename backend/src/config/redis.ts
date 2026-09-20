// src/config/redis.ts
import Redis from 'redis';
import { config } from './environment';

const redisClient = Redis.createClient({
  host: config.redis.host,
  port: config.redis.port,
  password: config.redis.password,
});

redisClient.on('connect', () => {
  console.log('🔴 Connected to Redis');
});

redisClient.on('error', (err) => {
  console.error('❌ Redis connection error:', err);
});

export const redis = {
  get: (key: string) => new Promise((resolve, reject) => {
    redisClient.get(key, (err, reply) => {
      if (err) reject(err);
      resolve(reply);
    });
  }),
  set: (key: string, value: string, ttl?: number) => new Promise((resolve, reject) => {
    if (ttl) {
      redisClient.setex(key, ttl, value, (err, reply) => {
        if (err) reject(err);
        resolve(reply);
      });
    } else {
      redisClient.set(key, value, (err, reply) => {
        if (err) reject(err);
        resolve(reply);
      });
    }
  }),
  del: (key: string) => new Promise((resolve, reject) => {
    redisClient.del(key, (err, reply) => {
      if (err) reject(err);
      resolve(reply);
    });
  }),
  exists: (key: string) => new Promise((resolve, reject) => {
    redisClient.exists(key, (err, reply) => {
      if (err) reject(err);
      resolve(reply === 1);
    });
  }),
  incr: (key: string) => new Promise((resolve, reject) => {
    redisClient.incr(key, (err, reply) => {
      if (err) reject(err);
      resolve(reply);
    });
  }),
};

export default redisClient;