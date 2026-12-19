import { Button, Flex, Label, Table, type TableColumnConfig, Text } from '@gravity-ui/uikit'
import { useState } from 'react'

import { AthleteLink } from '@/entities/athlete'
import { RegStatusLabel } from '@/entities/registration'
import type { ClubRecordDto, EventDto, RosterRowDto } from '@/shared/api'
import { formatDate, formatDistance, formatPreciseDuration } from '@/shared/lib'
import { EmptyState, Section } from '@/shared/ui'

import { AdminForm } from './AdminForm'
import styles from './AdminPage.module.css'

interface ResultsPanelProps {
  events: readonly EventDto[]
  event: EventDto | null
  roster: readonly RosterRowDto[]
  currentRecords: readonly ClubRecordDto[]
  onEventChange: (id: string) => void
}

export function ResultsPanel({
  events,
  event,
  roster,
  currentRecords,
  onEventChange,
}: ResultsPanelProps) {
  return (
    <Section title="Результаты забега">
      <div className={styles.picker}>
        <label htmlFor="admin-results-event">Забег</label>
        <select
          id="admin-results-event"
          value={event?.id ?? ''}
          onChange={(change) => onEventChange(change.target.value)}
        >
          <option value="">Выберите забег</option>
          {events.map(({ id, name, eventDate, distanceM }) => (
            <option key={id} value={id}>
              {name}, {formatDistance(distanceM)}, {formatDate(eventDate)}
            </option>
          ))}
        </select>
      </div>
      {event ? (
        <ResultsRoster
          key={event.id}
          event={event}
          roster={roster}
          currentRecords={currentRecords}
        />
      ) : (
        <EmptyState title={events.length ? 'Выберите забег' : 'Забегов пока нет'} />
      )}
    </Section>
  )
}

function ResultsRoster({
  event,
  roster,
  currentRecords,
}: Pick<ResultsPanelProps, 'roster' | 'currentRecords'> & { event: EventDto }) {
  const [editingId, setEditingId] = useState<number | null>(null)
  const editedRow = roster.find(
    (row) => row.id === editingId && (row.resultId !== null || row.status === 'confirmed'),
  )
  const currentResultIds = new Set(currentRecords.map(({ resultId }) => resultId))
  const columns: TableColumnConfig<RosterRowDto>[] = [
    {
      id: 'athlete',
      name: 'Спортсмен',
      template: ({ athleteId, fullName }) => <AthleteLink athlete={{ id: athleteId, fullName }} />,
    },
    {
      id: 'state',
      name: 'Заявка',
      template: ({ status }) => <RegStatusLabel status={status} />,
    },
    {
      id: 'time',
      name: 'Время',
      template: ({ finishTimeSec }) =>
        finishTimeSec === null ? '—' : formatPreciseDuration(finishTimeSec),
    },
    { id: 'place', name: 'Место', template: ({ placeOverall }) => placeOverall ?? '—' },
    {
      id: 'protocol',
      name: 'Протокол',
      template: ({ isVerified }) =>
        isVerified === null ? '—' : isVerified ? 'Сверено' : 'Не сверено',
    },
    {
      id: 'result',
      name: 'Результат',
      template: (row) =>
        (row.resultId !== null || row.status === 'confirmed') && (
          <Button view="outlined" onClick={() => setEditingId(row.id)}>
            {row.resultId === null ? 'Внести результат' : 'Редактировать'}
          </Button>
        ),
    },
    {
      id: 'record',
      name: 'Рекорд',
      template: ({ resultId, isVerified }) => {
        if (resultId === null || !isVerified || !event.isRecordEligible) return '—'
        if (currentResultIds.has(resultId)) return <Label theme="success">Действует</Label>
        return <AdminForm intent="ratify-record" id={resultId} submit="Утвердить рекорд" />
      },
    },
  ]

  if (!roster.length) return <EmptyState title="На этот забег пока нет заявок" />

  return (
    <Flex direction="column" gap={3}>
      {editedRow && (
        <Section
          title={editedRow.resultId === null ? 'Новый результат' : 'Редактирование результата'}
          actions={
            <Button view="flat" onClick={() => setEditingId(null)}>
              Закрыть форму
            </Button>
          }
        >
          <Text>{editedRow.fullName}</Text>
          <AdminForm
            key={editedRow.id}
            intent="save-result"
            id={editedRow.resultId}
            submit="Сохранить результат"
          >
            <input type="hidden" name="registrationId" value={editedRow.id} />
            <div className={styles.fields}>
              <label>
                Время, с
                <input
                  type="number"
                  name="finishTimeSec"
                  min="0.000001"
                  max="3155759999.999999"
                  step="0.000001"
                  defaultValue={editedRow.finishTimeSec ?? ''}
                  required
                />
              </label>
              <label>
                Место в абсолюте
                <input
                  type="number"
                  name="placeOverall"
                  min={1}
                  max={2147483647}
                  defaultValue={editedRow.placeOverall ?? ''}
                />
              </label>
            </div>
            <label className={styles.checkbox}>
              <input
                type="checkbox"
                name="isVerified"
                defaultChecked={editedRow.isVerified === true}
              />
              Сверено с протоколом
            </label>
          </AdminForm>
        </Section>
      )}
      <div className={styles.table}>
        <Table data={[...roster]} columns={columns} width="max" getRowId={({ id }) => String(id)} />
      </div>
    </Flex>
  )
}
