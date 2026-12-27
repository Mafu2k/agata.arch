'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { deleteProjectAction, saveProjectAction } from '@/app/(panel)/panel/actions';
import { colorOf, coverOf, isPublic } from '@/lib/content/project';
import type { Project, ProjectImage } from '@/lib/content/schema';
import { kinds, projectPath, statuses } from '@/lib/i18n';
import { Check, Field, Select } from './fields';
import { ImagePicker } from './ImagePicker';
import { ModelEditor } from './ModelEditor';
import { OpeningEditor } from './OpeningEditor';
import styles from './Panel.module.css';
import { useUnsavedWarning } from './useUnsavedWarning';

export function ProjectEditor({ initial }: { initial: Project }) {
  const router = useRouter();
  const [project, setProject] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [uploads, setUploads] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [dragged, setDragged] = useState<number | null>(null);
  const [saving, startSaving] = useTransition();
  const uploading = uploads > 0;
  const trackUpload = (isStarting: boolean) => setUploads((count) => count + (isStarting ? 1 : -1));
  const dirty = project !== saved;
  const isNew = !saved.updatedAt && !saved.slug;
  const cover = coverOf(project);
  const palette = [...new Set(project.images.map(({ color }) => color))].slice(0, 6);

  useUnsavedWarning(dirty && !saving);

  const set = (patch: Partial<Project>) => {
    setMessage('');
    setProject((current) => ({ ...current, ...patch }));
  };

  const setImage = (id: string, patch: Partial<ProjectImage>) =>
    set({ images: project.images.map((image) => (image.id === id ? { ...image, ...patch } : image)) });

  const moveImage = (from: number, to: number) => {
    const images = [...project.images];
    images.splice(to, 0, ...images.splice(from, 1));
    set({ images });
  };

  const save = () =>
    startSaving(async () => {
      const result = await saveProjectAction(project).catch(() => null);
      if (!result?.ok) {
        setErrors(result?.fields ?? {});
        setMessage(result?.message ?? 'Nie udało się zapisać. Sprawdź internet i spróbuj ponownie.');
        return;
      }
      setErrors({});
      setProject(result.project);
      setSaved(result.project);
      setMessage(isPublic(result.project) ? 'Zapisane. Zmiany są już na stronie.' : 'Zapisane. Projekt jest ukryty.');
    });

  const remove = () =>
    startSaving(async () => {
      const result = await deleteProjectAction(project.id).catch(() => null);
      if (result?.ok) {
        setSaved(project);
        router.push('/panel');
      } else {
        setMessage(result?.message ?? 'Nie udało się usunąć projektu.');
      }
    });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <h1>{project.title.pl || 'Nowy projekt'}</h1>

      <section className={styles.section}>
        <h2>Zdjęcia i rysunki</h2>
        <ImagePicker
          multiple
          label="Przeciągnij tu zdjęcia albo kliknij, żeby je wybrać"
          hint="JPG lub PNG. Możesz dodać kilka naraz, zmniejszą się same."
          onBusy={trackUpload}
          onAdd={(image) => {
            setMessage('');
            setProject((current) => ({ ...current, images: [...current.images, image] }));
          }}
        />
        {errors.images && <p className={styles.error}>{errors.images}</p>}
        <ol className={styles.images}>
          {project.images.map((image, index) => {
            const isCover = image.id === cover?.id;
            return (
              <li
                key={image.id}
                data-dragged={dragged === index || undefined}
                onDragOver={(event) => dragged !== null && event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  if (dragged !== null) moveImage(dragged, index);
                  setDragged(null);
                }}
              >
                <div
                  className={styles.thumb}
                  draggable
                  onDragStart={() => setDragged(index)}
                  onDragEnd={() => setDragged(null)}
                >
                  <Image src={image.src} width={image.width} height={image.height} alt={image.alt.pl} sizes="320px" draggable={false} />
                </div>
                <Field
                  label="Co widać na zdjęciu"
                  placeholder="np. Dom od strony ogrodu"
                  value={image.alt.pl}
                  maxLength={240}
                  onChange={(pl) => setImage(image.id, { alt: { ...image.alt, pl } })}
                />
                <Check checked={image.drawing} onChange={(drawing) => setImage(image.id, { drawing })}>
                  To rysunek (rzut, przekrój)
                </Check>
                <div className={styles.imageActions}>
                  <button type="button" aria-pressed={isCover} onClick={() => set({ coverId: image.id })}>
                    {isCover ? 'Okładka' : 'Ustaw jako okładkę'}
                  </button>
                  <button type="button" disabled={index === 0} onClick={() => moveImage(index, index - 1)}>
                    Wcześniej
                  </button>
                  <button type="button" disabled={index === project.images.length - 1} onClick={() => moveImage(index, index + 1)}>
                    Później
                  </button>
                  <button
                    type="button"
                    onClick={() => set({ images: project.images.filter(({ id }) => id !== image.id) })}
                  >
                    Usuń
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {cover && (
        <section className={styles.section}>
          <h2>Przejście przez okno</h2>
          <p>
            Na stronie głównej kamera wlatuje w to miejsce okładki i wychodzi w następnym projekcie. Przeciągnij cztery kropki na
            rogi okna albo drzwi. Bez zaznaczenia zdjęcia przenikają się.
          </p>
          <OpeningEditor
            cover={cover}
            beyond={project.images.find((image) => image !== cover && !image.drawing) ?? cover}
            onChange={(opening) => setImage(cover.id, { opening })}
          />
        </section>
      )}

      <section className={styles.section}>
        <h2>Rzut do obracania</h2>
        <p>
          Na stronie projektu rzut można obrócić jak makietę. Elewacje stają wtedy na swoich krawędziach, a ściana ze zdjęciem
          zamienia się w to zdjęcie. Możesz dodać sam rzut albo pominąć tę część.
        </p>
        <ModelEditor
          model={project.model}
          images={project.images}
          cover={cover}
          title={project.title.pl}
          color={colorOf(project)}
          onBusy={trackUpload}
          onChange={(update) => {
            setMessage('');
            setProject((current) => ({ ...current, model: update(current.model) }));
          }}
        />
      </section>

      <section className={styles.section}>
        <h2>Opis</h2>
        <Field
          label="Tytuł"
          value={project.title.pl}
          maxLength={80}
          error={errors['title.pl']}
          onChange={(pl) => set({ title: { ...project.title, pl } })}
        />
        <div className={styles.columns}>
          <Field label="Miejsce" placeholder="np. Gliwice" value={project.place} maxLength={80} error={errors.place} onChange={(place) => set({ place })} />
          <Field label="Rok" inputMode="numeric" value={project.year} maxLength={4} error={errors.year} onChange={(year) => set({ year })} />
          <Select label="Rodzaj" value={project.kind} options={kinds} onChange={(kind) => set({ kind })} />
          <Select label="Status" value={project.status} options={statuses} onChange={(status) => set({ status })} />
        </div>
        <Field
          label="Kilka zdań o projekcie"
          hint="Pusta linia zaczyna nowy akapit."
          rows={7}
          value={project.description.pl}
          maxLength={4000}
          error={errors['description.pl']}
          onChange={(pl) => set({ description: { ...project.description, pl } })}
        />
        <div className={styles.columns}>
          <Field label="Powierzchnia" placeholder="np. 164 m²" value={project.area} maxLength={40} error={errors.area} onChange={(area) => set({ area })} />
          <Field label="Zespół" value={project.team} maxLength={200} error={errors.team} onChange={(team) => set({ team })} />
        </div>
      </section>

      <details className={styles.section}>
        <summary>Wersja angielska</summary>
        <p>Możesz to pominąć. Wtedy angielska strona pokaże polski tekst.</p>
        <Field label="Tytuł po angielsku" lang="en" value={project.title.en} maxLength={80} onChange={(en) => set({ title: { ...project.title, en } })} />
        <Field
          label="Opis po angielsku"
          lang="en"
          rows={7}
          value={project.description.en}
          maxLength={4000}
          onChange={(en) => set({ description: { ...project.description, en } })}
        />
        {project.images.map((image, index) => (
          <Field
            key={image.id}
            label={`Zdjęcie ${index + 1}${image.alt.pl ? `: ${image.alt.pl}` : ''}`}
            lang="en"
            value={image.alt.en}
            maxLength={240}
            onChange={(en) => setImage(image.id, { alt: { ...image.alt, en } })}
          />
        ))}
      </details>

      <section className={styles.section}>
        <h2>Kolor projektu</h2>
        <p>To kolor ściany za opisem i zdjęciami na stronie projektu. Bierze się sam z okładki, a strona go przyciemnia, żeby tekst był czytelny.</p>
        <div className={styles.palette}>
          {palette.map((color) => (
            <button
              key={color}
              type="button"
              style={{ background: color }}
              aria-pressed={colorOf(project) === color}
              aria-label={`Kolor ze zdjęcia ${color}`}
              onClick={() => set({ color })}
            />
          ))}
          <label>
            <input type="color" value={colorOf(project)} onChange={(event) => set({ color: event.target.value })} />
            Własny kolor
          </label>
          {project.color && (
            <button type="button" className={styles.plain} onClick={() => set({ color: '' })}>
              Wróć do koloru z okładki
            </button>
          )}
        </div>
        <div className={styles.sample} style={{ background: `color-mix(in oklab, ${colorOf(project)} 46%, var(--noc))` }}>
          {project.title.pl || 'Tytuł projektu'}
        </div>
      </section>

      <section className={styles.section}>
        <h2>Gdzie go pokazać</h2>
        <Check checked={project.visible} onChange={(visible) => set({ visible })}>
          Widoczny na stronie
        </Check>
        <Check checked={project.featured} onChange={(featured) => set({ featured })}>
          Także na stronie głównej (mieści się tam 8 pierwszych)
        </Check>
      </section>

      {!isNew && (
        <section className={styles.section}>
          {confirming ? (
            <p className={styles.confirm}>
              Usunąć ten projekt?
              <button type="button" className={styles.danger} disabled={saving} onClick={remove}>
                Tak, usuń
              </button>
              <button type="button" className={styles.plain} onClick={() => setConfirming(false)}>
                Zostaw
              </button>
            </p>
          ) : (
            <button type="button" className={styles.secondary} onClick={() => setConfirming(true)}>
              Usuń projekt
            </button>
          )}
        </section>
      )}

      <div className={styles.saveBar}>
        <p role="status">{message || (dirty ? 'Masz niezapisane zmiany' : '')}</p>
        {!isNew && !dirty && (
          <a href={isPublic(project) ? projectPath('pl', project.slug) : `/panel/podglad/${project.id}`} target="_blank">
            {isPublic(project) ? 'Zobacz na stronie' : 'Podgląd'}
          </a>
        )}
        <Link href="/panel">Lista projektów</Link>
        <button type="submit" className={styles.primary} disabled={saving || uploading || !dirty}>
          {saving ? 'Zapisuję…' : uploading ? 'Czekam na zdjęcia…' : 'Zapisz'}
        </button>
      </div>
    </form>
  );
}
