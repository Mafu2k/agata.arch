import { coverOf, isSample } from './content/project';
import type { Project, ProjectImage, Site } from './content/schema';
import { dictionary, kinds, pick, projectPath, routes, type Locale } from './i18n';

type Node = Record<string, unknown>;

const withoutEmpty = (node: Node): Node =>
  Object.fromEntries(
    Object.entries(node).filter(([, value]) => value && !(Array.isArray(value) && value.length === 0)),
  );

const graph = (...nodes: Node[]) => ({ '@context': 'https://schema.org', '@graph': nodes.map(withoutEmpty) });

const personId = (base: URL) => new URL('/#autorka', base).href;

function imageNode(image: ProjectImage, title: string, author: Site | null, locale: Locale, base: URL): Node {
  return withoutEmpty({
    '@type': 'ImageObject',
    contentUrl: new URL(image.src, base).href,
    width: image.width,
    height: image.height,
    caption: pick(image.alt, locale) || title,
    creditText: author?.name,
    creator: author && { '@id': personId(base) },
  });
}

export function siteData(site: Site, locale: Locale, base: URL) {
  const home = new URL(routes[locale].home, base).href;
  return graph(
    {
      '@type': 'WebSite',
      '@id': new URL('/#strona', base).href,
      url: home,
      name: site.name,
      inLanguage: locale,
      publisher: { '@id': personId(base) },
    },
    {
      '@type': 'Person',
      '@id': personId(base),
      name: site.name,
      url: home,
      jobTitle: pick(site.role, locale),
      description: pick(site.lead, locale),
      image: site.portrait && new URL(site.portrait.src, base).href,
      email: site.email,
      address: site.city && { '@type': 'PostalAddress', addressLocality: site.city },
      sameAs: [site.instagram, site.linkedin, site.behance].filter(Boolean),
    },
  );
}

export function projectData(project: Project, site: Site, locale: Locale, base: URL) {
  const title = pick(project.title, locale);
  const url = new URL(projectPath(locale, project.slug), base).href;
  const author = isSample(project) ? null : site;
  const cover = coverOf(project);
  const images = cover ? [cover, ...project.images.filter((image) => image !== cover)] : [];
  return graph(
    {
      '@type': 'CreativeWork',
      '@id': `${url}#projekt`,
      url,
      name: title,
      description: pick(project.description, locale),
      genre: kinds[project.kind][locale],
      dateCreated: project.year,
      locationCreated: project.place && { '@type': 'Place', name: project.place },
      inLanguage: locale,
      creator: author && { '@type': 'Person', '@id': personId(base), name: author.name },
      image: images.map((image) => imageNode(image, title, author, locale, base)),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { name: site.name, item: new URL(routes[locale].home, base).href },
        { name: dictionary[locale].projects, item: new URL(routes[locale].projects, base).href },
        { name: title, item: url },
      ].map((crumb, index) => ({ '@type': 'ListItem', position: index + 1, ...crumb })),
    },
  );
}

export const toScript = (data: object) => JSON.stringify(data).replace(/</g, '\\u003c');
