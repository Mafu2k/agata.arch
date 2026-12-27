import { isSample } from './project';
import type { Content, Project, ProjectImage, Site } from './schema';
import { seedContent } from './seed';

const FORMER_EMAIL = 'kontakt@example.com';
const FORMER_LEAD = {
  pl: 'Projektuję domy i budynki publiczne. Pracę zaczynam od przekroju, bo widać na nim, czy budynek działa.',
  en: 'I design houses and public buildings. I start with the section, because it shows whether a building works.',
};
const FORMER_BIO = {
  pl: 'To jest miejsce na kilka zdań o sobie: skąd jesteś, co skończyłaś, przy czym pracujesz i czego szukasz.\n\nTen tekst zmienisz w panelu, w zakładce „O mnie”.',
  en: 'This is the place for a few sentences about you.',
};

type Localized = Site['lead'];

const replaceFormer = (stored: Localized, former: Localized, current: Localized): Localized => ({
  pl: stored.pl === former.pl ? current.pl : stored.pl,
  en: stored.en === former.en ? current.en : stored.en,
});

function withCurrentSite(site: Site): Site {
  const current = seedContent.site;
  return {
    ...site,
    email: site.email === FORMER_EMAIL ? current.email : site.email,
    lead: replaceFormer(site.lead, FORMER_LEAD, current.lead),
    bio: replaceFormer(site.bio, FORMER_BIO, current.bio),
  };
}

const currentIds = new Set(seedContent.projects.map(({ id }) => id));
const isOwnImage = ({ src }: ProjectImage) => !src.startsWith('/przyklad/');
const isFormerSample = (project: Project) => isSample(project) && !currentIds.has(project.id);

const withoutFormerImages = (project: Project): Project =>
  isFormerSample(project) ? { ...project, images: project.images.filter(isOwnImage) } : project;

function withCurrentSamples(projects: Project[]) {
  const isOutdated = (project: Project) => isFormerSample(project) && !project.images.some(isOwnImage);
  const kept = projects.filter((project) => !isOutdated(project)).map(withoutFormerImages);
  if (kept.length === projects.length) return kept;
  return [...kept.filter(({ id }) => !currentIds.has(id)), ...seedContent.projects];
}

export const withCurrentDefaults = (content: Content): Content => ({
  ...content,
  site: withCurrentSite(content.site),
  projects: withCurrentSamples(content.projects),
});
