import { data, type LoaderFunctionArgs } from 'react-router-dom'

import { withSession } from '@/entities/user'
import {
  ApiError,
  apiRequest,
  type AthleteDto,
  type EventDto,
  parseRouteId,
  type PerformanceDto,
  type RegistrationDto,
} from '@/shared/api'

const NOT_FOUND = 'Спортсмен не найден'

export interface AthleteStart {
  registration: RegistrationDto
  event: EventDto
  result: PerformanceDto | undefined
}

export function athleteLoader({ request, params }: LoaderFunctionArgs) {
  return withSession(request, async (options) => {
    const id = parseRouteId(params.athleteId, NOT_FOUND)
    try {
      const [athlete, registrations, results, bests, events] = await Promise.all([
        apiRequest<AthleteDto>(`/athletes/${id}`, options),
        apiRequest<RegistrationDto[]>(`/registrations?athleteId=${id}`, options),
        apiRequest<PerformanceDto[]>(`/results?athleteId=${id}`, options),
        apiRequest<PerformanceDto[]>(`/athletes/${id}/personal-bests`, options),
        apiRequest<EventDto[]>('/events', options),
      ])

      const eventsById = new Map(events.map((event) => [event.id, event]))
      const resultsByRegistration = new Map(
        results.map((result) => [result.registrationId, result]),
      )
      const starts = registrations
        .flatMap((registration): AthleteStart[] => {
          const event = eventsById.get(registration.eventId)
          const result = resultsByRegistration.get(registration.id)
          return event ? [{ registration, event, result }] : []
        })
        .sort((a, b) => b.event.eventDate.localeCompare(a.event.eventDate))

      return { athlete, registrations, starts, bests }
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) throw data(NOT_FOUND, { status: 404 })
      throw error
    }
  })
}
