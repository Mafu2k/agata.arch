'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import type { ProjectImage } from '@/lib/content/schema';
import { CoverImage } from '../site/CoverImage';
import { LIVE, SEGMENT, startWalk, TAIL } from './engine';
import styles from './Walk.module.css';

export type Scene = {
  id: string;
  cover: ProjectImage;
  alt: string;
  color: string;
  title: string;
  note: string;
  link?: { href: string; label: string };
};

type WalkProps = {
  scenes: Scene[];
  intro?: { headline: string; lead: string; enter: string };
};

const INTRO = 0.75;
const LONG_TEXT = 240;

export function Walk({ scenes, intro }: WalkProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const walkRef = useRef<ReturnType<typeof startWalk>>(null);
  const lead = intro ? INTRO : 0;
  const length = lead + (scenes.length - 1) * SEGMENT + TAIL + 1;

  useEffect(() => {
    const live = matchMedia(LIVE);
    const stops = scenes.map(({ color, cover }) => ({ color, opening: cover.opening }));
    const update = () => {
      walkRef.current?.stop();
      walkRef.current = live.matches && rootRef.current ? startWalk(rootRef.current, stops, lead) : null;
    };
    update();
    live.addEventListener('change', update);
    return () => {
      live.removeEventListener('change', update);
      walkRef.current?.stop();
      walkRef.current = null;
    };
  }, [scenes, lead]);

  return (
    <div ref={rootRef} className={styles.walk} data-walk={intro ? 'home' : 'next'} style={{ '--length': length } as React.CSSProperties}>
      <div className={styles.stage} data-stage>
        {intro && (
          <div className={styles.intro} data-intro data-active data-long={intro.headline.length + intro.lead.length > LONG_TEXT || undefined}>
            <h1 className={styles.title}>{intro.headline}</h1>
            <p className={styles.lead}>{intro.lead}</p>
            <button type="button" className={styles.enter} onClick={() => walkRef.current?.travelTo(Math.min(1, scenes.length - 1))}>
              {intro.enter}
            </button>
          </div>
        )}
        {scenes.map(({ id, cover, alt, title, note, link }, index) => (
          <article key={id} className={styles.scene} data-scene data-silent={!link || undefined}>
            <CoverImage image={cover} alt={alt} className={styles.photo} full priority={Boolean(intro) && index === 0} />
            {link && (
              <div className={styles.caption} data-caption>
                <h2 className={styles.title}>{title}</h2>
                <p className={styles.note}>
                  <span>{note}</span>
                  <Link className={styles.open} href={link.href} transitionTypes={['enter']}>
                    {link.label}
                    <span className="visually-hidden"> {title}</span>
                  </Link>
                </p>
              </div>
            )}
          </article>
        ))}
        <canvas className={styles.canvas} aria-hidden="true" />
      </div>
    </div>
  );
}
