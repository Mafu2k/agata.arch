'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Turntable } from '@/components/turntable/Turntable';
import type { Model, ProjectImage } from '@/lib/content/schema';
import type { Opening } from '@/lib/opening';
import { CornerBoard } from './CornerBoard';
import { ImagePicker } from './ImagePicker';
import styles from './Panel.module.css';

const SIDES = [
  { title: 'Z przodu', of: 'ściany z przodu' },
  { title: 'Z prawej', of: 'ściany z prawej' },
  { title: 'Z tyłu', of: 'ściany z tyłu' },
  { title: 'Z lewej', of: 'ściany z lewej' },
];

const WHOLE_WALL: Opening = [
  [0.15, 0.25],
  [0.85, 0.25],
  [0.85, 0.8],
  [0.15, 0.8],
];

type Side = Model['sides'][number];
type ModelEditorProps = {
  model: Model | null;
  images: ProjectImage[];
  cover?: ProjectImage;
  title: string;
  color: string;
  onChange: (update: (current: Model | null) => Model | null) => void;
  onBusy: (busy: boolean) => void;
};

const emptySide = (photo?: ProjectImage): Side => ({
  drawing: null,
  photoId: photo?.id ?? '',
  facade: photo ? WHOLE_WALL : null,
});

export function ModelEditor({ model, images, cover, title, color, onChange, onBusy }: ModelEditorProps) {
  const [recentPdf, setRecentPdf] = useState<File | null>(null);
  const photos = images.filter(({ drawing }) => !drawing);

  const setPlan = (plan: ProjectImage) =>
    onChange((current) =>
      current
        ? { ...current, plan }
        : { plan, sides: [emptySide(cover?.drawing ? undefined : cover), emptySide(), emptySide(), emptySide()] },
    );

  const setSide = (index: number, patch: Partial<Side>) =>
    onChange(
      (current) =>
        current && {
          ...current,
          sides: current.sides.map((side, at) => (at === index ? { ...side, ...patch } : side)) as Model['sides'],
        },
    );

  return (
    <>
      {model && (
        <div className={styles.turntable} style={{ background: `color-mix(in oklab, ${color} 46%, var(--noc))` }}>
          <Turntable model={model} images={images} title={title} locale="pl" />
        </div>
      )}

      <ImagePicker
        drawing
        label={model ? 'Zmień rzut' : 'Dodaj rzut'}
        hint="Najostrzejszy będzie PDF z ArchiCADa. Może być też JPG lub PNG. Przód domu ma być na dole rysunku."
        recentPdf={recentPdf}
        onPdf={setRecentPdf}
        onBusy={onBusy}
        onAdd={setPlan}
      />

      {model &&
        model.sides.map((side, index) => {
          const { title: name, of } = SIDES[index];
          const photo = photos.find(({ id }) => id === side.photoId);
          return (
            <details key={name} className={styles.side}>
              <summary>
                {name}
                <span>{[side.drawing && 'elewacja', photo && 'zdjęcie'].filter(Boolean).join(' i ') || 'puste'}</span>
              </summary>
              <ImagePicker
                drawing
                label={side.drawing ? 'Zmień elewację' : 'Dodaj elewację'}
                hint="PDF z ArchiCADa, JPG lub PNG. Sam budynek bez wymiarów."
                recentPdf={recentPdf}
                onPdf={setRecentPdf}
                onBusy={onBusy}
                onAdd={(drawing) => setSide(index, { drawing })}
              />
              {side.drawing && (
                <button type="button" className={styles.plain} onClick={() => setSide(index, { drawing: null })}>
                  Usuń elewację
                </button>
              )}
              {photos.length > 0 && (
                <div role="group" aria-label={`Zdjęcie ${of}`} className={styles.photos}>
                  <p>W które zdjęcie zamieni się ta ściana?</p>
                  {photos.map((candidate, at) => (
                    <button
                      key={candidate.id}
                      type="button"
                      aria-pressed={candidate === photo}
                      onClick={() => candidate !== photo && setSide(index, { photoId: candidate.id, facade: WHOLE_WALL })}
                    >
                      <Image
                        src={candidate.src}
                        width={candidate.width}
                        height={candidate.height}
                        alt={candidate.alt.pl || `Zdjęcie ${at + 1}`}
                        sizes="160px"
                      />
                    </button>
                  ))}
                  {photo && (
                    <button type="button" className={styles.plain} onClick={() => setSide(index, { photoId: '', facade: null })}>
                      Bez zdjęcia
                    </button>
                  )}
                </div>
              )}
              {photo && (
                <>
                  <p>Przeciągnij cztery kropki na rogi tej ściany. Dzięki temu zdjęcie trafi dokładnie w rysunek.</p>
                  <CornerBoard image={photo} corners={side.facade} of={of} onChange={(facade) => setSide(index, { facade })} />
                </>
              )}
            </details>
          );
        })}

      {model && (
        <button type="button" className={styles.secondary} onClick={() => onChange(() => null)}>
          Usuń rzut i elewacje
        </button>
      )}
    </>
  );
}
