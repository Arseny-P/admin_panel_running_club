import { data } from 'react-router-dom'

export function parseRouteId(value: string | undefined, notFound: string): number {
  const id = Number(value)
  if (!value || !/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(id)) {
    throw data(notFound, { status: 404 })
  }
  return id
}
