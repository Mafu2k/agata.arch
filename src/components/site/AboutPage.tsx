import { coverOf } from '@/lib/content/project';
import { getPublicContent } from '@/lib/content/read';
import { dictionary, pick, typeset, type Locale } from '@/lib/i18n';
import { Contact } from './Contact';
import { CoverImage } from './CoverImage';
import { PageFrame } from './PageFrame';
import { Paragraphs } from './Paragraphs';
import styles from './AboutPage.module.css';

const linesOf = (text: string) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

export async function AboutPage({ locale }: { locale: Locale }) {
  const { site, projects } = await getPublicContent();
  const t = dictionary[locale];
  const [opening, ...rest] = (pick(site.bio, locale) || pick(site.lead, locale)).split(/\n\s*\n/);
  const interior = projects.find(({ kind }) => kind === 'wnetrze') ?? projects[0];
  const picture = site.portrait ?? (interior && coverOf(interior));
  const lists = [
    { name: t.experience, lines: linesOf(pick(site.experience, locale)) },
    { name: t.education, lines: linesOf(pick(site.education, locale)) },
    { name: t.awards, lines: linesOf(pick(site.awards, locale)) },
    { name: t.software, lines: linesOf(site.software.replaceAll(',', '\n')) },
  ].filter(({ lines }) => lines.length);

  return (
    <PageFrame>
      <div className={styles.about}>
        <div className={styles.words}>
          <h1>{pick(site.role, locale)}</h1>
          <p className={styles.lead}>{typeset(opening.trim())}</p>
          {rest.length > 0 && (
            <div className={styles.prose}>
              <Paragraphs text={rest.join('\n\n')} />
            </div>
          )}
        </div>
        {picture && (
          <CoverImage
            image={picture}
            alt={pick(picture.alt, locale) || site.name}
            className={styles.picture}
            sizes="(max-width: 50rem) 160vw, 90vw"
            priority
          />
        )}
      </div>

      {lists.length > 0 && (
        <div className={styles.lists}>
          {lists.map(({ name, lines }) => (
            <section key={name}>
              <h2>{name}</h2>
              <ul>
                {lines.map((line, order) => (
                  <li key={order}>{line}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
      <Contact site={site} locale={locale} />
    </PageFrame>
  );
}
