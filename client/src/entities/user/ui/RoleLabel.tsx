import { Label } from '@gravity-ui/uikit'

import { ROLE_LABEL } from '../lib/role'
import type { ClubRole } from '../model/types'

export function RoleLabel({ role }: { role: ClubRole }) {
  return (
    <Label theme={role === 'admin' ? 'warning' : 'info'} size="xs">
      {ROLE_LABEL[role]}
    </Label>
  )
}
