import { sceneOf } from '@/components/walk/scenes';
import { Walk } from '@/components/walk/Walk';
import { getPublicContent } from '@/lib/content/read';
import { dictionary, pick, typeset, type Locale } from '@/lib/i18n';
import { siteUrl } from '@/lib/site-url';
import { siteData } from '@/lib/structured-data';
import { Contact } from './Contact';
import { JsonLd } from './JsonLd';
import { PageFrame } from './PageFrame';
import styles from './Page.module.css';

const MAX_SCENES = 8;

export async function HomePage({ locale }: { locale: Locale }) {
  const { site, projects } = await getPublicContent();
  const t = dictionary[locale];
  const chosen = projects.filter((project) => project.featured);
  const featured = (chosen.length ? chosen : projects).slice(0, MAX_SCENES);
  const intro = { headline: typeset(pick(site.headline, locale) || site.name), lead: typeset(pick(site.lead, locale)), enter: t.enter };

  return (
    <PageFrame>
      <JsonLd data={siteData(site, locale, siteUrl())} />
      {featured.length ? (
        <Walk scenes={featured.map((project) => sceneOf(project, locale, t.seeProject))} intro={intro} />
      ) : (
        <div className={styles.head}>
          <h1>{intro.headline}</h1>
          <p>{t.empty}</p>
        </div>
      )}
      <Contact site={site} locale={locale} />
    </PageFrame>
  );
}
