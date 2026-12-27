import Image from 'next/image';
import { getPublicContent } from '@/lib/content/read';
import { pick, type Locale } from '@/lib/i18n';
import { Contact } from './Contact';
import { PageCut } from './PageCut';
import { Paragraphs } from './Paragraphs';
import styles from './Page.module.css';

export async function AboutPage({ locale }: { locale: Locale }) {
  const { site } = await getPublicContent();
  return (
    <PageCut>
      <h1 className={styles.title}>{pick(site.role, locale)}</h1>
      <div className={styles.about}>
        <div>
          <p className={styles.lead}>{pick(site.lead, locale)}</p>
          <div className={styles.prose}>
            <Paragraphs text={pick(site.bio, locale)} />
          </div>
        </div>
        {site.portrait && (
          <Image
            className={styles.portrait}
            src={site.portrait.src}
            width={site.portrait.width}
            height={site.portrait.height}
            alt={pick(site.portrait.alt, locale) || site.name}
            sizes="(max-width: 50rem) 100vw, 40vw"
            quality={88}
          />
        )}
      </div>
      <Contact site={site} locale={locale} />
    </PageCut>
  );
}
