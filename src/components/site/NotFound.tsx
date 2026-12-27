import Link from 'next/link';
import { dictionary, routes, type Locale } from '@/lib/i18n';
import styles from './Page.module.css';

export function NotFound({ locale }: { locale: Locale }) {
  const t = dictionary[locale];
  return (
    <div className={styles.page}>
      <div className={styles.head}>
        <h1>{t.missingTitle}</h1>
        <p>
          {t.missingText} <Link href={routes[locale].projects}>{t.allProjects}</Link>
        </p>
      </div>
    </div>
  );
}
