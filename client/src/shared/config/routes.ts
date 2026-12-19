export const ROUTES = {
  login: '/login',
  register: '/register',
  profile: '/profile',
  athletes: '/athletes',
  athlete: (id: number | string = ':athleteId') => `/athletes/${id}`,
  events: '/events',
  event: (id: number | string = ':eventId') => `/events/${id}`,
  records: '/records',
  admin: '/admin',
} as const

export const CLUB_ROUTE_ID = 'club'
