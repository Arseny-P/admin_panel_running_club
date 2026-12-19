import { SegmentedRadioGroup, Table, type TableColumnConfig } from '@gravity-ui/uikit'
import { useMemo, useState } from 'react'

import { AthleteLink } from '@/entities/athlete'
import { isUpcoming, type RaceEvent } from '@/entities/event'
import { RegStatusLabel } from '@/entities/registration'
import { FinishTime } from '@/entities/result'
import { useViewer } from '@/entities/user'
import { RegistrationStatusMenu } from '@/features/event-registration'
import type { RosterRowDto } from '@/shared/api'
import { formatPace } from '@/shared/lib'
import { EmptyState, Section } from '@/shared/ui'

import { compareRows, matchesFilter, type RosterFilter } from '../model/roster'

const FILTER_LABEL: Record<RosterFilter, string> = {
  all: 'Все',
  active: 'Заявлены',
  finished: 'Финишировали',
  out: 'Сошли / отказ',
}

export function EventRoster({ event, roster }: { event: RaceEvent; roster: RosterRowDto[] }) {
  const viewer = useViewer()
  const upcoming = isUpcoming(event)
  const [filter, setFilter] = useState<RosterFilter>('all')

  const visibleRows = useMemo(
    () => roster.filter((row) => matchesFilter(row, filter)).sort(compareRows),
    [roster, filter],
  )

  const columns = useMemo(() => {
    const result: TableColumnConfig<RosterRowDto>[] = [
      {
        id: 'athlete',
        name: 'Спортсмен',
        template: (row) => <AthleteLink athlete={{ id: row.athleteId, fullName: row.fullName }} />,
      },
      {
        id: 'bib',
        name: 'Номер',
        template: (row) => row.bibNumber ?? '—',
      },
      {
        id: 'status',
        name: 'Статус',
        template: (row) => <RegStatusLabel status={row.status} />,
      },
    ]

    if (!upcoming) {
      result.push(
        {
          id: 'time',
          name: 'Время',
          template: ({ finishTimeSec }) =>
            finishTimeSec === null ? '—' : <FinishTime result={{ finishTimeSec }} />,
        },
        {
          id: 'pace',
          name: 'Темп',
          template: (row) =>
            row.finishTimeSec === null ? '—' : formatPace(row.finishTimeSec, event.distanceM),
        },
        {
          id: 'place',
          name: 'Место в абсолюте',
          align: 'end',
          template: (row) => row.placeOverall ?? '—',
        },
      )
    }

    if (viewer?.role === 'admin') {
      result.push({
        id: 'actions',
        name: '',
        width: 48,
        align: 'end',
        template: (row) => <RegistrationStatusMenu registration={row} />,
      })
    }

    return result
  }, [upcoming, viewer?.role, event.distanceM])

  const filters: RosterFilter[] = upcoming ? ['all', 'active', 'out'] : ['all', 'finished', 'out']

  return (
    <Section
      title="Состав клуба на забеге"
      actions={
        <SegmentedRadioGroup value={filter} onUpdate={(value) => setFilter(value as RosterFilter)}>
          {filters.map((f) => (
            <SegmentedRadioGroup.Option key={f} value={f}>
              {FILTER_LABEL[f]} {roster.filter((row) => matchesFilter(row, f)).length}
            </SegmentedRadioGroup.Option>
          ))}
        </SegmentedRadioGroup>
      }
    >
      {roster.length === 0 ? (
        <EmptyState
          title="От клуба пока никто не заявлен"
          description={upcoming ? 'Станьте первым — подайте заявку' : undefined}
        />
      ) : (
        <Table
          data={visibleRows}
          columns={columns}
          width="max"
          getRowId={(row) => String(row.id)}
          emptyMessage="Нет заявок с таким статусом"
        />
      )}
    </Section>
  )
}
