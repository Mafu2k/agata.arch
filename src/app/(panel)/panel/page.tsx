import { PanelShell } from '@/components/panel/PanelShell';
import { ProjectList } from '@/components/panel/ProjectList';
import { requireSession } from '@/lib/auth/session';
import { readContent } from '@/lib/content/store';

export const metadata = { title: 'Projekty' };

export default async function PanelPage() {
  await requireSession();
  const { projects } = await readContent();
  return (
    <PanelShell>
      <ProjectList projects={projects} />
    </PanelShell>
  );
}
