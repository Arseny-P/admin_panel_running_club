import { Alert, Button, Flex } from '@gravity-ui/uikit'
import { type ReactNode, useEffect, useRef } from 'react'
import { useFetcher, useLocation } from 'react-router-dom'

import type { AdminActionData, AdminIntent } from '../model/admin-action'
import styles from './AdminPage.module.css'

interface AdminFormProps {
  intent: AdminIntent
  id?: number | null
  submit: string
  children?: ReactNode
  resetOnSave?: boolean
}

export function AdminForm({ intent, id, submit, children, resetOnSave }: AdminFormProps) {
  const fetcher = useFetcher<AdminActionData>()
  const { pathname, search } = useLocation()
  const form = useRef<HTMLFormElement>(null)
  const result = fetcher.data
  const busy = fetcher.state !== 'idle'

  useEffect(() => {
    if (resetOnSave && result?.ok) form.current?.reset()
  }, [resetOnSave, result])

  return (
    <fetcher.Form method="post" action={pathname + search} ref={form}>
      <fieldset className={styles.fieldset} disabled={busy}>
        <Flex direction="column" gap={2} alignItems="flex-start">
          <input type="hidden" name="intent" value={intent} />
          {id != null && <input type="hidden" name="id" value={id} />}
          {children}
          {!busy && result && (
            <Alert theme={result.ok ? 'success' : 'danger'} message={result.message} />
          )}
          <Button type="submit" view={children ? 'action' : 'outlined'} loading={busy} size="m">
            {submit}
          </Button>
        </Flex>
      </fieldset>
    </fetcher.Form>
  )
}
