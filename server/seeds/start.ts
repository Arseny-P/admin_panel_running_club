import { randomBytes } from 'node:crypto';
import { createPool } from '../src/db.js';
import { checkDemo, demoUrl } from './database.js';

process.env.DATABASE_URL = demoUrl();
process.env.JWT_SECRET = randomBytes(32).toString('hex');
const pool = createPool(process.env.DATABASE_URL);
try {
  if (!await checkDemo(pool)) throw new Error('Run npm run seed first');
} finally { await pool.end(); }

console.log('Demo mode: runclub_demo');
await import('../src/index.js');
