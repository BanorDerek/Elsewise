// src/app.ts
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import { config } from './config/environment';
import routes from './routes';
import { pool } from './config/database';
import { cacheMode } from './config/redis';
import { runMigrations, seedStories } from './db/setup';
import { startGoogleRefundChecks } from './services/refunds';

const app = express();

// Behind a proxy (cPanel/Passenger, a load balancer): use the caller's real
// IP for rate limiting, not the proxy's.
app.set('trust proxy', 1);

// Middleware
app.use(helmet());
app.use(cors());
app.use(compression());
// Big enough for a cloud save (every story's progress); see MAX_SAVE_BYTES.
app.use(
  express.json({
    limit: '3mb',
    // Paystack signs the exact bytes it sends; keep them to check the signature.
    verify: (req, _res, buf) => {
      (req as express.Request & { rawBody?: Buffer }).rawBody = buf;
    },
  }),
);
app.use(express.urlencoded({ extended: true }));

// Logging
if (config.nodeEnv === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Health check
app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
    cache: cacheMode,
  });
});

// API Routes
app.use('/api', routes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: { message: 'Route not found' },
  });
});

// Error handler
app.use((err: any, _req: any, res: any, _next: any) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: { message: 'Internal server error' },
  });
});

// Start server. With AUTO_MIGRATE=true (hosts with no shell, like cPanel),
// new migrations run and the story catalog refreshes before it listens.
const PORT = config.port;
async function start() {
  if (process.env.AUTO_MIGRATE === 'true') {
    await runMigrations();
    console.log(`🌱 Stories updated: ${await seedStories()}`);
  }
  startGoogleRefundChecks();
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📦 Environment: ${config.nodeEnv}`);
    console.log(`🗄️  Cache: ${cacheMode}`);
  });
}
start().catch((error) => {
  console.error('❌ Startup failed:', error);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await pool.end();
  process.exit(0);
});

export default app;