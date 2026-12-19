import type { z } from 'zod';
import type { Db } from '../../db.js';
import { rows } from '../../db.js';
import { missing } from '../../errors.js';
import type { role } from './schemas.js';

export type User = { id: number; email: string; role: z.infer<typeof role>; createdAt: Date };

const userColumns = 'id, email, role, created_at AS "createdAt"';

export function listUsers(db: Db) {
  return rows<User>(db, `SELECT ${userColumns} FROM users ORDER BY id`);
}

export async function findUserById(db: Db, id: number) {
  const [user] = await rows<User>(db, `SELECT ${userColumns} FROM users WHERE id = $1`, [id]);
  return user;
}

export async function findUserByEmail(db: Db, email: string) {
  const [user] = await rows<User & { passwordHash: string }>(db,
    `SELECT ${userColumns}, password_hash AS "passwordHash" FROM users WHERE email = $1`, [email]);
  return user;
}

export async function insertUser(db: Db, email: string, passwordHash: string, role: User['role']): Promise<User> {
  return (await rows<User>(db, `INSERT INTO users(email, password_hash, role) VALUES ($1, $2, $3) RETURNING ${userColumns}`,
    [email, passwordHash, role]))[0]!;
}

export async function updateUserRole(db: Db, id: number, role: User['role']): Promise<User> {
  return (await rows<User>(db, `UPDATE users SET role = $2 WHERE id = $1 RETURNING ${userColumns}`,
    [id, role]))[0] ?? missing();
}
