import pg from 'pg';
import type { Pool, PoolClient, QueryResultRow } from 'pg';
import { readdir, readFile } from 'node:fs/promises';

export function safeInteger(value: string): number {
  const number = Number(value);
  if (!Number.isSafeInteger(number)) throw new Error('Database integer exceeds JavaScript safe range');
  return number;
}
pg.types.setTypeParser(20, safeInteger);
pg.types.setTypeParser(1082, value => value);
export function createPool(connectionString: string, schema?: string): Pool {
  if (schema !== undefined && !/^[a-z][a-z0-9_]*$/.test(schema)) throw new Error('Invalid schema name');
  const pool = new pg.Pool({ connectionString, max: 10, connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 30000, options: `-c timezone=UTC -c statement_timeout=15000${schema ? ` -c search_path=${schema}` : ''}` });
  pool.on('error', () => { console.error('Database connection failed'); });
  return pool;
}
export type Db = Pool | PoolClient;
export async function rows<T extends QueryResultRow = Record<string, unknown>>(
  db: Db, sql: string, values: readonly unknown[] = [],
): Promise<T[]> {
  return (await db.query<T>(sql, [...values])).rows;
}

export async function databaseToday(db: Db): Promise<string> {
  const { rows: [calendar] } = await db.query<{ today: string }>('SELECT CURRENT_DATE AS today');
  return calendar!.today;
}

export async function transaction<T>(pool: Pool, work: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally { client.release(); }
}

const DOMAIN_WRITE_LOCK_KEY = 2;

export function domainWrite<T>(pool: Pool, work: (db: PoolClient) => Promise<T>): Promise<T> {
  return transaction(pool, async db => {
    await db.query('SELECT pg_advisory_xact_lock($1)', [DOMAIN_WRITE_LOCK_KEY]);
    return work(db);
  });
}

const MIGRATION_LOCK_KEY = 1;
const INITIAL_MIGRATION = 'initial.sql';
const LEGACY_INITIAL_MIGRATION = '001_initial.sql';

export async function migrate(pool: Pool): Promise<void> {
  await transaction(pool, async client => {
    await client.query('SELECT pg_advisory_xact_lock($1)', [MIGRATION_LOCK_KEY]);
    await client.query('CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())');
    const migrationDirectory = new URL('../migrations/', import.meta.url);
    const sqlFiles = (await readdir(migrationDirectory)).filter(name => name.endsWith('.sql')).sort();
    const orderedFiles = sqlFiles.includes(INITIAL_MIGRATION)
      ? [INITIAL_MIGRATION, ...sqlFiles.filter(name => name !== INITIAL_MIGRATION)]
      : sqlFiles;
    for (const fileName of orderedFiles) {
      const appliedNames = fileName === INITIAL_MIGRATION ? [fileName, LEGACY_INITIAL_MIGRATION] : [fileName];
      const [applied] = await rows(client, 'SELECT name FROM schema_migrations WHERE name = ANY($1::text[])', [appliedNames]);
      if (applied) continue;
      const sql = await readFile(new URL(fileName, migrationDirectory), 'utf8');
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations(name) VALUES ($1)', [fileName]);
    }
  });
}
