'use client';

import Image from 'next/image';
import { useRef } from 'react';
import type { ProjectImage } from '@/lib/content/schema';
import { isPassable, type Opening, type Point } from '@/lib/opening';
import styles from './Panel.module.css';

const CORNERS = ['Lewy górny róg', 'Prawy górny róg', 'Prawy dolny róg', 'Lewy dolny róg'];
const ARROWS: Record<string, Point> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

type CornerBoardProps = {
  image: ProjectImage;
  corners: Opening | null;
  of: string;
  onChange: (corners: Opening) => void;
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const percent = (value: number) => `${(value * 100).toFixed(1)}%`;
const round = (value: number) => Math.round(value * 1000) / 1000;

export function CornerBoard({ image, corners, of, onChange }: CornerBoardProps) {
  const boardRef = useRef<HTMLDivElement>(null);

  const moveCorner = (index: number, [x, y]: Point) => {
    if (!corners) return;
    const moved = [...corners] as Opening;
    moved[index] = [round(clamp(x)), round(clamp(y))];
    if (isPassable(moved)) onChange(moved);
  };

  const follow = (index: number, event: React.PointerEvent) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const board = boardRef.current!.getBoundingClientRect();
    moveCorner(index, [(event.clientX - board.left) / board.width, (event.clientY - board.top) / board.height]);
  };

  return (
    <div ref={boardRef} className={styles.board}>
      <Image src={image.src} width={image.width} height={image.height} alt={image.alt.pl} sizes="64rem" draggable={false} />
      {corners && (
        <>
          <svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
            <path
              fillRule="evenodd"
              fill="rgb(12 13 12 / 0.55)"
              d={`M0 0H1V1H0Z M${corners.map((corner) => corner.join(' ')).join('L')}Z`}
            />
          </svg>
          {corners.map(([x, y], index) => (
            <button
              key={CORNERS[index]}
              type="button"
              className={styles.corner}
              aria-label={`${CORNERS[index]} ${of}, przesuń strzałkami`}
              style={{ left: percent(x), top: percent(y) }}
              onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
              onPointerMove={(event) => follow(index, event)}
              onKeyDown={(event) => {
                const arrow = ARROWS[event.key];
                if (!arrow) return;
                event.preventDefault();
                const step = event.shiftKey ? 0.02 : 0.004;
                moveCorner(index, [x + arrow[0] * step, y + arrow[1] * step]);
              }}
            />
          ))}
        </>
      )}
    </div>
  );
}
