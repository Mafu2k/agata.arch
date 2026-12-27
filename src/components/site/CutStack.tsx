'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import styles from './CutStack.module.css';

export type CutLayer = { id: string; color: string; label: string; content: ReactNode };

const DWELL = 0.14;
const FOLLOW = 0.16;
const SETTLED = 0.0005;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => value * value * (3 - 2 * value);
const letter = (index: number) => String.fromCharCode(65 + (index % 26));

const stageOf = (section: HTMLElement) => section.firstElementChild as HTMLElement;
const headerHeight = (section: HTMLElement) => parseFloat(getComputedStyle(stageOf(section)).top) || 0;
const stepHeight = (section: HTMLElement, steps: number) =>
  (section.offsetHeight - stageOf(section).offsetHeight) / Math.max(steps, 1);

export function CutStack({ layers, cutLabel }: { layers: CutLayer[]; cutLabel: string }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const steps = layers.length - 1;

  const scrollToLayer = (index: number, behavior: ScrollBehavior) => {
    const section = sectionRef.current!;
    const start = section.getBoundingClientRect().top + window.scrollY - headerHeight(section);
    const top = start + index * stepHeight(section, steps);
    window.scrollTo({ top, behavior });
  };

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || steps < 1) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    let shown = -1;

    const target = () => {
      const travelled = (headerHeight(section) - section.getBoundingClientRect().top) / stepHeight(section, steps);
      return Math.min(steps, Math.max(0, travelled));
    };

    const paint = (position: number) => {
      const progress = Array.from({ length: steps + 1 }, (_, index) =>
        index === 0 ? 1 : smooth(clamp((position - (index - 1) - DWELL) / (1 - 2 * DWELL))),
      );
      progress.forEach((value, index) => {
        const layer = layerRefs.current[index];
        if (!layer || index === 0) return;
        layer.style.setProperty('--t', value.toFixed(4));
        layer.style.setProperty('--thick', Math.sin(Math.PI * value).toFixed(4));
        layer.style.setProperty('--hint', progress[index - 1].toFixed(4));
        layer.dataset.state = value === 1 ? 'open' : progress[index - 1] === 1 ? 'next' : 'waiting';
      });
    };

    const tick = () => {
      const goal = target();
      shown = shown < 0 ? goal : shown + (goal - shown) * FOLLOW;
      if (Math.abs(goal - shown) < SETTLED) shown = goal;
      paint(shown);
      frame = shown === goal ? 0 : requestAnimationFrame(tick);
    };

    const wake = () => {
      frame ||= requestAnimationFrame(tick);
    };

    wake();
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
    };
  }, [steps]);

  return (
    <div ref={sectionRef} className={styles.section} style={{ '--steps': steps } as CSSProperties}>
      <div className={styles.stage}>
        {layers.map((layer, index) => (
          <div
            key={layer.id}
            ref={(node) => {
              layerRefs.current[index] = node;
            }}
            className={styles.layer}
            data-axis={index % 2 ? 'vertical' : 'horizontal'}
            data-state={index === 0 ? 'open' : index === 1 ? 'next' : 'waiting'}
            style={{ '--poche': layer.color, '--hint': index === 1 ? 1 : 0 } as CSSProperties}
          >
            <div
              className={index === 0 ? undefined : styles.clip}
              onFocus={(event) => {
                if (event.target.matches(':focus-visible')) scrollToLayer(index, 'instant');
              }}
            >
              {layer.content}
            </div>
            {index > 0 && (
              <button
                type="button"
                tabIndex={-1}
                className={styles.plane}
                aria-label={`${cutLabel}: ${layer.label}`}
                onClick={() => scrollToLayer(index, 'smooth')}
              >
                <span className={styles.mark} aria-hidden="true">
                  {letter(index - 1)}
                </span>
                <span className={styles.mark} aria-hidden="true">
                  {letter(index - 1)}
                </span>
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
