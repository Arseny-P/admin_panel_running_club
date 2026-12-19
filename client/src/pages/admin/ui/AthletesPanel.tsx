import { Alert, Button, Flex, Table, type TableColumnConfig, Text } from '@gravity-ui/uikit'
import { useFetcher, useLocation } from 'react-router-dom'

import { type Athlete, AthleteLink, MembershipLabel, useAthletes } from '@/entities/athlete'
import type { PendingMembershipApplicationDto } from '@/shared/api'
import { formatDate } from '@/shared/lib'
import { Section } from '@/shared/ui'

import type { AdminActionData } from '../model/admin-action'
import styles from './AdminPage.module.css'

const rosterColumns: TableColumnConfig<Athlete>[] = [
  { id: 'fullName', name: 'Спортсмен', template: (athlete) => <AthleteLink athlete={athlete} /> },
  {
    id: 'membership',
    name: 'Статус',
    template: (athlete) => <MembershipLabel athlete={athlete} />,
  },
  { id: 'joinedOn', name: 'Вступление', template: (athlete) => formatDate(athlete.joinedOn) },
]

function ApplicationReview({ application }: { application: PendingMembershipApplicationDto }) {
  const fetcher = useFetcher<AdminActionData>()
  const { pathname, search } = useLocation()
  const busy = fetcher.state !== 'idle'

  return (
    <fetcher.Form method="post" action={pathname + search}>
      <fieldset className={styles.fieldset} disabled={busy}>
        <Flex direction="column" gap={2}>
          <Text variant="subheader-2">{application.fullName}</Text>
          <Text color="secondary">{application.email}</Text>
          <Text>
            Дата рождения — {formatDate(application.birthDate)}, пол —{' '}
            {application.sex === 'M' ? 'мужской' : 'женский'}
          </Text>
          <input type="hidden" name="id" value={application.id} />
          <Flex gap={2} wrap>
            <Button
              type="submit"
              name="intent"
              value="approve-membership"
              view="action"
              disabled={busy}
            >
              Одобрить
            </Button>
            <Button
              type="submit"
              name="intent"
              value="reject-membership"
              view="outlined"
              disabled={busy}
            >
              Отклонить
            </Button>
          </Flex>
          {!busy && fetcher.data && !fetcher.data.ok && (
            <Alert theme="danger" message={fetcher.data.message} />
          )}
        </Flex>
      </fieldset>
    </fetcher.Form>
  )
}

export function AthletesPanel({
  applications,
}: {
  applications: readonly PendingMembershipApplicationDto[]
}) {
  const athletes = useAthletes()

  return (
    <Flex direction="column" gap={4}>
      <Section title="Заявки на вступление">
        {applications.length === 0 ? (
          <Text color="secondary">Нет заявок на рассмотрении.</Text>
        ) : (
          <Flex direction="column" gap={4}>
            {applications.map((application) => (
              <ApplicationReview key={application.id} application={application} />
            ))}
          </Flex>
        )}
      </Section>
      <Section title="Состав клуба">
        <div className={styles.table}>
          <Table
            data={athletes.toSorted((a, b) => a.fullName.localeCompare(b.fullName, 'ru'))}
            columns={rosterColumns}
            getRowId={(athlete) => String(athlete.id)}
            width="max"
            emptyMessage="В составе клуба пока никого нет"
          />
        </div>
      </Section>
    </Flex>
  )
}
