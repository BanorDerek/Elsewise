// scripts/migrate.ts
// Runs each migrations/*.sql file once, in order, recording what has run.
import { pool } from '../src/config/database';
import fs from 'fs';
import path from 'path';

const runMigrations = async () => {
  console.log('📦 Running database migrations...');
  await pool.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    name VARCHAR(200) PRIMARY KEY,
    applied_at TIMESTAMP DEFAULT NOW()
  )`);
  const done = new Set(
    (await pool.query('SELECT name FROM schema_migrations')).rows.map((r: { name: string }) => r.name),
  );

  const migrationsDir = path.join(__dirname, '../migrations');
  const files = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort();

  for (const file of files) {
    if (done.has(file)) continue;
    console.log(`📄 Running migration: ${file}`);
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file]);
      await client.query('COMMIT');
      console.log(`✅ ${file}`);
    } catch (error) {
      await client.query('ROLLBACK');
      console.error(`❌ Migration ${file} failed:`, error);
      process.exit(1);
    } finally {
      client.release();
    }
  }

  console.log('✅ All migrations completed');
  await pool.end();
};

runMigrations();
