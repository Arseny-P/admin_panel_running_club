import { Flex, Table, type TableColumnConfig, Text } from '@gravity-ui/uikit'
import { useNavigate } from 'react-router-dom'

import { SurfaceLabel } from '@/entities/event'
import { RegStatusLabel } from '@/entities/registration'
import { FinishTime } from '@/entities/result'
import { ROUTES } from '@/shared/config'
import { formatDate, formatDistance, formatPace } from '@/shared/lib'
import { EmptyState, Section } from '@/shared/ui'

import type { AthleteStart } from '../model/athlete-loader'

const columns: TableColumnConfig<AthleteStart>[] = [
  {
    id: 'date',
    name: 'Дата',
    template: ({ event }) => formatDate(event.eventDate),
    width: 150,
  },
  {
    id: 'event',
    name: 'Забег',
    template: ({ event }) => (
      <Flex direction="column" gap={0.5}>
        <span>{event.name}</span>
        <Flex gap={1}>
          <Text color="secondary" variant="caption-2">
            {formatDistance(event.distanceM)}
          </Text>
          <SurfaceLabel surface={event.surface} />
        </Flex>
      </Flex>
    ),
  },
  {
    id: 'status',
    name: 'Статус',
    template: ({ registration }) => <RegStatusLabel status={registration.status} />,
  },
  {
    id: 'time',
    name: 'Время',
    template: ({ result }) => (result ? <FinishTime result={result} /> : '—'),
  },
  {
    id: 'pace',
    name: 'Темп',
    template: ({ result, event }) =>
      result ? formatPace(result.finishTimeSec, event.distanceM) : '—',
  },
  {
    id: 'place',
    name: 'Место',
    align: 'end',
    template: ({ result }) => result?.placeOverall ?? '—',
  },
]

export function AthleteResults({ starts }: { starts: AthleteStart[] }) {
  const navigate = useNavigate()

  return (
    <Section title="Старты" actions={<Text color="secondary">{starts.length}</Text>}>
      {starts.length === 0 ? (
        <EmptyState title="Ещё нет заявок на забеги" />
      ) : (
        <Table
          data={starts}
          columns={columns}
          width="max"
          getRowId={(start) => String(start.registration.id)}
          getRowDescriptor={() => ({ interactive: true })}
          onRowClick={(start) => navigate(ROUTES.event(start.event.id))}
        />
      )}
    </Section>
  )
}
