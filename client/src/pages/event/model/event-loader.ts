import { data, type LoaderFunctionArgs } from 'react-router-dom'

import { withSession } from '@/entities/user'
import { ApiError, apiRequest, type EventDto, parseRouteId, type RosterRowDto } from '@/shared/api'

const NOT_FOUND = 'Забег не найден'

export function eventLoader({ request, params }: LoaderFunctionArgs) {
  return withSession(request, async (options) => {
    const id = parseRouteId(params.eventId, NOT_FOUND)
    try {
      const [event, roster] = await Promise.all([
        apiRequest<EventDto>(`/events/${id}`, options),
        apiRequest<RosterRowDto[]>(`/events/${id}/roster`, options),
      ])
      return { event, roster }
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) throw data(NOT_FOUND, { status: 404 })
      throw error
    }
  })
}
