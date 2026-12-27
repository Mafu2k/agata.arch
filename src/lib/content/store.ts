import 'server-only';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { del, get, list, put } from '@vercel/blob';
import { withCurrentDefaults } from './defaults';
import { contentSchema, type Content } from './schema';
import { seedContent } from './seed';

const VERSIONS_PREFIX = 'tresc/';
const MEDIA_PREFIX = 'zdjecia/';
const KEPT_VERSIONS = 30;
const VERSION_ID = /^\d{13}-[\w-]+\.json$/;

export type VersionInfo = { id: string; savedAt: string };

interface Storage {
  versions(): Promise<string[]>;
  readVersion(id: string): Promise<string | null>;
  writeVersion(id: string, body: string): Promise<void>;
  removeVersions(ids: string[]): Promise<void>;
  saveImage(id: string, data: Buffer): Promise<string>;
}

const localRoot = path.join(/* turbopackIgnore: true */ process.cwd(), process.env.LOCAL_DATA_DIR ?? '.local-data');
export const localMediaDir = path.join(localRoot, 'media');
const localVersionsDir = path.join(localRoot, 'tresc');

const localStorage: Storage = {
  async versions() {
    return readdir(localVersionsDir).catch(() => []);
  },
  async readVersion(id) {
    return readFile(path.join(localVersionsDir, id), 'utf8').catch(() => null);
  },
  async writeVersion(id, body) {
    await mkdir(localVersionsDir, { recursive: true });
    await writeFile(path.join(localVersionsDir, id), body, { flag: 'wx' });
  },
  async removeVersions(ids) {
    await Promise.all(ids.map((id) => rm(path.join(localVersionsDir, id), { force: true })));
  },
  async saveImage(id, data) {
    await mkdir(localMediaDir, { recursive: true });
    await writeFile(path.join(localMediaDir, `${id}.webp`), data, { flag: 'wx' });
    return `/media/${id}.webp`;
  },
};

const blobStorage: Storage = {
  async versions() {
    const { blobs } = await list({ prefix: VERSIONS_PREFIX, limit: 1000 });
    return blobs.map((blob) => blob.pathname.slice(VERSIONS_PREFIX.length));
  },
  async readVersion(id) {
    const result = await get(VERSIONS_PREFIX + id, { access: 'public' });
    if (!result || result.statusCode !== 200) return null;
    return new Response(result.stream).text();
  },
  async writeVersion(id, body) {
    await put(VERSIONS_PREFIX + id, body, {
      access: 'public',
      contentType: 'application/json',
      addRandomSuffix: false,
    });
  },
  async removeVersions(ids) {
    if (ids.length) await del(ids.map((id) => VERSIONS_PREFIX + id));
  },
  async saveImage(id, data) {
    const blob = await put(`${MEDIA_PREFIX}${id}.webp`, data, {
      access: 'public',
      contentType: 'image/webp',
      addRandomSuffix: false,
      cacheControlMaxAge: 60 * 60 * 24 * 365,
    });
    return blob.url;
  },
};

const hasBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

export type StorageMode = 'blob' | 'local' | 'missing';

export function storageMode(): StorageMode {
  if (hasBlob()) return 'blob';
  return process.env.VERCEL ? 'missing' : 'local';
}

export class StorageMissingError extends Error {
  constructor() {
    super('Brak podłączonego magazynu Vercel Blob');
  }
}

const storage = () => (hasBlob() ? blobStorage : localStorage);

function writableStorage() {
  if (storageMode() === 'missing') throw new StorageMissingError();
  return storage();
}

async function sortedVersionIds() {
  if (storageMode() === 'missing') return [];
  const ids = await storage().versions();
  return ids.filter((id) => VERSION_ID.test(id)).sort().reverse();
}

export async function readContent(): Promise<Content> {
  const [latest] = await sortedVersionIds();
  if (!latest) return seedContent;
  const content = await readVersion(latest);
  if (!content) throw new Error(`Nie można odczytać zapisanej treści: ${latest}`);
  return content;
}

export async function readVersion(id: string): Promise<Content | null> {
  if (!VERSION_ID.test(id)) return null;
  const body = await storage().readVersion(id);
  return body ? withCurrentDefaults(contentSchema.parse(JSON.parse(body))) : null;
}

export async function listVersions(): Promise<VersionInfo[]> {
  const ids = await sortedVersionIds();
  return ids.map((id) => ({ id, savedAt: new Date(Number(id.slice(0, 13))).toISOString() }));
}

export async function writeContent(content: Omit<Content, 'savedAt'>): Promise<Content> {
  const target = writableStorage();
  const now = Date.now();
  const parsed = contentSchema.parse({ ...content, savedAt: new Date(now).toISOString() });
  await target.writeVersion(`${now}-${randomUUID()}.json`, JSON.stringify(parsed));

  const outdated = (await sortedVersionIds()).slice(KEPT_VERSIONS);
  await target.removeVersions(outdated);
  return parsed;
}

export async function saveImage(data: Buffer) {
  const id = randomUUID();
  return { id, src: await writableStorage().saveImage(id, data) };
}
