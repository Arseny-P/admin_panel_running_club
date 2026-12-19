import express from 'express';
import type { Pool } from 'pg';
import { z } from 'zod';
import { pathId } from '../../schemas.js';
import { adminOnly, currentUser } from '../accounts/auth.js';
import { athleteProfile } from '../athletes/schemas.js';
import { applyForMembership, leaveClub, reviewApplication } from './manage-membership.js';
import { getLatestApplication, listPendingApplications } from './queries.js';

const review = z.object({ status: z.enum(['approved', 'rejected']) }).strict();

export function createMembershipRouter(pool: Pool) {
  const router = express.Router();
  router.get('/me', async (_req, res) => {
    res.json(await getLatestApplication(pool, currentUser(res).id));
  });
  router.post('/applications', async (req, res) => {
    res.status(201).json(await applyForMembership(pool, currentUser(res).id, athleteProfile.parse(req.body)));
  });
  router.get('/applications', adminOnly, async (_req, res) => {
    res.json(await listPendingApplications(pool));
  });
  router.patch('/applications/:id', adminOnly, async (req, res) => {
    res.json(await reviewApplication(pool, pathId.parse(req.params.id), review.parse(req.body).status));
  });
  router.post('/me/leave', async (_req, res) => {
    res.json(await leaveClub(pool, currentUser(res).id));
  });
  return router;
}
