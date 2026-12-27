import type { MetadataRoute } from 'next';
import { hasOwnBio } from '@/lib/content/bio';
import { isSample } from '@/lib/content/project';
import { getPublicContent } from '@/lib/content/read';
import { projectPath, routes } from '@/lib/i18n';
import { siteUrl } from '@/lib/site-url';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { site, projects } = await getPublicContent();
  const absolute = (path: string) => new URL(path, siteUrl()).href;
  const pages = [
    ...(['home', 'projects', 'about'] as const).filter((page) => page !== 'about' || hasOwnBio(site)).map((page) => ({ pl: routes.pl[page], en: routes.en[page] })),
    ...projects
      .filter((project) => !isSample(project))
      .map(({ slug, images, updatedAt }) => ({
        pl: projectPath('pl', slug),
        en: projectPath('en', slug),
        images: images.map(({ src }) => absolute(src)),
        lastModified: updatedAt || undefined,
      })),
  ];
  return pages.flatMap(({ pl, en, ...details }) => {
    const languages = { pl: absolute(pl), en: absolute(en), 'x-default': absolute(pl) };
    return [languages.pl, languages.en].map((url) => ({ url, alternates: { languages }, ...details }));
  });
}
