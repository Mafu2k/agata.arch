import { History } from '@/components/panel/History';
import { PanelShell } from '@/components/panel/PanelShell';
import { requireSession } from '@/lib/auth/session';
import { listVersions, readVersion } from '@/lib/content/store';

export const metadata = { title: 'Historia zmian' };

const dateFormat = new Intl.DateTimeFormat('pl-PL', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Warsaw' });

export default async function HistoryPage() {
  await requireSession();
  const versions = await Promise.all(
    (await listVersions()).map(async ({ id, savedAt }) => ({
      id,
      date: dateFormat.format(new Date(savedAt)),
      note: (await readVersion(id).catch(() => null))?.note ?? 'Nie da się odczytać tej wersji',
    })),
  );
  return (
    <PanelShell>
      <History versions={versions} />
    </PanelShell>
  );
}
