import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import type { TestContext } from 'node:test';
import { createApp } from '../../src/app.js';
import { database } from './database.js';

export async function setup(t: TestContext) {
  const pool = await database(t);
  const app = createApp(pool, { JWT_SECRET: randomBytes(32).toString('hex'), CLIENT_ORIGIN: 'http://localhost' });
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise<void>(resolve => server.close(() => resolve())));
  const address = server.address();
  assert(address && typeof address !== 'string');
  const base = 'http://127.0.0.1:' + address.port + '/api';

  async function request(method: string, path: string, status: number | number[], token = '', body?: object) {
    const response = await fetch(base + path, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      ...(body && { body: JSON.stringify(body) }),
    });
    const data = await response.json();
    assert([status].flat().includes(response.status), method + ' ' + path + ' returned ' + response.status + ' ' + data.error?.code);
    return data;
  }
  return { pool, request };
}
