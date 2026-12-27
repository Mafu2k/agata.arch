import { getPublicContent } from '@/lib/content/read';
import { dictionary, type Locale } from '@/lib/i18n';
import { Catalogue } from './Catalogue';
import { Contact } from './Contact';
import { PageFrame } from './PageFrame';
import styles from './Page.module.css';

export async function ProjectsPage({ locale }: { locale: Locale }) {
  const { site, projects } = await getPublicContent();
  const t = dictionary[locale];
  return (
    <PageFrame>
      <div className={styles.head}>
        <h1>{t.projects}</h1>
        {!projects.length && <p>{t.empty}</p>}
      </div>
      {projects.length > 0 && <Catalogue projects={projects} locale={locale} />}
      <Contact site={site} locale={locale} />
    </PageFrame>
  );
}
