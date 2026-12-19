import { Alert, Button, Flex, Table, type TableColumnConfig, Text } from '@gravity-ui/uikit'
import { useFetcher, useLoaderData } from 'react-router-dom'

import { isActiveMember, MembershipLabel, useAthleteByUserId } from '@/entities/athlete'
import { RegStatusLabel } from '@/entities/registration'
import { useViewer } from '@/entities/user'
import type { PersonalRegistrationDto } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { formatDate, formatDistance, utcToday } from '@/shared/lib'
import { EmptyState, PageHeader, RouterLink, Section } from '@/shared/ui'

import type { ProfileActionData, profileLoader } from '../model/profile-route'
import styles from './ProfilePage.module.css'

const registrationColumns: TableColumnConfig<PersonalRegistrationDto>[] = [
  {
    id: 'event',
    name: 'Забег',
    template: ({ eventId, eventName }) => (
      <RouterLink to={ROUTES.event(eventId)}>{eventName}</RouterLink>
    ),
  },
  { id: 'date', name: 'Дата', template: ({ eventDate }) => formatDate(eventDate) },
  { id: 'distance', name: 'Дистанция', template: ({ distanceM }) => formatDistance(distanceM) },
  {
    id: 'status',
    name: 'Статус заявки',
    template: ({ status }) => <RegStatusLabel status={status} />,
  },
]

export function ProfilePage() {
  const { application, registrations } = useLoaderData<typeof profileLoader>()
  const viewer = useViewer()
  const athlete = useAthleteByUserId(viewer?.id)
  const fetcher = useFetcher<ProfileActionData>()
  const busy = fetcher.state !== 'idle'
  const today = utcToday()
  const active = !!athlete && isActiveMember(athlete, today)
  const canApply = !athlete || (athlete.joinedOn <= today && !active)
  const pending = application?.status === 'pending'
  const applying = canApply && !pending
  const profile = applying && application?.status === 'rejected' ? application : athlete

  return (
    <Flex direction="column" gap={4}>
      <PageHeader title="Мой профиль" description={viewer?.email} />

      <Section title="Членство в клубе">
        {athlete && (
          <Flex gap={2} alignItems="center" wrap>
            <MembershipLabel athlete={athlete} />
            <RouterLink to={ROUTES.athlete(athlete.id)}>Карточка спортсмена</RouterLink>
          </Flex>
        )}
        {!athlete && !application && <Text>Подайте заявку, чтобы вступить в клуб.</Text>}
        {pending && (
          <Alert
            theme="info"
            title="Заявка на рассмотрении"
            message="После одобрения вы сможете подавать заявки на забеги."
          />
        )}
        {canApply && application?.status === 'rejected' && (
          <Alert theme="warning" message="Заявка отклонена. Вы можете подать её повторно." />
        )}
        {active && (
          <fetcher.Form
            method="post"
            action={ROUTES.profile}
            onSubmit={(event) => {
              if (
                !window.confirm(
                  'Выйти из клуба? После выхода нельзя подавать новые заявки на забеги.',
                )
              ) {
                event.preventDefault()
              }
            }}
          >
            <Button
              type="submit"
              name="intent"
              value="leave"
              view="outlined-danger"
              disabled={busy}
            >
              Выйти из клуба
            </Button>
          </fetcher.Form>
        )}
        {!busy && fetcher.data && (
          <Alert theme={fetcher.data.ok ? 'success' : 'danger'} message={fetcher.data.message} />
        )}
      </Section>

      {athlete && (
        <Section title="Мои заявки на забеги">
          {registrations.length > 0 ? (
            <Table
              data={registrations}
              columns={registrationColumns}
              width="max"
              getRowId={({ id }) => String(id)}
            />
          ) : (
            <EmptyState
              title="У вас пока нет заявок на забеги"
              action={active && <RouterLink to={ROUTES.events}>Перейти к календарю</RouterLink>}
            />
          )}
        </Section>
      )}

      {pending && (
        <Section title="Данные заявки">
          <Text>{application.fullName}</Text>
          <Text>Дата рождения — {formatDate(application.birthDate)}</Text>
          <Text>Пол — {application.sex === 'M' ? 'мужской' : 'женский'}</Text>
        </Section>
      )}

      {!pending && (applying || athlete) && (
        <Section title={applying ? 'Заявка на вступление' : 'Личные данные'}>
          <fetcher.Form
            key={`${applying}-${profile?.fullName}-${profile?.birthDate}-${profile?.sex}`}
            method="post"
            action={ROUTES.profile}
          >
            <fieldset className={styles.fields} disabled={busy}>
              <input type="hidden" name="intent" value={applying ? 'apply' : 'edit'} />
              <label>
                ФИО
                <input
                  name="fullName"
                  autoComplete="name"
                  defaultValue={profile?.fullName}
                  maxLength={300}
                  required
                />
              </label>
              <label>
                Дата рождения
                <input
                  type="date"
                  name="birthDate"
                  defaultValue={profile?.birthDate}
                  max={today}
                  required
                />
              </label>
              <label>
                Пол
                <select name="sex" defaultValue={profile?.sex ?? ''} required>
                  <option value="" disabled>
                    Выберите пол
                  </option>
                  <option value="M">Мужской</option>
                  <option value="F">Женский</option>
                </select>
              </label>
              <Button type="submit" view="action" loading={busy}>
                {applying ? 'Подать заявку' : 'Сохранить профиль'}
              </Button>
            </fieldset>
          </fetcher.Form>
        </Section>
      )}
    </Flex>
  )
}
