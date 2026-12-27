import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { localMediaDir, storageMode } from '@/lib/content/store';

const FILE_NAME = /^[\w-]+\.webp$/;

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (storageMode() !== 'local' || !FILE_NAME.test(file)) return new Response(null, { status: 404 });

  const data = await readFile(path.join(localMediaDir, file)).catch(() => null);
  if (!data) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(data), {
    headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=31536000, immutable' },
  });
}
