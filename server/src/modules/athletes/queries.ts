import type { PoolClient } from 'pg';
import type { z } from 'zod';
import type { Db } from '../../db.js';
import { rows } from '../../db.js';
import { missing } from '../../errors.js';
import type { athleteProfile } from './schemas.js';

export type AthleteProfile = z.infer<typeof athleteProfile>;
type AthleteInput = AthleteProfile & { userId: number | null; joinedOn: string; leftOn: string | null };
export type Athlete = AthleteInput & { id: number };

const athleteColumns = `id, user_id AS "userId", full_name AS "fullName",
  birth_date AS "birthDate", sex, joined_on AS "joinedOn", left_on AS "leftOn"`;
const athleteById = `SELECT ${athleteColumns} FROM athletes WHERE id = $1`;

export function listAthletes(db: Db) {
  return rows<Athlete>(db, `SELECT ${athleteColumns} FROM athletes ORDER BY id`);
}

export async function getAthlete(db: Db, id: number): Promise<Athlete> {
  const [athlete] = await rows<Athlete>(db, athleteById, [id]);
  return athlete ?? missing();
}

export async function findLinkedAthleteForUpdate(db: PoolClient, userId: number) {
  const [athlete] = await rows<Athlete>(db,
    `SELECT ${athleteColumns} FROM athletes WHERE user_id = $1 FOR UPDATE`, [userId]);
  return athlete;
}

export async function insertAthlete(db: PoolClient, input: AthleteInput): Promise<Athlete> {
  const [athlete] = await rows<Athlete>(db, `INSERT INTO athletes(user_id, full_name, birth_date, sex, joined_on, left_on)
    VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${athleteColumns}`,
  [input.userId, input.fullName, input.birthDate, input.sex, input.joinedOn, input.leftOn]);
  return athlete ?? missing();
}

export async function updateAthleteProfile(db: PoolClient, id: number, input: AthleteProfile): Promise<Athlete> {
  const [athlete] = await rows<Athlete>(db, `UPDATE athletes
    SET full_name = $2, birth_date = $3, sex = $4
    WHERE id = $1 RETURNING ${athleteColumns}`,
  [id, input.fullName, input.birthDate, input.sex]);
  return athlete ?? missing();
}

export async function endMembership(db: PoolClient, id: number): Promise<Athlete> {
  const [athlete] = await rows<Athlete>(db,
    `UPDATE athletes SET left_on = CURRENT_DATE WHERE id = $1 RETURNING ${athleteColumns}`, [id]);
  return athlete ?? missing();
}

export async function restartMembership(db: PoolClient, id: number, input: AthleteProfile): Promise<Athlete> {
  const [athlete] = await rows<Athlete>(db, `UPDATE athletes
    SET full_name = $2, birth_date = $3, sex = $4, joined_on = CURRENT_DATE, left_on = NULL
    WHERE id = $1 RETURNING ${athleteColumns}`, [id, input.fullName, input.birthDate, input.sex]);
  return athlete ?? missing();
}
