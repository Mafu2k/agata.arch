export type Locale = 'pl' | 'en';
export type Localized = { pl: string; en: string };

export const pick = (text: Localized, locale: Locale) => text[locale].trim() || text.pl;

const HANGING = /(?<=^|[\s(„])([aiouwz]|do|na|od|po|za|ze|we)\s+/gi;

export const typeset = (text: string) => text.replace(HANGING, '$1\u00a0');

export const routes = {
  pl: { home: '/', projects: '/projekty', about: '/o-mnie' },
  en: { home: '/en', projects: '/en/projects', about: '/en/about' },
} as const;

export const projectPath = (locale: Locale, slug: string) => `${routes[locale].projects}/${slug}`;

export const dictionary = {
  pl: {
    projects: 'Projekty',
    about: 'O mnie',
    switchTo: 'English',
    skip: 'Przejdź do treści',
    menu: 'Główne menu',
    allProjects: 'Wszystkie projekty',
    projectsTitle: 'Projekty architektoniczne',
    nextProject: 'Następny projekt',
    enter: 'Wejdź do środka',
    seeProject: 'Zobacz projekt',
    sample: 'przykład',
    drawings: 'Rzut i elewacje',
    turnPlan: 'Obróć rzut',
    turnOnlyHint: 'Przeciągnij, żeby obrócić.',
    turnHint: 'Przeciągnij, żeby obrócić. Strona, która ma zdjęcie, zamieni się w nie.',
    backToPlan: 'Rzut',
    sides: ['Z przodu', 'Z prawej', 'Z tyłu', 'Z lewej'],
    experience: 'Doświadczenie',
    education: 'Wykształcenie',
    awards: 'Konkursy i nagrody',
    software: 'Programy',
    everything: 'Wszystkie',
    filter: 'Rodzaj projektu',
    place: 'Miejsce',
    year: 'Rok',
    kind: 'Rodzaj',
    status: 'Status',
    area: 'Powierzchnia',
    team: 'Zespół',
    openImage: 'Powiększ zdjęcie',
    close: 'Zamknij',
    previous: 'Poprzednie',
    next: 'Następne',
    contact: 'Kontakt',
    write: 'Napisz do mnie',
    phone: 'Telefon',
    empty: 'Projekty pojawią się tu wkrótce.',
    missingTitle: 'Za tymi drzwiami nic nie ma',
    missingText: 'Adres mógł się zmienić albo projekt został ukryty.',
  },
  en: {
    projects: 'Projects',
    about: 'About',
    switchTo: 'Polski',
    skip: 'Skip to content',
    menu: 'Main menu',
    allProjects: 'All projects',
    projectsTitle: 'Architecture projects',
    nextProject: 'Next project',
    enter: 'Step inside',
    seeProject: 'See project',
    sample: 'sample',
    drawings: 'Plan and elevations',
    turnPlan: 'Turn the plan',
    turnOnlyHint: 'Drag to turn it.',
    turnHint: 'Drag to turn it. A side that has a photo turns into it.',
    backToPlan: 'Plan',
    sides: ['Front', 'Right', 'Back', 'Left'],
    experience: 'Experience',
    education: 'Education',
    awards: 'Competitions and awards',
    software: 'Software',
    everything: 'All',
    filter: 'Project type',
    place: 'Place',
    year: 'Year',
    kind: 'Type',
    status: 'Status',
    area: 'Area',
    team: 'Team',
    openImage: 'Enlarge image',
    close: 'Close',
    previous: 'Previous',
    next: 'Next',
    contact: 'Contact',
    write: 'Write to me',
    phone: 'Phone',
    empty: 'Projects will appear here soon.',
    missingTitle: 'There is nothing behind this door',
    missingText: 'The address may have changed or the project is hidden.',
  },
} as const;

export const kinds = {
  dom: { pl: 'Dom', en: 'House' },
  mieszkalny: { pl: 'Budynek mieszkalny', en: 'Housing' },
  publiczny: { pl: 'Budynek publiczny', en: 'Public building' },
  wnetrze: { pl: 'Wnętrze', en: 'Interior' },
  krajobraz: { pl: 'Krajobraz i mała architektura', en: 'Landscape' },
  inny: { pl: 'Inny', en: 'Other' },
} as const satisfies Record<string, Localized>;

export const statuses = {
  koncepcja: { pl: 'Koncepcja', en: 'Concept' },
  konkurs: { pl: 'Konkurs', en: 'Competition' },
  studia: { pl: 'Praca studencka', en: 'Student work' },
  budowa: { pl: 'W budowie', en: 'Under construction' },
  gotowe: { pl: 'Zrealizowany', en: 'Built' },
} as const satisfies Record<string, Localized>;

export type Kind = keyof typeof kinds;
export type Status = keyof typeof statuses;
