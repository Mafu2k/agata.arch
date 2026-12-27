export type Point = [number, number];
export type Opening = [Point, Point, Point, Point];

const MIN_SIDE = 0.02;

export const CENTRAL_OPENING: Opening = [
  [0.4, 0.3],
  [0.6, 0.3],
  [0.6, 0.7],
  [0.4, 0.7],
];

export function innerRect([leftTop, rightTop, rightBottom, leftBottom]: Opening) {
  return {
    left: Math.max(leftTop[0], leftBottom[0]),
    right: Math.min(rightTop[0], rightBottom[0]),
    top: Math.max(leftTop[1], rightTop[1]),
    bottom: Math.min(leftBottom[1], rightBottom[1]),
  };
}

export function isPassable(opening: Opening) {
  const { left, right, top, bottom } = innerRect(opening);
  return right - left >= MIN_SIDE && bottom - top >= MIN_SIDE;
}

export function focusOf(opening: Opening | null) {
  if (!opening) return { x: 0.5, y: 0.5 };
  const { left, right, top, bottom } = innerRect(opening);
  return { x: (left + right) / 2, y: (top + bottom) / 2 };
}

export function objectPosition(opening: Opening | null) {
  const { x, y } = focusOf(opening);
  return `${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%`;
}
