import type { Pool } from 'pg';
import { createPool } from '../src/db.js';

export function demoUrl() {
  const url = new URL(process.env.DATABASE_URL ?? '');
  if (!['postgres:', 'postgresql:'].includes(url.protocol) ||
      !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) ||
      url.search || url.hash || !/^\/[a-zA-Z0-9_-]+$/.test(url.pathname) ||
      url.pathname === '/runclub_demo') {
    throw new Error('Use a local DATABASE_URL without parameters, distinct from runclub_demo');
  }
  url.pathname = '/runclub_demo';
  return url.href;
}

export async function ensureDatabase() {
  const owner = createPool(process.env.DATABASE_URL!);
  try {
    const existing = await owner.query("SELECT 1 FROM pg_database WHERE datname='runclub_demo'");
    if (!existing.rowCount) await owner.query('CREATE DATABASE runclub_demo');
  } finally { await owner.end(); }
}

export async function checkDemo(pool: Pool, initialize = false) {
  const { rows: [state] } = await pool.query(`
    SELECT current_database() AS name, current_schema() AS schema,
           to_regclass('public.runclub_demo_seed') IS NOT NULL AS ready`);
  if (state.name !== 'runclub_demo' || state.schema !== 'public') throw new Error('Unexpected demo target');
  if (!state.ready) {
    if (!initialize) return false;
    const existing = await pool.query("SELECT 1 FROM pg_tables WHERE schemaname='public' LIMIT 1");
    if (existing.rowCount) throw new Error('Existing tables in runclub_demo. Refusing to overwrite.');
    // An empty marker permits a retry after a migration or data import failure.
    await pool.query('CREATE TABLE runclub_demo_seed (loaded_at timestamptz NOT NULL DEFAULT now())');
    return false;
  }
  return (await pool.query('SELECT loaded_at FROM runclub_demo_seed LIMIT 1')).rowCount === 1;
}
