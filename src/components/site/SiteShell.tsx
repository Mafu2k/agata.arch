import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Site } from '@/lib/content/schema';
import { dictionary, routes, type Locale } from '@/lib/i18n';
import { HeaderNav } from './HeaderNav';
import styles from './SiteShell.module.css';

export function SiteShell({ site, locale, children }: { site: Site; locale: Locale; children: ReactNode }) {
  const t = dictionary[locale];
  return (
    <>
      <a className="skip-link" href="#tresc">
        {t.skip}
      </a>
      <header className={styles.header} style={{ viewTransitionName: 'site-header' }}>
        <Link className={styles.name} href={routes[locale].home} transitionTypes={['door']}>
          {site.name}
        </Link>
        <HeaderNav locale={locale} />
      </header>
      <main id="tresc" tabIndex={-1}>
        {children}
      </main>
    </>
  );
}
