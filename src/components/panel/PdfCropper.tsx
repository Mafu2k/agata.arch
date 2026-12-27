'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './Panel.module.css';
import { cutOut, openPdf, renderPreview, type Frame, type PdfDocument } from './pdf';

const START: Frame = { left: 0.06, top: 0.06, right: 0.94, bottom: 0.94 };
const SMALLEST = 0.03;
const SHEET_HEIGHT = 0.6;
const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const CORNERS = [
  { label: 'Lewy górny róg ramki', x: 'left', y: 'top' },
  { label: 'Prawy górny róg ramki', x: 'right', y: 'top' },
  { label: 'Prawy dolny róg ramki', x: 'right', y: 'bottom' },
  { label: 'Lewy dolny róg ramki', x: 'left', y: 'bottom' },
] as const;

type PdfCropperProps = {
  file: File;
  onCancel: () => void;
  onPick: (drawing: File) => void;
};

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const percent = (value: number) => `${(value * 100).toFixed(2)}%`;
const messageOf = (error: unknown) => (error instanceof Error ? error.message : 'Nie udało się otworzyć PDF.');

export function PdfCropper({ file, onCancel, onPick }: PdfCropperProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const [pdf, setPdf] = useState<PdfDocument | null>(null);
  const [page, setPage] = useState(1);
  const [turn, setTurn] = useState(0);
  const [frame, setFrame] = useState(START);
  const [ratio, setRatio] = useState(0);
  const [isCutting, setIsCutting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    dialogRef.current!.showModal();
  }, []);

  useEffect(() => {
    let isClosed = false;
    let opened: PdfDocument | null = null;
    openPdf(file)
      .then((document) => {
        opened = document;
        if (isClosed) void document.loadingTask.destroy();
        else setPdf(document);
      })
      .catch((reason) => !isClosed && setError(messageOf(reason)));
    return () => {
      isClosed = true;
      void opened?.loadingTask.destroy();
    };
  }, [file]);

  useEffect(() => {
    if (!pdf) return;
    let isStale = false;
    const limit = {
      width: headingRef.current!.clientWidth * devicePixelRatio,
      height: innerHeight * SHEET_HEIGHT * devicePixelRatio,
    };
    renderPreview(pdf, { page, turn }, limit)
      .then((preview) => {
        if (isStale) return;
        const canvas = canvasRef.current!;
        canvas.width = preview.width;
        canvas.height = preview.height;
        canvas.getContext('2d')!.drawImage(preview, 0, 0);
        setRatio(preview.width / preview.height);
      })
      .catch(() => !isStale && setError('Nie udało się pokazać tej strony. Wybierz inną albo zapisz PDF jeszcze raz.'));
    return () => {
      isStale = true;
    };
  }, [pdf, page, turn]);

  const openPage = (next: number) => {
    setError('');
    setPage(next);
  };

  const pointOf = (event: React.PointerEvent) => {
    const board = boardRef.current!.getBoundingClientRect();
    return { x: clamp((event.clientX - board.left) / board.width), y: clamp((event.clientY - board.top) / board.height) };
  };

  const moveCorner = ({ x, y }: (typeof CORNERS)[number], to: { x: number; y: number }) =>
    setFrame((current) => ({
      ...current,
      [x]: x === 'left' ? clamp(to.x, 0, current.right - SMALLEST) : clamp(to.x, current.left + SMALLEST, 1),
      [y]: y === 'top' ? clamp(to.y, 0, current.bottom - SMALLEST) : clamp(to.y, current.top + SMALLEST, 1),
    }));

  const drawFrame = (event: React.PointerEvent) => {
    if (!start.current) return;
    const from = start.current;
    const to = pointOf(event);
    if (Math.abs(to.x - from.x) < SMALLEST || Math.abs(to.y - from.y) < SMALLEST) return;
    setFrame({
      left: Math.min(from.x, to.x),
      right: Math.max(from.x, to.x),
      top: Math.min(from.y, to.y),
      bottom: Math.max(from.y, to.y),
    });
  };

  const pick = async () => {
    setIsCutting(true);
    setError('');
    try {
      onPick(await cutOut(pdf!, { page, turn }, frame, file.name));
    } catch (reason) {
      setError(messageOf(reason));
      setIsCutting(false);
    }
  };

  return (
    <dialog ref={dialogRef} className={styles.cropper} aria-label="Wybierz rysunek z PDF" onClose={onCancel}>
      <h2 ref={headingRef}>Zaznacz sam budynek</h2>
      <p>Przeciągnij po rysunku, żeby narysować ramkę. Wymiary, opisy i tabelkę zostaw poza nią.</p>

      {pdf && (
        <div className={styles.cropperTools}>
          {pdf.numPages > 1 && (
            <>
              <button type="button" className={styles.plain} disabled={page === 1} onClick={() => openPage(page - 1)}>
                Poprzednia
              </button>
              <label>
                Strona{' '}
                <select value={page} onChange={(event) => openPage(Number(event.target.value))}>
                  {Array.from({ length: pdf.numPages }, (_, index) => (
                    <option key={index} value={index + 1}>
                      {index + 1} z {pdf.numPages}
                    </option>
                  ))}
                </select>
              </label>
              <button type="button" className={styles.plain} disabled={page === pdf.numPages} onClick={() => openPage(page + 1)}>
                Następna
              </button>
            </>
          )}
          <button
            type="button"
            className={styles.plain}
            onClick={() => {
              setTurn((current) => (current + 90) % 360);
              setFrame(START);
            }}
          >
            Obróć o 90°
          </button>
        </div>
      )}

      {!ratio && !error && <p role="status">Otwieram PDF</p>}
      <div
        ref={boardRef}
        className={styles.sheetBoard}
        hidden={!ratio}
        style={{ '--ratio': ratio || 1 } as React.CSSProperties}
        onPointerDown={(event) => {
          if (event.button !== 0 || event.target instanceof HTMLButtonElement) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          start.current = pointOf(event);
        }}
        onPointerMove={drawFrame}
        onPointerUp={() => {
          start.current = null;
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
      >
        <canvas ref={canvasRef} role="img" aria-label={`Strona ${page} z pliku ${file.name}`} />
        <div
          className={styles.cropFrame}
          style={{
            left: percent(frame.left),
            top: percent(frame.top),
            width: percent(frame.right - frame.left),
            height: percent(frame.bottom - frame.top),
          }}
        />
        {CORNERS.map((corner) => (
          <button
            key={corner.label}
            type="button"
            className={styles.corner}
            aria-label={`${corner.label}, przesuń strzałkami`}
            style={{ left: percent(frame[corner.x]), top: percent(frame[corner.y]) }}
            onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
            onPointerMove={(event) => {
              if (event.currentTarget.hasPointerCapture(event.pointerId)) moveCorner(corner, pointOf(event));
            }}
            onKeyDown={(event) => {
              const arrow = ARROWS[event.key];
              if (!arrow) return;
              event.preventDefault();
              const step = event.shiftKey ? 0.03 : 0.005;
              moveCorner(corner, { x: frame[corner.x] + arrow[0] * step, y: frame[corner.y] + arrow[1] * step });
            }}
          />
        ))}
      </div>

      <p role="alert" className={styles.error}>
        {error}
      </p>
      <div className={styles.confirm}>
        <button type="button" className={styles.primary} disabled={!ratio || isCutting} onClick={() => void pick()}>
          {isCutting ? 'Wycinam rysunek' : 'Dodaj ten rysunek'}
        </button>
        <button type="button" className={styles.secondary} onClick={() => dialogRef.current?.close()}>
          Anuluj
        </button>
      </div>
    </dialog>
  );
}
