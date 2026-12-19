import { Flex, Table, type TableColumnConfig, Text } from '@gravity-ui/uikit'
import { useNavigate } from 'react-router-dom'

import { SurfaceLabel } from '@/entities/event'
import type { PerformanceDto } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { formatDate, formatDistance, formatDuration, formatPace } from '@/shared/lib'
import { EmptyState, Section } from '@/shared/ui'

const columns: TableColumnConfig<PerformanceDto>[] = [
  {
    id: 'distance',
    name: 'Дистанция',
    template: (pb) => <Text variant="subheader-1">{formatDistance(pb.distanceM)}</Text>,
  },
  {
    id: 'time',
    name: 'Время',
    template: (pb) => <Text variant="code-2">{formatDuration(pb.finishTimeSec)}</Text>,
  },
  {
    id: 'pace',
    name: 'Темп',
    template: (pb) => formatPace(pb.finishTimeSec, pb.distanceM),
  },
  {
    id: 'event',
    name: 'Забег',
    template: (pb) => (
      <Flex direction="column" gap={0.5}>
        <span>{pb.eventName}</span>
        <Flex gap={1} alignItems="center">
          <SurfaceLabel surface={pb.surface} />
          <Text color="secondary" variant="caption-2">
            {formatDate(pb.eventDate)}
          </Text>
        </Flex>
      </Flex>
    ),
  },
]

export function AthletePersonalBests({ bests }: { bests: PerformanceDto[] }) {
  const navigate = useNavigate()

  return (
    <Section title="Личные рекорды">
      {bests.length === 0 ? (
        <EmptyState
          title="Пока нет рекордов"
          description="Учитываются только результаты, сверенные с протоколом"
        />
      ) : (
        <Table
          data={bests}
          columns={columns}
          width="max"
          getRowId={(pb) => String(pb.distanceM)}
          getRowDescriptor={() => ({ interactive: true })}
          onRowClick={(pb) => navigate(ROUTES.event(pb.eventId))}
        />
      )}
    </Section>
  )
}
