'use server';

import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import type { ZodError } from 'zod';
import { hasSession, logIn, logOut, type LoginResult } from '@/lib/auth/session';
import { readableColor } from '@/lib/color';
import { isSample } from '@/lib/content/project';
import { CONTENT_TAG } from '@/lib/content/read';
import { projectSchema, siteSchema, type Content, type Project } from '@/lib/content/schema';
import { readContent, readVersion, StorageMissingError, writeContent } from '@/lib/content/store';
import { uniqueSlug } from '@/lib/slug';

type Failure = { ok: false; message: string; fields?: Record<string, string> };
export type Result<T = object> = ({ ok: true } & T) | Failure;

const loginMessages: Record<Exclude<LoginResult, 'ok'>, string> = {
  wrong: 'To hasło nie pasuje. Sprawdź wielkie litery i spróbuj jeszcze raz.',
  blocked: 'Za dużo prób. Odczekaj 15 minut i spróbuj ponownie.',
  unconfigured: 'Panel nie ma jeszcze ustawionego hasła. Trzeba dodać PANEL_PASSWORD i PANEL_SECRET w ustawieniach Vercel.',
};

export async function logInAction(_previous: string, form: FormData) {
  const result = await logIn(String(form.get('password') ?? ''));
  if (result !== 'ok') return loginMessages[result];
  redirect('/panel');
}

export async function logOutAction() {
  await logOut();
  redirect('/panel/logowanie');
}

const failure = (message: string): Failure => ({ ok: false, message });

function invalid(error: ZodError): Failure {
  const fields = Object.fromEntries(error.issues.map((issue) => [issue.path.join('.'), issue.message]));
  return { ok: false, message: 'Popraw zaznaczone pola i zapisz jeszcze raz.', fields };
}

async function change<T extends object>(
  note: string,
  edit: (content: Content) => { content: Partial<Content>; result: T } | Failure,
): Promise<Result<T>> {
  if (!(await hasSession())) {
    return failure('Sesja wygasła. Zaloguj się w nowej karcie, wróć tutaj i zapisz jeszcze raz.');
  }
  try {
    const current = await readContent();
    const edited = edit(current);
    if ('ok' in edited) return edited;
    await writeContent({ ...current, ...edited.content, note });
    updateTag(CONTENT_TAG);
    return { ok: true, ...edited.result };
  } catch (error) {
    if (error instanceof StorageMissingError) {
      return failure('Strona nie ma jeszcze miejsca na zapis. Trzeba podłączyć Vercel Blob.');
    }
    console.error(error);
    return failure('Nie udało się zapisać. Sprawdź internet i spróbuj ponownie.');
  }
}

export async function saveProjectAction(input: unknown): Promise<Result<{ project: Project }>> {
  const draft = projectSchema.omit({ slug: true }).safeParse(input);
  if (!draft.success) return invalid(draft.error);

  const { data } = draft;
  return change(`Zapisano projekt „${data.title.pl}”`, ({ projects }) => {
    const existing = projects.find(({ id }) => id === data.id);
    if (existing ? existing.updatedAt !== data.updatedAt : data.updatedAt) {
      return failure('Ten projekt zmienił się w innej karcie. Skopiuj swoje teksty, odśwież stronę i wpisz je ponownie.');
    }
    const project: Project = {
      ...data,
      slug: existing?.slug ?? uniqueSlug(data.title.pl, projects.map(({ slug }) => slug)),
      color: data.color && readableColor(data.color),
      updatedAt: new Date().toISOString(),
    };
    return {
      content: {
        projects: existing ? projects.map((item) => (item.id === project.id ? project : item)) : [project, ...projects],
      },
      result: { project },
    };
  });
}

export async function deleteProjectAction(id: string): Promise<Result> {
  return change('Usunięto projekt', ({ projects }) => ({
    content: { projects: projects.filter((project) => project.id !== id) },
    result: {},
  }));
}

export async function deleteSamplesAction(): Promise<Result> {
  return change('Usunięto projekty przykładowe', ({ projects }) => ({
    content: { projects: projects.filter((project) => !isSample(project)) },
    result: {},
  }));
}

export async function orderProjectsAction(ids: string[]): Promise<Result> {
  return change('Zmieniono kolejność projektów', ({ projects }) => {
    const ordered = Array.isArray(ids) ? ids.flatMap((id) => projects.find((project) => project.id === id) ?? []) : [];
    if (new Set(ordered).size !== projects.length || ordered.length !== projects.length) {
      return failure('Lista projektów zmieniła się w innej karcie. Odśwież stronę.');
    }
    return { content: { projects: ordered }, result: {} };
  });
}

export async function saveSiteAction(input: unknown): Promise<Result> {
  const parsed = siteSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  return change('Zapisano dane o sobie', () => ({ content: { site: parsed.data }, result: {} }));
}

export async function restoreVersionAction(id: string): Promise<Result> {
  if (!(await hasSession())) return failure('Sesja wygasła. Zaloguj się ponownie.');
  const version = await readVersion(String(id)).catch(() => null);
  if (!version) return failure('Nie ma już tej wersji.');
  return change('Przywrócono wcześniejszą wersję', () => ({
    content: { site: version.site, projects: version.projects },
    result: {},
  }));
}
