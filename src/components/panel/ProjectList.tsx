'use client';

import Image from 'next/image';
import Link from 'next/link';
import { startTransition, useOptimistic, useState } from 'react';
import { deleteSamplesAction, orderProjectsAction, type Result } from '@/app/(panel)/panel/actions';
import { colorOf, coverOf, isPublic, isSample } from '@/lib/content/project';
import type { Project } from '@/lib/content/schema';
import styles from './Panel.module.css';

const stateOf = (project: Project) => {
  if (!project.images.length) return 'Bez zdjęć, więc nie widać go na stronie';
  if (!isPublic(project)) return 'Ukryty';
  return project.featured ? 'Na stronie głównej i w katalogu' : 'W katalogu';
};

export function ProjectList({ projects }: { projects: Project[] }) {
  const [ordered, setOrdered] = useOptimistic(projects);
  const [message, setMessage] = useState('');
  const [confirming, setConfirming] = useState(false);
  const hasSamples = projects.some(isSample);

  const run = (action: () => Promise<Result>, optimistic?: Project[]) =>
    startTransition(async () => {
      if (optimistic) setOrdered(optimistic);
      const result = await action();
      setMessage(result.ok ? '' : result.message);
    });

  const move = (index: number, offset: number) => {
    const next = [...ordered];
    next.splice(index + offset, 0, ...next.splice(index, 1));
    run(() => orderProjectsAction(next.map(({ id }) => id)), next);
  };

  return (
    <>
      <div className={styles.titleRow}>
        <h1>Projekty</h1>
        <Link className={styles.primary} href="/panel/projekt/nowy" prefetch={false}>
          Dodaj projekt
        </Link>
      </div>
      <p role="alert" className={styles.error}>
        {message}
      </p>

      {hasSamples && (
        <div className={styles.note}>
          <p>Projekty przykładowe pokazują tylko, jak wygląda strona. Usuń je, gdy dodasz pierwszy własny.</p>
          {confirming ? (
            <span className={styles.confirm}>
              <button type="button" className={styles.danger} onClick={() => run(deleteSamplesAction)}>
                Tak, usuń przykłady
              </button>
              <button type="button" className={styles.plain} onClick={() => setConfirming(false)}>
                Zostaw
              </button>
            </span>
          ) : (
            <button type="button" className={styles.secondary} onClick={() => setConfirming(true)}>
              Usuń przykłady
            </button>
          )}
        </div>
      )}

      {ordered.length === 0 && <p>Nie ma jeszcze żadnych projektów. Zacznij od przycisku „Dodaj projekt”.</p>}

      <ol className={styles.projects}>
        {ordered.map((project, index) => {
          const cover = coverOf(project);
          const title = project.title.pl;
          return (
            <li key={project.id} style={{ borderColor: colorOf(project) }}>
              <Link className={styles.projectLink} href={`/panel/projekt/${project.id}`}>
                {cover ? (
                  <Image src={cover.src} width={cover.width} height={cover.height} alt="" sizes="160px" />
                ) : (
                  <span className={styles.noImage} />
                )}
                <span>
                  <strong>{title}</strong>
                  <span>{[project.place, project.year].filter(Boolean).join(', ')}</span>
                  <span>{stateOf(project)}</span>
                </span>
              </Link>
              <span className={styles.order}>
                <button type="button" disabled={index === 0} aria-label={`Przesuń wyżej: ${title}`} onClick={() => move(index, -1)}>
                  Wyżej
                </button>
                <button
                  type="button"
                  disabled={index === ordered.length - 1}
                  aria-label={`Przesuń niżej: ${title}`}
                  onClick={() => move(index, 1)}
                >
                  Niżej
                </button>
              </span>
            </li>
          );
        })}
      </ol>
    </>
  );
}
