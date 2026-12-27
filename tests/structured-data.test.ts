import { expect, it } from 'vitest';
import { seedContent } from '@/lib/content/seed';
import { projectData, siteData, toScript } from '@/lib/structured-data';

const base = new URL('https://agata.example');
const [project] = seedContent.projects;

it('opisuje projekt pełnymi adresami', () => {
  const [work, crumbs] = projectData(project, seedContent.site, 'en', base)['@graph'];
  expect(work.url).toBe(`https://agata.example/en/projects/${project.slug}`);
  expect(work.image).toHaveLength(project.images.length);
  expect(crumbs.itemListElement).toHaveLength(3);
});

it('pomija puste pola', () => {
  const [, person] = siteData(seedContent.site, 'pl', base)['@graph'];
  expect(person).not.toHaveProperty('address');
  expect(person).not.toHaveProperty('sameAs');
});

it('nie pozwala wyjść ze znacznika script', () => {
  expect(toScript({ name: '</script><script>alert(1)</script>' })).not.toContain('<');
});
