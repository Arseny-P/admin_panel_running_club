import { configure, ThemeProvider } from '@gravity-ui/uikit'
import type { ReactNode } from 'react'

configure({ lang: 'ru' })

export function AppProviders({ children }: { children: ReactNode }) {
  return <ThemeProvider theme="light">{children}</ThemeProvider>
}
