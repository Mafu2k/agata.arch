type Rgb = [number, number, number];

export const NEUTRAL_COLOR = '#3d4749';
const MIN_CONTRAST = 5.5;
const RICH_CHROMA = 95;

const toHex = (rgb: Rgb) =>
  `#${rgb.map((value) => Math.round(value).toString(16).padStart(2, '0')).join('')}`;

const fromHex = (hex: string): Rgb => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

function luminance(rgb: Rgb) {
  const [r, g, b] = rgb.map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastWithWhite(hex: string) {
  return 1.05 / (luminance(fromHex(hex)) + 0.05);
}

function hueAndChroma([r, g, b]: Rgb) {
  const max = Math.max(r, g, b);
  const chroma = max - Math.min(r, g, b);
  if (chroma === 0) return { hue: 0, chroma };
  const sector =
    max === r ? ((g - b) / chroma + 6) % 6 : max === g ? (b - r) / chroma + 2 : (r - g) / chroma + 4;
  return { hue: sector * 60, chroma };
}

function enrich(rgb: Rgb): Rgb {
  const grey = rgb.reduce((sum, value) => sum + value, 0) / 3;
  const chroma = Math.max(...rgb) - Math.min(...rgb);
  const boost = Math.max(1, RICH_CHROMA / chroma);
  return rgb.map((value) => Math.min(255, Math.max(0, grey + (value - grey) * boost))) as Rgb;
}

function darkenUntilReadable(rgb: Rgb): string {
  let current = rgb;
  while (contrastWithWhite(toHex(current)) < MIN_CONTRAST) {
    current = current.map((value) => value * 0.96) as Rgb;
  }
  return toHex(current);
}

export const readableColor = (hex: string) => darkenUntilReadable(fromHex(hex));

export function pocheColor(pixels: Uint8Array | Buffer, channels: number): string {
  const buckets = Array.from({ length: 18 }, () => ({ weight: 0, sum: [0, 0, 0] as Rgb }));
  const count = Math.floor(pixels.length / channels);

  for (let index = 0; index < count; index += 1) {
    const offset = index * channels;
    const rgb: Rgb = [pixels[offset], pixels[offset + 1], pixels[offset + 2]];
    const { hue, chroma } = hueAndChroma(rgb);
    if (chroma < 28) continue;
    const bucket = buckets[Math.floor(hue / 20) % 18];
    const weight = chroma ** 1.5;
    bucket.weight += weight;
    rgb.forEach((value, channel) => (bucket.sum[channel] += value * weight));
  }

  const strongest = buckets.reduce((best, bucket) => (bucket.weight > best.weight ? bucket : best));
  const isMostlyGrey = strongest.weight / Math.max(count, 1) < 12;
  if (isMostlyGrey) return NEUTRAL_COLOR;
  return darkenUntilReadable(enrich(strongest.sum.map((value) => value / strongest.weight) as Rgb));
}
