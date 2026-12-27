import Image from 'next/image';
import type { ProjectImage } from '@/lib/content/schema';
import { objectPosition } from '@/lib/opening';

type CoverImageProps = {
  image: ProjectImage;
  alt: string;
  className?: string;
  sizes?: string;
  full?: boolean;
  priority?: boolean;
};

export function CoverImage({ image, alt, className, sizes, full, priority }: CoverImageProps) {
  const ratio = Math.round((image.width / image.height) * 100);
  return (
    <Image
      className={className}
      src={image.src}
      width={image.width}
      height={image.height}
      alt={alt}
      sizes={full ? `max(100vw, ${ratio}vh)` : sizes}
      quality={full ? 75 : 88}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      style={{ backgroundColor: image.color, objectPosition: objectPosition(image.opening) }}
    />
  );
}
