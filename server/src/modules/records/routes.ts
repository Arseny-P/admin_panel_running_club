import express from 'express';
import type { Pool } from 'pg';
import { adminOnly, currentUser } from '../accounts/auth.js';
import { filters } from '../../schemas.js';
import { listRecords } from './queries.js';
import { ratifyRecord } from './ratify-record.js';
import { recordCreate } from './schemas.js';

export function createRecordsRouter(pool: Pool) {
  const router = express.Router();

  router.get('/', async (req, res) => {
    res.json(await listRecords(pool, filters.parse(req.query), false));
  });
  router.get('/history', async (req, res) => {
    res.json(await listRecords(pool, filters.parse(req.query), true));
  });
  router.post('/', adminOnly, async (req, res) => {
    const { resultId } = recordCreate.parse(req.body);
    res.status(201).json(await ratifyRecord(pool, resultId, currentUser(res).id));
  });

  return router;
}
