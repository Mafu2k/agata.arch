import Image from 'next/image';
import { ViewTransition } from 'react';
import type { Project } from '@/lib/content/schema';
import { coverOf } from '@/lib/content/project';
import { pick, type Locale } from '@/lib/i18n';

type CoverProps = {
  project: Project;
  locale: Locale;
  sizes: string;
  priority?: boolean;
  className?: string;
  decorative?: boolean;
  morph?: boolean;
};

export function Cover({ project, locale, sizes, priority, className, decorative, morph }: CoverProps) {
  const cover = coverOf(project);
  if (!cover) return null;
  const image = (
    <Image
      className={className}
      src={cover.src}
      width={cover.width}
      height={cover.height}
      alt={decorative ? '' : pick(cover.alt, locale) || pick(project.title, locale)}
      sizes={sizes}
      quality={88}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'low'}
      style={{ backgroundColor: cover.color }}
    />
  );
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
