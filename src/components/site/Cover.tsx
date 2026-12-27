import { ViewTransition } from 'react';
import type { Project } from '@/lib/content/schema';
import { coverOf } from '@/lib/content/project';
import { pick, type Locale } from '@/lib/i18n';
import { CoverImage } from './CoverImage';

type CoverProps = {
  project: Project;
  locale: Locale;
  sizes?: string;
  full?: boolean;
  priority?: boolean;
  className?: string;
  morph?: boolean;
};

export function Cover({ project, locale, morph, ...rest }: CoverProps) {
  const cover = coverOf(project);
  if (!cover) return null;
  const image = <CoverImage image={cover} alt={pick(cover.alt, locale) || pick(project.title, locale)} {...rest} />;
  if (!morph) return image;
  return (
    <ViewTransition
      name={`cover-${project.id}`}
      share={{ open: 'morph', default: 'none' }}
      update={{ scale: 'scale', default: 'none' }}
      default="none"
    >
      {image}
    </ViewTransition>
  );
}
