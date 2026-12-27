import type { PDFDocumentProxy } from 'pdfjs-dist';
import { UploadError } from './upload';

export type PdfDocument = PDFDocumentProxy;
export type Frame = { left: number; top: number; right: number; bottom: number };
type Size = { width: number; height: number };
export type Sheet = { page: number; turn: number };

const WHOLE_SHEET: Frame = { left: 0, top: 0, right: 1, bottom: 1 };
const DRAWING_SIZE: Size = { width: 4000, height: 4000 };

export const isPdf = (file: File) => file.type === 'application/pdf' || /\.pdf$/i.test(file.name);

async function loadLibrary() {
  const library = await import('pdfjs-dist/legacy/build/pdf.mjs');
  library.GlobalWorkerOptions.workerPort ??= new Worker(
    new URL('pdfjs-dist/legacy/build/pdf.worker.min.mjs', import.meta.url),
    { type: 'module' },
  );
  return library;
}

export async function openPdf(file: File): Promise<PdfDocument> {
  const { getDocument } = await loadLibrary().catch(() => {
    throw new UploadError('Nie udało się wczytać podglądu PDF. Sprawdź internet i spróbuj ponownie.');
  });
  try {
    return await getDocument({ data: new Uint8Array(await file.arrayBuffer()), useWasm: false }).promise;
  } catch (error) {
    const isLocked = error instanceof Error && error.name === 'PasswordException';
    throw new UploadError(
      isLocked
        ? `„${file.name}” jest zabezpieczony hasłem. Zapisz PDF bez hasła i dodaj go jeszcze raz.`
        : `Nie da się otworzyć „${file.name}”. Zapisz PDF jeszcze raz i spróbuj ponownie.`,
    );
  }
}

async function render(pdf: PdfDocument, { page: number, turn }: Sheet, frame: Frame, limit: Size) {
  const page = await pdf.getPage(number);
  const rotation = (page.rotate + turn) % 360;
  const sheet = page.getViewport({ scale: 1, rotation });
  const [width, height] = [(frame.right - frame.left) * sheet.width, (frame.bottom - frame.top) * sheet.height];
  const scale = Math.min(limit.width / width, limit.height / height);

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const viewport = page.getViewport({
    scale,
    rotation,
    offsetX: -frame.left * sheet.width * scale,
    offsetY: -frame.top * sheet.height * scale,
  });
  await page.render({ canvas, viewport }).promise;
  return canvas;
}

export const renderPreview = (pdf: PdfDocument, sheet: Sheet, limit: Size) => render(pdf, sheet, WHOLE_SHEET, limit);

export async function cutOut(pdf: PdfDocument, sheet: Sheet, frame: Frame, name: string): Promise<File> {
  const canvas = await render(pdf, sheet, frame, DRAWING_SIZE);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new UploadError('Nie udało się wyciąć rysunku. Zaznacz mniejszy fragment i spróbuj ponownie.');
  return new File([blob], name.replace(/\.pdf$/i, '.png'), { type: 'image/png' });
}
