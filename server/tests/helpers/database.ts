import { randomUUID } from 'node:crypto';
import type { TestContext } from 'node:test';
import { createPool, migrate } from '../../src/db.js';

export async function database(t: TestContext) {
  const url = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL;
  if (!url) throw new Error('Set TEST_DATABASE_URL or DATABASE_URL');
  const target = new URL(url);
  if (!process.env.TEST_DATABASE_URL && !['localhost', '127.0.0.1', '[::1]'].includes(target.hostname)) {
    throw new Error('Use an explicit TEST_DATABASE_URL for remote PostgreSQL');
  }
  if (target.searchParams.has('options')) throw new Error('Tests require a dedicated search_path');
  const schema = 'test_' + randomUUID().replaceAll('-', '');
  const owner = createPool(url);
  const pool = createPool(url, schema);
  let created = false;
  t.after(async () => {
    try {
      await pool.end();
      if (created) await owner.query('DROP SCHEMA ' + schema + ' CASCADE');
    } finally { await owner.end(); }
  });
  await owner.query('CREATE SCHEMA ' + schema);
  created = true;
  if ((await pool.query('SELECT current_schema() AS name')).rows[0].name !== schema) {
    throw new Error('Unexpected test schema');
  }
  await migrate(pool);
  return pool;
}
