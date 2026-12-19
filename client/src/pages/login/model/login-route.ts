import { type ActionFunctionArgs, data, type LoaderFunctionArgs, replace } from 'react-router-dom'

import { restoreSession, signIn, signUp } from '@/entities/user'
import { ApiError } from '@/shared/api'
import { ROUTES } from '@/shared/config'

function destination(request: Request) {
  const url = new URL(request.url)
  const next = url.searchParams.get('next')
  if (!next?.startsWith('/') || next.startsWith('//') || next.includes('\\')) return ROUTES.athletes
  const target = new URL(next, url.origin)
  if (
    target.origin !== url.origin ||
    target.pathname.startsWith('//') ||
    target.pathname === ROUTES.login ||
    target.pathname === ROUTES.register
  ) {
    return ROUTES.athletes
  }
  return target.pathname + target.search + target.hash
}

export async function registerLoader() {
  return (await restoreSession()) ? replace(ROUTES.profile) : null
}

export async function registerAction({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  const email = String(form.get('email') ?? '').trim()
  const password = String(form.get('password') ?? '')

  try {
    await signUp(email, password, request.signal)
    return replace(ROUTES.profile)
  } catch (error) {
    request.signal.throwIfAborted()
    if (error instanceof ApiError) {
      switch (error.status) {
        case 400:
          return data({ error: 'Введите email и пароль длиной от 8 символов.' }, { status: 400 })
        case 409:
          return data({ error: 'Аккаунт с таким email уже существует.' }, { status: 409 })
        case 429:
          return data({ error: 'Слишком много попыток. Попробуйте позже.' }, { status: 429 })
      }
    }
    return data({ error: 'Не удалось создать аккаунт. Попробуйте ещё раз.' }, { status: 503 })
  }
}

export async function loginLoader({ request }: LoaderFunctionArgs) {
  return (await restoreSession()) ? replace(destination(request)) : null
}

export async function loginAction({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  const email = String(form.get('email') ?? '').trim()
  const password = String(form.get('password') ?? '')

  try {
    await signIn(email, password, request.signal)
    return replace(destination(request))
  } catch (error) {
    request.signal.throwIfAborted()
    if (error instanceof ApiError) {
      if (error.status === 400 || error.status === 401) {
        return data({ error: 'Неверный email или пароль' }, { status: error.status })
      }
      if (error.status === 429) {
        return data({ error: 'Слишком много попыток. Попробуйте позже.' }, { status: 429 })
      }
    }
    return data({ error: 'Не удалось войти. Попробуйте ещё раз.' }, { status: 503 })
  }
}
