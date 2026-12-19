import { Button } from '@gravity-ui/uikit'
import {
  isRouteErrorResponse,
  useLocation,
  useNavigate,
  useRevalidator,
  useRouteError,
} from 'react-router-dom'

import { ApiError } from '@/shared/api'
import { ROUTES } from '@/shared/config'
import { EmptyState } from '@/shared/ui'

export function RouteError() {
  const error = useRouteError()
  const { revalidate, state } = useRevalidator()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const status = error instanceof ApiError || isRouteErrorResponse(error) ? error.status : undefined
  if (status === 403) {
    return (
      <EmptyState
        title="Доступ запрещён"
        action={<Button onClick={() => navigate(ROUTES.athletes)}>К участникам</Button>}
      />
    )
  }

  if (isRouteErrorResponse(error) && status === 404) {
    return (
      <EmptyState
        title={typeof error.data === 'string' ? error.data : 'Страница не найдена'}
        action={
          <Button
            onClick={() =>
              navigate(pathname.startsWith(ROUTES.events) ? ROUTES.events : ROUTES.athletes)
            }
          >
            Назад
          </Button>
        }
      />
    )
  }

  return (
    <EmptyState
      title="Не удалось загрузить данные"
      description="Попробуйте ещё раз."
      action={
        <Button loading={state === 'loading'} onClick={() => void revalidate()}>
          Повторить
        </Button>
      }
    />
  )
}
