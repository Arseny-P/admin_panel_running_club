import type { Pool } from 'pg';
import type { z } from 'zod';
import { domainWrite } from '../../db.js';
import { conflict } from '../../errors.js';
import { getRegistrationForUpdate, updateRegistrationStatus } from './queries.js';
import type { statusPatch } from './schemas.js';
import { canTransition } from './status.js';

export function changeStatus(pool: Pool, id: number, input: z.infer<typeof statusPatch>) {
  return domainWrite(pool, async db => {
    const registration = await getRegistrationForUpdate(db, id);
    if (!canTransition(registration.status, input.status)) conflict('Invalid registration status transition');
    const bibNumber = input.bibNumber === undefined ? registration.bibNumber : input.bibNumber;
    return updateRegistrationStatus(db, id, input.status, bibNumber);
  });
}
