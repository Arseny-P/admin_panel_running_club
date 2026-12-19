import { Avatar, Flex } from '@gravity-ui/uikit'

import { ROUTES } from '@/shared/config'
import { RouterLink } from '@/shared/ui'

import { getInitials } from '../lib/athlete'
import type { Athlete } from '../model/types'

interface AthleteLinkProps {
  athlete: Pick<Athlete, 'id' | 'fullName'>
  withAvatar?: boolean
}

export function AthleteLink({ athlete, withAvatar = true }: AthleteLinkProps) {
  return (
    <Flex alignItems="center" gap={2}>
      {withAvatar && <Avatar text={getInitials(athlete.fullName)} size="s" theme="brand" />}
      <RouterLink to={ROUTES.athlete(athlete.id)}>{athlete.fullName}</RouterLink>
    </Flex>
  )
}
