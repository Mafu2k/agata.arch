'use client';

import Image from 'next/image';
import { useState, useTransition } from 'react';
import { saveSiteAction } from '@/app/(panel)/panel/actions';
import type { Site } from '@/lib/content/schema';
import { Field } from './fields';
import { ImagePicker } from './ImagePicker';
import styles from './Panel.module.css';
import { useUnsavedWarning } from './useUnsavedWarning';

export function SiteEditor({ initial }: { initial: Site }) {
  const [site, setSite] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, startSaving] = useTransition();
  const dirty = site !== saved;

  useUnsavedWarning(dirty && !saving);

  const set = (patch: Partial<Site>) => {
    setMessage('');
    setSite((current) => ({ ...current, ...patch }));
  };

  const save = () =>
    startSaving(async () => {
      const result = await saveSiteAction(site).catch(() => null);
      setErrors(result && !result.ok ? (result.fields ?? {}) : {});
      setMessage(
        result?.ok
          ? 'Zapisane. Zmiany są już na stronie.'
          : (result?.message ?? 'Nie udało się zapisać. Sprawdź internet i spróbuj ponownie.'),
      );
      if (result?.ok) setSaved(site);
    });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <h1>O mnie i kontakt</h1>

      <section className={styles.section}>
        <h2>Kim jesteś</h2>
        <div className={styles.columns}>
          <Field label="Imię i nazwisko albo nazwa" hint="Pokazuje się w rogu strony i w Google." value={site.name} maxLength={60} error={errors.name} onChange={(name) => set({ name })} />
          <Field label="Czym się zajmujesz" placeholder="np. Architektka" value={site.role.pl} maxLength={80} error={errors['role.pl']} onChange={(pl) => set({ role: { ...site.role, pl } })} />
        </div>
        <Field label="Dwa zdania na stronę główną" rows={3} value={site.lead.pl} maxLength={400} error={errors['lead.pl']} onChange={(pl) => set({ lead: { ...site.lead, pl } })} />
        <Field label="Dłuższy tekst o sobie" hint="Pusta linia zaczyna nowy akapit." rows={9} value={site.bio.pl} maxLength={4000} error={errors['bio.pl']} onChange={(pl) => set({ bio: { ...site.bio, pl } })} />
      </section>

      <section className={styles.section}>
        <h2>Twoje zdjęcie</h2>
        {site.portrait && (
          <div className={styles.portrait}>
            <Image src={site.portrait.src} width={site.portrait.width} height={site.portrait.height} alt="" sizes="200px" />
            <button type="button" className={styles.secondary} onClick={() => set({ portrait: null })}>
              Usuń zdjęcie
            </button>
          </div>
        )}
        <ImagePicker
          label={site.portrait ? 'Zmień zdjęcie' : 'Przeciągnij tu zdjęcie albo kliknij, żeby je wybrać'}
          hint="JPG lub PNG"
          onBusy={setUploading}
          onAdd={(portrait) => set({ portrait })}
        />
      </section>

      <section className={styles.section}>
        <h2>Kontakt</h2>
        <p>Puste pola nie pokażą się na stronie.</p>
        <div className={styles.columns}>
          <Field label="E-mail" type="email" value={site.email} error={errors.email} onChange={(email) => set({ email })} />
          <Field label="Telefon" type="tel" value={site.phone} maxLength={24} error={errors.phone} onChange={(phone) => set({ phone })} />
          <Field label="Miasto" value={site.city} maxLength={60} error={errors.city} onChange={(city) => set({ city })} />
          <Field label="Instagram" type="url" placeholder="https://" value={site.instagram} error={errors.instagram} onChange={(instagram) => set({ instagram })} />
          <Field label="LinkedIn" type="url" placeholder="https://" value={site.linkedin} error={errors.linkedin} onChange={(linkedin) => set({ linkedin })} />
          <Field label="Behance" type="url" placeholder="https://" value={site.behance} error={errors.behance} onChange={(behance) => set({ behance })} />
        </div>
      </section>

      <details className={styles.section}>
        <summary>Wersja angielska</summary>
        <p>Możesz to pominąć. Wtedy angielska strona pokaże polski tekst.</p>
        <Field label="Czym się zajmujesz, po angielsku" lang="en" value={site.role.en} maxLength={80} onChange={(en) => set({ role: { ...site.role, en } })} />
        <Field label="Dwa zdania po angielsku" lang="en" rows={3} value={site.lead.en} maxLength={400} onChange={(en) => set({ lead: { ...site.lead, en } })} />
        <Field label="Dłuższy tekst po angielsku" lang="en" rows={9} value={site.bio.en} maxLength={4000} onChange={(en) => set({ bio: { ...site.bio, en } })} />
      </details>

      <div className={styles.saveBar}>
        <p role="status">{message || (dirty ? 'Masz niezapisane zmiany' : '')}</p>
        <button type="submit" className={styles.primary} disabled={saving || uploading || !dirty}>
          {saving ? 'Zapisuję…' : 'Zapisz'}
        </button>
      </div>
    </form>
  );
}
