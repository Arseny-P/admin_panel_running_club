import { createBrowserRouter, Navigate, type ShouldRevalidateFunctionArgs } from 'react-router-dom'

import { withSession } from '@/entities/user'
import { apiRequest, type AthleteDto } from '@/shared/api'
import { CLUB_ROUTE_ID, ROUTES } from '@/shared/config'
import { PageLoader } from '@/shared/ui'
import { AppLayout } from '@/widgets/app-layout'

import { RouteError } from './RouteError'

function revalidateAfterConflict({
  actionStatus,
  defaultShouldRevalidate,
}: ShouldRevalidateFunctionArgs) {
  return actionStatus === 409 || defaultShouldRevalidate
}

export const router = createBrowserRouter([
  {
    HydrateFallback: PageLoader,
    ErrorBoundary: RouteError,
    children: [
      {
        path: ROUTES.login,
        lazy: {
          Component: async () => (await import('@/pages/login')).LoginPage,
          loader: async () => (await import('@/pages/login')).loginLoader,
          action: async () => (await import('@/pages/login')).loginAction,
        },
      },
      {
        path: ROUTES.register,
        lazy: {
          Component: async () => (await import('@/pages/login')).RegisterPage,
          loader: async () => (await import('@/pages/login')).registerLoader,
          action: async () => (await import('@/pages/login')).registerAction,
        },
      },
      {
        id: CLUB_ROUTE_ID,
        Component: AppLayout,
        loader: ({ request }) =>
          withSession(request, (options) => apiRequest<AthleteDto[]>('/athletes', options)),
        children: [
          { index: true, element: <Navigate to={ROUTES.athletes} replace /> },
          {
            path: ROUTES.profile,
            ErrorBoundary: RouteError,
            shouldRevalidate: revalidateAfterConflict,
            lazy: {
              Component: async () => (await import('@/pages/profile')).ProfilePage,
              loader: async () => (await import('@/pages/profile')).profileLoader,
              action: async () => (await import('@/pages/profile')).profileAction,
            },
          },
          {
            path: ROUTES.athletes,
            lazy: { Component: async () => (await import('@/pages/athletes')).AthletesPage },
          },
          {
            path: ROUTES.athlete(),
            ErrorBoundary: RouteError,
            lazy: {
              Component: async () => (await import('@/pages/athlete')).AthletePage,
              loader: async () => (await import('@/pages/athlete')).athleteLoader,
            },
          },
          {
            path: ROUTES.events,
            ErrorBoundary: RouteError,
            shouldRevalidate: revalidateAfterConflict,
            lazy: {
              Component: async () => (await import('@/pages/events')).EventsPage,
              loader: async () => (await import('@/pages/events')).eventsLoader,
              action: async () =>
                (await import('@/features/event-registration')).registrationAction,
            },
          },
          {
            path: ROUTES.event(),
            ErrorBoundary: RouteError,
            shouldRevalidate: revalidateAfterConflict,
            lazy: {
              Component: async () => (await import('@/pages/event')).EventPage,
              loader: async () => (await import('@/pages/event')).eventLoader,
              action: async () =>
                (await import('@/features/event-registration')).registrationAction,
            },
          },
          {
            path: ROUTES.records,
            ErrorBoundary: RouteError,
            lazy: {
              Component: async () => (await import('@/pages/records')).RecordsPage,
              loader: async () => (await import('@/pages/records')).recordsLoader,
            },
          },
          {
            path: ROUTES.admin,
            ErrorBoundary: RouteError,
            shouldRevalidate: revalidateAfterConflict,
            lazy: {
              Component: async () => (await import('@/pages/admin')).AdminPage,
              loader: async () => (await import('@/pages/admin')).adminLoader,
              action: async () => (await import('@/pages/admin')).adminAction,
            },
          },
          {
            path: '*',
            lazy: { Component: async () => (await import('@/pages/not-found')).NotFoundPage },
          },
        ],
      },
    ],
  },
])
