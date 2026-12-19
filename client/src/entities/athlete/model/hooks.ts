import { useRouteLoaderData } from 'react-router-dom'

import { CLUB_ROUTE_ID } from '@/shared/config'

import type { Athlete } from './types'

const EMPTY_ATHLETES: Athlete[] = []

export function useAthletes() {
  return useRouteLoaderData<Athlete[]>(CLUB_ROUTE_ID) ?? EMPTY_ATHLETES
}

export function useAthleteByUserId(userId: number | undefined) {
  return useAthletes().find((athlete) => athlete.userId === userId)
}
