import { type ActionFunctionArgs, data } from 'react-router-dom'

import { withSession } from '@/entities/user'
import { ApiError, apiRequest, type RegistrationDto } from '@/shared/api'

export type RegistrationActionData = { error: string } | { ok: true }

export async function registrationAction({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  const intent = form.get('intent')
  const id = Number(form.get('id'))
  const status = form.get('status')

  return withSession(request, async (options) => {
    if (
      !Number.isSafeInteger(id) ||
      id < 1 ||
      (intent !== 'register' && intent !== 'change-status')
    ) {
      return data({ error: 'Неверные данные заявки.' }, { status: 400 })
    }

    try {
      if (intent === 'register') {
        await apiRequest<RegistrationDto>(`/events/${id}/registrations`, {
          ...options,
          method: 'POST',
          body: {},
        })
      } else {
        await apiRequest<RegistrationDto>(`/registrations/${id}/status`, {
          ...options,
          method: 'PATCH',
          body: { status },
        })
      }
      return { ok: true } satisfies RegistrationActionData
    } catch (error) {
      request.signal.throwIfAborted()
      if (error instanceof ApiError) {
        if (error.status === 401) throw error
        if (error.status === 400) {
          return data({ error: 'Неверные данные заявки.' }, { status: 400 })
        }
        if (error.status === 403) {
          const message =
            error.code === 'ACTIVE_ATHLETE_REQUIRED'
              ? 'Подавать заявки могут только действующие участники клуба.'
              : 'У вас нет прав для этого действия.'
          return data({ error: message }, { status: 403 })
        }
        if (error.status === 409) {
          return data(
            { error: 'Действие не выполнено. Проверьте актуальный статус заявки.' },
            { status: 409 },
          )
        }
        if (error.status === 404) {
          return data({ error: 'Забег или заявка не найдены.' }, { status: 404 })
        }
      }
      return data({ error: 'Не удалось выполнить действие. Попробуйте ещё раз.' }, { status: 503 })
    }
  })
}
