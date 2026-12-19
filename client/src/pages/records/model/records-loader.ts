import type { LoaderFunctionArgs } from 'react-router-dom'

import { withSession } from '@/entities/user'
import { apiRequest, type ClubRecordDto } from '@/shared/api'

export function recordsLoader({ request }: LoaderFunctionArgs) {
  const history = new URL(request.url).searchParams.get('view') === 'history'
  return withSession(request, async (options) => ({
    history,
    records: await apiRequest<ClubRecordDto[]>(history ? '/records/history' : '/records', options),
  }))
}
