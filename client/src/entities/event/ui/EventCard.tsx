import { ArrowUpRight } from '@gravity-ui/icons'
import { Card, Flex, Icon, Label, Text } from '@gravity-ui/uikit'
import type { ReactNode } from 'react'

import { ROUTES } from '@/shared/config'
import { formatDistance, formatShortDate, formatWeekday, parseIsoDate } from '@/shared/lib'
import { RouterLink } from '@/shared/ui'

import { formatCountdown, isUpcoming } from '../lib/event'
import type { RaceEvent } from '../model/types'
import styles from './EventCard.module.css'
import { SurfaceLabel } from './SurfaceLabel'

interface EventCardProps {
  events: [RaceEvent, ...RaceEvent[]]
  renderMeta: (event: RaceEvent) => ReactNode
  renderActions: (event: RaceEvent) => ReactNode
}

export function EventCard({ events, renderMeta, renderActions }: EventCardProps) {
  const [event] = events
  const [day, month] = formatShortDate(event.eventDate).split(' ')

  return (
    <Card view="outlined" className={styles.card}>
      <header className={styles.header}>
        <Flex direction="column" alignItems="center" className={styles.date}>
          <Text variant="display-1">{day}</Text>
          <Text variant="caption-2" color="secondary">
            {month}, {formatWeekday(event.eventDate)}
          </Text>
          <Text variant="caption-1" color="hint">
            {parseIsoDate(event.eventDate).getFullYear()}
          </Text>
        </Flex>

        <Flex direction="column" gap={1}>
          <Text as="h2" variant="subheader-2">
            {event.name}
          </Text>
          <Text color="secondary">{event.location}</Text>
          {isUpcoming(event) && (
            <div>
              <Label size="xs" theme="info">
                {formatCountdown(event)}
              </Label>
            </div>
          )}
        </Flex>
      </header>

      <ul className={styles.distances}>
        {events.map((distance) => (
          <li key={distance.id} className={styles.distance}>
            <Flex direction="column" gap={1}>
              <RouterLink
                to={ROUTES.event(distance.id)}
                className={styles.distanceLink}
                aria-label={`${event.name}, ${formatDistance(distance.distanceM)}`}
              >
                <Text variant="subheader-2">{formatDistance(distance.distanceM)}</Text>
                <Icon data={ArrowUpRight} size={16} aria-hidden />
              </RouterLink>
              <Flex gap={1} wrap>
                <SurfaceLabel surface={distance.surface} />
                {distance.elevationGainM > 0 && (
                  <Label size="xs">↑ {distance.elevationGainM} м</Label>
                )}
                {distance.isRecordEligible && (
                  <Label size="xs" theme="warning">
                    Зачёт рекордов
                  </Label>
                )}
              </Flex>
              {renderMeta(distance)}
            </Flex>
            {renderActions(distance)}
          </li>
        ))}
      </ul>
    </Card>
  )
}
