import type { ProjectImage } from '@/lib/content/schema';

const MAX_BYTES = 4 * 1024 * 1024;
const MAX_SIDE = 3000;
const MAX_DRAWING_SIDE = 4000;
const MAX_PIXELS = 40_000_000;
const PASS_THROUGH = ['image/jpeg', 'image/png', 'image/webp'];

export const ACCEPTED = 'image/jpeg,image/png,image/webp,image/heic,image/heif';

export class UploadError extends Error {}

function unreadable(file: File) {
  if (/\.(heic|heif)$/i.test(file.name)) {
    return new UploadError(
      `„${file.name}” to format z iPhone’a, którego ta przeglądarka nie otwiera. Zapisz zdjęcie jako JPG albo dodaj je z telefonu.`,
    );
  }
  if (/\.pdf$/i.test(file.name)) {
    return new UploadError(`„${file.name}” to PDF. Wyeksportuj stronę jako PNG albo JPG i dodaj ją jeszcze raz.`);
  }
  return new UploadError(`Nie da się otworzyć „${file.name}”. Pasują pliki JPG, PNG i WebP.`);
}

async function shrink(file: File, drawing: boolean): Promise<Blob> {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw unreadable(file);
  });
  try {
    const fitsAsIs =
      PASS_THROUGH.includes(file.type) && file.size <= MAX_BYTES && bitmap.width * bitmap.height <= MAX_PIXELS;
    if (fitsAsIs) return file;

    const ratio = Math.min(1, (drawing ? MAX_DRAWING_SIDE : MAX_SIDE) / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * ratio);
    canvas.height = Math.round(bitmap.height * ratio);
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const encode = (type: string, quality?: number) =>
      new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
    const lossless = drawing ? await encode('image/png') : null;
    if (lossless && lossless.size <= MAX_BYTES) return lossless;
    for (const quality of [0.92, 0.85, 0.75, 0.6]) {
      const blob = await encode('image/jpeg', quality);
      if (blob && blob.size <= MAX_BYTES) return blob;
    }
    throw new UploadError(`„${file.name}” jest za duże. Zmniejsz je i dodaj jeszcze raz.`);
  } finally {
    bitmap.close();
  }
}

export async function uploadImage(file: File, drawing = false): Promise<ProjectImage> {
  const body = await shrink(file, drawing);
  const response = await fetch(`/api/panel/zdjecia${drawing ? '?rysunek' : ''}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/octet-stream' },
    body,
  }).catch(() => {
    throw new UploadError(`Nie udało się wysłać „${file.name}”. Sprawdź internet i spróbuj ponownie.`);
  });
  const answer = await response.json().catch(() => ({}));
  if (!response.ok) throw new UploadError(answer.message ?? `Nie udało się wysłać „${file.name}”.`);
  return answer as ProjectImage;
}
