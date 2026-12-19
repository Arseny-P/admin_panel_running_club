import {
  ArrowRightFromSquare,
  Calendar,
  Flag,
  Medal,
  Person,
  Persons,
  Shield,
} from '@gravity-ui/icons'
import { AsideHeader, type AsideHeaderItem, FooterItem } from '@gravity-ui/navigation'
import { useState } from 'react'
import { Outlet, useLocation, useNavigate, useNavigation } from 'react-router-dom'

import { useAthleteByUserId } from '@/entities/athlete'
import { ROLE_LABEL, useViewer } from '@/entities/user'
import { useLogout } from '@/features/auth'
import { ROUTES } from '@/shared/config'

import styles from './AppLayout.module.css'

const COMPACT_KEY = 'runclub.aside.compact'

function readCompact() {
  try {
    return localStorage.getItem(COMPACT_KEY) === '1'
  } catch {
    return false
  }
}

export function AppLayout() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const viewer = useViewer()
  const athlete = useAthleteByUserId(viewer?.id)
  const logout = useLogout()
  const [compact, setCompact] = useState(readCompact)
  const isNavigating = useNavigation().state === 'loading'

  const handleChangeCompact = (value: boolean) => {
    setCompact(value)
    try {
      localStorage.setItem(COMPACT_KEY, value ? '1' : '0')
    } catch {
      return
    }
  }

  const menuItems: AsideHeaderItem[] = [
    {
      id: 'athletes',
      title: 'Участники',
      icon: Persons,
      current: pathname.startsWith(ROUTES.athletes),
      onItemClick: () => navigate(ROUTES.athletes),
    },
    {
      id: 'events',
      title: 'Календарь забегов',
      icon: Calendar,
      current: pathname.startsWith(ROUTES.events),
      onItemClick: () => navigate(ROUTES.events),
    },
  ]
  menuItems.push({
    id: 'records',
    title: 'Рекорды клуба',
    icon: Medal,
    current: pathname === ROUTES.records,
    onItemClick: () => navigate(ROUTES.records),
  })
  if (viewer?.role === 'admin') {
    menuItems.push({
      id: 'admin',
      title: 'Панель администратора',
      icon: Shield,
      current: pathname === ROUTES.admin,
      onItemClick: () => navigate(ROUTES.admin),
    })
  }

  const viewerTitle = athlete?.fullName ?? viewer?.email ?? ''
  const viewerRole = viewer ? ROLE_LABEL[viewer.role] : ''

  return (
    <AsideHeader
      logo={{ text: 'Фаградальсфьядль', icon: Flag, onClick: () => navigate(ROUTES.athletes) }}
      compact={compact}
      onChangeCompact={handleChangeCompact}
      menuItems={menuItems}
      headerDecoration
      renderFooter={({ compact: isCompact }) => (
        <>
          <div className={styles.viewer} data-expanded={!isCompact || undefined}>
            <FooterItem
              id="viewer"
              title={viewerTitle}
              tooltipText={viewerRole ? `Мой профиль (${viewerRole})` : 'Мой профиль'}
              icon={viewer?.role === 'admin' ? Shield : Person}
              compact={isCompact}
              current={pathname === ROUTES.profile}
              onItemClick={() => navigate(ROUTES.profile)}
            />
          </div>
          <FooterItem
            id="logout"
            title="Выйти"
            icon={ArrowRightFromSquare}
            compact={isCompact}
            onItemClick={logout}
          />
        </>
      )}
      renderContent={() => (
        <main className={styles.content} data-pending={isNavigating || undefined}>
          <Outlet />
        </main>
      )}
    />
  )
}
