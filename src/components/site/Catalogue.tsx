'use client';

import Link from 'next/link';
import { addTransitionType, startTransition, useState, ViewTransition } from 'react';
import { colorOf } from '@/lib/content/project';
import type { Project } from '@/lib/content/schema';
import { dictionary, kinds, pick, projectPath, type Kind, type Locale } from '@/lib/i18n';
import { Cover } from './Cover';
import styles from './Catalogue.module.css';

const scales = [
  { value: '500', sizes: '(max-width: 45rem) 33vw, 13vw' },
  { value: '200', sizes: '(max-width: 45rem) 100vw, 34vw' },
  { value: '50', sizes: '100vw' },
] as const;

type Scale = (typeof scales)[number]['value'];

export function Catalogue({ projects, locale }: { projects: Project[]; locale: Locale }) {
  const [scale, setScale] = useState<Scale>('200');
  const [kind, setKind] = useState<Kind | null>(null);
  const t = dictionary[locale];
  const usedKinds = [...new Set(projects.map((project) => project.kind))];
  const shown = kind ? projects.filter((project) => project.kind === kind) : projects;
  const { sizes } = scales.find(({ value }) => value === scale)!;

  const animate = (change: () => void) =>
    startTransition(() => {
      addTransitionType('scale');
      change();
    });

  return (
    <>
      <div className={styles.controls}>
        {usedKinds.length > 1 && (
          <div className={styles.group} role="group" aria-label={t.filter}>
            <button type="button" aria-pressed={kind === null} onClick={() => animate(() => setKind(null))}>
              {t.everything}
            </button>
            {usedKinds.map((value) => (
              <button key={value} type="button" aria-pressed={kind === value} onClick={() => animate(() => setKind(value))}>
                {kinds[value][locale]}
              </button>
            ))}
          </div>
        )}
        <div className={`${styles.group} ${styles.scales}`} role="group" aria-label={`${t.scale}: ${t.scaleHint}`}>
          <span aria-hidden="true">{t.scale}</span>
          {scales.map(({ value }) => (
            <button key={value} type="button" aria-pressed={scale === value} onClick={() => animate(() => setScale(value))}>
              1:{value}
            </button>
          ))}
        </div>
      </div>

      <ul className={styles.grid} data-scale={scale}>
        {shown.map((project, index) => (
          <li key={project.id} className={styles.item} style={{ '--poche': colorOf(project) } as React.CSSProperties}>
            <Link className={styles.link} href={projectPath(locale, project.slug)} transitionTypes={['open']}>
              <Cover project={project} locale={locale} sizes={sizes} className={styles.image} priority={index < 3} decorative morph />
              <ViewTransition update={{ scale: 'caption', default: 'none' }} default="none">
                <span className={styles.caption}>
                  <span className={styles.title}>{pick(project.title, locale)}</span>
                  <span className={styles.meta}>{[project.place, project.year].filter(Boolean).join(', ')}</span>
                </span>
              </ViewTransition>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
