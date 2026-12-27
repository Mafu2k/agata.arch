import { getPublicContent } from '@/lib/content/read';
import { dictionary, type Locale } from '@/lib/i18n';
import { Catalogue } from './Catalogue';
import { Contact } from './Contact';
import { PageCut } from './PageCut';
import styles from './Page.module.css';

export async function ProjectsPage({ locale }: { locale: Locale }) {
  const { site, projects } = await getPublicContent();
  const t = dictionary[locale];
  return (
    <PageCut>
      <h1 className={styles.title}>{t.projects}</h1>
      {projects.length ? <Catalogue projects={projects} locale={locale} /> : <p className={styles.note}>{t.empty}</p>}
      <Contact site={site} locale={locale} />
    </PageCut>
  );
}
