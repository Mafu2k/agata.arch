import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import {
  boxQuad,
  coverQuad,
  facadeOf,
  homography,
  nearestSide,
  nearestTurn,
  photoOf,
  planQuad,
  projector,
  SIDE_TURNS,
  solidOf,
  toMatrix,
  wallQuad,
  type Quad,
} from '@/components/turntable/geometry';
import { projectSchema } from '@/lib/content/schema';
import { seedContent } from '@/lib/content/seed';
import { processDrawing, UnsupportedImageError } from '@/lib/images';

const project = seedContent.projects[0];
const model = project.model!;
const solid = solidOf(model);
const stage = { width: 1200, height: 700 };
const flatten = (quad: Quad) => quad.flat();

const applied = (from: Quad, to: Quad) => {
  const h = homography(from, to)!;
  return from.map(([x, y]) => {
    const w = h[6] * x + h[7] * y + 1;
    return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w];
  });
};

describe('obracany rzut', () => {
  it('rysunki przekształca na płasko, żeby cienkie linie się wygładzały, a zdjęcia z perspektywą', () => {
    const wall = wallQuad(projector(solid, stage, { turn: 32, tilt: 30, settle: 0, reveal: 0 }), solid, 0);
    const box: Quad = [[0, 0], [1000, 0], [1000, 400], [0, 400]];
    expect(toMatrix(box, wall)).toMatch(/^matrix\(/);
    expect(toMatrix([[0, 0], [1000, 40], [1000, 380], [0, 400]], wall)).toMatch(/^matrix3d\(/);
  });

  it('na płasko zachowuje proporcje rysunku i mieści się w kadrze', () => {
    const [topLeft, topRight, bottomRight] = planQuad(projector(solid, stage, { turn: 0, tilt: 90, settle: 1, reveal: 0 }), solid);
    const [width, height] = [topRight[0] - topLeft[0], bottomRight[1] - topRight[1]];
    expect(width / height).toBeCloseTo(model.plan.width / model.plan.height, 5);
    expect(topLeft[1]).toBeCloseTo(topRight[1], 5);
    expect(width).toBeLessThanOrEqual(stage.width);
    expect(height).toBeLessThanOrEqual(stage.height);
  });

  it('każda ściana ustawiona przodem jest prostą elewacją czytaną od lewej', () => {
    SIDE_TURNS.forEach((turn, side) => {
      const wall = wallQuad(projector(solid, stage, { turn, tilt: 0, settle: 1, reveal: 0 }), solid, side);
      const [topLeft, topRight, bottomRight, bottomLeft] = wall;
      expect(topRight[0]).toBeGreaterThan(topLeft[0]);
      expect(bottomLeft[1]).toBeGreaterThan(topLeft[1]);
      expect(topLeft[1]).toBeCloseTo(topRight[1], 5);
      expect(bottomRight[0]).toBeCloseTo(topRight[0], 5);
      const drawing = model.sides[side].drawing!;
      expect((topRight[0] - topLeft[0]) / (bottomLeft[1] - topLeft[1])).toBeCloseTo(drawing.width / drawing.height, 1);
      expect(nearestSide(turn)).toBe(side);
    });
  });

  it('do wybranej strony obraca się krótszą drogą', () => {
    expect(nearestTurn(1, 0)).toBe(-90);
    expect(nearestTurn(3, 0)).toBe(90);
    expect(nearestTurn(0, 700)).toBe(720);
  });

  it('nakłada rogi fasady dokładnie na rogi ściany', () => {
    const to = wallQuad(projector(solid, stage, { turn: 32, tilt: 30, settle: 0, reveal: 0 }), solid, 0);
    flatten(applied(model.sides[0].facade!, to) as Quad).forEach((value, index) => expect(value).toBeCloseTo(to.flat()[index], 4));
  });

  it('ściana widziana z krawędzi nie daje przekształcenia', () => {
    const edge: Quad = [[10, 0], [10, 0], [10, 50], [10, 50]];
    expect(toMatrix(boxQuad(stage), edge)).toBeNull();
  });

  it('rozwinięte zdjęcie wypełnia cały kadr bez zniekształceń', () => {
    const photo = { width: 1500, height: 1000 };
    const whole = boxQuad({ width: 1, height: 1 });
    const [topLeft, , bottomRight] = coverQuad(whole, photo, stage);
    expect(topLeft[0]).toBeLessThanOrEqual(0);
    expect(topLeft[1]).toBeLessThanOrEqual(0);
    expect(bottomRight[0]).toBeGreaterThanOrEqual(stage.width);
    expect(bottomRight[1]).toBeGreaterThanOrEqual(stage.height);
    expect((bottomRight[0] - topLeft[0]) / (bottomRight[1] - topLeft[1])).toBeCloseTo(1.5, 5);
  });

  it('bez zaznaczonych rogów bierze środek zdjęcia w proporcjach ściany', () => {
    const [topLeft, , bottomRight] = facadeOf(null, { width: 1000, height: 1000 }, { width: 2, height: 1 });
    expect((bottomRight[0] - topLeft[0]) / (bottomRight[1] - topLeft[1])).toBeCloseTo(2, 5);
  });
});

describe('rysunki', () => {
  const sheet = (background: string, line: string) =>
    sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="600" height="400" fill="${background}"/><rect x="100" y="100" width="300" height="150" fill="none" stroke="${line}" stroke-width="10"/></svg>`))
      .png()
      .toBuffer();

  it.each([['#ffffff', '#000000'], ['#101010', '#ffffff']])('na tle %s zostają same linie bez marginesów', async (background, line) => {
    const { data, width, height } = await processDrawing(await sheet(background, line));
    expect([width, height]).toEqual([310, 160]);
    const { data: pixels, info } = await sharp(data).raw().toBuffer({ resolveWithObject: true });
    const alphaAt = (x: number, y: number) => pixels[(y * info.width + x) * info.channels + 3];
    expect(alphaAt(4, 80)).toBeGreaterThan(200);
    expect(alphaAt(150, 80)).toBeLessThan(30);
  });

  it('pusta kartka nie przechodzi', async () => {
    await expect(processDrawing(await sheet('#ffffff', '#ffffff'))).rejects.toBeInstanceOf(UnsupportedImageError);
  });
});

it('projekt zapisany bez rzutu nadal się wczytuje', () => {
  const older: Record<string, unknown> = { ...project };
  delete older.model;
  expect(projectSchema.parse(older).model).toBeNull();
});

describe('nietypowe rysunki', () => {
  const canvas = (content: string, background = '') =>
    sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400">${background}${content}</svg>`)).png().toBuffer();
  const white = '<rect width="600" height="400" fill="#fff"/>';
  const alphaAt = async (data: Buffer, x: number, y: number) => {
    const { data: alpha, info } = await sharp(data).extractChannel(3).raw().toBuffer({ resolveWithObject: true });
    return alpha[y * info.width + x];
  };

  it('nie obcina ścian, gdy rzut dochodzi do krawędzi pliku', async () => {
    const { data, width, height } = await processDrawing(
      await canvas('<rect x="10" y="10" width="580" height="380" fill="none" stroke="#000" stroke-width="20"/>', white),
    );
    expect([width, height]).toEqual([600, 400]);
    expect(await alphaAt(data, 5, 200)).toBeGreaterThan(200);
    expect(await alphaAt(data, 300, 200)).toBeLessThan(40);
  });

  it('nie odwraca ciemnej elewacji na białym tle', async () => {
    const { data, width } = await processDrawing(
      await canvas('<rect x="60" y="100" width="480" height="240" fill="#333"/><rect x="120" y="160" width="80" height="80" fill="#fff"/>', white),
    );
    expect(width).toBe(480);
    expect(await alphaAt(data, 10, 10)).toBeGreaterThan(150);
    expect(await alphaAt(data, 100, 100)).toBeLessThan(40);
  });

  it('przyjmuje białe linie na przezroczystym tle', async () => {
    const { data, width } = await processDrawing(await canvas('<rect x="100" y="100" width="300" height="150" fill="none" stroke="#fff" stroke-width="8"/>'));
    expect(width).toBe(308);
    expect(await alphaAt(data, 4, 60)).toBeGreaterThan(200);
  });

  it('nie zamienia ściany w obraz oznaczony jako rysunek', () => {
    const photo = { ...project.images[0], id: 'zdjecie-testowe' };
    const sides = model.sides.map((side) => ({ ...side, photoId: photo.id })) as typeof model.sides;
    expect(photoOf({ ...model, sides }, [photo], 0)).toBe(photo);
    expect(photoOf({ ...model, sides }, [{ ...photo, drawing: true }], 0)).toBeUndefined();
  });
});

it('rysunek zachowuje szerokość do 4000 px', async () => {
  const svg = (side: number) =>
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${side}" height="400"><rect width="${side}" height="400" fill="#fff"/><rect x="50" y="50" width="${side - 100}" height="300" fill="none" stroke="#000" stroke-width="6"/></svg>`);
  expect((await processDrawing(await sharp(svg(3800)).png().toBuffer())).width).toBe(3706);
  expect((await processDrawing(await sharp(svg(5000)).png().toBuffer())).width).toBe(4000);
});
