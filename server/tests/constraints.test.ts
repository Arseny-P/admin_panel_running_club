import assert from 'node:assert/strict';
import { test } from 'node:test';
import { club } from './helpers/fixtures.js';
import { database } from './helpers/database.js';

test('T20 UNIQUE запрещает повторный email', async t => {
  const pool = await database(t);
  const sql = "INSERT INTO users(email,password_hash) VALUES ('a@example.com','unused')";
  await pool.query(sql);
  await assert.rejects(pool.query(sql), { code: '23505' });
});

test('T21 FOREIGN KEY запрещает результат без регистрации', async t => {
  const pool = await database(t);
  await assert.rejects(pool.query("INSERT INTO results(registration_id,finish_time) VALUES (123,'1 minute')"), { code: '23503' });
});

test('T22 CHECK запрещает отрицательную дистанцию и нулевое время', async t => {
  const { pool, confirmed } = await club(t);
  await assert.rejects(pool.query("INSERT INTO events(name,event_date,distance_m,surface) VALUES ('X',CURRENT_DATE,-1,'road')"),
    { code: '23514' });
  const row = await confirmed();
  await assert.rejects(pool.query("INSERT INTO results(registration_id,finish_time) VALUES ($1,'0 seconds')", [row.id]),
    { code: '23514' });
});

test('T23 Отложенные триггеры проверяют обе стороны связи при COMMIT', async t => {
  const { pool, confirmed } = await club(t);
  const { id } = await confirmed();
  const client = await pool.connect();
  try {
    for (const sql of [
      "UPDATE event_registrations SET status='finished' WHERE id=$1",
      "INSERT INTO results(registration_id,finish_time) VALUES ($1,'20 minutes')",
    ]) {
      await client.query('BEGIN');
      assert.equal((await client.query(sql, [id])).rowCount, 1);
      await assert.rejects(client.query('COMMIT'), { code: '23514' });
    }
    assert.equal((await client.query('SELECT status FROM event_registrations')).rows[0].status, 'confirmed');
    assert.equal((await client.query('SELECT id FROM results')).rowCount, 0);
  } finally { client.release(true); }
});
