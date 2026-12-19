import { Magnifier } from '@gravity-ui/icons'
import {
  Card,
  Flex,
  Icon,
  Label,
  SegmentedRadioGroup,
  Table,
  type TableColumnConfig,
  TextInput,
} from '@gravity-ui/uikit'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  type Athlete,
  AthleteLink,
  getAge,
  isActiveMember,
  MembershipLabel,
  type Sex,
  useAthletes,
} from '@/entities/athlete'
import { ROUTES } from '@/shared/config'
import { PageHeader } from '@/shared/ui'

import styles from './AthletesPage.module.css'

type MembershipFilter = 'active' | 'left' | 'all'
type SexFilter = Sex | 'all'

const columns: TableColumnConfig<Athlete>[] = [
  {
    id: 'fullName',
    name: 'Спортсмен',
    template: (athlete) => <AthleteLink athlete={athlete} />,
  },
  { id: 'age', name: 'Возраст', align: 'end', template: (athlete) => getAge(athlete) },
  {
    id: 'membership',
    name: 'Статус',
    template: (athlete) => <MembershipLabel athlete={athlete} />,
  },
  {
    id: 'account',
    name: 'Аккаунт',
    template: (athlete) =>
      athlete.userId ? (
        <Label size="xs" theme="success">
          Есть
        </Label>
      ) : (
        <Label size="xs" theme="unknown">
          Не зарегистрирован
        </Label>
      ),
  },
]

export function AthletesPage() {
  const navigate = useNavigate()
  const athletes = useAthletes()
  const [query, setQuery] = useState('')
  const [membership, setMembership] = useState<MembershipFilter>('active')
  const [sex, setSex] = useState<SexFilter>('all')

  const activeCount = athletes.filter((a) => isActiveMember(a)).length

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return athletes
      .filter((a) => !needle || a.fullName.toLowerCase().includes(needle))
      .filter((a) => {
        if (membership === 'all') return true
        return membership === 'active' ? isActiveMember(a) : !isActiveMember(a)
      })
      .filter((a) => sex === 'all' || a.sex === sex)
      .sort((a, b) => a.fullName.localeCompare(b.fullName, 'ru'))
  }, [athletes, query, membership, sex])

  return (
    <Flex direction="column" gap={5}>
      <PageHeader
        title="Участники"
        description={`${activeCount} в клубе сейчас, всего за историю — ${athletes.length}`}
      />

      <Flex gap={3} wrap alignItems="center">
        <TextInput
          className={styles.search}
          placeholder="Поиск по имени"
          value={query}
          onUpdate={setQuery}
          hasClear
          startContent={<Icon data={Magnifier} className={styles.searchIcon} />}
        />
        <SegmentedRadioGroup
          value={membership}
          onUpdate={(value) => setMembership(value as MembershipFilter)}
        >
          <SegmentedRadioGroup.Option value="active">В клубе</SegmentedRadioGroup.Option>
          <SegmentedRadioGroup.Option value="left">Вышли</SegmentedRadioGroup.Option>
          <SegmentedRadioGroup.Option value="all">Все</SegmentedRadioGroup.Option>
        </SegmentedRadioGroup>
        <SegmentedRadioGroup value={sex} onUpdate={(value) => setSex(value as SexFilter)}>
          <SegmentedRadioGroup.Option value="all">М и Ж</SegmentedRadioGroup.Option>
          <SegmentedRadioGroup.Option value="M">Мужчины</SegmentedRadioGroup.Option>
          <SegmentedRadioGroup.Option value="F">Женщины</SegmentedRadioGroup.Option>
        </SegmentedRadioGroup>
      </Flex>

      <Card view="outlined" className={styles.tableCard}>
        <Table
          data={filtered}
          columns={columns}
          width="max"
          getRowId={(athlete) => String(athlete.id)}
          getRowDescriptor={() => ({ interactive: true })}
          onRowClick={(athlete, _index, event) => {
            if ((event.target as HTMLElement).closest('a')) return
            navigate(ROUTES.athlete(athlete.id))
          }}
          emptyMessage="Никого не нашли"
        />
      </Card>
    </Flex>
  )
}
