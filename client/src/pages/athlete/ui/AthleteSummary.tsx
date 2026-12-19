import { Avatar, Card, Flex, Label, Text } from '@gravity-ui/uikit'

import { type Athlete, getAge, getInitials, MembershipLabel } from '@/entities/athlete'
import type { Registration } from '@/entities/registration'
import { Stat } from '@/shared/ui'

import styles from './AthleteSummary.module.css'

const pluralRules = new Intl.PluralRules('ru-RU')
const YEAR_FORMS: Record<string, string> = { one: 'год', few: 'года', many: 'лет', other: 'года' }

function formatYears(years: number) {
  return `${years} ${YEAR_FORMS[pluralRules.select(years)]}`
}

export function AthleteSummary({
  athlete,
  registrations,
}: {
  athlete: Athlete
  registrations: Registration[]
}) {
  const finishedCount = registrations.filter((r) => r.status === 'finished').length

  return (
    <Card view="filled" className={styles.card}>
      <Flex gap={5} alignItems="center" wrap>
        <Avatar text={getInitials(athlete.fullName)} size="xl" theme="brand" />
        <Flex direction="column" gap={2} grow>
          <Flex gap={2} alignItems="center" wrap>
            <Text variant="header-2" as="h1">
              {athlete.fullName}
            </Text>
            <MembershipLabel athlete={athlete} />
            {athlete.userId === null && (
              <Label size="xs" theme="unknown">
                Без аккаунта
              </Label>
            )}
          </Flex>
          <Text color="secondary">{formatYears(getAge(athlete))}</Text>
        </Flex>
        <Flex gap={6} wrap>
          <Stat label="Финишей" value={finishedCount} />
          <Stat label="Заявок" value={registrations.length} />
        </Flex>
      </Flex>
    </Card>
  )
}
