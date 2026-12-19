import type { LoaderFunctionArgs } from 'react-router-dom'

import { withSession } from '@/entities/user'
import { apiRequest, type EventDto, type RegistrationDto } from '@/shared/api'

export function eventsLoader({ request }: LoaderFunctionArgs) {
  return withSession(request, async (options) => {
    const [events, registrations] = await Promise.all([
      apiRequest<EventDto[]>('/events', options),
      apiRequest<RegistrationDto[]>('/registrations', options),
    ])
    return { events, registrations }
  })
}
