import express from 'express';
import type { Pool } from 'pg';
import { adminOnly } from '../accounts/auth.js';
import { filters, pathId } from '../../schemas.js';
import { getAthlete } from '../athletes/queries.js';
import { createResult } from './create-result.js';
import { editResult } from './edit-result.js';
import { performances, personalBests } from './queries.js';
import { resultCreate, resultPatch } from './schemas.js';

export function createResultsRouter(pool: Pool) {
  const router = express.Router();
  router.get('/results', async (req, res) => { res.json(await performances(pool, filters.parse(req.query))); });
  router.post('/registrations/:id/result', adminOnly, async (req, res) => { res.status(201).json(await createResult(pool, pathId.parse(req.params.id), resultCreate.parse(req.body))); });
  router.patch('/results/:id', adminOnly, async (req, res) => { res.json(await editResult(pool, pathId.parse(req.params.id), resultPatch.parse(req.body))); });
  router.get('/athletes/:id/personal-bests', async (req, res) => {
    const athleteId = pathId.parse(req.params.id);
    await getAthlete(pool, athleteId);
    res.json(await personalBests(pool, athleteId));
  });
  return router;
}
