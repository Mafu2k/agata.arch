import 'server-only';
import sharp from 'sharp';
import { pocheColor } from './color';

const ALLOWED = new Set(['jpeg', 'png', 'webp', 'heif']);
const MAX_SIDE = 2800;
const MAX_PIXELS = 60_000_000;

export class UnsupportedImageError extends Error {}

const DRAWING_SIDE = 2000;
const DRAWING_COLOR = '#55524c';
const LINE_COLOR = '#f6f2ea';
const FAINTEST_LINE = 40;

const median = (values: number[]) => values.sort((a, b) => a - b)[values.length >> 1];
const averageOf = (values: Uint8Array) => values.reduce((sum, value) => sum + value, 0) / values.length;

function paperTone(pixels: Uint8Array, width: number, height: number) {
  const edge: number[] = [];
  for (let x = 0; x < width; x += 1) edge.push(pixels[x], pixels[(height - 1) * width + x]);
  for (let y = 0; y < height; y += 1) edge.push(pixels[y * width], pixels[y * width + width - 1]);
  const margin = median(edge);
  const isDark = margin < 128 && averageOf(pixels) < 128;
  const hasMargin = margin < 128 === isDark;
  return { isDark, tone: hasMargin ? margin : 255 };
}

async function linesOn(input: Buffer, background: string) {
  const { data: pixels, info } = await sharp(input, { limitInputPixels: MAX_PIXELS })
    .rotate()
    .flatten({ background })
    .greyscale()
    .extractChannel(0)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { isDark, tone } = paperTone(pixels, info.width, info.height);

  const { data: ink, info: trimmed } = await sharp(pixels, { raw: { width: info.width, height: info.height, channels: 1 } })
    .trim({ background: { r: tone, g: tone, b: tone }, threshold: 24 })
    .resize({ width: DRAWING_SIDE, height: DRAWING_SIDE, fit: 'inside', withoutEnlargement: true })
    .extractChannel(0)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const alpha = isDark ? ink : ink.map((value) => 255 - value);
  if (!alpha.some((value) => value > FAINTEST_LINE)) return null;
  return { alpha: Buffer.from(alpha), width: trimmed.width, height: trimmed.height };
}

export async function processDrawing(input: Buffer) {
  try {
    const { format } = await sharp(input, { limitInputPixels: MAX_PIXELS, failOn: 'error' }).metadata();
    if (!format || !ALLOWED.has(format)) throw new UnsupportedImageError();

    const lines = (await linesOn(input, '#ffffff')) ?? (await linesOn(input, '#000000'));
    if (!lines) throw new UnsupportedImageError();

    const { alpha, width, height } = lines;
    const data = await sharp({ create: { width, height, channels: 3, background: LINE_COLOR } })
      .joinChannel(alpha, { raw: { width, height, channels: 1 } })
      .webp({ quality: 90, alphaQuality: 90 })
      .toBuffer();
    return { data, width, height, color: DRAWING_COLOR };
  } catch {
    throw new UnsupportedImageError();
  }
}

export async function processImage(input: Buffer) {
  try {
    const source = sharp(input, { limitInputPixels: MAX_PIXELS, failOn: 'error' });
    const { format } = await source.metadata();
    if (!format || !ALLOWED.has(format)) throw new UnsupportedImageError();

    const { data, info } = await source
      .rotate()
      .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 88 })
      .toBuffer({ resolveWithObject: true });

    const sample = await sharp(data)
      .flatten({ background: '#ffffff' })
      .resize(64, 64, { fit: 'fill' })
      .toColourspace('srgb')
      .raw()
      .toBuffer({ resolveWithObject: true });

    return {
      data,
      width: info.width,
      height: info.height,
      color: pocheColor(sample.data, sample.info.channels),
    };
  } catch {
    throw new UnsupportedImageError();
  }
}
