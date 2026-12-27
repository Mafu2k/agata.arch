'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ProjectImage } from '@/lib/content/schema';
import { dictionary, pick, type Locale } from '@/lib/i18n';
import { arrangeRows, ratioOf } from '@/lib/rows';
import styles from './Gallery.module.css';

type GalleryProps = { images: ProjectImage[]; coverId?: string; title: string; locale: Locale };

export function Gallery({ images, coverId, title, locale }: GalleryProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const t = dictionary[locale];
  const altOf = (image: ProjectImage) => pick(image.alt, locale) || title;
  const besidesCover = images.filter((image) => image.id !== coverId);
  const tiles = besidesCover.length ? besidesCover : images;
  const current = openIndex === null ? null : images[openIndex];

  const move = useCallback(
    (offset: number) =>
      setOpenIndex((index) => (index === null ? null : (index + offset + images.length) % images.length)),
    [images.length],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (openIndex !== null && dialog && !dialog.open) dialog.showModal();
  }, [openIndex]);

  return (
    <div className={styles.gallery}>
      {arrangeRows(tiles).map((row) => (
        <div key={row[0].id} className={styles.row}>
          {row.map((image) => (
            <button
              key={image.id}
              type="button"
              className={styles.tile}
              data-drawing={image.drawing || undefined}
              style={{ flexGrow: ratioOf(image), '--ratio': ratioOf(image) } as React.CSSProperties}
              onClick={() => setOpenIndex(images.indexOf(image))}
            >
              <span className="visually-hidden">{t.openImage}: </span>
              <Image
                src={image.src}
                width={image.width}
                height={image.height}
                alt={altOf(image)}
                sizes={`(max-width: 45rem) 100vw, ${Math.ceil(100 / row.length)}vw`}
                quality={88}
              />
            </button>
          ))}
        </div>
      ))}

      <dialog
        ref={dialogRef}
        className={styles.lightbox}
        aria-label={title}
        onClose={() => setOpenIndex(null)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') move(1);
          if (event.key === 'ArrowLeft') move(-1);
        }}
      >
        {current && (
          <>
            <button type="button" className={styles.backdrop} tabIndex={-1} aria-hidden="true" onClick={() => dialogRef.current?.close()} />
            <Image key={current.id} src={current.src} width={current.width} height={current.height} alt={altOf(current)} sizes="100vw" quality={88} />
            <div className={styles.bar}>
              <p aria-live="polite">
                {pick(current.alt, locale)}
                <span className="visually-hidden">
                  {' '}
                  {openIndex! + 1} / {images.length}
                </span>
              </p>
              {images.length > 1 && (
                <>
                  <button type="button" onClick={() => move(-1)}>
                    {t.previous}
                  </button>
                  <button type="button" onClick={() => move(1)}>
                    {t.next}
                  </button>
                </>
              )}
              <button type="button" onClick={() => dialogRef.current?.close()}>
                {t.close}
              </button>
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}
