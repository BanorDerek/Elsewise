// scripts/seed.ts
// Upserts a catalog row for every story exported to backend/stories/
// (run `npm run stories:export` in the app folder first).
import { pool } from '../src/config/database';
import { seedStories } from '../src/db/setup';

console.log('🌱 Seeding stories...');
seedStories()
  .then((n) => console.log(`✅ ${n} stories got a new version`))
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
