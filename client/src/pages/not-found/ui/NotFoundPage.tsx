import { Button } from '@gravity-ui/uikit'
import { useNavigate } from 'react-router-dom'

import { ROUTES } from '@/shared/config'
import { EmptyState } from '@/shared/ui'

export function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <EmptyState
      title="Страница не найдена"
      action={<Button onClick={() => navigate(ROUTES.athletes)}>На главную</Button>}
    />
  )
}
