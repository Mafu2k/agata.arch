import { randomUUID } from 'node:crypto';
import { notFound, redirect } from 'next/navigation';
import { PanelShell } from '@/components/panel/PanelShell';
import { ProjectEditor } from '@/components/panel/ProjectEditor';
import { requireSession } from '@/lib/auth/session';
import type { Project } from '@/lib/content/schema';
import { readContent } from '@/lib/content/store';

export const metadata = { title: 'Projekt' };

const UUID = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/;

const emptyProject = (id: string): Project => ({
  id,
  slug: '',
  title: { pl: '', en: '' },
  place: '',
  year: String(new Date().getFullYear()),
  kind: 'dom',
  status: 'koncepcja',
  area: '',
  team: '',
  description: { pl: '', en: '' },
  images: [],
  coverId: '',
  model: null,
  color: '',
  visible: true,
  featured: true,
  updatedAt: '',
});

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ nowy?: string }> };

export default async function ProjectEditorPage({ params, searchParams }: Props) {
  await requireSession();
  const { id } = await params;
  if (id === 'nowy') redirect(`/panel/projekt/${randomUUID()}?nowy=1`);

  const saved = (await readContent()).projects.find((candidate) => candidate.id === id);
  const isNew = Boolean((await searchParams).nowy) && UUID.test(id);
  const project = saved ?? (isNew ? emptyProject(id) : undefined);
  if (!project) notFound();
  return (
    <PanelShell>
      <ProjectEditor initial={project} />
    </PanelShell>
  );
}
