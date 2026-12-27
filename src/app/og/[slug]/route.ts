import { readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { colorOf, coverOf } from '@/lib/content/project';
import { getPublicContent, getPublicProject } from '@/lib/content/read';
import { localMediaDir } from '@/lib/content/store';

export const dynamic = 'force-static';

const WIDTH = 1200;
const HEIGHT = 630;
const GROUND = 96;

export async function generateStaticParams() {
  const { projects } = await getPublicContent();
  return projects.map(({ slug }) => ({ slug }));
}

async function load(src: string) {
  if (src.startsWith('https://')) {
    const response = await fetch(src);
    if (!response.ok) throw new Error(`Okładka niedostępna: ${response.status}`);
    return Buffer.from(await response.arrayBuffer());
  }
  const folder = src.startsWith('/media/') ? localMediaDir : path.join(process.cwd(), 'public', 'przyklad');
  return readFile(path.join(folder, path.basename(src)));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const found = await getPublicProject((await params).slug);
  const cover = found && coverOf(found.project);
  if (!cover) return new Response(null, { status: 404 });

  const background = colorOf(found.project);
  const view = await load(cover.src)
    .then((data) => sharp(data).resize(WIDTH, HEIGHT - GROUND, { fit: 'cover' }).toBuffer())
    .catch(() => null);
  const image = await sharp({ create: { width: WIDTH, height: HEIGHT, channels: 3, background } })
    .composite(view ? [{ input: view, gravity: 'north' }] : [])
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/jpeg' } });
}
