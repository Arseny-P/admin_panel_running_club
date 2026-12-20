import { createPool, domainWrite, migrate } from '../src/db.js';
import { checkDemo, demoUrl, ensureDatabase } from './database.js';
import { populate } from './populate.js';

async function main() {
  const url = demoUrl();
  const password = process.env.DEMO_PASSWORD;
  if (!password || password.length < 8 || password.length > 256) {
    throw new Error('Set DEMO_PASSWORD (8–256 characters)');
  }
  await ensureDatabase();
  const pool = createPool(url);
  try {
    await checkDemo(pool, true);
    await migrate(pool);
    const inserted = await domainWrite(pool, async db => {
      if ((await db.query('SELECT loaded_at FROM runclub_demo_seed LIMIT 1')).rowCount) return false;
      await populate(db, password);
      await db.query('INSERT INTO runclub_demo_seed DEFAULT VALUES');
      return true;
    });
    console.log(inserted ? 'Demo loaded: 155 records' : 'Demo already loaded. No changes.');
  } finally { await pool.end(); }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Demo setup failed');
  process.exitCode = 1;
});
