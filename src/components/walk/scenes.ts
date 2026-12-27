import { colorOf, coverOf, isSample } from '@/lib/content/project';
import type { Project } from '@/lib/content/schema';
import { dictionary, kinds, pick, projectPath, typeset, type Locale } from '@/lib/i18n';
import type { Scene } from './Walk';

export const noteOf = (project: Project, locale: Locale) =>
  [kinds[project.kind][locale], project.place, project.year, isSample(project) && dictionary[locale].sample].filter(Boolean).join(', ');

export function sceneOf(project: Project, locale: Locale, label?: string): Scene {
  const cover = coverOf(project)!;
  const title = typeset(pick(project.title, locale));
  return {
    id: project.id,
    cover,
    alt: pick(cover.alt, locale) || title,
    color: colorOf(project),
    title,
    note: noteOf(project, locale),
    link: label ? { href: projectPath(locale, project.slug), label } : undefined,
  };
}
