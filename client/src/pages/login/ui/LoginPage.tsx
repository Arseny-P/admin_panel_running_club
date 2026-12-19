import { LoginForm } from '@/features/auth'

import styles from './LoginPage.module.css'

export function LoginPage() {
  return (
    <div className={styles.page}>
      <LoginForm />
    </div>
  )
}

export function RegisterPage() {
  return (
    <div className={styles.page}>
      <LoginForm registration />
    </div>
  )
}
