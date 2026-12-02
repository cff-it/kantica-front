import { z } from 'zod';

import { SECTION_TYPES } from './sections';

// Même règle que le back (`sections.*.number` : entier de 1 à 999, facultatif).
// Le champ vide donne `null` (voir `parseSectionNumber`), une saisie illisible
// reste du texte : le même message couvre tous les refus.
const SECTION_NUMBER_MESSAGE = 'Numéro de 1 à 999.';

const sectionNumberSchema = z
  .number({ error: SECTION_NUMBER_MESSAGE })
  .int(SECTION_NUMBER_MESSAGE)
  .min(1, SECTION_NUMBER_MESSAGE)
  .max(999, SECTION_NUMBER_MESSAGE)
  .nullable();

// Une section du formulaire. `section_id` (identifiant enregistré, null pour
// une section nouvelle) ne s'affiche pas : il accompagne la section pour que le
// PUT la mette à jour au lieu de la recréer (voir `getSectionsDefaults`).
// `section_id` et non `id` : React Hook Form réserve `id` à la clé de ses
// listes (`useFieldArray`). `number` est le numéro saisi (Couplet 1, 2, 3) : le
// back le garde tel quel, sans jamais le calculer ni le renuméroter, d'où un
// champ visible que l'admin corrige quand l'ordre ou le type change.
//
// `label` : libellé d'une strophe « autre » (KAN-97), mêmes règles que le back
// (obligatoire pour ce type, 50 caractères au plus) ; ignoré pour un couplet
// ou un refrain (il ne part pas, voir `toSectionsPayload`).
export const songSectionSchema = z
  .object({
    section_id: z.number().int().nullable(),
    type: z.enum(SECTION_TYPES),
    label: z.string(),
    number: sectionNumberSchema,
    // Même message que le back (`sections.*.text.required`).
    text: z.string().trim().min(1, 'Le texte de la strophe est obligatoire.'),
  })
  .superRefine((section, context) => {
    if (section.type !== 'autre') {
      return;
    }

    const label = section.label.trim();

    if (label === '') {
      context.addIssue({
        code: 'custom',
        path: ['label'],
        message: 'Le libellé d\'une strophe « Autre » est obligatoire.',
      });
    } else if (label.length > 50) {
      context.addIssue({
        code: 'custom',
        path: ['label'],
        message: 'Le libellé d\'une strophe ne peut pas dépasser 50 caractères.',
      });
    }
  });

// Message de la règle « au moins une section » du back (`sections.required` et
// `sections.min` de SongRequest, KAN-13).
const SECTIONS_REQUIRED_MESSAGE =
  'Un chant doit avoir au moins une strophe.';

// Liste ordonnée des sections : un cantique a au moins une section, à l'ajout
// comme à la modification (le back refuse une liste vide en 422 sur `sections`).
export const songSectionsSchema = z
  .array(songSectionSchema)
  .min(1, SECTIONS_REQUIRED_MESSAGE);

export type SongSectionInput = z.infer<typeof songSectionSchema>;

// Même règle que le back (`libretti.*.page` : entier de 1 à 9999). La saisie
// reste du texte dans le formulaire ; vide, le chant n'est pas dans ce livret
// (la ligne est retirée, voir `SongLibrettiField`).
const LIBRETTO_PAGE_MESSAGE = 'Page de 1 à 9999.';

const librettoPageSchema = z
  .string()
  .trim()
  .regex(/^\d{1,4}$/, LIBRETTO_PAGE_MESSAGE)
  .refine((page) => Number(page) >= 1, LIBRETTO_PAGE_MESSAGE);

// Page du chant dans un livret (KAN-96) : seuls les livrets où le chant a une
// page sont dans la liste.
export const songLibrettoSchema = z.object({
  libretto_id: z.number().int(),
  page: librettoPageSchema,
});

export type SongLibrettoInput = z.infer<typeof songLibrettoSchema>;

// La saisie d'une page est-elle valable ? Sert à poser la référence de focus
// du formulaire sur la première page refusée (voir `SongLibrettiField`).
export function isValidLibrettoPage(page: string): boolean {
  return librettoPageSchema.safeParse(page).success;
}

// Liens d'un chant (KAN-100), mêmes règles que `SongRequest` : 10 au plus,
// adresses https de 2000 caractères au plus, sans doublon.
export const LINKS_MAX = 10;

const LINK_URL_MESSAGE = 'Le lien doit être une adresse https (https://…).';

export const songLinksSchema = z
  .array(
    z.object({
      url: z
        .string()
        .trim()
        .min(1, 'L\'adresse du lien est obligatoire.')
        .max(2000, 'L\'adresse du lien ne peut pas dépasser 2000 caractères.')
        .regex(/^https:\/\/[^\s/$.?#][^\s]*$/i, LINK_URL_MESSAGE),
    }),
  )
  .max(LINKS_MAX, `Un chant ne peut pas avoir plus de ${LINKS_MAX} liens.`)
  .superRefine((links, context) => {
    const seen = new Set<string>();

    links.forEach(({ url }, index) => {
      const key = url.trim();

      if (seen.has(key)) {
        context.addIssue({
          code: 'custom',
          path: [index, 'url'],
          message: 'Ce lien est déjà dans la liste.',
        });
      }

      seen.add(key);
    });
  });

// Noms usuels d'un chant (KAN-98, décision du cadrage) : 10 au plus, 255
// caractères chacun, comme `SongRequest`.
export const ALIASES_MAX = 10;
export const ALIAS_MAX_LENGTH = 255;

// SongRequest : titre obligatoire (255 caractères au plus), auteur (255) et
// référence (50) facultatifs, puis au moins une section. Un champ facultatif
// vide reste une chaîne vide dans le formulaire et part en `null` (voir
// `toSongInput`). L'unicité de la référence se juge côté back : le 422 est posé
// sous le champ.
// Maquette 03-Repertoire-et-voix, « Édition cantique ». Les catégories (KAN-95)
// sont des identifiants de catégories existantes, plusieurs possibles.
export const songFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Le titre est obligatoire.')
    .max(255, 'Titre trop long (255 caractères au plus).'),
  author: z.string().trim().max(255, 'Texte trop long (255 caractères au plus).'),
  reference: z
    .string()
    .trim()
    .max(50, 'Cote trop longue (50 caractères au plus).'),
  // Noms usuels (KAN-98) : le champ à étiquettes n'en ajoute que des valables
  // (non vides, 255 caractères, sans doublon, 10 au plus) ; la borne reste
  // ici en filet.
  aliases: z
    .array(z.string())
    .max(
      ALIASES_MAX,
      `Un chant ne peut pas avoir plus de ${ALIASES_MAX} noms usuels.`,
    ),
  category_ids: z.array(z.number()),
  libretti: z.array(songLibrettoSchema),
  // Messe chantée (KAN-99), une au plus.
  mass_setting_id: z.number().nullable(),
  // Liens (KAN-100).
  links: songLinksSchema,
  sections: songSectionsSchema,
});

export type SongFormInput = z.infer<typeof songFormSchema>;

// Une catégorie (KAN-95), mêmes règles que `SongCategoryRequest` : nom
// obligatoire de 50 caractères au plus (l'unicité dans la famille se juge côté
// back, 422 sous le champ), couleur au format `#rrggbb` (le sélecteur natif
// n'en donne pas d'autre), famille administrable (un temps liturgique ne se
// crée pas).
export const songCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Le nom de la catégorie est obligatoire.')
    .max(50, 'Le nom de la catégorie ne peut pas dépasser 50 caractères.'),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, 'La couleur doit être au format #rrggbb.'),
  family: z.enum(['ordinary', 'theme']),
});

export type SongCategoryFormInput = z.infer<typeof songCategorySchema>;

// Un livret (KAN-96), mêmes règles que `LibrettoRequest` : nom obligatoire de
// 50 caractères au plus (l'unicité se juge côté back, 422 sous le champ),
// couleur de la couverture au format `#rrggbb`.
export const librettoSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Le nom du livret est obligatoire.')
    .max(50, 'Le nom du livret ne peut pas dépasser 50 caractères.'),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, 'La couleur doit être au format #rrggbb.'),
});

export type LibrettoFormInput = z.infer<typeof librettoSchema>;

// Une messe chantée (KAN-99), mêmes règles que `MassSettingRequest` : nom
// obligatoire de 100 caractères au plus (l'unicité se juge côté back, 422 sous
// le champ), compositeur facultatif de 255 caractères au plus.
export const massSettingSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Le nom de la messe chantée est obligatoire.')
    .max(100, 'Le nom de la messe chantée ne peut pas dépasser 100 caractères.'),
  composer: z
    .string()
    .trim()
    .max(255, 'Le compositeur ne peut pas dépasser 255 caractères.'),
});

export type MassSettingFormInput = z.infer<typeof massSettingSchema>;
