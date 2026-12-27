import Link from 'next/link';
import { getPublicContent } from '@/lib/content/read';
import { colorOf } from '@/lib/content/project';
import { dictionary, kinds, pick, projectPath, routes, type Locale } from '@/lib/i18n';
import { siteUrl } from '@/lib/site-url';
import { siteData } from '@/lib/structured-data';
import { Contact } from './Contact';
import { CutStack } from './CutStack';
import { JsonLd } from './JsonLd';
import { PageCut } from './PageCut';
import { ProjectSheet } from './ProjectSheet';
import styles from './HomePage.module.css';

export async function HomePage({ locale }: { locale: Locale }) {
  const { site, projects } = await getPublicContent();
  const t = dictionary[locale];
  const chosen = projects.filter((project) => project.featured);
  const featured = (chosen.length ? chosen : projects).slice(0, 8);

  return (
    <PageCut>
      <JsonLd data={siteData(site, locale, siteUrl())} />
      <h1 className="visually-hidden">
        {site.name}, {pick(site.role, locale)}
      </h1>

      {featured.length > 0 && (
        <CutStack
          cutLabel={t.cutTo}
          layers={featured.map((project, index) => ({
            id: project.id,
            color: colorOf(project),
            label: pick(project.title, locale),
            content: <ProjectSheet project={project} locale={locale} heading="h2" priority={index === 0} linked />,
          }))}
        />
      )}

      <section className={styles.intro}>
        <p className={styles.lead}>{pick(site.lead, locale)}</p>
      </section>

      {projects.length ? (
        <section className={styles.index}>
          <h2 className={styles.heading}>{t.allProjects}</h2>
          <ul>
            {projects.map((project) => (
              <li key={project.id} style={{ '--poche': colorOf(project) } as React.CSSProperties}>
                <Link className={styles.row} href={projectPath(locale, project.slug)} transitionTypes={['cut']}>
                  <span className={styles.title}>{pick(project.title, locale)}</span>
                  <span className={styles.kind}>{kinds[project.kind][locale]}</span>
                  <span className={styles.place}>{project.place}</span>
                  <span>{project.year}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link className={styles.catalogue} href={routes[locale].projects} transitionTypes={['cut']}>
            {locale === 'pl' ? 'Otwórz katalog ze zdjęciami' : 'Open the picture catalogue'}
          </Link>
        </section>
      ) : (
        <p className={styles.empty}>{t.empty}</p>
      )}

      <Contact site={site} locale={locale} />
    </PageCut>
  );
}
