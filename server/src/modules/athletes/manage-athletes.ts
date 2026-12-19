import type { Pool } from 'pg';
import { databaseToday, domainWrite } from '../../db.js';
import { ApiError, missing } from '../../errors.js';
import { assertRecordIntegrity } from '../records/integrity.js';
import type { Athlete, AthleteProfile } from './queries.js';
import { findLinkedAthleteForUpdate, updateAthleteProfile } from './queries.js';

export function isActiveAthlete(athlete: Athlete, today: string): boolean {
  return athlete.joinedOn <= today && (athlete.leftOn === null || athlete.leftOn > today);
}

export function validateBirthDate(birthDate: string, today: string): void {
  if (birthDate > today) throw new ApiError(400, 'INVALID_BIRTH_DATE', 'Birth date cannot be in the future');
}

export function editOwnAthlete(pool: Pool, userId: number, input: AthleteProfile) {
  return domainWrite(pool, async db => {
    const athlete = await findLinkedAthleteForUpdate(db, userId);
    if (!athlete) missing();
    validateBirthDate(input.birthDate, await databaseToday(db));
    const updated = await updateAthleteProfile(db, athlete.id, input);
    await assertRecordIntegrity(db);
    return updated;
  });
}
