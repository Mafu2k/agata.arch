export type Locale = 'pl' | 'en';
export type Localized = { pl: string; en: string };

export const pick = (text: Localized, locale: Locale) => text[locale].trim() || text.pl;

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
    nextProject: 'Następny projekt',
    cutTo: 'Przetnij do projektu',
    scale: 'Skala',
    scaleHint: 'Wielkość miniatur',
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
    missingTitle: 'Tej strony nie ma w dokumentacji',
    missingText: 'Adres mógł się zmienić albo projekt został ukryty.',
  },
  en: {
    projects: 'Projects',
    about: 'About',
    switchTo: 'Polski',
    skip: 'Skip to content',
    menu: 'Main menu',
    allProjects: 'All projects',
    nextProject: 'Next project',
    cutTo: 'Cut to project',
    scale: 'Scale',
    scaleHint: 'Thumbnail size',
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
    missingTitle: 'This sheet is not in the set',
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
