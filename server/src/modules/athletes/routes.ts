import express from 'express';
import type { Pool } from 'pg';
import { pathId } from '../../schemas.js';
import { currentUser } from '../accounts/auth.js';
import { editOwnAthlete } from './manage-athletes.js';
import { getAthlete, listAthletes } from './queries.js';
import { athleteProfile } from './schemas.js';

export function createAthletesRouter(pool: Pool) {
  const router = express.Router();
  router.get('/', async (_req, res) => { res.json(await listAthletes(pool)); });
  router.get('/:id', async (req, res) => { res.json(await getAthlete(pool, pathId.parse(req.params.id))); });
  router.patch('/me', async (req, res) => {
    res.json(await editOwnAthlete(pool, currentUser(res).id, athleteProfile.parse(req.body)));
  });
  return router;
}
