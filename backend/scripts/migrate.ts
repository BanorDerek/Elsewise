// scripts/migrate.ts
// Runs each migrations/*.sql file once, in order, recording what has run.
import { pool } from '../src/config/database';
import { runMigrations } from '../src/db/setup';

runMigrations()
  .then(() => console.log('✅ All migrations completed'))
  .catch((e) => {
    console.error('❌', e.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
