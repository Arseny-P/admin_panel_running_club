import express from 'express';
import type { Pool } from 'pg';
import { adminOnly, currentUser } from '../accounts/auth.js';
import { pathId } from '../../schemas.js';
import { changeStatus } from './change-status.js';
import { listPersonalRegistrations, listRegistrations } from './queries.js';
import { register } from './register.js';
import { registrationCreate, registrationFilters, statusPatch } from './schemas.js';

export function createRegistrationsRouter(pool: Pool) {
  const router = express.Router();
  router.get('/registrations', async (req, res) => {
    res.json(await listRegistrations(pool, registrationFilters.parse(req.query)));
  });
  router.get('/registrations/me', async (_req, res) => {
    res.json(await listPersonalRegistrations(pool, currentUser(res).id));
  });
  router.post('/events/:id/registrations', async (req, res) => {
    const input = registrationCreate.parse(req.body ?? {});
    res.status(201).json(await register(pool, currentUser(res).id, pathId.parse(req.params.id), input.bibNumber));
  });
  router.patch('/registrations/:id/status', adminOnly, async (req, res) => {
    res.json(await changeStatus(pool, pathId.parse(req.params.id), statusPatch.parse(req.body)));
  });
  return router;
}
