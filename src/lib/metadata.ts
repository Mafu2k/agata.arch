import 'server-only';
import type { Metadata } from 'next';
import { hasOwnBio } from './content/bio';
import { colorOf, isSample } from './content/project';
import { getPublicContent, getPublicProject } from './content/read';
import type { Project, Site } from './content/schema';
import { dictionary, kinds, pick, projectPath, routes, type Locale } from './i18n';
import { siteUrl } from './site-url';

type Page = {
  title: Metadata['title'];
  sharedTitle: string;
  description: string;
  paths: Record<Locale, string>;
  cover?: Project;
};

const shorten = (text: string, limit = 158) => {
  const line = text.replace(/\s+/g, ' ').trim();
  if (line.length <= limit) return line;
  return `${line.slice(0, limit).replace(/\s+\S*$/, '').replace(/[,;:.]$/, '')}…`;
};

const homeTitle = (site: Site, locale: Locale) =>
  [site.name, pick(site.role, locale), site.city].filter(Boolean).join(', ');

function describe(site: Site, locale: Locale, { title, sharedTitle, description, paths, cover }: Page): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: paths[locale],
      languages: { pl: paths.pl, en: paths.en, 'x-default': paths.pl },
    },
    openGraph: {
      type: 'website',
      siteName: site.name,
      locale: locale === 'pl' ? 'pl_PL' : 'en_GB',
      alternateLocale: locale === 'pl' ? 'en_GB' : 'pl_PL',
      url: paths[locale],
      title: sharedTitle,
      description,
      images: cover && [
        {
          url: `/og/${cover.slug}?v=${encodeURIComponent(cover.updatedAt || colorOf(cover))}`,
          width: 1200,
          height: 630,
          type: 'image/jpeg',
          alt: pick(cover.title, locale),
        },
      ],
    },
    twitter: { card: 'summary_large_image' },
  };
}

export async function layoutMetadata(locale: Locale): Promise<Metadata> {
  const { site } = await getPublicContent();
  return {
    metadataBase: siteUrl(),
    title: { default: homeTitle(site, locale), template: `%s, ${site.name}` },
    robots: { index: true, follow: true, 'max-image-preview': 'large' },
  };
}

export async function pageMetadata(locale: Locale, page: keyof (typeof routes)['pl']): Promise<Metadata> {
  const { site, projects } = await getPublicContent();
  const t = dictionary[locale];
  const lead = pick(site.lead, locale);
  const paths = { pl: routes.pl[page], en: routes.en[page] };
  const cover = projects[0];

  if (page === 'projects') {
    const names = projects.map((project) => pick(project.title, locale)).join(', ');
    const description = shorten(names ? `${t.projects}: ${names}` : lead);
    return describe(site, locale, { title: t.projectsTitle, sharedTitle: `${t.projectsTitle}, ${site.name}`, description, paths, cover });
  }
  if (page === 'about') {
    const description = shorten(pick(site.bio, locale) || lead);
    const title = [t.about, pick(site.role, locale), site.city].filter(Boolean).join(', ');
    return {
      ...describe(site, locale, { title, sharedTitle: homeTitle(site, locale), description, paths, cover }),
      ...(!hasOwnBio(site) && { robots: { index: false, follow: true } }),
    };
  }
  const title = homeTitle(site, locale);
  return describe(site, locale, { title: { absolute: title }, sharedTitle: title, description: shorten(lead), paths, cover });
}

export async function projectMetadata(locale: Locale, slug: string): Promise<Metadata> {
  const found = await getPublicProject(slug);
  if (!found) return {};
  const { project } = found;
  const { site } = await getPublicContent();
  const name = pick(project.title, locale);
  const facts = [kinds[project.kind][locale], project.place, project.year].filter(Boolean).join(', ');
  const title = [name, project.place].filter(Boolean).join(', ');
  return {
    ...describe(site, locale, {
      title,
      sharedTitle: name,
      description: shorten(pick(project.description, locale)) || facts,
      paths: { pl: projectPath('pl', slug), en: projectPath('en', slug) },
      cover: project,
    }),
    ...(isSample(project) && { robots: { index: false, follow: true } }),
  };
}
