import type { PoolClient } from 'pg';
import { rows } from '../../db.js';
import { conflict } from '../../errors.js';

export async function assertRecordIntegrity(db: PoolClient): Promise<void> {
  const invalid = await rows(db, `SELECT cr.id FROM club_records cr
    JOIN results r ON r.id = cr.result_id JOIN event_registrations er ON er.id = r.registration_id
    JOIN athletes a ON a.id = er.athlete_id JOIN events e ON e.id = er.event_id
    WHERE NOT r.is_verified OR NOT e.is_record_eligible OR er.status <> 'finished'
    OR cr.distance_m <> e.distance_m OR cr.surface <> e.surface OR cr.sex <> a.sex
    OR cr.record_time <> r.finish_time OR cr.set_on <> e.event_date LIMIT 1`);
  if (invalid.length) conflict('This edit would invalidate an approved record or its history');
}
