import { Card, Flex, Text } from '@gravity-ui/uikit'
import type { ReactNode } from 'react'

import styles from './Section.module.css'

interface SectionProps {
  title: ReactNode
  actions?: ReactNode
  children: ReactNode
}

export function Section({ title, actions, children }: SectionProps) {
  return (
    <Card view="outlined" className={styles.section}>
      <Flex direction="column" gap={3}>
        <Flex justifyContent="space-between" alignItems="center" gap={2} wrap>
          <Text variant="subheader-3" as="h2">
            {title}
          </Text>
          {actions}
        </Flex>
        {children}
      </Flex>
    </Card>
  )
}
