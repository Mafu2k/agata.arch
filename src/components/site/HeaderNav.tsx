'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { dictionary, routes, type Locale } from '@/lib/i18n';
import styles from './SiteShell.module.css';

function translatedPath(pathname: string, from: Locale) {
  const to = from === 'pl' ? 'en' : 'pl';
  if (pathname.startsWith(routes[from].projects)) {
    return routes[to].projects + pathname.slice(routes[from].projects.length);
  }
  return pathname === routes[from].about ? routes[to].about : routes[to].home;
}

export function HeaderNav({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const t = dictionary[locale];
  const other = locale === 'pl' ? 'en' : 'pl';
  const links = [
    { href: routes[locale].projects, label: t.projects },
    { href: routes[locale].about, label: t.about },
  ];

  return (
    <nav className={styles.nav} aria-label={t.menu}>
      <ul>
        {links.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              transitionTypes={['door']}
              aria-current={pathname === href ? 'page' : pathname.startsWith(`${href}/`) ? 'true' : undefined}
            >
              {label}
            </Link>
          </li>
        ))}
        <li>
          <a href={translatedPath(pathname, locale)} hrefLang={other} lang={other}>
            <span className={styles.long}>{t.switchTo}</span>
            <span className={styles.short}>
              <span className="visually-hidden">{t.switchTo}</span>
              <span aria-hidden="true">{other.toUpperCase()}</span>
            </span>
          </a>
        </li>
      </ul>
    </nav>
  );
}
