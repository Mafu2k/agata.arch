import { z } from 'zod';
import { kinds, statuses, type Kind, type Status } from '../i18n';
import { isPassable } from '../opening';

z.config(z.locales.pl());

const text = (max: number) => z.string().trim().max(max);
const localized = (max: number) => z.object({ pl: text(max), en: text(max) });
const optionalLocalized = (max: number) => localized(max).default({ pl: '', en: '' });
const hexColor = z.string().regex(/^#[0-9a-f]{6}$/i);

const webUrl = z.union([
  z.literal(''),
  z.url({ protocol: /^https$/, error: 'Adres musi zaczynać się od https://' }).max(300),
]);

const imageSource = z
  .string()
  .max(500)
  .regex(
    /^(\/przyklad\/[\w-]+\.webp|\/media\/[\w-]+\.webp|https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/[\w./-]+)$/i,
  );

const point = z.tuple([z.number().min(0).max(1), z.number().min(0).max(1)]);
const openingSchema = z
  .tuple([point, point, point, point])
  .refine(isPassable, 'Zaznacz okno albo drzwi trochę większe');

export const imageSchema = z.object({
  id: z.string().regex(/^[\w-]{4,64}$/),
  src: imageSource,
  width: z.int().min(1).max(20000),
  height: z.int().min(1).max(20000),
  color: hexColor,
  alt: localized(240),
  drawing: z.boolean(),
  opening: openingSchema.nullable().default(null),
});

const sideSchema = z.object({
  drawing: imageSchema.nullable(),
  photoId: z.string().max(64),
  facade: openingSchema.nullable(),
});

const modelSchema = z.object({
  plan: imageSchema,
  sides: z.tuple([sideSchema, sideSchema, sideSchema, sideSchema]),
});

export const projectSchema = z.object({
  id: z.string().regex(/^[\w-]{4,64}$/),
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(80),
  title: z.object({
    pl: text(80).min(1, 'Wpisz tytuł projektu'),
    en: text(80),
  }),
  place: text(80),
  year: z.string().regex(/^(\d{4})?$/, 'Rok to cztery cyfry, np. 2026'),
  kind: z.enum(Object.keys(kinds) as [Kind, ...Kind[]]),
  status: z.enum(Object.keys(statuses) as [Status, ...Status[]]),
  area: text(40),
  team: text(200),
  description: localized(4000),
  images: z.array(imageSchema).max(60, 'Projekt może mieć najwyżej 60 zdjęć'),
  coverId: z.string().max(64),
  model: modelSchema.nullable().default(null),
  color: z.union([z.literal(''), hexColor]),
  visible: z.boolean(),
  featured: z.boolean(),
  updatedAt: z.string().max(40),
});

export const siteSchema = z.object({
  name: text(60).min(1, 'Wpisz nazwę strony'),
  role: localized(80),
  headline: localized(90).default({ pl: 'Architektura, do której można wejść', en: 'Architecture you can walk into' }),
  lead: localized(400),
  bio: localized(4000),
  experience: optionalLocalized(2000),
  education: optionalLocalized(2000),
  awards: optionalLocalized(2000),
  software: text(400).default(''),
  portrait: imageSchema.nullable(),
  email: z.union([z.literal(''), z.email('Sprawdź adres e-mail')]),
  phone: z.string().trim().max(24).regex(/^[+\d\s()-]*$/, 'Telefon może zawierać tylko cyfry, spacje i +'),
  city: text(60),
  instagram: webUrl,
  linkedin: webUrl,
  behance: webUrl,
});

export const contentSchema = z.object({
  savedAt: z.string(),
  note: z.string().max(200),
  site: siteSchema,
  projects: z.array(projectSchema).max(300),
});

export type ProjectImage = z.infer<typeof imageSchema>;
export type Model = z.infer<typeof modelSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Site = z.infer<typeof siteSchema>;
export type Content = z.infer<typeof contentSchema>;
