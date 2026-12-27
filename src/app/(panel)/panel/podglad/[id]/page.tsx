import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProjectPage } from '@/components/site/ProjectPage';
import styles from '@/components/panel/Panel.module.css';
import { requireSession } from '@/lib/auth/session';
import { readContent } from '@/lib/content/store';

export const metadata = { title: 'Podgląd' };

export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSession();
  const { id } = await params;
  const { site, projects } = await readContent();
  const project = projects.find((candidate) => candidate.id === id);
  if (!project) notFound();
  return (
    <>
      <p className={styles.previewBar}>
        <span>Podgląd widoczny tylko dla Ciebie</span>
        <Link href={`/panel/projekt/${id}`}>Wróć do edycji</Link>
      </p>
      <main>
        <ProjectPage project={project} next={null} site={site} locale="pl" />
      </main>
    </>
  );
}
