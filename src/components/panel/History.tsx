'use client';

import { useState, useTransition } from 'react';
import { restoreVersionAction } from '@/app/(panel)/panel/actions';
import styles from './Panel.module.css';

type Version = { id: string; date: string; note: string };

export function History({ versions }: { versions: Version[] }) {
  const [message, setMessage] = useState('');
  const [restoring, startRestoring] = useTransition();

  const restore = (version: Version) =>
    startRestoring(async () => {
      const result = await restoreVersionAction(version.id).catch(() => null);
      setMessage(
        result?.ok
          ? `Strona wróciła do stanu z ${version.date}.`
          : (result?.message ?? 'Nie udało się przywrócić wersji. Spróbuj ponownie.'),
      );
    });

  return (
    <>
      <h1>Historia zmian</h1>
      <p>Strona pamięta 30 ostatnich zapisów. Przywrócenie też jest zapisem, więc da się z niego wycofać.</p>
      <p role="status" className={styles.error}>
        {message}
      </p>
      {versions.length === 0 && <p>Jeszcze nic nie zapisano.</p>}
      <ol className={styles.history}>
        {versions.map((version, index) => (
          <li key={version.id}>
            <span>
              <strong>{version.note}</strong>
              <span>{version.date}</span>
            </span>
            {index === 0 ? (
              <span>Teraz na stronie</span>
            ) : (
              <button type="button" className={styles.secondary} disabled={restoring} onClick={() => restore(version)}>
                Przywróć
              </button>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}
