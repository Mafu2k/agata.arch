import Link from 'next/link';
import { colorOf } from '@/lib/content/project';
import type { Project } from '@/lib/content/schema';
import { pick, projectPath, type Locale } from '@/lib/i18n';
import { Cover } from './Cover';
import styles from './ProjectSheet.module.css';

type ProjectSheetProps = {
  project: Project;
  locale: Locale;
  priority?: boolean;
  heading: 'h1' | 'h2';
  linked?: boolean;
};

export function ProjectSheet({ project, locale, priority, heading: Heading, linked }: ProjectSheetProps) {
  const title = pick(project.title, locale);
  return (
    <article className={styles.sheet} style={{ '--poche': colorOf(project) } as React.CSSProperties}>
      <div className={styles.view}>
        <Cover project={project} locale={locale} sizes="100vw" priority={priority} className={styles.image} decorative={linked} morph={!linked} />
      </div>
      <div className={styles.ground}>
        <Heading className={styles.title}>
          {linked ? (
            <Link className={styles.link} href={projectPath(locale, project.slug)} transitionTypes={['open']}>
              {title}
            </Link>
          ) : (
            title
          )}
        </Heading>
        <p className={`${styles.meta} sheet-meta`}>
          {project.place && <span>{project.place}</span>}
          {project.year && <span>{project.year}</span>}
        </p>
      </div>
    </article>
  );
}
