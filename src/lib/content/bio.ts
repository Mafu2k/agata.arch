import type { Site } from './schema';

export const hasOwnBio = (site: Site) => Boolean(site.bio.pl);
