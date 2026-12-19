import type { PoolClient } from 'pg';
import type { z } from 'zod';
import type { Db } from '../../db.js';
import { rows } from '../../db.js';
import { missing } from '../../errors.js';
import type { filters } from '../../schemas.js';
import type { resultCreate } from './schemas.js';

type ResultInput = z.infer<typeof resultCreate>;
type Result = ResultInput & { id: number; registrationId: number; createdAt: Date };
type Filters = z.infer<typeof filters>;

const resultColumns = 'id, registration_id AS "registrationId", extract(epoch FROM finish_time)::double precision AS "finishTimeSec", place_overall AS "placeOverall", is_verified AS "isVerified", created_at AS "createdAt"';

export async function getResultForUpdate(db: PoolClient, id: number): Promise<Result> {
  const [result] = await rows<Result>(db,
    `SELECT ${resultColumns} FROM results WHERE id = $1 FOR UPDATE`, [id]);
  return result ?? missing();
}

export async function insertResult(db: PoolClient, registrationId: number, input: ResultInput) {
  return (await rows<Result>(db, `INSERT INTO results(registration_id, finish_time, place_overall, is_verified)
    VALUES ($1, $2::double precision * interval '1 second', $3, $4) RETURNING ${resultColumns}`,
  [registrationId, input.finishTimeSec, input.placeOverall, input.isVerified]))[0]!;
}

export async function updateResult(db: PoolClient, id: number, input: ResultInput) {
  return (await rows<Result>(db, `UPDATE results SET finish_time = $2::double precision * interval '1 second',
    place_overall = $3, is_verified = $4 WHERE id = $1 RETURNING ${resultColumns}`,
  [id, input.finishTimeSec, input.placeOverall, input.isVerified]))[0]!;
}

const performanceColumns = `r.id, r.registration_id AS "registrationId",
  extract(epoch FROM r.finish_time)::double precision AS "finishTimeSec",
  r.place_overall AS "placeOverall", r.is_verified AS "isVerified", r.created_at AS "createdAt",
  er.athlete_id AS "athleteId", er.event_id AS "eventId", a.full_name AS "fullName", a.sex,
  e.name AS "eventName", e.event_date AS "eventDate", e.distance_m AS "distanceM", e.surface`;
const performanceFrom = `FROM results r JOIN event_registrations er ON er.id = r.registration_id
  JOIN athletes a ON a.id = er.athlete_id JOIN events e ON e.id = er.event_id`;
const performanceWhere = `WHERE ($1::bigint IS NULL OR er.athlete_id = $1)
  AND ($2::bigint IS NULL OR er.event_id = $2) AND ($3::integer IS NULL OR e.distance_m = $3)
  AND ($4::sex IS NULL OR a.sex = $4) AND ($5::surface IS NULL OR e.surface = $5)`;
function filterValues(filter: Filters): unknown[] {
  return [filter.athleteId ?? null, filter.eventId ?? null, filter.distanceM ?? null, filter.sex ?? null, filter.surface ?? null];
}
export async function performances(db: Db, filter: Filters) {
  return rows(db, `SELECT ${performanceColumns} ${performanceFrom} ${performanceWhere}
    ORDER BY e.event_date, e.id, r.id`, filterValues(filter));
}
export async function personalBests(db: Db, athleteId: number) {
  return rows(db, `SELECT DISTINCT ON (e.distance_m) ${performanceColumns}
    ${performanceFrom} WHERE er.athlete_id = $1 AND r.is_verified
    ORDER BY e.distance_m, r.finish_time, e.event_date, r.id`, [athleteId]);
}
