import { Button, Flex, Text, Tooltip } from '@gravity-ui/uikit'
import { useFetcher } from 'react-router-dom'

import { type Athlete, isActiveMember } from '@/entities/athlete'
import { isUpcoming, type RaceEvent } from '@/entities/event'
import { type Registration, RegStatusLabel } from '@/entities/registration'

import type { RegistrationActionData } from '../model/registration-action'

interface RegisterButtonProps {
  event: RaceEvent
  athlete: Athlete | undefined
  registration: Registration | undefined
  size?: 'm' | 'l'
}

export function RegisterButton({ event, athlete, registration, size = 'm' }: RegisterButtonProps) {
  const fetcher = useFetcher<RegistrationActionData>()
  const pending = fetcher.state !== 'idle'
  const error = !pending && fetcher.data && 'error' in fetcher.data ? fetcher.data.error : null

  if (!athlete || !isUpcoming(event)) return null

  if (!registration && !isActiveMember(athlete)) {
    return (
      <Tooltip content="Подавать заявки могут только действующие участники клуба">
        <span>
          <Button size={size} disabled>
            Подать заявку
          </Button>
        </span>
      </Tooltip>
    )
  }

  return (
    <Flex direction="column" gap={1} alignItems="flex-end">
      {registration ? (
        <Flex alignItems="center" gap={1}>
          <Text color="secondary" variant="caption-2">
            Ваша заявка:
          </Text>
          <RegStatusLabel status={registration.status} />
        </Flex>
      ) : (
        <Button
          view="action"
          size={size}
          loading={pending}
          onClick={() => {
            if (!pending) {
              void fetcher.submit({ intent: 'register', id: String(event.id) }, { method: 'post' })
            }
          }}
        >
          Подать заявку
        </Button>
      )}
      {error && (
        <Text color="danger" variant="caption-2" role="alert">
          {error}
        </Text>
      )}
    </Flex>
  )
}
