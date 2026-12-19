import type { PoolClient } from 'pg';
import type { z } from 'zod';
import type { Db } from '../../db.js';
import { rows } from '../../db.js';
import { missing } from '../../errors.js';
import type { eventCreate } from './schemas.js';

type EventInput = z.infer<typeof eventCreate>;
type RaceEvent = EventInput & { id: number };

const eventColumns = `id, name, event_date AS "eventDate", location, distance_m AS "distanceM",
  surface, elevation_gain_m AS "elevationGainM", is_record_eligible AS "isRecordEligible"`;
const eventById = `SELECT ${eventColumns} FROM events WHERE id = $1`;

export function listEvents(db: Db) {
  return rows<RaceEvent>(db, `SELECT ${eventColumns} FROM events ORDER BY id`);
}

export async function getEvent(db: Db, id: number): Promise<RaceEvent> {
  const [event] = await rows<RaceEvent>(db, eventById, [id]);
  return event ?? missing();
}

export async function getEventForUpdate(db: PoolClient, id: number): Promise<RaceEvent> {
  const [event] = await rows<RaceEvent>(db, `${eventById} FOR UPDATE`, [id]);
  return event ?? missing();
}

export async function insertEvent(db: PoolClient, input: EventInput): Promise<RaceEvent> {
  const [event] = await rows<RaceEvent>(db, `INSERT INTO events(name, event_date, location, distance_m, surface, elevation_gain_m, is_record_eligible)
    VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING ${eventColumns}`,
  [input.name, input.eventDate, input.location, input.distanceM, input.surface, input.elevationGainM, input.isRecordEligible]);
  return event ?? missing();
}

export async function updateEvent(db: PoolClient, id: number, input: EventInput): Promise<RaceEvent> {
  const [event] = await rows<RaceEvent>(db, `UPDATE events
    SET name = $2, event_date = $3, location = $4, distance_m = $5, surface = $6,
        elevation_gain_m = $7, is_record_eligible = $8
    WHERE id = $1 RETURNING ${eventColumns}`,
  [id, input.name, input.eventDate, input.location, input.distanceM, input.surface, input.elevationGainM, input.isRecordEligible]);
  return event ?? missing();
}

export async function getEventRoster(db: Db, eventId: number) {
  return rows(db, `SELECT er.id, er.event_id AS "eventId", er.athlete_id AS "athleteId", er.status,
    er.bib_number AS "bibNumber", er.created_at AS "createdAt", a.full_name AS "fullName", a.sex,
    r.id AS "resultId", extract(epoch FROM r.finish_time)::double precision AS "finishTimeSec",
    r.place_overall AS "placeOverall", r.is_verified AS "isVerified"
    FROM event_registrations er JOIN athletes a ON a.id = er.athlete_id
    LEFT JOIN results r ON r.registration_id = er.id WHERE er.event_id = $1
    ORDER BY r.finish_time NULLS LAST, er.id`, [eventId]);
}
