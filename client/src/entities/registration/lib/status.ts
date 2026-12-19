import type { LabelProps } from '@gravity-ui/uikit'

import type { RegStatus } from '../model/types'

export const REG_STATUS_LABEL: Record<RegStatus, string> = {
  requested: 'Подана',
  confirmed: 'Подтверждена',
  cancelled: 'Отменена',
  finished: 'Финиш',
  dnf: 'DNF',
  dns: 'DNS',
}

export const REG_STATUS_HINT: Partial<Record<RegStatus, string>> = {
  dnf: 'Сошёл с дистанции',
  dns: 'Не вышел на старт',
}

export const REG_STATUS_THEME: Record<RegStatus, LabelProps['theme']> = {
  requested: 'info',
  confirmed: 'success',
  cancelled: 'unknown',
  finished: 'normal',
  dnf: 'danger',
  dns: 'warning',
}

const MANUAL_TRANSITIONS: Record<RegStatus, RegStatus[]> = {
  requested: ['confirmed', 'cancelled'],
  confirmed: ['dns', 'cancelled', 'dnf'],
  cancelled: [],
  finished: [],
  dnf: [],
  dns: ['confirmed'],
}

export function getAvailableTransitions(status: RegStatus): RegStatus[] {
  return MANUAL_TRANSITIONS[status]
}

export function isActiveRegistration(status: RegStatus): boolean {
  return status !== 'cancelled'
}
