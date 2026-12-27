'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { drawWalk, type Picture } from '@/components/walk/camera';
import type { ProjectImage } from '@/lib/content/schema';
import { CENTRAL_OPENING, type Opening } from '@/lib/opening';
import { CornerBoard } from './CornerBoard';
import styles from './Panel.module.css';

const PREVIEW_MS = 3200;
const PREVIEW = { width: 960, height: 600 };

type OpeningEditorProps = {
  cover: ProjectImage;
  beyond: ProjectImage;
  onChange: (opening: Opening | null) => void;
};

export function OpeningEditor({ cover, beyond, onChange }: OpeningEditorProps) {
  const { opening } = cover;

  return (
    <>
      <CornerBoard image={cover} corners={opening} of="okna" onChange={onChange} />

      {opening ? (
        <>
          <Preview cover={cover} beyond={beyond} />
          <button type="button" className={styles.secondary} onClick={() => onChange(null)}>
            Usuń zaznaczenie
          </button>
        </>
      ) : (
        <button type="button" className={styles.secondary} onClick={() => onChange(CENTRAL_OPENING)}>
          Zaznacz okno albo drzwi
        </button>
      )}
    </>
  );
}

function Preview({ cover, beyond }: { cover: ProjectImage; beyond: ProjectImage }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const coverRef = useRef<HTMLImageElement>(null);
  const beyondRef = useRef<HTMLImageElement>(null);
  const [run, setRun] = useState(0);
  const [isBroken, setIsBroken] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const context = canvas.getContext('2d')!;
    const asPicture = (image: HTMLImageElement, { opening, color }: ProjectImage): Picture => ({ bitmap: image, opening, color });
    let frame = 0;
    let began = 0;
    let cancelled = false;

    const draw = (progress: number) =>
      drawWalk(context, PREVIEW, asPicture(coverRef.current!, cover), asPicture(beyondRef.current!, beyond), progress);
    const step = (now: number) => {
      began ||= now;
      const progress = Math.min(1, (now - began) / PREVIEW_MS);
      draw(progress);
      if (progress < 1) frame = requestAnimationFrame(step);
    };

    Promise.all([coverRef.current!.decode(), beyondRef.current!.decode()])
      .then(() => {
        if (cancelled) return;
        if (run) frame = requestAnimationFrame(step);
        else draw(0.55);
      })
      .catch(() => setIsBroken(true));
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [cover, beyond, run]);

  return (
    <div className={styles.preview}>
      <canvas ref={canvasRef} {...PREVIEW} role="img" aria-label="Podgląd przejścia przez zaznaczone okno" />
      <div hidden>
        <Image ref={coverRef} src={cover.src} width={cover.width} height={cover.height} alt="" sizes="64rem" loading="eager" />
        <Image ref={beyondRef} src={beyond.src} width={beyond.width} height={beyond.height} alt="" sizes="64rem" loading="eager" />
      </div>
      <button type="button" className={styles.secondary} onClick={() => setRun((count) => count + 1)}>
        Odtwórz przejście
      </button>
      {isBroken && <p>Nie udało się wczytać zdjęć do podglądu. Odśwież stronę.</p>}
    </div>
  );
}
