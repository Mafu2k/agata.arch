import type { Site } from '@/lib/content/schema';
import { dictionary, type Locale } from '@/lib/i18n';
import styles from './Contact.module.css';

export function Contact({ site, locale }: { site: Site; locale: Locale }) {
  const t = dictionary[locale];
  const social = [
    { label: 'Instagram', href: site.instagram },
    { label: 'LinkedIn', href: site.linkedin },
    { label: 'Behance', href: site.behance },
  ].filter(({ href }) => href);

  if (!site.email && !site.phone && !social.length) return null;

  return (
    <footer className={styles.contact}>
      <h2>{t.contact}</h2>
      {site.email && (
        <a className={styles.email} href={`mailto:${site.email}`} style={{ '--characters': site.email.length } as React.CSSProperties}>
          {site.email}
        </a>
      )}
      <ul className={styles.details}>
        {site.phone && (
          <li>
            <a href={`tel:${site.phone.replace(/[^\d+]/g, '')}`}>{site.phone}</a>
          </li>
        )}
        {site.city && <li>{site.city}</li>}
        {social.map(({ label, href }) => (
          <li key={label}>
            <a href={href} target="_blank" rel="noopener noreferrer">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </footer>
  );
}
