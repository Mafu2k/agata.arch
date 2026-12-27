import 'server-only';
import sharp from 'sharp';
import { pocheColor } from './color';

const ALLOWED = new Set(['jpeg', 'png', 'webp', 'heif']);
const MAX_SIDE = 2800;
const MAX_PIXELS = 60_000_000;

export class UnsupportedImageError extends Error {}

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
