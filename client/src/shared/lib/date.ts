const DAY_MS = 24 * 60 * 60 * 1000

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function startOfToday(): Date {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

export function utcToday(): string {
  return new Date().toISOString().slice(0, 10)
}

export function diffInDays(from: Date, to: Date): number {
  return Math.round((to.getTime() - from.getTime()) / DAY_MS)
}

export function fullYearsBetween(fromIso: string, to: Date): number {
  const from = parseIsoDate(fromIso)
  let years = to.getFullYear() - from.getFullYear()
  const beforeBirthday =
    to.getMonth() < from.getMonth() ||
    (to.getMonth() === from.getMonth() && to.getDate() < from.getDate())
  if (beforeBirthday) years -= 1
  return years
}
