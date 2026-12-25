// The in-memory key store used when there's no Redis (one server only).
import test from 'node:test';
import assert from 'node:assert/strict';
import { memoryStore } from '../src/config/redis';

test('counts hits inside a window and starts again after it', async () => {
  let t = 0;
  const s = memoryStore(() => t);
  assert.equal(await s.hit('k', 60), 1);
  assert.equal(await s.hit('k', 60), 2);
  t = 61_000;
  assert.equal(await s.hit('k', 60), 1);
});

test('setIfAbsent only succeeds once until the key expires', async () => {
  let t = 0;
  const s = memoryStore(() => t);
  assert.equal(await s.setIfAbsent('daily', '1', 10), true);
  assert.equal(await s.setIfAbsent('daily', '1', 10), false);
  t = 11_000;
  assert.equal(await s.exists('daily'), false);
  assert.equal(await s.setIfAbsent('daily', '1', 10), true);
});
