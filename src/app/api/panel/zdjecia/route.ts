import { hasSession } from '@/lib/auth/session';
import { saveImage, StorageMissingError } from '@/lib/content/store';
import { processDrawing, processImage, UnsupportedImageError } from '@/lib/images';

export const maxDuration = 60;

const MAX_BYTES = 4.4 * 1024 * 1024;

const refuse = (status: number, message: string) => Response.json({ message }, { status });

function isSameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  return Boolean(origin && host && URL.canParse(origin) && new URL(origin).host === host);
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return refuse(403, 'Zdjęcia można wysyłać tylko z panelu.');
  if (!(await hasSession())) return refuse(401, 'Sesja wygasła. Zaloguj się w nowej karcie i dodaj zdjęcie jeszcze raz.');
  if (Number(request.headers.get('content-length') ?? Infinity) > MAX_BYTES) {
    return refuse(413, 'To zdjęcie jest za duże.');
  }

  try {
    const body = Buffer.from(await request.arrayBuffer());
    if (body.length > MAX_BYTES) return refuse(413, 'To zdjęcie jest za duże.');
    const drawing = new URL(request.url).searchParams.has('rysunek');
    const { data, width, height, color } = await (drawing ? processDrawing(body) : processImage(body));
    const { id, src } = await saveImage(data);
    return Response.json({ id, src, width, height, color, alt: { pl: '', en: '' }, drawing, opening: null });
  } catch (error) {
    if (error instanceof UnsupportedImageError) {
      return refuse(415, 'Nie da się odczytać tego pliku. Zapisz go jako JPG albo PNG.');
    }
    if (error instanceof StorageMissingError) {
      return refuse(503, 'Strona nie ma jeszcze miejsca na zdjęcia. Trzeba podłączyć Vercel Blob.');
    }
    console.error(error);
    return refuse(500, 'Nie udało się zapisać zdjęcia. Spróbuj ponownie.');
  }
}
