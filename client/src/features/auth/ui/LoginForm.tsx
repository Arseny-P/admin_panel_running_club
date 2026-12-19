import { Alert, Button, Card, Flex, PasswordInput, Text, TextInput } from '@gravity-ui/uikit'
import { useFetcher, useLocation } from 'react-router-dom'

import { ROUTES } from '@/shared/config'
import { RouterLink } from '@/shared/ui'

import styles from './LoginForm.module.css'

export function LoginForm({ registration = false }: { registration?: boolean }) {
  const fetcher = useFetcher<{ error: string }>()
  const { pathname, search } = useLocation()
  const pending = fetcher.state !== 'idle'

  return (
    <Card view="raised" className={styles.card}>
      <fetcher.Form method="post" action={pathname + search}>
        <Flex direction="column" gap={4}>
          <Text variant="header-1">{registration ? 'Регистрация' : 'Вход в беговой клуб'}</Text>
          <TextInput
            label="Email"
            name="email"
            type="email"
            size="l"
            autoComplete="username"
            autoFocus
            controlProps={{ required: true, maxLength: 254 }}
          />
          <PasswordInput
            label="Пароль"
            name="password"
            size="l"
            autoComplete={registration ? 'new-password' : 'current-password'}
            controlProps={{
              required: true,
              minLength: registration ? 8 : undefined,
              maxLength: 256,
            }}
          />
          {!pending && fetcher.data?.error && <Alert theme="danger" message={fetcher.data.error} />}
          <Button type="submit" view="action" size="l" width="max" loading={pending}>
            {registration ? 'Создать аккаунт' : 'Войти'}
          </Button>
          <RouterLink to={registration ? ROUTES.login : ROUTES.register}>
            {registration ? 'Уже есть аккаунт? Войти' : 'Создать аккаунт'}
          </RouterLink>
        </Flex>
      </fetcher.Form>
    </Card>
  )
}
