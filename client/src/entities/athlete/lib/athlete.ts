import { fullYearsBetween, startOfToday, utcToday } from '@/shared/lib'

import type { Athlete, Sex } from '../model/types'

export const SEX_LABEL: Record<Sex, string> = {
  M: 'Мужчины',
  F: 'Женщины',
}

export function isActiveMember(athlete: Athlete, onDate: string = utcToday()) {
  return athlete.joinedOn <= onDate && (athlete.leftOn === null || athlete.leftOn > onDate)
}

export function getAge(athlete: Athlete): number {
  return fullYearsBetween(athlete.birthDate, startOfToday())
}

export function getInitials(fullName: string): string {
  return fullName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
}
