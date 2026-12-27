import { noteOf, sceneOf } from '@/components/walk/scenes';
import { Walk } from '@/components/walk/Walk';
import { Turntable } from '@/components/turntable/Turntable';
import { colorOf, coverOf, isSample } from '@/lib/content/project';
import type { Project, Site } from '@/lib/content/schema';
import { dictionary, kinds, pick, statuses, typeset, type Locale } from '@/lib/i18n';
import { siteUrl } from '@/lib/site-url';
import { projectData } from '@/lib/structured-data';
import { Contact } from './Contact';
import { Cover } from './Cover';
import { Gallery } from './Gallery';
import { JsonLd } from './JsonLd';
import { PageFrame } from './PageFrame';
import { Paragraphs } from './Paragraphs';
import styles from './ProjectPage.module.css';

type ProjectPageProps = { project: Project; next: Project | null; site: Site; locale: Locale };

export function ProjectPage({ project, next, site, locale }: ProjectPageProps) {
  const t = dictionary[locale];
  const title = typeset(pick(project.title, locale));
  const facts = [
    [t.kind, kinds[project.kind][locale]],
    [t.status, !isSample(project) && statuses[project.status][locale]],
    [t.place, project.place],
    [t.year, project.year],
    [t.area, project.area],
    [t.team, project.team],
  ].filter(([, value]) => value);

  return (
    <PageFrame>
      <JsonLd data={projectData(project, site, locale, siteUrl())} />
      <article>
        <header className={styles.view} data-hero>
          <Cover project={project} locale={locale} full priority className={styles.photo} morph />
          <div className={styles.heading}>
            <h1>{title}</h1>
            <p>{noteOf(project, locale)}</p>
          </div>
        </header>

        <div className={styles.room} style={{ '--poche': colorOf(project) } as React.CSSProperties}>
          <div className={styles.text}>
            <div className={styles.description}>
              <Paragraphs text={pick(project.description, locale)} />
            </div>
            <dl className={styles.facts}>
              {facts.map(([label, value]) => (
                <div key={String(label)}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          {project.model && (
            <section className={styles.drawings}>
              <h2>{t.drawings}</h2>
              <Turntable model={project.model} images={project.images} title={title} locale={locale} />
            </section>
          )}
          <Gallery images={project.images} coverId={coverOf(project)?.id} title={title} locale={locale} />
        </div>
      </article>

      {next && coverOf(project) && <Walk scenes={[sceneOf(project, locale), sceneOf(next, locale, t.nextProject)]} />}
      <Contact site={site} locale={locale} />
    </PageFrame>
  );
}
