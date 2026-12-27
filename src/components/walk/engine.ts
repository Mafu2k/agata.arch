import type { Opening } from '@/lib/opening';
import { captionOpacity, drawWalk, smooth, type Picture } from './camera';

export const SEGMENT = 2.3;
export const TAIL = 0.35;
export const LIVE = '(scripting: enabled) and (prefers-reduced-motion: no-preference)';

const SETTLE_MS = 90;
const TRAVEL_MS = 2800;
const MAX_DENSITY = 2;

export type Stop = { color: string; opening: Opening | null };

async function withNaturalPixels(responsive: HTMLImageElement) {
  const copy = new Image();
  copy.src = responsive.currentSrc || responsive.src;
  await copy.decode();
  return copy;
}

async function toBitmap(image: HTMLImageElement) {
  image.loading = 'eager';
  await image.decode();
  return createImageBitmap(await withNaturalPixels(image));
}

export function startWalk(root: HTMLElement, stops: Stop[], lead: number) {
  const stage = root.querySelector<HTMLElement>('[data-stage]')!;
  const canvas = root.querySelector('canvas')!;
  const intro = root.querySelector<HTMLElement>('[data-intro]');
  const scenes = [...root.querySelectorAll<HTMLElement>('[data-scene]')];
  const images = scenes.map((scene) => scene.querySelector('img')!);
  const captions = scenes.map((scene) => scene.querySelector<HTMLElement>('[data-caption]'));
  const context = canvas.getContext('2d')!;
  const bitmaps = new Map<number, ImageBitmap>();
  const pending = new Set<number>();
  const start = -lead / SEGMENT;
  const last = stops.length - 1;
  let view = { width: 0, height: 0 };
  let place = NaN;
  let frame = 0;
  let previous = 0;
  let travel = 0;
  let isNear = false;
  let isStopped = false;

  const goal = () => {
    const scrolled = -root.getBoundingClientRect().top / view.height;
    return Math.min(last + TAIL / SEGMENT, Math.max(start, (scrolled - lead) / SEGMENT));
  };
  const topOf = (stop: number) =>
    window.scrollY + root.getBoundingClientRect().top + (lead + stop * SEGMENT) * view.height;
  const sceneAt = (value: number) => Math.min(last, Math.max(0, Math.floor(value)));
  const isWanted = (index: number) => Math.abs(index - sceneAt(place) - 0.5) <= 1.5;

  const pictureAt = (index: number): Picture | undefined =>
    stops[index] && { ...stops[index], bitmap: bitmaps.get(index) ?? null };

  const queue = () => {
    if (isNear && !isStopped && view.height) frame ||= requestAnimationFrame(tick);
  };

  const load = async (index: number) => {
    if (!images[index] || bitmaps.has(index) || pending.has(index)) return;
    pending.add(index);
    try {
      const bitmap = await toBitmap(images[index]);
      if (isStopped || !isWanted(index)) bitmap.close();
      else bitmaps.set(index, bitmap);
      queue();
    } catch {
      images[index].dataset.failed = '';
    } finally {
      pending.delete(index);
    }
  };

  const keepNearby = () => {
    for (const [index, bitmap] of bitmaps) {
      if (isWanted(index)) continue;
      bitmap.close();
      bitmaps.delete(index);
    }
    const index = sceneAt(place);
    [index, index + 1, index - 1, index + 2].filter((near) => isWanted(near) && images[near]).forEach((near) => void load(near));
  };

  const draw = () => {
    const index = sceneAt(place);
    const progress = Math.max(0, place - index);
    if (index === 0 && !bitmaps.has(0)) context.clearRect(0, 0, view.width, view.height);
    else drawWalk(context, view, pictureAt(index)!, pictureAt(index + 1), progress);

    if (intro) {
      const opacity = 1 - smooth(start + 0.02, start + 0.16, place);
      intro.style.opacity = String(opacity);
      intro.toggleAttribute('data-active', opacity > 0.5);
    }
    captions.forEach((caption, order) => {
      if (!caption) return;
      const opacity = captionOpacity(place - order, order === last);
      caption.style.opacity = String(opacity);
      caption.toggleAttribute('data-active', opacity > 0.5);
    });
    root.dataset.place = String(Math.max(0, Math.round(place)));
  };

  const tick = (now: number) => {
    frame = 0;
    if (!view.height) return;
    const target = goal();
    const elapsed = previous ? Math.min(50, now - previous) : 16;
    const isJump = Number.isNaN(place) || Math.abs(target - place) > 1.2;
    place = isJump ? target : place + (target - place) * (1 - Math.exp(-elapsed / SETTLE_MS));
    if (Math.abs(target - place) < 0.0005) place = target;
    keepNearby();
    draw();
    previous = place === target ? 0 : now;
    if (place !== target) queue();
  };

  const measure = () => {
    const density = Math.min(MAX_DENSITY, window.devicePixelRatio);
    view = { width: stage.clientWidth, height: stage.clientHeight };
    canvas.width = Math.round(view.width * density);
    canvas.height = Math.round(view.height * density);
    context.setTransform(density, 0, 0, density, 0, 0);
    context.imageSmoothingQuality = 'high';
    queue();
  };

  const stopTravel = () => {
    cancelAnimationFrame(travel);
    travel = 0;
  };

  const travelTo = (stop: number) => {
    stopTravel();
    const from = window.scrollY;
    const distance = topOf(stop) - from;
    let began = 0;
    const step = (now: number) => {
      began ||= now;
      const t = Math.min(1, (now - began) / TRAVEL_MS);
      const eased = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
      window.scrollTo(0, from + distance * eased);
      travel = t < 1 ? requestAnimationFrame(step) : 0;
    };
    travel = requestAnimationFrame(step);
  };

  const followFocus = ({ target }: FocusEvent) => {
    if (!(target instanceof HTMLElement) || !target.matches(':focus-visible')) return;
    const stop = scenes.findIndex((scene) => scene.contains(target));
    if (stop >= 0) window.scrollTo(0, topOf(stop) + 1);
    else if (intro?.contains(target)) window.scrollTo(0, topOf(start));
  };

  const size = new ResizeObserver(measure);
  const nearness = new IntersectionObserver(
    ([entry]) => {
      isNear = entry.isIntersecting;
      queue();
    },
    { rootMargin: '100% 0px' },
  );
  measure();
  size.observe(stage);
  nearness.observe(root);
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('wheel', stopTravel, { passive: true });
  window.addEventListener('touchstart', stopTravel, { passive: true });
  window.addEventListener('keydown', stopTravel);
  root.addEventListener('focusin', followFocus);

  return {
    travelTo,
    stop() {
      isStopped = true;
      stopTravel();
      cancelAnimationFrame(frame);
      size.disconnect();
      nearness.disconnect();
      window.removeEventListener('scroll', queue);
      window.removeEventListener('wheel', stopTravel);
      window.removeEventListener('touchstart', stopTravel);
      window.removeEventListener('keydown', stopTravel);
      root.removeEventListener('focusin', followFocus);
      bitmaps.forEach((bitmap) => bitmap.close());
      context.clearRect(0, 0, view.width, view.height);
      [intro, ...captions].forEach((element) => element?.removeAttribute('style'));
    },
  };
}
