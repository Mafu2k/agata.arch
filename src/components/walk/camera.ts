import { focusOf, innerRect, type Opening, type Point } from '@/lib/opening';

type Size = { width: number; height: number };
type Box = Size & { x: number; y: number };
export type Picture = { bitmap: (Size & CanvasImageSource) | null; opening: Opening | null; color: string };

const HOLD = 0.24;
const OVERSHOOT = 1.04;

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export function smooth(from: number, to: number, value: number) {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}

export function coverBox(image: Size, frame: Box, opening: Opening | null): Box {
  const scale = Math.max(frame.width / image.width, frame.height / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  const focus = focusOf(opening);
  return {
    x: frame.x + (frame.width - width) * focus.x,
    y: frame.y + (frame.height - height) * focus.y,
    width,
    height,
  };
}

export function approach(image: Size, opening: Opening, view: Size, progress: number) {
  const box = coverBox(image, { x: 0, y: 0, ...view }, opening);
  const place = ([x, y]: Point): Point => [box.x + x * box.width, box.y + y * box.height];
  const inner = innerRect(opening);
  const [left, top] = place([inner.left, inner.top]);
  const [right, bottom] = place([inner.right, inner.bottom]);
  const center = { x: (left + right) / 2, y: (top + bottom) / 2 };

  const fullZoom = Math.max(1.01, Math.max(view.width / (right - left), view.height / (bottom - top)) * OVERSHOOT);
  const eased = progress * progress * (3 - 2 * progress) * 0.55 + progress * 0.45;
  const zoom = fullZoom ** eased;
  const centered = (zoom - 1) / (fullZoom - 1);
  const target = {
    x: center.x + (view.width / 2 - center.x) * centered,
    y: center.y + (view.height / 2 - center.y) * centered,
  };
  const move = ([x, y]: Point): Point => [(x - center.x) * zoom + target.x, (y - center.y) * zoom + target.y];

  const [x, y] = move([box.x, box.y]);
  return {
    box: { x, y, width: box.width * zoom, height: box.height * zoom },
    hole: opening.map((corner) => move(place(corner))),
  };
}

function paint(context: CanvasRenderingContext2D, picture: Picture, frame: Box) {
  if (!picture.bitmap) {
    context.fillStyle = picture.color;
    context.fillRect(frame.x, frame.y, frame.width, frame.height);
    return;
  }
  const { x, y, width, height } = coverBox(picture.bitmap, frame, picture.opening);
  context.drawImage(picture.bitmap, x, y, width, height);
}

const grow = (view: Size, scale: number): Box => ({
  x: (view.width * (1 - scale)) / 2,
  y: (view.height * (1 - scale)) / 2,
  width: view.width * scale,
  height: view.height * scale,
});

export function drawWalk(
  context: CanvasRenderingContext2D,
  view: Size,
  current: Picture,
  next: Picture | undefined,
  progress: number,
) {
  const forward = next ? clamp((progress - HOLD) / (1 - HOLD)) : 0;
  if (!next || forward === 0) {
    paint(context, current, grow(view, 1));
    return;
  }

  if (!current.opening || !current.bitmap) {
    paint(context, current, grow(view, 1 + forward * 0.16));
    context.save();
    context.globalAlpha = smooth(0.25, 0.95, forward);
    paint(context, next, grow(view, 1.08 - forward * 0.08));
    context.restore();
    return;
  }

  const { box, hole } = approach(current.bitmap, current.opening, view, forward);
  context.drawImage(current.bitmap, box.x, box.y, box.width, box.height);

  const across = hole.map(([x]) => clamp(x, 0, view.width));
  const down = hole.map(([, y]) => clamp(y, 0, view.height));
  const frame = { x: Math.min(...across), y: Math.min(...down), width: 0, height: 0 };
  frame.width = Math.max(...across) - frame.x;
  frame.height = Math.max(...down) - frame.y;
  if (frame.width < 1 || frame.height < 1) return;

  context.save();
  context.globalAlpha = smooth(0.02, 0.34, forward);
  context.beginPath();
  hole.forEach(([x, y], index) => (index ? context.lineTo(x, y) : context.moveTo(x, y)));
  context.closePath();
  context.clip();
  paint(context, next, frame);
  context.restore();
}

export const captionOpacity = (offset: number, isLast: boolean) =>
  smooth(-0.14, 0, offset) * (isLast ? 1 : 1 - smooth(0.2, 0.44, offset));
