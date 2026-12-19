import { Flex, Text } from '@gravity-ui/uikit'
import type { ReactNode } from 'react'

interface StatProps {
  label: ReactNode
  value: ReactNode
}

export function Stat({ label, value }: StatProps) {
  return (
    <Flex direction="column" gap={0.5}>
      <Text variant="caption-2" color="secondary">
        {label}
      </Text>
      <Text variant="subheader-2">{value}</Text>
    </Flex>
  )
}
