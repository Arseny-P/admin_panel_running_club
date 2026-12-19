import {
  Flex,
  Label,
  SegmentedRadioGroup,
  Table,
  type TableColumnConfig,
  Text,
} from '@gravity-ui/uikit'
import { useLoaderData, useSearchParams } from 'react-router-dom'

import { AthleteLink } from '@/entities/athlete'
import { SurfaceLabel } from '@/entities/event'
import type { ClubRecordDto } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { formatDate, formatDistance, formatPreciseDuration } from '@/shared/lib'
import { EmptyState, PageHeader, RouterLink, Section } from '@/shared/ui'

import type { recordsLoader } from '../model/records-loader'

const columns: TableColumnConfig<ClubRecordDto>[] = [
  { id: 'distance', name: 'Дистанция', template: ({ distanceM }) => formatDistance(distanceM) },
  {
    id: 'surface',
    name: 'Покрытие',
    template: ({ surface }) => <SurfaceLabel surface={surface} />,
  },
  { id: 'sex', name: 'Пол', template: ({ sex }) => (sex === 'M' ? 'М' : 'Ж') },
  {
    id: 'athlete',
    name: 'Спортсмен',
    template: ({ athleteId, fullName }) => <AthleteLink athlete={{ id: athleteId, fullName }} />,
  },
  {
    id: 'time',
    name: 'Время',
    template: ({ recordTimeSec }) => (
      <Text variant="code-2">{formatPreciseDuration(recordTimeSec)}</Text>
    ),
  },
  {
    id: 'date',
    name: 'Установлен',
    template: ({ eventId, setOn }) => (
      <RouterLink to={ROUTES.event(eventId)}>{formatDate(setOn)}</RouterLink>
    ),
  },
]

const historyColumns: TableColumnConfig<ClubRecordDto>[] = [
  ...columns,
  {
    id: 'status',
    name: 'Статус',
    template: ({ isCurrent }) => (
      <Label theme={isCurrent ? 'success' : 'unknown'}>{isCurrent ? 'Действует' : 'Побит'}</Label>
    ),
  },
]

export function RecordsPage() {
  const { history, records } = useLoaderData<typeof recordsLoader>()
  const [, setSearchParams] = useSearchParams()

  return (
    <Flex direction="column" gap={4}>
      <PageHeader title="Рекорды клуба" />
      <Section
        title={history ? 'История рекордов' : 'Действующие рекорды'}
        actions={
          <SegmentedRadioGroup
            value={history ? 'history' : 'current'}
            onUpdate={(view) => setSearchParams(view === 'history' ? { view } : {})}
            options={[
              { value: 'current', content: 'Действующие' },
              { value: 'history', content: 'История' },
            ]}
          />
        }
      >
        {records.length ? (
          <Table
            data={records}
            columns={history ? historyColumns : columns}
            width="max"
            getRowId={({ id }) => String(id)}
          />
        ) : (
          <EmptyState title="Рекордов пока нет" />
        )}
      </Section>
    </Flex>
  )
}
