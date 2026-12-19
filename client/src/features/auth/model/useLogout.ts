import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'

import { signOut } from '@/entities/user'
import { ROUTES } from '@/shared/config'

export function useLogout() {
  const navigate = useNavigate()
  return useCallback(() => {
    signOut()
    navigate(ROUTES.login, { replace: true })
  }, [navigate])
}
