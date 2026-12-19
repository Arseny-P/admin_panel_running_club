import { type ActionFunctionArgs, data, type LoaderFunctionArgs } from 'react-router-dom'

import { withSession } from '@/entities/user'
import {
  ApiError,
  apiRequest,
  type MembershipApplicationDto,
  type PersonalRegistrationDto,
} from '@/shared/api'

export function profileLoader({ request }: LoaderFunctionArgs) {
  return withSession(request, async (options) => {
    const [application, registrations] = await Promise.all([
      apiRequest<MembershipApplicationDto | null>('/membership/me', options),
      apiRequest<PersonalRegistrationDto[]>('/registrations/me', options),
    ])
    return { application, registrations }
  })
}

export type ProfileActionData = { ok: boolean; message: string }

function failure(message: string, status: number) {
  return data({ ok: false, message } satisfies ProfileActionData, { status })
}

export async function profileAction({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  const intent = form.get('intent')
  const profile = {
    fullName: String(form.get('fullName') ?? '').trim(),
    birthDate: String(form.get('birthDate') ?? ''),
    sex: form.get('sex'),
  }

  return withSession(request, async (options) => {
    try {
      switch (intent) {
        case 'apply':
          await apiRequest('/membership/applications', {
            ...options,
            method: 'POST',
            body: profile,
          })
          return {
            ok: true,
            message: 'Заявка на вступление отправлена.',
          } satisfies ProfileActionData
        case 'edit':
          await apiRequest('/athletes/me', { ...options, method: 'PATCH', body: profile })
          return { ok: true, message: 'Профиль сохранён.' } satisfies ProfileActionData
        case 'leave':
          await apiRequest('/membership/me/leave', { ...options, method: 'POST' })
          return { ok: true, message: 'Вы вышли из клуба.' } satisfies ProfileActionData
        default:
          return failure('Проверьте данные формы.', 400)
      }
    } catch (error) {
      request.signal.throwIfAborted()
      if (error instanceof ApiError) {
        if (error.status === 401) throw error
        if (error.code === 'INVALID_BIRTH_DATE') {
          return failure('Дата рождения не может быть в будущем.', 400)
        }
        if (error.status === 400) return failure('Проверьте данные формы.', 400)
        if (error.status === 404) return failure('Ваш профиль спортсмена ещё не создан.', 404)
        if (error.status === 409) {
          if (error.message === 'This edit would invalidate an approved record or its history') {
            return failure('Изменение затронет категорию утверждённого рекорда.', 409)
          }
          return failure('Статус членства изменился. Проверьте актуальные данные.', 409)
        }
      }
      return failure('Не удалось сохранить. Попробуйте ещё раз.', 503)
    }
  })
}
