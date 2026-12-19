import type { Pool } from 'pg';
import type { z } from 'zod';
import { domainWrite } from '../../db.js';
import { assertRecordIntegrity } from '../records/integrity.js';
import { getEventForUpdate, insertEvent, updateEvent } from './queries.js';
import type { eventCreate, eventPatch } from './schemas.js';

export function createEvent(pool: Pool, input: z.infer<typeof eventCreate>) {
  return domainWrite(pool, db => insertEvent(db, input));
}

export async function editEvent(pool: Pool, id: number, input: z.infer<typeof eventPatch>) {
  return domainWrite(pool, async db => {
    const previous = await getEventForUpdate(db, id);
    const updated = await updateEvent(db, id, {
      name: input.name ?? previous.name,
      eventDate: input.eventDate ?? previous.eventDate,
      location: input.location ?? previous.location,
      distanceM: input.distanceM ?? previous.distanceM,
      surface: input.surface ?? previous.surface,
      elevationGainM: input.elevationGainM ?? previous.elevationGainM,
      isRecordEligible: input.isRecordEligible ?? previous.isRecordEligible,
    });
    await assertRecordIntegrity(db);
    return updated;
  });
}
