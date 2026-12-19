import type { Pool } from 'pg';
import type { z } from 'zod';
import { databaseToday, domainWrite } from '../../db.js';
import { conflict } from '../../errors.js';
import { isActiveAthlete, validateBirthDate } from '../athletes/manage-athletes.js';
import { findLinkedAthleteForUpdate, insertAthlete } from '../athletes/queries.js';
import { hashPassword } from './passwords.js';
import type { User } from './queries.js';
import { insertUser, updateUserRole } from './queries.js';
import type { adminCreate, registration } from './schemas.js';

export async function registerMember(pool: Pool, input: z.infer<typeof registration>): Promise<User> {
  const hash = await hashPassword(input.password);
  return insertUser(pool, input.email, hash, 'member');
}

export async function createAdmin(pool: Pool, input: z.infer<typeof adminCreate>): Promise<User> {
  const hash = await hashPassword(input.password);
  return domainWrite(pool, async db => {
    const today = await databaseToday(db);
    validateBirthDate(input.athlete.birthDate, today);
    const user = await insertUser(db, input.email, hash, 'admin');
    await insertAthlete(db, { ...input.athlete, userId: user.id, joinedOn: today, leftOn: null });
    return user;
  });
}

export function editUserRole(pool: Pool, id: number, role: User['role']): Promise<User> {
  if (role === 'member') return updateUserRole(pool, id, role);
  return domainWrite(pool, async db => {
    const user = await updateUserRole(db, id, role);
    const athlete = await findLinkedAthleteForUpdate(db, id);
    if (!athlete || !isActiveAthlete(athlete, await databaseToday(db))) {
      conflict('Administrator requires an active athlete profile');
    }
    return user;
  });
}
