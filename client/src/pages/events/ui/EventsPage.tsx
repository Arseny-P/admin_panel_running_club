import { Flex, SegmentedRadioGroup, Text } from '@gravity-ui/uikit'
import { useMemo, useState } from 'react'
import { useLoaderData } from 'react-router-dom'

import { useAthleteByUserId } from '@/entities/athlete'
import {
  EventCard,
  isUpcoming,
  type RaceEvent,
  type Surface,
  SURFACE_LABEL,
  SURFACES,
} from '@/entities/event'
import { isActiveRegistration, type Registration } from '@/entities/registration'
import { useViewer } from '@/entities/user'
import { RegisterButton } from '@/features/event-registration'
import { EmptyState, PageHeader } from '@/shared/ui'

import type { eventsLoader } from '../model/events-loader'

type Period = 'upcoming' | 'past'
type SurfaceFilter = Surface | 'all'

export function EventsPage() {
  const { events, registrations } = useLoaderData<typeof eventsLoader>()
  const athlete = useAthleteByUserId(useViewer()?.id)
  const [period, setPeriod] = useState<Period>('upcoming')
  const [surface, setSurface] = useState<SurfaceFilter>('all')

  const { clubCountByEvent, myRegistrations } = useMemo(() => {
    const counts = new Map<number, number>()
    const mine = new Map<number, Registration>()
    for (const r of registrations) {
      if (isActiveRegistration(r.status)) counts.set(r.eventId, (counts.get(r.eventId) ?? 0) + 1)
      if (r.athleteId === athlete?.id) mine.set(r.eventId, r)
    }
    return { clubCountByEvent: counts, myRegistrations: mine }
  }, [athlete?.id, registrations])

  const groupedEvents = useMemo(() => {
    const groups = new Map<string, [RaceEvent, ...RaceEvent[]]>()
    for (const event of events) {
      const key = JSON.stringify([event.name, event.eventDate, event.location])
      const group = groups.get(key)
      if (group) group.push(event)
      else groups.set(key, [event])
    }
    return [...groups.entries()]
  }, [events])

  const upcomingCount = groupedEvents.filter(([, [event]]) => isUpcoming(event)).length

  const visible = useMemo(() => {
    return groupedEvents
      .filter(([, [event]]) => isUpcoming(event) === (period === 'upcoming'))
      .sort(([, [a]], [, [b]]) =>
        period === 'upcoming'
          ? a.eventDate.localeCompare(b.eventDate)
          : b.eventDate.localeCompare(a.eventDate),
      )
      .flatMap(([key, group]) => {
        const [first, ...rest] = group
          .filter((event) => surface === 'all' || event.surface === surface)
          .sort((a, b) => a.distanceM - b.distanceM)
        if (!first) return []

        const distances: [RaceEvent, ...RaceEvent[]] = [first, ...rest]
        return [{ key, distances }]
      })
  }, [groupedEvents, period, surface])

  return (
    <Flex direction="column" gap={5}>
      <PageHeader title="Календарь забегов" description={`Предстоящих забегов: ${upcomingCount}`} />

      <Flex gap={3} wrap>
        <SegmentedRadioGroup value={period} onUpdate={(value) => setPeriod(value as Period)}>
          <SegmentedRadioGroup.Option value="upcoming">Предстоящие</SegmentedRadioGroup.Option>
          <SegmentedRadioGroup.Option value="past">Прошедшие</SegmentedRadioGroup.Option>
        </SegmentedRadioGroup>
        <SegmentedRadioGroup<SurfaceFilter>
          value={surface}
          onUpdate={setSurface}
          options={[
            { value: 'all', content: 'Любое покрытие' },
            ...SURFACES.map((s) => ({ value: s, content: SURFACE_LABEL[s] })),
          ]}
        />
      </Flex>

      {visible.length === 0 ? (
        <EmptyState title="Забегов не найдено" description="Попробуйте изменить фильтры" />
      ) : (
        <Flex direction="column" gap={2}>
          {visible.map(({ key, distances }) => (
            <EventCard
              key={key}
              events={distances}
              renderMeta={(event) => (
                <Text color="secondary" variant="caption-2">
                  От клуба: {clubCountByEvent.get(event.id) ?? 0}
                </Text>
              )}
              renderActions={(event) => (
                <RegisterButton
                  event={event}
                  athlete={athlete}
                  registration={myRegistrations.get(event.id)}
                />
              )}
            />
          ))}
        </Flex>
      )}
    </Flex>
  )
}
