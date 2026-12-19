import type { RegStatus, RosterRowDto } from '@/shared/api'

export type RosterFilter = 'all' | 'active' | 'finished' | 'out'

const FILTER_STATUSES: Record<RosterFilter, RegStatus[] | null> = {
  all: null,
  active: ['requested', 'confirmed'],
  finished: ['finished'],
  out: ['dnf', 'dns', 'cancelled'],
}

const STATUS_ORDER: Record<RegStatus, number> = {
  finished: 0,
  confirmed: 1,
  requested: 2,
  dnf: 3,
  dns: 4,
  cancelled: 5,
}

export function compareRows(a: RosterRowDto, b: RosterRowDto) {
  const byTime =
    a.finishTimeSec !== null && b.finishTimeSec !== null ? a.finishTimeSec - b.finishTimeSec : 0
  return (
    STATUS_ORDER[a.status] - STATUS_ORDER[b.status] ||
    byTime ||
    a.fullName.localeCompare(b.fullName, 'ru')
  )
}

export function matchesFilter(row: RosterRowDto, filter: RosterFilter) {
  return FILTER_STATUSES[filter]?.includes(row.status) ?? true
}
