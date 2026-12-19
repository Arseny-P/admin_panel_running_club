import type { z } from 'zod';
import type { Db } from '../../db.js';
import { rows } from '../../db.js';
import type { filters, sex, surface } from '../../schemas.js';

export interface ClubRecord {
  id: number;
  distanceM: number;
  surface: z.infer<typeof surface>;
  sex: z.infer<typeof sex>;
  resultId: number;
  recordTimeSec: number;
  setOn: string;
  isCurrent: boolean;
  ratifiedBy: number;
  athleteId: number;
  eventId: number;
  fullName: string;
}

const recordSelect = `SELECT cr.id, cr.distance_m AS "distanceM", cr.surface, cr.sex,
  cr.result_id AS "resultId", extract(epoch FROM cr.record_time)::double precision AS "recordTimeSec",
  cr.set_on AS "setOn", cr.is_current AS "isCurrent", cr.ratified_by AS "ratifiedBy",
  er.athlete_id AS "athleteId", er.event_id AS "eventId", a.full_name AS "fullName"
  FROM club_records cr JOIN results r ON r.id = cr.result_id
  JOIN event_registrations er ON er.id = r.registration_id JOIN athletes a ON a.id = er.athlete_id`;

export function listRecords(db: Db, filter: z.infer<typeof filters>, history: boolean) {
  return rows<ClubRecord>(db, `${recordSelect}
    WHERE ($1::integer IS NULL OR cr.distance_m = $1) AND ($2::sex IS NULL OR cr.sex = $2)
    AND ($3::surface IS NULL OR cr.surface = $3) AND ($4::bigint IS NULL OR er.athlete_id = $4)
    AND ($5::bigint IS NULL OR er.event_id = $5) ${history ? '' : 'AND cr.is_current'}
    ORDER BY cr.distance_m, cr.surface, cr.sex, cr.id`,
  [filter.distanceM ?? null, filter.sex ?? null, filter.surface ?? null, filter.athleteId ?? null, filter.eventId ?? null]);
}

export async function getRecordById(db: Db, id: number): Promise<ClubRecord> {
  const [record] = await rows<ClubRecord>(db, `${recordSelect} WHERE cr.id = $1`, [id]);
  if (!record) throw new Error('Newly ratified record not found');
  return record;
}
