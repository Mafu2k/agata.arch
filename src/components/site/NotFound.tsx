import Link from 'next/link';
import { dictionary, routes, type Locale } from '@/lib/i18n';
import styles from './Page.module.css';

export function NotFound({ locale }: { locale: Locale }) {
  const t = dictionary[locale];
  return (
    <>
      <h1 className={styles.title}>{t.missingTitle}</h1>
      <p className={styles.note}>
        {t.missingText} <Link href={routes[locale].projects}>{t.allProjects}</Link>
      </p>
    </>
  );
}
