import type { Metadata } from 'next';
import { NotFound } from '@/components/site/NotFound';
import { fontClasses } from './fonts';
import './globals.css';

export const metadata: Metadata = { title: '404' };

export default function GlobalNotFound() {
  return (
    <html lang="pl" className={fontClasses} data-theme="noc">
      <body>
        <main>
          <NotFound locale="pl" />
        </main>
      </body>
    </html>
  );
}
