import { describe, expect, it } from 'vitest';
import { approach, captionOpacity, coverBox } from '@/components/walk/camera';
import { seedContent } from '@/lib/content/seed';
import { coverOf } from '@/lib/content/project';

const screens = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
  { width: 2560, height: 1080 },
];
const covers = seedContent.projects.map((project) => coverOf(project)!);

describe('przejście przez okno', () => {
  it('zdjęcie zawsze wypełnia ekran', () => {
    for (const view of screens) {
      for (const cover of covers) {
        const box = coverBox(cover, { x: 0, y: 0, ...view }, cover.opening);
        expect(box.x).toBeLessThanOrEqual(0.001);
        expect(box.y).toBeLessThanOrEqual(0.001);
        expect(box.x + box.width).toBeGreaterThanOrEqual(view.width - 0.001);
        expect(box.y + box.height).toBeGreaterThanOrEqual(view.height - 0.001);
      }
    }
  });

  it('na końcu okno jest większe od ekranu', () => {
    for (const view of screens) {
      for (const cover of covers) {
        const [leftTop, rightTop, rightBottom, leftBottom] = approach(cover, cover.opening!, view, 1).hole;
        expect(Math.max(leftTop[0], leftBottom[0])).toBeLessThanOrEqual(0);
        expect(Math.max(leftTop[1], rightTop[1])).toBeLessThanOrEqual(0);
        expect(Math.min(rightTop[0], rightBottom[0])).toBeGreaterThanOrEqual(view.width);
        expect(Math.min(leftBottom[1], rightBottom[1])).toBeGreaterThanOrEqual(view.height);
      }
    }
  });

  it('po drodze nie odsłania krawędzi zdjęcia', () => {
    for (const view of screens) {
      for (const cover of covers) {
        for (let step = 0; step <= 20; step += 1) {
          const { box } = approach(cover, cover.opening!, view, step / 20);
          expect(box.x).toBeLessThanOrEqual(0.001);
          expect(box.y).toBeLessThanOrEqual(0.001);
          expect(box.x + box.width).toBeGreaterThanOrEqual(view.width - 0.001);
          expect(box.y + box.height).toBeGreaterThanOrEqual(view.height - 0.001);
        }
      }
    }
  });

  it('podpis ostatniego projektu zostaje', () => {
    expect(captionOpacity(0.1, false)).toBe(1);
    expect(captionOpacity(0.5, false)).toBe(0);
    expect(captionOpacity(0.5, true)).toBe(1);
  });
});
