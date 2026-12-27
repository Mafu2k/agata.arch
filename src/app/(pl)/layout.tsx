import type { Viewport } from 'next';
import { SiteShell } from '@/components/site/SiteShell';
import { getPublicContent } from '@/lib/content/read';
import { layoutMetadata } from '@/lib/metadata';
import { fontClasses } from '@/app/fonts';
import '@/app/globals.css';

export const generateMetadata = () => layoutMetadata('pl');
export const viewport: Viewport = { themeColor: '#0c0d0c', colorScheme: 'dark' };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const { site } = await getPublicContent();
  return (
    <html lang="pl" className={fontClasses} data-theme="noc">
      <body>
        <SiteShell site={site} locale="pl">
          {children}
        </SiteShell>
      </body>
    </html>
  );
}
