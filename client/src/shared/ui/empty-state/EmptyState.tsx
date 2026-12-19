import { Flex, Text } from '@gravity-ui/uikit'
import type { ReactNode } from 'react'

interface EmptyStateProps {
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <Flex direction="column" alignItems="center" gap={2} spacing={{ py: 8 }}>
      <Text variant="subheader-2">{title}</Text>
      {description && <Text color="secondary">{description}</Text>}
      {action}
    </Flex>
  )
}
