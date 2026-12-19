import { useState } from 'react'

import { SURFACE_LABEL, SURFACES } from '@/entities/event'
import type { EventDto } from '@/shared/api'
import { formatDate, formatDistance } from '@/shared/lib'
import { Section } from '@/shared/ui'

import { AdminForm } from './AdminForm'
import styles from './AdminPage.module.css'

export function EventsPanel({ events }: { events: readonly EventDto[] }) {
  const [eventId, setEventId] = useState('')
  const race = events.find(({ id }) => String(id) === eventId)

  return (
    <Section title="Забеги">
      <div className={styles.picker}>
        <label htmlFor="admin-event">Забег</label>
        <select
          id="admin-event"
          value={eventId}
          onChange={(event) => setEventId(event.target.value)}
        >
          <option value="">Новый забег</option>
          {events.map(({ id, name, eventDate, distanceM }) => (
            <option key={id} value={id}>
              {name}, {formatDistance(distanceM)}, {formatDate(eventDate)}
            </option>
          ))}
        </select>
      </div>
      <AdminForm
        key={race?.id ?? 'new'}
        intent="save-event"
        id={race?.id}
        submit="Сохранить забег"
        resetOnSave={!race}
      >
        <div className={styles.fields}>
          <label>
            Название
            <input name="name" defaultValue={race?.name} maxLength={300} required />
          </label>
          <label>
            Дата
            <input type="date" name="eventDate" defaultValue={race?.eventDate} required />
          </label>
          <label>
            Место проведения
            <input name="location" defaultValue={race?.location} maxLength={500} />
          </label>
          <label>
            Дистанция, м
            <input
              type="number"
              name="distanceM"
              defaultValue={race?.distanceM}
              min={1}
              max={2147483647}
              required
            />
          </label>
          <div>
            <label htmlFor="admin-event-surface">Покрытие</label>
            <select
              id="admin-event-surface"
              name="surface"
              defaultValue={race?.surface ?? ''}
              required
            >
              <option value="" disabled>
                Выберите покрытие
              </option>
              {SURFACES.map((surface) => (
                <option key={surface} value={surface}>
                  {SURFACE_LABEL[surface]}
                </option>
              ))}
            </select>
          </div>
          <label>
            Набор высоты, м
            <input
              type="number"
              name="elevationGainM"
              defaultValue={race?.elevationGainM ?? 0}
              min={0}
              max={2147483647}
              required
            />
          </label>
        </div>
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            name="isRecordEligible"
            defaultChecked={race?.isRecordEligible ?? true}
          />
          Учитывать для рекордов клуба
        </label>
      </AdminForm>
    </Section>
  )
}
