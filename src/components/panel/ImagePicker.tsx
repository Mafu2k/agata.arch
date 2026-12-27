'use client';

import { useId, useState } from 'react';
import type { ProjectImage } from '@/lib/content/schema';
import styles from './Panel.module.css';
import { isPdf } from './pdf';
import { PdfCropper } from './PdfCropper';
import { ACCEPTED, uploadImage } from './upload';

type ImagePickerProps = {
  label: string;
  hint: string;
  multiple?: boolean;
  drawing?: boolean;
  recentPdf?: File | null;
  onPdf?: (file: File) => void;
  onAdd: (image: ProjectImage) => void;
  onBusy: (busy: boolean) => void;
};

export function ImagePicker({ label, hint, multiple, drawing = false, recentPdf, onPdf, onAdd, onBusy }: ImagePickerProps) {
  const inputId = useId();
  const [progress, setProgress] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [isOver, setIsOver] = useState(false);
  const [pdf, setPdf] = useState<File | null>(null);

  const add = async (list: Iterable<File> | null) => {
    const files = [...(list ?? [])].slice(0, multiple ? undefined : 1);
    if (!files.length || progress) return;
    setErrors([]);
    if (drawing && isPdf(files[0])) {
      setPdf(files[0]);
      return;
    }
    onBusy(true);
    for (const [index, file] of files.entries()) {
      setProgress(files.length > 1 ? `Dodaję zdjęcie ${index + 1} z ${files.length}` : drawing ? 'Dodaję rysunek' : 'Dodaję zdjęcie');
      try {
        onAdd(await uploadImage(file, drawing));
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Nie udało się dodać zdjęcia.';
        setErrors((previous) => [...previous, message]);
      }
    }
    setProgress('');
    onBusy(false);
  };

  return (
    <div>
      <label
        htmlFor={inputId}
        className={styles.drop}
        data-over={isOver || undefined}
        onDragOver={(event) => {
          event.preventDefault();
          setIsOver(true);
        }}
        onDragLeave={() => setIsOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsOver(false);
          void add(event.dataTransfer.files);
        }}
      >
        <strong aria-live="polite">{progress || label}</strong>
        <span>{hint}</span>
        <input
          id={inputId}
          type="file"
          accept={drawing ? `${ACCEPTED},application/pdf` : ACCEPTED}
          multiple={multiple}
          disabled={Boolean(progress)}
          className="visually-hidden"
          onChange={(event) => {
            void add(event.target.files);
            event.target.value = '';
          }}
        />
      </label>
      {recentPdf && !progress && (
        <button type="button" className={styles.plain} onClick={() => setPdf(recentPdf)}>
          Weź z „{recentPdf.name}”
        </button>
      )}
      {pdf && (
        <PdfCropper
          file={pdf}
          onCancel={() => setPdf(null)}
          onPick={(cut) => {
            setPdf(null);
            onPdf?.(pdf);
            void add([cut]);
          }}
        />
      )}
      <div role="alert">
        {errors.map((error) => (
          <p key={error} className={styles.error}>
            {error}
          </p>
        ))}
      </div>
    </div>
  );
}
