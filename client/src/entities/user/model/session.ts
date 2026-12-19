import { replace } from 'react-router-dom'

import { ApiError, apiRequest, type LoginDto } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { createStore, useStore } from '@/shared/lib'

import type { User } from './types'

const STORAGE_KEY = 'runclub.session.token'

function readToken() {
  try {
    return sessionStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

interface Session {
  token: string
  user: User | null
}

const savedToken = readToken()
const store = createStore<Session | null>(savedToken ? { token: savedToken, user: null } : null)
let pending: { token: string; promise: Promise<void> } | null = null

function setSession(session: Session | null) {
  store.set(session)
  try {
    if (session) sessionStorage.setItem(STORAGE_KEY, session.token)
    else sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    return
  }
}

async function authenticate(path: string, email: string, password: string, signal: AbortSignal) {
  const session = await apiRequest<LoginDto>(path, {
    method: 'POST',
    body: { email, password },
    signal,
  })
  signal.throwIfAborted()
  setSession(session)
}

export function signIn(email: string, password: string, signal: AbortSignal) {
  return authenticate('/auth/login', email, password, signal)
}

export function signUp(email: string, password: string, signal: AbortSignal) {
  return authenticate('/auth/register', email, password, signal)
}

export function signOut() {
  setSession(null)
}

export function useViewer(): User | null {
  return useStore(store)?.user ?? null
}

export async function restoreSession() {
  const session = store.get()
  if (!session || session.user) return session

  const { token } = session
  if (pending?.token !== token) {
    const promise = apiRequest<User>('/auth/me', { token })
      .then((user) => {
        if (store.get() === session) setSession({ token, user })
      })
      .catch((error: unknown) => {
        if (store.get() !== session) return
        if (error instanceof ApiError && error.status === 401) {
          signOut()
          return
        }
        throw error
      })
      .finally(() => {
        if (pending?.promise === promise) pending = null
      })
    pending = { token, promise }
  }
  await pending.promise
  return store.get()
}

export async function withSession<T>(
  request: Request,
  run: (options: { token: string; signal: AbortSignal }) => Promise<T>,
): Promise<T> {
  const url = new URL(request.url)
  const next = new URLSearchParams({ next: url.pathname + url.search })
  const session = await restoreSession()
  request.signal.throwIfAborted()
  if (!session) throw replace(`${ROUTES.login}?${next}`)

  try {
    return await run({ token: session.token, signal: request.signal })
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      if (store.get() === session) signOut()
      if (!store.get()) throw replace(`${ROUTES.login}?${next}`)
    }
    throw error
  }
}
