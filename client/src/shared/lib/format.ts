import { parseIsoDate } from './date'

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})
const shortDateFormatter = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' })
const weekdayFormatter = new Intl.DateTimeFormat('ru-RU', { weekday: 'short' })
const kmFormatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 })

export function formatDate(iso: string): string {
  return dateFormatter.format(parseIsoDate(iso)).replace(' г.', '')
}

export function formatShortDate(iso: string): string {
  return shortDateFormatter.format(parseIsoDate(iso)).replace('.', '')
}

export function formatWeekday(iso: string): string {
  return weekdayFormatter.format(parseIsoDate(iso))
}

export function formatDuration(totalSec: number): string {
  const sec = Math.round(totalSec)
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  const mm = String(m).padStart(h > 0 ? 2 : 1, '0')
  const ss = String(s).padStart(2, '0')
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}

export function formatPreciseDuration(totalSec: number): string {
  const [whole, fraction] = totalSec.toFixed(6).split('.')
  const decimals = fraction.replace(/0+$/, '')
  const time = formatDuration(Number(whole))
  return decimals ? `${time},${decimals}` : time
}

export function formatPace(totalSec: number, distanceM: number): string {
  if (distanceM <= 0) return '—'
  return `${formatDuration(totalSec / (distanceM / 1000))} /км`
}

export function formatKm(distanceM: number): string {
  return `${kmFormatter.format(distanceM / 1000)} км`
}

const NAMED_DISTANCES: Record<number, string> = {
  21097: 'Полумарафон',
  42195: 'Марафон',
}

export function formatDistance(distanceM: number): string {
  if (NAMED_DISTANCES[distanceM]) return NAMED_DISTANCES[distanceM]
  if (distanceM < 1000) return `${distanceM} м`
  return formatKm(distanceM)
}
