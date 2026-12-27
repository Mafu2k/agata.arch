import type { Metadata } from 'next';
import { fontClasses } from '@/app/fonts';
import '@/app/globals.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { default: 'Panel', template: '%s, panel' },
  robots: { index: false, follow: false },
};

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl" className={fontClasses}>
      <body>{children}</body>
    </html>
  );
}
