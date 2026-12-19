import { Flex, Text } from '@gravity-ui/uikit'
import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  before?: ReactNode
}

export function PageHeader({ title, description, actions, before }: PageHeaderProps) {
  return (
    <Flex direction="column" gap={2}>
      {before}
      <Flex justifyContent="space-between" alignItems="flex-start" gap={4} wrap>
        <Flex direction="column" gap={1}>
          <Text variant="header-2" as="h1">
            {title}
          </Text>
          {description && (
            <Text variant="body-2" color="secondary">
              {description}
            </Text>
          )}
        </Flex>
        {actions && (
          <Flex gap={2} alignItems="center">
            {actions}
          </Flex>
        )}
      </Flex>
    </Flex>
  )
}
