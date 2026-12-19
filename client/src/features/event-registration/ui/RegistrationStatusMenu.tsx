import { DropdownMenu, type DropdownMenuItem, Flex, Text } from '@gravity-ui/uikit'
import { useFetcher } from 'react-router-dom'

import { getAvailableTransitions, type Registration, type RegStatus } from '@/entities/registration'
import { useViewer } from '@/entities/user'

import type { RegistrationActionData } from '../model/registration-action'

const ACTION_TEXT: Partial<Record<RegStatus, string>> = {
  confirmed: 'Подтвердить',
  dns: 'Отметить DNS',
  dnf: 'Отметить DNF',
  cancelled: 'Отменить заявку',
}

export function RegistrationStatusMenu({ registration }: { registration: Registration }) {
  const viewer = useViewer()
  const fetcher = useFetcher<RegistrationActionData>()
  const transitions = getAvailableTransitions(registration.status)
  const pending = fetcher.state !== 'idle'
  const error = !pending && fetcher.data && 'error' in fetcher.data ? fetcher.data.error : null

  if (viewer?.role !== 'admin') return null

  const items: DropdownMenuItem[] = transitions.map((status) => ({
    text:
      registration.status === 'dns' && status === 'confirmed'
        ? 'Вернуть в подтверждённые'
        : ACTION_TEXT[status],
    theme: status === 'cancelled' ? 'danger' : undefined,
    disabled: pending,
    action: () => {
      if (!pending) {
        void fetcher.submit(
          { intent: 'change-status', id: String(registration.id), status },
          { method: 'post' },
        )
      }
    },
  }))

  return (
    <Flex direction="column" gap={1}>
      {items.length > 0 && (
        <DropdownMenu
          items={items}
          defaultSwitcherProps={{ 'aria-label': 'Изменить статус заявки', disabled: pending }}
        />
      )}
      {error && (
        <Text color="danger" variant="caption-2" role="alert">
          {error}
        </Text>
      )}
    </Flex>
  )
}
