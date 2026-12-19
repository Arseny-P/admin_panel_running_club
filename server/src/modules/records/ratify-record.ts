import type { Pool } from 'pg';
import { domainWrite, rows } from '../../db.js';
import { conflict, missing } from '../../errors.js';
import type { ClubRecord } from './queries.js';
import { getRecordById } from './queries.js';

type Candidate = Pick<ClubRecord, 'distanceM' | 'surface' | 'sex'> & {
  finishTimeSec: number;
  eventDate: string;
  isVerified: boolean;
  isRecordEligible: boolean;
};

export function ratifyRecord(pool: Pool, resultId: number, adminId: number): Promise<ClubRecord> {
  return domainWrite(pool, async db => {
    const [candidate] = await rows<Candidate>(db, `SELECT e.distance_m AS "distanceM", e.surface, a.sex,
      extract(epoch FROM r.finish_time)::double precision AS "finishTimeSec", e.event_date AS "eventDate",
      r.is_verified AS "isVerified", e.is_record_eligible AS "isRecordEligible"
      FROM results r JOIN event_registrations er ON er.id = r.registration_id
      JOIN events e ON e.id = er.event_id JOIN athletes a ON a.id = er.athlete_id WHERE r.id = $1`, [resultId]);
    if (!candidate) return missing();
    if (!candidate.isVerified || !candidate.isRecordEligible) {
      conflict('Record requires a verified result from an eligible event');
    }

    const { distanceM, surface, sex } = candidate;
    const values = [distanceM, surface, sex];
    const [current] = await rows<{ finishTimeSec: number }>(db,
      `SELECT extract(epoch FROM record_time)::double precision AS "finishTimeSec" FROM club_records
      WHERE distance_m = $1 AND surface = $2 AND sex = $3 AND is_current FOR UPDATE`, values);
    if (current && candidate.finishTimeSec >= current.finishTimeSec) {
      conflict('A new record must be strictly faster than the current record');
    }

    await db.query('UPDATE club_records SET is_current = false WHERE distance_m = $1 AND surface = $2 AND sex = $3 AND is_current', values);
    const [inserted] = await rows<{ id: number }>(db,
      `INSERT INTO club_records(distance_m, surface, sex, result_id, record_time, set_on, ratified_by)
      SELECT $1, $2, $3, id, finish_time, $5, $6 FROM results WHERE id = $4 RETURNING id`,
    [...values, resultId, candidate.eventDate, adminId]);
    return getRecordById(db, inserted!.id);
  });
}
