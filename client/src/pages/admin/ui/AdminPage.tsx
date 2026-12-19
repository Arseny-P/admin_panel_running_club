import { Flex, SegmentedRadioGroup } from '@gravity-ui/uikit'
import { useLoaderData, useSearchParams } from 'react-router-dom'

import { PageHeader } from '@/shared/ui'

import type { adminLoader, AdminTab } from '../model/admin-loader'
import { AthletesPanel } from './AthletesPanel'
import { EventsPanel } from './EventsPanel'
import { ResultsPanel } from './ResultsPanel'

export function AdminPage() {
  const data = useLoaderData<typeof adminLoader>()
  const [, setSearchParams] = useSearchParams()

  return (
    <Flex direction="column" gap={4}>
      <PageHeader title="Администрирование" />
      <SegmentedRadioGroup<AdminTab>
        value={data.tab}
        onUpdate={(tab) =>
          setSearchParams((params) => {
            params.set('tab', tab)
            return params
          })
        }
        options={[
          { value: 'athletes', content: 'Членство' },
          { value: 'events', content: 'Забеги' },
          { value: 'results', content: 'Результаты' },
        ]}
      />
      {data.tab === 'athletes' && <AthletesPanel applications={data.applications} />}
      {data.tab === 'events' && <EventsPanel events={data.events} />}
      {data.tab === 'results' && (
        <ResultsPanel
          {...data}
          onEventChange={(id) =>
            setSearchParams((params) => {
              if (id) params.set('eventId', id)
              else params.delete('eventId')
              return params
            })
          }
        />
      )}
    </Flex>
  )
}
