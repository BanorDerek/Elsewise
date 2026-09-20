// src/config/database.ts
import { Pool, PoolConfig } from 'pg';
import { config } from './environment';

const poolConfig: PoolConfig = {
  host: config.db.host,
  port: config.db.port,
  database: config.db.database,
  user: config.db.user,
  password: config.db.password,
  max: config.db.maxConnections,
  idleTimeoutMillis: config.db.idleTimeoutMillis,
};

export const pool = new Pool(poolConfig);

// Test connection
pool.on('connect', () => {
  console.log('📦 Connected to PostgreSQL');
});

pool.on('error', (err) => {
  console.error('❌ PostgreSQL connection error:', err);
});

export const query = async (text: string, params?: any[]) => {
  const start = Date.now();
  const result = await pool.query(text, params);
  const duration = Date.now() - start;
  
  if (config.nodeEnv === 'development') {
    console.log('🔍 Query:', { text, duration, rows: result.rowCount });
  }
  
  return result;
};

export default { pool, query };