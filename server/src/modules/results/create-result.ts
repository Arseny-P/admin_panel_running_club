import type { Pool } from 'pg';
import type { z } from 'zod';
import { domainWrite } from '../../db.js';
import { conflict } from '../../errors.js';
import { getRegistrationForUpdate, markRegistrationFinished } from '../registrations/queries.js';
import { insertResult } from './queries.js';
import type { resultCreate } from './schemas.js';

export function createResult(pool: Pool, registrationId: number, input: z.infer<typeof resultCreate>) {
  return domainWrite(pool, async db => {
    const registration = await getRegistrationForUpdate(db, registrationId);
    if (registration.status !== 'confirmed') conflict('Only confirmed registrations can receive a result');
    const result = await insertResult(db, registrationId, input);
    await markRegistrationFinished(db, registrationId);
    return result;
  });
}
