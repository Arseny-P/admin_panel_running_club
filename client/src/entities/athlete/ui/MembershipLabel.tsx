import { Label } from '@gravity-ui/uikit'

import { formatDate, utcToday } from '@/shared/lib'

import { isActiveMember } from '../lib/athlete'
import type { Athlete } from '../model/types'

export function MembershipLabel({ athlete }: { athlete: Athlete }) {
  const today = utcToday()
  if (isActiveMember(athlete, today)) {
    return (
      <Label theme="success" size="xs">
        В клубе
      </Label>
    )
  }
  if (athlete.joinedOn > today) {
    return (
      <Label theme="unknown" size="xs">
        Вступление {formatDate(athlete.joinedOn)}
      </Label>
    )
  }
  return (
    <Label theme="unknown" size="xs">
      {athlete.sex === 'F' ? 'Вышла' : 'Вышел'} {athlete.leftOn ? formatDate(athlete.leftOn) : ''}
    </Label>
  )
}
