'use client';

import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Model, ProjectImage } from '@/lib/content/schema';
import { dictionary, pick, type Locale } from '@/lib/i18n';
import {
  boxQuad,
  clamp,
  coverQuad,
  facadeOf,
  facing,
  mix,
  mixQuad,
  nearestSide,
  nearestTurn,
  photoOf,
  planQuad,
  projector,
  smooth,
  solidOf,
  toMatrix,
  wallQuad,
  type Pose,
  type Quad,
  type Size,
} from './geometry';
import styles from './Turntable.module.css';

const BASE_WIDTH = 1000;
const DRAWING_SIZES = '(max-width: 45rem) 100vw, 90vw';
const PLAN: Pose = { turn: 0, tilt: 90, settle: 1, reveal: 0 };
const OPEN: Pose = { turn: 32, tilt: 30, settle: 0, reveal: 0 };
const TILT = { min: 6, max: 74 };
const SNAP_WITHIN = Math.cos((24 * Math.PI) / 180);
const CLICK_DISTANCE = 6;
const EASE_MS = 190;
const REVEAL_MS = 420;

type View = 'plan' | 'free' | number;
type TurntableProps = { model: Model; images: ProjectImage[]; title: string; locale: Locale };

const baseOf = ({ width, height }: Size): Size => ({ width: BASE_WIDTH, height: (BASE_WIDTH * height) / width });

function place(element: HTMLElement | null, from: Quad, to: Quad, opacity: number) {
  if (!element) return;
  const matrix = opacity > 0.004 ? toMatrix(from, to) : null;
  element.style.visibility = matrix ? 'visible' : 'hidden';
  if (!matrix) return;
  element.style.transform = matrix;
  element.style.opacity = opacity.toFixed(3);
}

export function Turntable({ model, images, title, locale }: TurntableProps) {
  const t = dictionary[locale];
  const stageRef = useRef<HTMLDivElement>(null);
  const planRef = useRef<HTMLImageElement>(null);
  const wallRefs = useRef<(HTMLElement | null)[]>([]);
  const photoRefs = useRef<(HTMLImageElement | null)[]>([]);
  const pose = useRef<Pose>({ ...PLAN });
  const target = useRef<Pose>({ ...PLAN });
  const drag = useRef<{ x: number; y: number; from: Pose; moved: boolean } | null>(null);
  const unfolded = useRef(0);
  const wake = useRef<() => void>(() => {});
  const refocus = useRef(false);
  const controlsRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>('plan');

  useEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    controlsRef.current?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
  }, [view]);

  const solid = useMemo(() => solidOf(model), [model]);
  const photos = useMemo(() => model.sides.map((_, side) => photoOf(model, images, side)), [model, images]);
  const walls = useMemo(
    () => [solid.width, solid.depth, solid.width, solid.depth].map((width, side) => ({ width, height: solid.heights[side] })),
    [solid],
  );

  useEffect(() => {
    const stage = stageRef.current!;
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let size: Size = { width: 0, height: 0 };
    let frame = 0;
    let previous = 0;

    const draw = () => {
      const now = pose.current;
      const project = projector(solid, size, now);
      const lift = smooth(88, 60, now.tilt);
      const calm = 1 - smooth(0, 0.6, now.reveal);
      const planBase = baseOf(model.plan);
      place(planRef.current, boxQuad(planBase), planQuad(project, solid), calm * smooth(2, 12, now.tilt));

      model.sides.forEach((side, index) => {
        const front = facing(index, now.turn);
        const wall = wallQuad(project, solid, index);
        const element = wallRefs.current[index];
        place(element, boxQuad(baseOf(walls[index])), wall, lift * calm * mix(0.2 * (1 - now.settle), 1, smooth(-0.1, 0.3, front)));
        if (element) element.style.zIndex = front > 0 ? '3' : '1';

        const photo = photos[index];
        const picture = photoRefs.current[index];
        if (!photo || !picture) return;
        const base = baseOf(photo);
        const facade = facadeOf(side.facade, photo, walls[index]);
        const inBase = facade.map(([x, y]) => [x * base.width, y * base.height]) as Quad;
        const isTurned = index === unfolded.current;
        const reveal = isTurned ? smooth(0, 1, now.reveal) : 0;
        const shown = Math.max(lift * smooth(0.72, 0.96, front), reveal);
        place(picture, inBase, mixQuad(wall, coverQuad(facade, photo, size), reveal), shown);
        const open = smooth(0.15, 0.9, reveal);
        const clip = mixQuad(facade, boxQuad({ width: 1, height: 1 }), open);
        picture.style.clipPath = `polygon(${clip.map(([x, y]) => `${(x * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`).join(',')})`;
      });
      stage.dataset.live = '';
    };

    const tick = (now: number) => {
      frame = 0;
      const elapsed = previous ? Math.min(40, now - previous) : 16;
      const goal = target.current;
      const current = pose.current;
      const ease = still.matches ? 1 : 1 - Math.exp(-elapsed / (drag.current ? 45 : EASE_MS));
      const isAligned = Math.abs(goal.turn - current.turn) < 5 && Math.abs(goal.tilt - current.tilt) < 5;
      const side = nearestSide(goal.turn);
      const reveal = photos[side] ? goal.reveal : 0;
      const revealGoal = isAligned || still.matches ? reveal : 0;
      if (revealGoal) unfolded.current = side;
      const revealEase = still.matches ? 1 : 1 - Math.exp(-elapsed / (revealGoal ? REVEAL_MS : 90));
      const next: Pose = {
        turn: mix(current.turn, goal.turn, ease),
        tilt: mix(current.tilt, goal.tilt, ease),
        settle: mix(current.settle, goal.settle, ease),
        reveal: mix(current.reveal, revealGoal, revealEase),
      };
      const isDone =
        Math.abs(goal.turn - next.turn) < 0.02 &&
        Math.abs(goal.tilt - next.tilt) < 0.02 &&
        Math.abs(goal.settle - next.settle) < 0.002 &&
        Math.abs(reveal - next.reveal) < 0.002;
      pose.current = isDone ? { ...goal, reveal } : next;
      draw();
      previous = isDone ? 0 : now;
      if (!isDone) wake.current();
    };

    wake.current = () => {
      if (size.width) frame ||= requestAnimationFrame(tick);
    };
    const observer = new ResizeObserver(() => {
      size = { width: stage.clientWidth, height: stage.clientHeight };
      if (size.width) draw();
      wake.current();
    });
    observer.observe(stage);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      wake.current = () => {};
    };
  }, [model, photos, solid, walls]);

  const show = (next: View) => {
    const { turn } = pose.current;
    const fullTurns = Math.round(turn / 360) * 360;
    if (next === 'plan') target.current = { ...PLAN, turn: fullTurns };
    else if (next === 'free') target.current = { ...OPEN, turn: fullTurns + OPEN.turn };
    else target.current = { turn: nearestTurn(next, turn), tilt: 0, settle: 1, reveal: 1 };
    setView(next);
    wake.current();
  };

  const letGo = () => {
    const held = drag.current;
    drag.current = null;
    if (!held?.moved) return;
    const side = nearestSide(target.current.turn);
    if (facing(side, target.current.turn) >= SNAP_WITHIN && target.current.tilt < 50) show(side);
    else wake.current();
  };

  const release = () => {
    if (drag.current && !drag.current.moved && view === 'plan') show('free');
    letGo();
  };

  const follow = (event: React.PointerEvent) => {
    const held = drag.current;
    if (!held) return;
    const [byX, byY] = [event.clientX - held.x, event.clientY - held.y];
    const distance = event.pointerType === 'touch' ? Math.abs(byX) : Math.hypot(byX, byY);
    if (!held.moved && distance < CLICK_DISTANCE) return;
    if (!held.moved) {
      held.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      if (view !== 'free') setView('free');
    }
    const startTilt = clamp(held.from.tilt, 24, 60);
    target.current = {
      turn: held.from.turn - (byX / event.currentTarget.clientWidth) * 220,
      tilt: clamp(startTilt + (event.pointerType === 'touch' ? 0 : byY * 0.18), TILT.min, TILT.max),
      settle: 0,
      reveal: 0,
    };
    wake.current();
  };

  const turnBy = (degrees: number) => {
    const { turn } = target.current;
    target.current = { ...OPEN, turn: turn + degrees };
    setView('free');
    wake.current();
  };

  const showAndRefocus = (next: View) => {
    refocus.current = true;
    show(next);
  };

  const views: { id: View; label: string }[] = [
    { id: 'plan', label: t.backToPlan },
    ...t.sides.map((label, id) => ({ id, label })),
  ];

  const described = typeof view === 'number' ? (photos[view] ?? model.sides[view].drawing) : null;

  return (
    <div className={styles.turntable}>
      <div
        ref={stageRef}
        className={styles.stage}
        data-view={view}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          drag.current = { x: event.clientX, y: event.clientY, from: { ...pose.current }, moved: false };
        }}
        onPointerMove={follow}
        onPointerUp={release}
        onPointerCancel={letGo}
        onPointerLeave={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) letGo();
        }}
      >
        <Image
          ref={planRef}
          className={styles.sheet}
          src={model.plan.src}
          width={model.plan.width}
          height={model.plan.height}
          alt={`${pick(model.plan.alt, locale) || t.backToPlan}, ${title}`}
          sizes={DRAWING_SIZES}
          quality={88}
          draggable={false}
        />
        {model.sides.map(({ drawing }, side) =>
          drawing ? (
            <Image
              key={side}
              ref={(element) => {
                wallRefs.current[side] = element;
              }}
              className={styles.sheet}
              src={drawing.src}
              width={drawing.width}
              height={drawing.height}
              alt=""
              sizes={DRAWING_SIZES}
              quality={88}
              draggable={false}
            />
          ) : (
            <span
              key={side}
              ref={(element) => {
                wallRefs.current[side] = element;
              }}
              className={styles.outline}
              style={{ aspectRatio: walls[side].width / walls[side].height }}
            />
          ),
        )}
        {photos.map(
          (photo, side) =>
            photo && (
              <Image
                key={side}
                ref={(element) => {
                  photoRefs.current[side] = element;
                }}
                className={styles.photo}
                src={photo.src}
                width={photo.width}
                height={photo.height}
                alt=""
                sizes="100vw"
                draggable={false}
              />
            ),
        )}
      </div>

      <div ref={controlsRef} className={styles.controls}>
        {view === 'plan' ? (
          <button type="button" className={styles.turn} onClick={() => showAndRefocus('free')}>
            {t.turnPlan}
          </button>
        ) : (
          <div
            className={styles.views}
            role="group"
            aria-label={t.drawings}
            onKeyDown={(event) => {
              if (event.key === 'ArrowLeft') turnBy(15);
              if (event.key === 'ArrowRight') turnBy(-15);
            }}
          >
            {views.map(({ id, label }) => (
              <button key={id} type="button" aria-pressed={view === id} onClick={() => (id === 'plan' ? showAndRefocus(id) : show(id))}>
                {label}
              </button>
            ))}
          </div>
        )}
        <p>{photos.some(Boolean) ? t.turnHint : t.turnOnlyHint}</p>
        <p className="visually-hidden" aria-live="polite">
          {described && pick(described.alt, locale)}
        </p>
      </div>
    </div>
  );
}
