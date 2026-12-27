import { colorOf, coverOf } from '@/lib/content/project';
import type { Project, Site } from '@/lib/content/schema';
import { dictionary, kinds, pick, statuses, type Locale } from '@/lib/i18n';
import { siteUrl } from '@/lib/site-url';
import { projectData } from '@/lib/structured-data';
import { CutStack } from './CutStack';
import { Contact } from './Contact';
import { Gallery } from './Gallery';
import { JsonLd } from './JsonLd';
import { PageCut } from './PageCut';
import { Paragraphs } from './Paragraphs';
import { ProjectSheet } from './ProjectSheet';
import styles from './ProjectPage.module.css';

type ProjectPageProps = { project: Project; next: Project | null; site: Site; locale: Locale };

export function ProjectPage({ project, next, site, locale }: ProjectPageProps) {
  const t = dictionary[locale];
  const facts = [
    [t.kind, kinds[project.kind][locale]],
    [t.status, statuses[project.status][locale]],
    [t.place, project.place],
    [t.year, project.year],
    [t.area, project.area],
    [t.team, project.team],
  ].filter(([, value]) => value);

  return (
    <PageCut>
      <JsonLd data={projectData(project, site, locale, siteUrl())} />
      <ProjectSheet project={project} locale={locale} heading="h1" priority />

      <div className={styles.text}>
        <div className={styles.description}>
          <Paragraphs text={pick(project.description, locale)} />
        </div>
        <dl className={styles.facts}>
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <Gallery images={project.images} coverId={coverOf(project)?.id} title={pick(project.title, locale)} locale={locale} />

      {next && (
        <CutStack
          key={project.id}
          cutLabel={t.cutTo}
          layers={[
            {
              id: 'current',
              color: colorOf(project),
              label: t.nextProject,
              content: (
                <div className={styles.divider} style={{ background: colorOf(project) }}>
                  <p>{t.nextProject}</p>
                </div>
              ),
            },
            {
              id: next.id,
              color: colorOf(next),
              label: pick(next.title, locale),
              content: <ProjectSheet project={next} locale={locale} heading="h2" linked />,
            },
          ]}
        />
      )}
      <Contact site={site} locale={locale} />
    </PageCut>
  );
}
