import type { PoolClient } from 'pg';
import type { Db } from '../../db.js';
import { rows } from '../../db.js';
import { conflict } from '../../errors.js';
import type { AthleteProfile } from '../athletes/queries.js';

export type MembershipDecision = 'approved' | 'rejected';

type Application = AthleteProfile & {
  id: number;
  status: 'pending' | MembershipDecision;
  submittedAt: Date;
};

const columns = `m.id, m.full_name AS "fullName", m.birth_date AS "birthDate", m.sex,
  m.status, m.submitted_at AS "submittedAt"`;

export async function getLatestApplication(db: Db, userId: number) {
  const [application] = await rows<Application>(db, `SELECT ${columns} FROM membership_applications m
    WHERE m.user_id = $1 ORDER BY m.id DESC LIMIT 1`, [userId]);
  return application ?? null;
}

export function listPendingApplications(db: Db) {
  return rows<Application & { email: string }>(db, `SELECT ${columns}, u.email
    FROM membership_applications m JOIN users u ON u.id = m.user_id
    WHERE m.status = 'pending' ORDER BY m.id`);
}

export async function insertApplication(db: PoolClient, userId: number, profile: AthleteProfile) {
  const [application] = await rows<Application>(db, `INSERT INTO membership_applications AS m
    (user_id, full_name, birth_date, sex) VALUES ($1, $2, $3, $4)
    ON CONFLICT (user_id) WHERE status = 'pending' DO NOTHING RETURNING ${columns}`,
  [userId, profile.fullName, profile.birthDate, profile.sex]);
  if (!application) conflict('An application is already pending');
  return application;
}

export async function decideApplication(db: PoolClient, id: number, status: MembershipDecision) {
  const [application] = await rows<Application & { userId: number }>(db, `UPDATE membership_applications m
    SET status = $2 WHERE m.id = $1 AND m.status = 'pending'
    RETURNING ${columns}, m.user_id AS "userId"`, [id, status]);
  if (!application) conflict('This application is no longer pending');
  return application;
}
