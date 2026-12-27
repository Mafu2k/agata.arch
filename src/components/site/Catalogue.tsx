'use client';

import Link from 'next/link';
import { addTransitionType, startTransition, useState } from 'react';
import { noteOf } from '@/components/walk/scenes';
import { coverOf } from '@/lib/content/project';
import type { Project } from '@/lib/content/schema';
import { dictionary, kinds, pick, projectPath, typeset, type Kind, type Locale } from '@/lib/i18n';
import { objectPosition } from '@/lib/opening';
import { Cover } from './Cover';
import styles from './Catalogue.module.css';

export function Catalogue({ projects, locale }: { projects: Project[]; locale: Locale }) {
  const [kind, setKind] = useState<Kind | null>(null);
  const t = dictionary[locale];
  const usedKinds = [...new Set(projects.map((project) => project.kind))];
  const shown = kind ? projects.filter((project) => project.kind === kind) : projects;

  const choose = (value: Kind | null) =>
    startTransition(() => {
      addTransitionType('scale');
      setKind(value);
    });

  return (
    <div className={styles.catalogue}>
      {usedKinds.length > 1 && (
        <div className={styles.filter} role="group" aria-label={t.filter}>
          <button type="button" aria-pressed={kind === null} onClick={() => choose(null)}>
            {t.everything}
          </button>
          {usedKinds.map((value) => (
            <button key={value} type="button" aria-pressed={kind === value} onClick={() => choose(value)}>
              {kinds[value][locale]}
            </button>
          ))}
        </div>
      )}

      <ul className={styles.wall}>
        {shown.map((project, index) => (
          <li key={project.id}>
            <Link href={projectPath(locale, project.slug)} transitionTypes={['open']}>
              <span className={styles.frame} style={{ '--door': objectPosition(coverOf(project)?.opening ?? null) } as React.CSSProperties}>
                <Cover project={project} locale={locale} sizes="(max-width: 45rem) 130vw, 70vw" className={styles.image} priority={index < 2} morph />
              </span>
              <span className={styles.title}>{typeset(pick(project.title, locale))}</span>
              <span className={styles.note}>{noteOf(project, locale)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
