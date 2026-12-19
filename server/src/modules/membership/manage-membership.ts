import type { Pool } from 'pg';
import { databaseToday, domainWrite } from '../../db.js';
import { conflict, missing } from '../../errors.js';
import { isActiveAthlete, validateBirthDate } from '../athletes/manage-athletes.js';
import type { AthleteProfile } from '../athletes/queries.js';
import { endMembership, findLinkedAthleteForUpdate, insertAthlete, restartMembership } from '../athletes/queries.js';
import { assertRecordIntegrity } from '../records/integrity.js';
import type { MembershipDecision } from './queries.js';
import { decideApplication, insertApplication } from './queries.js';

export function applyForMembership(pool: Pool, userId: number, profile: AthleteProfile) {
  return domainWrite(pool, async db => {
    const today = await databaseToday(db);
    validateBirthDate(profile.birthDate, today);
    const athlete = await findLinkedAthleteForUpdate(db, userId);
    if (athlete && (athlete.joinedOn > today || isActiveAthlete(athlete, today))) {
      conflict('Membership already exists');
    }
    return insertApplication(db, userId, profile);
  });
}

export function reviewApplication(pool: Pool, id: number, decision: MembershipDecision) {
  return domainWrite(pool, async db => {
    const { userId, ...application } = await decideApplication(db, id, decision);
    if (decision === 'approved') {
      const today = await databaseToday(db);
      const athlete = await findLinkedAthleteForUpdate(db, userId);
      const { fullName, birthDate, sex } = application;
      const profile = { fullName, birthDate, sex };
      if (athlete) {
        if (athlete.joinedOn > today || isActiveAthlete(athlete, today)) conflict('Membership already exists');
        await restartMembership(db, athlete.id, profile);
        await assertRecordIntegrity(db);
      } else {
        await insertAthlete(db, { ...profile, userId, joinedOn: today, leftOn: null });
      }
    }
    return application;
  });
}

export function leaveClub(pool: Pool, userId: number) {
  return domainWrite(pool, async db => {
    const athlete = await findLinkedAthleteForUpdate(db, userId);
    if (!athlete) missing();
    const today = await databaseToday(db);
    if (athlete.leftOn !== null && athlete.leftOn <= today) return athlete;
    if (!isActiveAthlete(athlete, today)) conflict('An active membership is required');
    return endMembership(db, athlete.id);
  });
}
