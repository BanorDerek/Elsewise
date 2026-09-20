// scripts/migrate.ts
import { pool } from '../src/config/database';
import fs from 'fs';
import path from 'path';

const runMigrations = async () => {
  console.log('📦 Running database migrations...');
  
  const migrationsDir = path.join(__dirname, '../migrations');
  const files = fs.readdirSync(migrationsDir).sort();

  for (const file of files) {
    if (!file.endsWith('.sql')) continue;
    
    console.log(`📄 Running migration: ${file}`);
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    
    try {
      await pool.query(sql);
      console.log(`✅ Migration ${file} completed`);
    } catch (error) {
      console.error(`❌ Migration ${file} failed:`, error);
      process.exit(1);
    }
  }

  console.log('✅ All migrations completed');
  await pool.end();
};

runMigrations();