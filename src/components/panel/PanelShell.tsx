import Link from 'next/link';
import type { ReactNode } from 'react';
import { logOutAction } from '@/app/(panel)/panel/actions';
import { storageMode } from '@/lib/content/store';
import styles from './Panel.module.css';

export function PanelShell({ children }: { children: ReactNode }) {
  return (
    <>
      <header className={styles.header}>
        <nav aria-label="Panel">
          <Link href="/panel">Projekty</Link>
          <Link href="/panel/o-mnie">O mnie i kontakt</Link>
          <Link href="/panel/historia">Historia zmian</Link>
        </nav>
        <div className={styles.headerEnd}>
          <a href="/" target="_blank">
            Zobacz stronę
          </a>
          <form action={logOutAction}>
            <button type="submit" className={styles.plain}>
              Wyloguj
            </button>
          </form>
        </div>
      </header>
      {storageMode() === 'missing' && (
        <p className={styles.warning} role="alert">
          Strona nie ma jeszcze miejsca na zdjęcia i teksty, więc nic się nie zapisze. W Vercel trzeba wejść w Storage i
          podłączyć Blob.
        </p>
      )}
      <main className={styles.main}>{children}</main>
    </>
  );
}
