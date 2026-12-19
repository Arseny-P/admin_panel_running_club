import { Label, type LabelProps } from '@gravity-ui/uikit'

import { SURFACE_LABEL } from '../lib/event'
import type { Surface } from '../model/types'

const SURFACE_THEME: Record<Surface, LabelProps['theme']> = {
  road: 'info',
  track: 'utility',
  trail: 'success',
  cross: 'warning',
}

export function SurfaceLabel({ surface }: { surface: Surface }) {
  return (
    <Label theme={SURFACE_THEME[surface]} size="xs">
      {SURFACE_LABEL[surface]}
    </Label>
  )
}
