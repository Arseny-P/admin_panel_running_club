import type { PoolClient } from 'pg';
import type { Db } from '../../db.js';
import { rows } from '../../db.js';
import { missing } from '../../errors.js';
import type { RegStatus } from './schemas.js';

interface Registration {
  id: number;
  eventId: number;
  athleteId: number;
  status: RegStatus;
  bibNumber: string | null;
  createdAt: Date;
}

type PersonalRegistration = Pick<Registration, 'id' | 'eventId' | 'status'> & {
  eventName: string;
  eventDate: string;
  distanceM: number;
};

const registrationColumns = 'id, event_id AS "eventId", athlete_id AS "athleteId", status, bib_number AS "bibNumber", created_at AS "createdAt"';

export async function getRegistrationForUpdate(db: PoolClient, id: number): Promise<Registration> {
  const [registration] = await rows<Registration>(db,
    `SELECT ${registrationColumns} FROM event_registrations WHERE id = $1 FOR UPDATE`, [id]);
  return registration ?? missing();
}

export async function listRegistrations(db: Db, filter: { athleteId?: number | undefined; eventId?: number | undefined }): Promise<Registration[]> {
  return rows<Registration>(db, `SELECT ${registrationColumns} FROM event_registrations
    WHERE ($1::bigint IS NULL OR athlete_id = $1) AND ($2::bigint IS NULL OR event_id = $2) ORDER BY id`,
  [filter.athleteId ?? null, filter.eventId ?? null]);
}

export function listPersonalRegistrations(db: Db, userId: number) {
  return rows<PersonalRegistration>(db, `SELECT er.id, er.event_id AS "eventId", er.status,
    e.name AS "eventName", e.event_date AS "eventDate", e.distance_m AS "distanceM"
    FROM athletes a JOIN event_registrations er ON er.athlete_id = a.id
    JOIN events e ON e.id = er.event_id
    WHERE a.user_id = $1
    ORDER BY e.event_date DESC, e.name, e.distance_m, er.id`, [userId]);
}

export async function insertRegistration(db: PoolClient, eventId: number, athleteId: number, bibNumber: string | null) {
  return (await rows<Registration>(db, `INSERT INTO event_registrations(event_id, athlete_id, bib_number)
    VALUES ($1, $2, $3) RETURNING ${registrationColumns}`, [eventId, athleteId, bibNumber]))[0]!;
}

export async function updateRegistrationStatus(db: PoolClient, id: number, status: RegStatus, bibNumber: string | null) {
  return (await rows<Registration>(db, `UPDATE event_registrations SET status = $2, bib_number = $3
    WHERE id = $1 RETURNING ${registrationColumns}`, [id, status, bibNumber]))[0]!;
}

export async function markRegistrationFinished(db: PoolClient, id: number): Promise<void> {
  await db.query("UPDATE event_registrations SET status = 'finished' WHERE id = $1", [id]);
}
