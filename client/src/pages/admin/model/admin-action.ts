import { type ActionFunctionArgs, data } from 'react-router-dom'

import { withSession } from '@/entities/user'
import { ApiError, apiRequest } from '@/shared/api'

export type AdminIntent =
  'approve-membership' | 'reject-membership' | 'save-event' | 'save-result' | 'ratify-record'
export type AdminActionData = { ok: boolean; message: string }

interface Mutation {
  path: string
  method: 'POST' | 'PATCH'
  body: object
  success: string
  conflict: string
}

function getMutation(form: FormData): Mutation | null {
  function field(name: string) {
    const value = form.get(name)
    return typeof value === 'string' ? value : ''
  }

  const rawId = field('id')
  const id = Number(rawId)
  if (rawId && (!Number.isSafeInteger(id) || id < 1)) return null

  switch (field('intent')) {
    case 'approve-membership':
    case 'reject-membership': {
      if (!rawId) return null
      const approved = field('intent') === 'approve-membership'
      return {
        path: `/membership/applications/${id}`,
        method: 'PATCH',
        body: { status: approved ? 'approved' : 'rejected' },
        success: approved ? 'Заявка на вступление одобрена.' : 'Заявка отклонена.',
        conflict: 'Заявка больше недоступна для рассмотрения. Проверьте актуальные данные.',
      }
    }
    case 'save-event':
      return {
        path: rawId ? `/events/${id}` : '/events',
        method: rawId ? 'PATCH' : 'POST',
        body: {
          name: field('name').trim(),
          eventDate: field('eventDate'),
          location: field('location').trim(),
          distanceM: Number(field('distanceM')),
          surface: field('surface'),
          elevationGainM: Number(field('elevationGainM')),
          isRecordEligible: form.has('isRecordEligible'),
        },
        success: 'Забег сохранён.',
        conflict: 'Забег с таким названием, датой и дистанцией уже существует.',
      }
    case 'save-result': {
      const registrationId = Number(field('registrationId'))
      if (!rawId && (!Number.isSafeInteger(registrationId) || registrationId < 1)) return null
      return {
        path: rawId ? `/results/${id}` : `/registrations/${registrationId}/result`,
        method: rawId ? 'PATCH' : 'POST',
        body: {
          finishTimeSec: Number(field('finishTimeSec')),
          placeOverall: field('placeOverall') ? Number(field('placeOverall')) : null,
          isVerified: form.has('isVerified'),
        },
        success: 'Результат сохранён.',
        conflict: 'Заявка должна быть подтверждена и ещё не иметь результата.',
      }
    }
    case 'ratify-record':
      return rawId
        ? {
            path: '/records',
            method: 'POST',
            body: { resultId: id },
            success: 'Рекорд утверждён.',
            conflict: 'Результат больше не подходит для рекорда. Проверьте актуальные данные.',
          }
        : null
    default:
      return null
  }
}

function failure(message: string, status: number) {
  return data({ ok: false, message } satisfies AdminActionData, { status })
}

export async function adminAction({ request }: ActionFunctionArgs) {
  const mutation = getMutation(await request.formData())
  return withSession(request, async (options) => {
    if (!mutation) return failure('Проверьте данные формы.', 400)

    try {
      await apiRequest(mutation.path, { ...options, method: mutation.method, body: mutation.body })
      return { ok: true, message: mutation.success } satisfies AdminActionData
    } catch (error) {
      request.signal.throwIfAborted()
      if (!(error instanceof ApiError))
        return failure('Не удалось сохранить. Попробуйте ещё раз.', 503)

      switch (error.status) {
        case 401:
          throw error
        case 400:
          return failure('Проверьте заполнение обязательных полей и допустимые значения.', 400)
        case 403:
          return failure('Для этого действия нужны права администратора.', 403)
        case 404:
          return failure('Запись не найдена. Обновите страницу.', 404)
        case 409:
          if (error.message === 'This edit would invalidate an approved record or its history') {
            return failure('Изменение затронет утверждённый рекорд или его историю.', 409)
          }
          if (error.message === 'A new record must be strictly faster than the current record') {
            return failure('Время должно быть меньше действующего рекорда.', 409)
          }
          return failure(mutation.conflict, 409)
        default:
          return failure('Не удалось сохранить. Попробуйте ещё раз.', 503)
      }
    }
  })
}
