import type { Model, ProjectImage } from '@/lib/content/schema';
import type { Point } from '@/lib/opening';

export type Size = { width: number; height: number };
export type Pose = { turn: number; tilt: number; settle: number; reveal: number };
export type Quad = [Point, Point, Point, Point];

export const SIDE_TURNS = [0, -90, -180, -270];
const FALLBACK_HEIGHT = 0.45;
const SIDE_BY_SIDE = 0.8;

const radians = (degrees: number) => (degrees * Math.PI) / 180;
export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
export const smooth = (from: number, to: number, value: number) => {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};

export function solidOf({ plan, sides }: Model) {
  const width = 1;
  const depth = plan.height / plan.width;
  const lengths = [width, depth, width, depth];
  const drawn = sides.map(({ drawing }, side) => drawing && (lengths[side] * drawing.height) / drawing.width);
  const height = Math.max(0, ...drawn.map((value) => value ?? 0)) || Math.min(width, depth) * FALLBACK_HEIGHT;
  return { width, depth, height, heights: drawn.map((value) => value ?? height) };
}

export type Solid = ReturnType<typeof solidOf>;

export const facing = (side: number, turn: number) => Math.cos(radians(turn - SIDE_TURNS[side]));

export const nearestTurn = (side: number, turn: number) =>
  SIDE_TURNS[side] + Math.round((turn - SIDE_TURNS[side]) / 360) * 360;

export const nearestSide = (turn: number) =>
  SIDE_TURNS.reduce((best, _, side) => (facing(side, turn) > facing(best, turn) ? side : best), 0);

export function projector({ width, depth, height }: Solid, stage: Size, { turn, tilt, settle }: Pose) {
  const [sin, cos] = [Math.sin(radians(turn)), Math.cos(radians(turn))];
  const [sinTilt, cosTilt] = [Math.sin(radians(tilt)), Math.cos(radians(tilt))];
  const across = mix(Math.hypot(width, depth), Math.abs(width * cos) + Math.abs(depth * sin), settle);
  const along = mix(Math.hypot(width, depth), Math.abs(width * sin) + Math.abs(depth * cos), settle);
  const scale = Math.min((stage.width * 0.88) / across, (stage.height * 0.84) / (along * sinTilt + height * cosTilt));

  return (x: number, y: number, z: number): Point => {
    const [fromX, fromY] = [x - width / 2, y - depth / 2];
    return [
      stage.width / 2 + (fromX * cos + fromY * sin) * scale,
      stage.height / 2 + ((fromY * cos - fromX * sin) * sinTilt - (z - height / 2) * cosTilt) * scale,
    ];
  };
}

export type Project = ReturnType<typeof projector>;

export const planQuad = (project: Project, { width, depth }: Solid): Quad => [
  project(0, 0, 0),
  project(width, 0, 0),
  project(width, depth, 0),
  project(0, depth, 0),
];

export function wallQuad(project: Project, { width, depth, heights }: Solid, side: number): Quad {
  const corners: Point[] = [
    [0, depth],
    [width, depth],
    [width, 0],
    [0, 0],
  ];
  const [start, end] = [corners[side], corners[(side + 1) % 4]];
  const top = heights[side];
  return [project(...start, top), project(...end, top), project(...end, 0), project(...start, 0)];
}

export function facadeOf(facade: Quad | null, photo: Size, wall: Size): Quad {
  if (facade) return facade;
  const wanted = wall.width / wall.height;
  const actual = photo.width / photo.height;
  const [w, h] = actual > wanted ? [(wanted / actual) * SIDE_BY_SIDE, SIDE_BY_SIDE] : [SIDE_BY_SIDE, (actual / wanted) * SIDE_BY_SIDE];
  const [left, top] = [(1 - w) / 2, (1 - h) / 2];
  return [
    [left, top],
    [left + w, top],
    [left + w, top + h],
    [left, top + h],
  ];
}

export function coverQuad(facade: Quad, photo: Size, stage: Size): Quad {
  const scale = Math.max(stage.width / photo.width, stage.height / photo.height);
  const [width, height] = [photo.width * scale, photo.height * scale];
  const middle = (axis: 0 | 1) => facade.reduce((sum, corner) => sum + corner[axis], 0) / 4;
  const left = clamp(stage.width / 2 - middle(0) * width, stage.width - width, 0);
  const top = clamp(stage.height / 2 - middle(1) * height, stage.height - height, 0);
  return facade.map(([x, y]) => [left + x * width, top + y * height]) as Quad;
}

export const mixQuad = (from: Quad, to: Quad, amount: number) =>
  from.map(([x, y], index) => [mix(x, to[index][0], amount), mix(y, to[index][1], amount)]) as Quad;

function solve(rows: number[][], values: number[]) {
  const size = values.length;
  for (let column = 0; column < size; column += 1) {
    let pivot = column;
    for (let row = column; row < size; row += 1) {
      if (Math.abs(rows[row][column]) > Math.abs(rows[pivot][column])) pivot = row;
    }
    if (Math.abs(rows[pivot][column]) < 1e-9) return null;
    [rows[column], rows[pivot]] = [rows[pivot], rows[column]];
    [values[column], values[pivot]] = [values[pivot], values[column]];
    for (let row = 0; row < size; row += 1) {
      if (row === column) continue;
      const factor = rows[row][column] / rows[column][column];
      for (let cell = column; cell < size; cell += 1) rows[row][cell] -= factor * rows[column][cell];
      values[row] -= factor * values[column];
    }
  }
  return values.map((value, index) => value / rows[index][index]);
}

const NO_PERSPECTIVE = 1e-8;

export function homography(from: Quad, to: Quad) {
  const rows: number[][] = [];
  const values: number[] = [];
  from.forEach(([x, y], index) => {
    const [u, v] = to[index];
    rows.push([x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]);
    values.push(u, v);
  });
  return solve(rows, values);
}

export function toMatrix(from: Quad, to: Quad) {
  const h = homography(from, to);
  if (!h) return h;
  const isFlat = Math.hypot(h[6], h[7]) < NO_PERSPECTIVE;
  if (isFlat) return `matrix(${[h[0], h[3], h[1], h[4], h[2], h[5]].map((value) => value.toFixed(6)).join(',')})`;
  return `matrix3d(${[h[0], h[3], 0, h[6], h[1], h[4], 0, h[7], 0, 0, 1, 0, h[2], h[5], 0, 1].join(',')})`;
}

export const boxQuad = ({ width, height }: Size): Quad => [
  [0, 0],
  [width, 0],
  [width, height],
  [0, height],
];

export const photoOf = (model: Model, images: ProjectImage[], side: number) =>
  images.find(({ id, drawing }) => !drawing && id === model.sides[side].photoId);
