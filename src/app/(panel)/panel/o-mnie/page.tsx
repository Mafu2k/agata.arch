import { PanelShell } from '@/components/panel/PanelShell';
import { SiteEditor } from '@/components/panel/SiteEditor';
import { requireSession } from '@/lib/auth/session';
import { readContent } from '@/lib/content/store';

export const metadata = { title: 'O mnie' };

export default async function SiteEditorPage() {
  await requireSession();
  const { site } = await readContent();
  return (
    <PanelShell>
      <SiteEditor initial={site} />
    </PanelShell>
  );
}
