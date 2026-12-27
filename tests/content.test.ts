import { describe, expect, it } from 'vitest';
import { contrastWithWhite, NEUTRAL_COLOR, pocheColor, readableColor } from '@/lib/color';
import { isPublic } from '@/lib/content/project';
import { contentSchema, imageSchema, projectSchema, siteSchema } from '@/lib/content/schema';
import { seedContent } from '@/lib/content/seed';
import { focusOf, isPassable, type Opening } from '@/lib/opening';
import { arrangeRows } from '@/lib/rows';
import { slugify, uniqueSlug } from '@/lib/slug';

const [sample] = seedContent.projects;
const pixels = (...rgb: number[]) => Buffer.from(Array.from({ length: 256 }, () => rgb).flat());

describe('adresy projektów', () => {
  it('zamienia polskie znaki', () => expect(slugify('Łaźnia Żółta, źródło & Co.')).toBe('laznia-zolta-zrodlo-co'));
  it('ma wartość zastępczą', () => expect(slugify('!!!')).toBe('projekt'));
  it('omija zajęte', () => expect(uniqueSlug('Dom', ['dom', 'dom-2'])).toBe('dom-3'));
});

describe('kolor projektu', () => {
  it('jest czytelny pod białym tekstem', () => {
    for (const rgb of [[250, 230, 40], [240, 120, 90], [120, 220, 240]]) {
      expect(contrastWithWhite(pocheColor(pixels(...rgb), 3))).toBeGreaterThanOrEqual(4.5);
    }
  });
  it('przyciemnia zbyt jasny wybór', () => expect(contrastWithWhite(readableColor('#ffffff'))).toBeGreaterThanOrEqual(4.5));
  it('dla szarości jest neutralny', () => expect(pocheColor(pixels(128, 128, 128), 3)).toBe(NEUTRAL_COLOR));
});

describe('układ galerii', () => {
  const photo = { width: 1500, height: 1000, drawing: false };
  const plan = { width: 2400, height: 1000, drawing: true };
  it('szerokie rysunki dostają cały wiersz', () => expect(arrangeRows([photo, plan, photo]).map((row) => row.length)).toEqual([1, 1, 1]));
  it('nie gubi zdjęć ani kolejności', () => {
    const images = [photo, photo, plan, photo, photo, photo].map((image, id) => ({ ...image, id }));
    expect(arrangeRows(images).flat().map(({ id }) => id)).toEqual([0, 1, 2, 3, 4, 5]);
  });
});

describe('okno na zdjęciu', () => {
  const door: Opening = [[0.4, 0.2], [0.6, 0.3], [0.6, 0.8], [0.4, 0.9]];
  it('celuje w środek prostokąta, który mieści się w skosie', () => {
    expect(focusOf(door).x).toBeCloseTo(0.5);
    expect(focusOf(door).y).toBeCloseTo(0.55);
  });
  it('odrzuca punkt i odwrócone rogi', () => {
    const [leftTop, rightTop, rightBottom, leftBottom] = door;
    expect(isPassable(door)).toBe(true);
    expect(isPassable([leftTop, leftTop, leftTop, leftTop])).toBe(false);
    expect(isPassable([rightTop, leftTop, leftBottom, rightBottom])).toBe(false);
    expect(imageSchema.safeParse({ ...sample.images[0], opening: [leftTop, leftTop, leftTop, leftTop] }).success).toBe(false);
  });
  it('starsze zapisy bez okna nadal się wczytują', () => {
    const { opening, ...older } = sample.images[0];
    expect(opening).not.toBeNull();
    expect(imageSchema.parse(older).opening).toBeNull();
  });
});

describe('walidacja treści', () => {
  it('przyjmuje treść startową', () => expect(contentSchema.safeParse(seedContent).success).toBe(true));
  it('odrzuca obce adresy zdjęć', () => {
    for (const src of ['https://zlo.example/a.webp', 'javascript:alert(1)', '/media/../../.env', '//zlo.example/a.webp']) {
      expect(imageSchema.safeParse({ ...sample.images[0], src }).success).toBe(false);
    }
  });
  it('odrzuca linki inne niż https', () => {
    expect(siteSchema.safeParse({ ...seedContent.site, instagram: 'javascript:alert(1)' }).success).toBe(false);
  });
  it('wymaga tytułu i mówi o tym po polsku', () => {
    const result = projectSchema.safeParse({ ...sample, title: { pl: ' ', en: '' } });
    expect(result.error?.issues[0].message).toBe('Wpisz tytuł projektu');
  });
  it('projekt bez zdjęć nie jest publiczny', () => expect(isPublic({ ...sample, images: [] })).toBe(false));
});
