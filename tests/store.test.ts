import { rm } from 'node:fs/promises';
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { seedContent } from '@/lib/content/seed';
import { listVersions, readContent, readVersion, writeContent } from '@/lib/content/store';
import { processImage, UnsupportedImageError } from '@/lib/images';

const clean = () => rm('.local-data/testy', { recursive: true, force: true });

beforeAll(clean);
afterAll(clean);

describe('magazyn treści', () => {
  it('zaczyna od przykładów i pamięta 30 ostatnich zapisów', async () => {
    expect((await readContent()).projects).toHaveLength(seedContent.projects.length);
    for (let index = 0; index < 32; index += 1) {
      await writeContent({ ...seedContent, note: `zapis ${index}` });
      await new Promise((resolve) => setTimeout(resolve, 2));
    }
    expect((await readContent()).note).toBe('zapis 31');
    expect(await listVersions()).toHaveLength(30);
  });
  it('nie czyta plików spoza historii', async () => {
    expect(await readVersion('../../package.json')).toBeNull();
  });
});

describe('zdjęcia', () => {
  const photo = () => sharp({ create: { width: 3600, height: 1800, channels: 3, background: '#c04030' } });

  it('zmniejsza i usuwa dane o miejscu', async () => {
    const input = await photo().withExif({ IFD3: { GPSLatitude: '50/1 13/1 0/1' } }).jpeg().toBuffer();
    expect((await sharp(input).metadata()).exif).toBeDefined();
    const { data, width, height } = await processImage(input);
    const metadata = await sharp(data).metadata();
    expect([width, height, metadata.format]).toEqual([2800, 1400, 'webp']);
    expect(metadata.exif).toBeUndefined();
  });
  it('odrzuca SVG i zwykły tekst', async () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"><script>1</script></svg>';
    for (const input of [svg, 'to nie jest zdjęcie']) {
      await expect(processImage(Buffer.from(input))).rejects.toBeInstanceOf(UnsupportedImageError);
    }
  });
});
