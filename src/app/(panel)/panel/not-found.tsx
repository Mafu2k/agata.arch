import Link from 'next/link';
import { PanelShell } from '@/components/panel/PanelShell';

export default function PanelNotFound() {
  return (
    <PanelShell>
      <h1>Nie ma takiego projektu</h1>
      <p>
        Mógł zostać usunięty. <Link href="/panel">Wróć do listy projektów</Link>
      </p>
    </PanelShell>
  );
}
