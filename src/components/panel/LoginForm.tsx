'use client';

import { useActionState } from 'react';
import { logInAction } from '@/app/(panel)/panel/actions';
import styles from './Panel.module.css';

export function LoginForm() {
  const [message, submit, pending] = useActionState(logInAction, '');
  return (
    <main className={styles.login}>
      <form action={submit}>
        <h1>Panel strony</h1>
        <label className={styles.field}>
          <span>Hasło</span>
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
            autoFocus
            aria-invalid={Boolean(message)}
            aria-describedby="login-message"
          />
        </label>
        <p id="login-message" role="alert" className={styles.error}>
          {message}
        </p>
        <button type="submit" className={styles.primary} disabled={pending}>
          {pending ? 'Sprawdzam…' : 'Zaloguj'}
        </button>
      </form>
    </main>
  );
}
