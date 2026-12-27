import 'server-only';
import { unstable_cache } from 'next/cache';
import { isPublic } from './project';
import { readContent } from './store';

export const CONTENT_TAG = 'tresc';

const freshInEveryBuild = process.env.BUILD_STAMP ?? '';

export const getPublicContent = unstable_cache(
  async () => {
    const { site, projects } = await readContent();
    return { site, projects: projects.filter(isPublic) };
  },
  ['tresc-publiczna', freshInEveryBuild],
  { tags: [CONTENT_TAG] },
);

export async function getPublicProject(slug: string) {
  const { projects } = await getPublicContent();
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) return null;
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : null;
  return { project: projects[index], next };
}
