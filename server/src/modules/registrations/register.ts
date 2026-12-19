import type { Pool } from 'pg';
import { databaseToday, domainWrite } from '../../db.js';
import { ApiError, conflict } from '../../errors.js';
import { isActiveAthlete } from '../athletes/manage-athletes.js';
import { findLinkedAthleteForUpdate } from '../athletes/queries.js';
import { getEventForUpdate } from '../events/queries.js';
import { insertRegistration } from './queries.js';

export async function register(pool: Pool, userId: number, eventId: number, bibNumber: string | null) {
  return domainWrite(pool, async db => {
    const event = await getEventForUpdate(db, eventId);
    const today = await databaseToday(db);
    if (event.eventDate < today) conflict('Registration is closed for past events');
    const athlete = await findLinkedAthleteForUpdate(db, userId);
    if (!athlete || !isActiveAthlete(athlete, today)) {
      throw new ApiError(403, 'ACTIVE_ATHLETE_REQUIRED', 'An active linked athlete profile is required');
    }
    return insertRegistration(db, eventId, athlete.id, bibNumber);
  });
}
