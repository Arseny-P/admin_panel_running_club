import { diffInDays, parseIsoDate, utcToday } from '@/shared/lib'

import type { RaceEvent, Surface } from '../model/types'

export const SURFACE_LABEL: Record<Surface, string> = {
  road: 'Шоссе',
  track: 'Стадион',
  trail: 'Трейл',
  cross: 'Кросс',
}

export const SURFACES = Object.keys(SURFACE_LABEL) as Surface[]

export function isUpcoming(event: RaceEvent): boolean {
  return event.eventDate >= utcToday()
}

export function daysUntil(event: RaceEvent): number {
  return diffInDays(parseIsoDate(utcToday()), parseIsoDate(event.eventDate))
}

const pluralRules = new Intl.PluralRules('ru-RU')
const DAY_FORMS: Record<string, string> = { one: 'день', few: 'дня', many: 'дней', other: 'дня' }

export function formatCountdown(event: RaceEvent): string {
  const days = daysUntil(event)
  if (days === 0) return 'Сегодня'
  if (days === 1) return 'Завтра'
  if (days < 0) return 'Прошёл'
  return `Через ${days} ${DAY_FORMS[pluralRules.select(days)]}`
}
