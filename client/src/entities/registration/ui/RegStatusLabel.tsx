import { Label } from '@gravity-ui/uikit'

import { REG_STATUS_HINT, REG_STATUS_LABEL, REG_STATUS_THEME } from '../lib/status'
import type { RegStatus } from '../model/types'

export function RegStatusLabel({ status }: { status: RegStatus }) {
  return (
    <Label theme={REG_STATUS_THEME[status]} size="xs" title={REG_STATUS_HINT[status]}>
      {REG_STATUS_LABEL[status]}
    </Label>
  )
}
