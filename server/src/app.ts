import express from 'express';
import cors from 'cors';
import type { Pool } from 'pg';
import type { Config } from './config.js';
import { ApiError, errorHandler } from './errors.js';
import { authenticate } from './modules/accounts/auth.js';
import { createAccountsRouter, createPublicAuthRouter } from './modules/accounts/routes.js';
import { createAthletesRouter } from './modules/athletes/routes.js';
import { createEventsRouter } from './modules/events/routes.js';
import { createMembershipRouter } from './modules/membership/routes.js';
import { createRegistrationsRouter } from './modules/registrations/routes.js';
import { createResultsRouter } from './modules/results/routes.js';
import { createRecordsRouter } from './modules/records/routes.js';

export function createApp(pool: Pool, config: Pick<Config, 'JWT_SECRET' | 'CLIENT_ORIGIN'>) {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin: config.CLIENT_ORIGIN, methods: ['GET', 'POST', 'PATCH', 'OPTIONS'], allowedHeaders: ['Content-Type', 'Authorization'] }));
  app.use(express.json({ limit: '32kb' }));
  app.get('/health/live', (_req, res) => { res.json({ status: 'ok' }); });
  app.get('/health/ready', async (_req, res) => {
    try { await pool.query('SELECT 1'); res.json({ status: 'ready' }); }
    catch { res.status(503).json({ error: { code: 'NOT_READY', message: 'Database unavailable' } }); }
  });
  const api = express.Router();
  api.use(createPublicAuthRouter(pool, config.JWT_SECRET));
  api.use(authenticate(pool, config.JWT_SECRET));
  api.use(createAccountsRouter(pool));
  api.use('/athletes', createAthletesRouter(pool));
  api.use('/membership', createMembershipRouter(pool));
  api.use('/events', createEventsRouter(pool));
  api.use(createRegistrationsRouter(pool));
  api.use(createResultsRouter(pool));
  api.use('/records', createRecordsRouter(pool));
  app.use('/api', api);
  app.use((_req, _res) => { throw new ApiError(404, 'NOT_FOUND', 'Route not found'); });
  app.use(errorHandler);
  return app;
}
