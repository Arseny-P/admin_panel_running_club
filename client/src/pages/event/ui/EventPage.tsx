import { ArrowLeft } from '@gravity-ui/icons'
import { Button, Card, Flex, Icon, Label } from '@gravity-ui/uikit'
import { useMemo } from 'react'
import { useLoaderData, useNavigate } from 'react-router-dom'

import { useAthleteByUserId } from '@/entities/athlete'
import { formatCountdown, isUpcoming, SurfaceLabel } from '@/entities/event'
import { useViewer } from '@/entities/user'
import { RegisterButton } from '@/features/event-registration'
import { ROUTES } from '@/shared/config'
import { formatDate, formatDistance, formatDuration, formatWeekday } from '@/shared/lib'
import { PageHeader, Stat } from '@/shared/ui'

import type { eventLoader } from '../model/event-loader'
import styles from './EventPage.module.css'
import { EventRoster } from './EventRoster'

export function EventPage() {
  const navigate = useNavigate()
  const { event, roster } = useLoaderData<typeof eventLoader>()
  const athlete = useAthleteByUserId(useViewer()?.id)
  const registration = roster.find((row) => row.athleteId === athlete?.id)

  const stats = useMemo(() => {
    const times = roster.map((row) => row.finishTimeSec).filter((time) => time !== null)
    return {
      total: roster.filter((row) => row.status !== 'cancelled').length,
      confirmed: roster.filter((row) => row.status === 'confirmed').length,
      finished: roster.filter((row) => row.status === 'finished').length,
      bestTime: times.length ? Math.min(...times) : null,
    }
  }, [roster])

  const backButton = (
    <Button view="flat" onClick={() => navigate(ROUTES.events)}>
      <Icon data={ArrowLeft} />
      Календарь забегов
    </Button>
  )

  const upcoming = isUpcoming(event)

  return (
    <Flex direction="column" gap={4}>
      <PageHeader
        before={<div>{backButton}</div>}
        title={event.name}
        description={`${formatDate(event.eventDate)} (${formatWeekday(event.eventDate)}), ${event.location}`}
        actions={
          <RegisterButton event={event} athlete={athlete} registration={registration} size="l" />
        }
      />

      <Flex gap={1} wrap>
        <Label>{formatDistance(event.distanceM)}</Label>
        <SurfaceLabel surface={event.surface} />
        <Label>Набор высоты {event.elevationGainM} м</Label>
        {event.isRecordEligible ? (
          <Label theme="warning">Идёт в зачёт клубных рекордов</Label>
        ) : (
          <Label theme="unknown">Не идёт в зачёт рекордов</Label>
        )}
        {upcoming && <Label theme="info">{formatCountdown(event)}</Label>}
      </Flex>

      <Card view="filled" className={styles.stats}>
        <Flex gap={8} wrap>
          <Stat label="Заявок от клуба" value={stats.total} />
          {upcoming ? (
            <Stat label="Подтверждено" value={stats.confirmed} />
          ) : (
            <>
              <Stat label="Финишировали" value={stats.finished} />
              <Stat
                label="Лучшее время клуба"
                value={stats.bestTime ? formatDuration(stats.bestTime) : '—'}
              />
            </>
          )}
        </Flex>
      </Card>

      <EventRoster event={event} roster={roster} />
    </Flex>
  )
}
