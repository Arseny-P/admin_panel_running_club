import express from 'express';
import { rateLimit } from 'express-rate-limit';
import type { Pool } from 'pg';
import { pathId } from '../../schemas.js';
import { adminOnly, currentUser, signToken } from './auth.js';
import { createLogin } from './login.js';
import { editUserRole, registerMember } from './manage-accounts.js';
import { listUsers } from './queries.js';
import { login, registration, userPatch } from './schemas.js';

export function createPublicAuthRouter(pool: Pool, secret: string) {
  const router = express.Router();
  const signIn = createLogin(pool, secret);
  router.post('/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-8', legacyHeaders: false,
    handler: (_req, res) => { res.status(429).json({ error: { code: 'RATE_LIMITED', message: 'Too many login attempts; try again later' } }); },
  }), async (req, res) => {
    res.json(await signIn(login.parse(req.body)));
  });
  router.post('/auth/register', rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-8', legacyHeaders: false,
    handler: (_req, res) => { res.status(429).json({ error: { code: 'RATE_LIMITED', message: 'Too many registration attempts; try again later' } }); },
  }), async (req, res) => {
    const user = await registerMember(pool, registration.parse(req.body));
    res.status(201).json({ token: signToken(user, secret), user });
  });
  return router;
}

export function createAccountsRouter(pool: Pool) {
  const router = express.Router();
  router.get('/auth/me', (_req, res) => { res.json(currentUser(res)); });
  router.get('/users', adminOnly, async (_req, res) => { res.json(await listUsers(pool)); });
  router.patch('/users/:id', adminOnly, async (req, res) => {
    res.json(await editUserRole(pool, pathId.parse(req.params.id), userPatch.parse(req.body).role));
  });
  return router;
}
