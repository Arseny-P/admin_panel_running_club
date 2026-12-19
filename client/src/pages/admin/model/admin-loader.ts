import type { LoaderFunctionArgs } from 'react-router-dom'

import { withSession } from '@/entities/user'
import {
  apiRequest,
  type ClubRecordDto,
  type EventDto,
  type PendingMembershipApplicationDto,
  type RosterRowDto,
  type UserDto,
} from '@/shared/api'

export type AdminTab = 'athletes' | 'events' | 'results'

export function adminLoader({ request }: LoaderFunctionArgs) {
  const params = new URL(request.url).searchParams
  const tab = params.get('tab')

  return withSession(request, async (options) => {
    if (tab !== 'events' && tab !== 'results') {
      const applications = await apiRequest<PendingMembershipApplicationDto[]>(
        '/membership/applications',
        options,
      )
      return { tab: 'athletes', applications } as const
    }

    const viewer = await apiRequest<UserDto>('/auth/me', options)
    if (viewer.role !== 'admin') {
      throw new Response('Administrator access required', { status: 403 })
    }

    const events = (await apiRequest<EventDto[]>('/events', options)).sort(
      (a, b) => b.eventDate.localeCompare(a.eventDate) || a.name.localeCompare(b.name, 'ru'),
    )
    if (tab === 'events') return { tab, events } as const

    const event = events.find(({ id }) => String(id) === params.get('eventId')) ?? null
    if (!event) return { tab, events, event, roster: [], currentRecords: [] } as const

    const [roster, currentRecords] = await Promise.all([
      apiRequest<RosterRowDto[]>(`/events/${event.id}/roster`, options),
      event.isRecordEligible
        ? apiRequest<ClubRecordDto[]>(
            `/records?distanceM=${event.distanceM}&surface=${event.surface}`,
            options,
          )
        : [],
    ])
    return { tab, events, event, roster, currentRecords } as const
  })
}
