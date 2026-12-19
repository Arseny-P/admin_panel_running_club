import express from 'express';
import type { Pool } from 'pg';
import { adminOnly } from '../accounts/auth.js';
import { pathId } from '../../schemas.js';
import { createEvent, editEvent } from './manage-events.js';
import { getEvent, getEventRoster, listEvents } from './queries.js';
import { eventCreate, eventPatch } from './schemas.js';

export function createEventsRouter(pool: Pool) {
  const router = express.Router();
  router.get('/', async (_req, res) => { res.json(await listEvents(pool)); });
  router.get('/:id', async (req, res) => { res.json(await getEvent(pool, pathId.parse(req.params.id))); });
  router.post('/', adminOnly, async (req, res) => {
    res.status(201).json(await createEvent(pool, eventCreate.parse(req.body)));
  });
  router.patch('/:id', adminOnly, async (req, res) => {
    res.json(await editEvent(pool, pathId.parse(req.params.id), eventPatch.parse(req.body)));
  });
  router.get('/:id/roster', async (req, res) => {
    const eventId = pathId.parse(req.params.id);
    await getEvent(pool, eventId);
    res.json(await getEventRoster(pool, eventId));
  });
  return router;
}
