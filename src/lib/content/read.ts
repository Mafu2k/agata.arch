import 'server-only';
import { unstable_cache } from 'next/cache';
import { isPublic } from './project';
import { readContent } from './store';

export const CONTENT_TAG = 'tresc';

export const getPublicContent = unstable_cache(
  async () => {
    const { site, projects } = await readContent();
    return { site, projects: projects.filter(isPublic) };
  },
  // Pamięć podręczna przeżywa kolejne buildy, więc bez znacznika nowe wdrożenie mogłoby pokazać starą treść.
  ['tresc-publiczna', process.env.BUILD_STAMP ?? ''],
  { tags: [CONTENT_TAG] },
);

export async function getPublicProject(slug: string) {
  const { projects } = await getPublicContent();
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) return null;
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : null;
  return { project: projects[index], next };
}
