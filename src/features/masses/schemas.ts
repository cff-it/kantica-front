import { z } from 'zod';

// Heure d'une messe (KAN-106), comme MassRequest : « HH:MM », de 00:00 à
// 23:59 ; vide, la messe n'a pas d'heure.
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export const massTimeSchema = z
  .string()
  .refine(
    (value) => value === '' || TIME_PATTERN.test(value),
    "L'heure doit être au format HH:MM (de 00:00 à 23:59).",
  );

// Formulaire « Nouvelle messe » (KAN-21), calqué sur MassRequest : date, nom
// liturgique et cycle, tous obligatoires ; heure facultative et « Messe
// dominicale » (KAN-106). Les bornes de la date (2000 à 2100) sont jugées par
// le back, qui répond 422 sous le champ.
export const massSchema = z.object({
  date: z.string().min(1, 'La date est obligatoire.'),
  time: massTimeSchema,
  is_sunday_mass: z.boolean(),
  liturgical_name: z
    .string()
    .trim()
    .min(1, 'Le nom liturgique est obligatoire.')
    .max(255, 'Le nom liturgique ne doit pas dépasser 255 caractères.'),
  prayer_cycle: z.enum(['A', 'B', 'C'], { error: 'Le cycle est obligatoire.' }),
});

export type MassFormInput = z.infer<typeof massSchema>;

// Heure habituelle des messes (KAN-106, « Réglages des messes ») : vide, la
// chorale n'en a pas.
export const choirSettingsSchema = z.object({
  mass_time: massTimeSchema,
});

// Calendrier des lectures du jour (KAN-109), un de ceux de l'AELF.
export const aelfZoneSchema = z.object({
  aelf_zone: z.enum([
    'afrique',
    'belgique',
    'canada',
    'france',
    'luxembourg',
    'monaco',
    'romain',
    'suisse',
  ]),
});

export type AelfZoneFormInput = z.infer<typeof aelfZoneSchema>;

export type ChoirSettingsFormInput = z.infer<typeof choirSettingsSchema>;

// Clé de comparaison d'un libellé : sans casse ni accents, comme le back
// (« Évangile » et « evangile » sont le même libellé).
export function getElementLabelKey(label: string): string {
  return label
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

// Élément de la structure des messes (KAN-107), calqué sur
// `UpdateMassStructureRequest` : `element_id` porte l'identifiant (`id` est
// réservé par `useFieldArray`), `category_id` la valeur de la liste ('' pour
// aucune catégorie).
export const massStructureElementSchema = z.object({
  element_id: z.number().nullable(),
  label: z
    .string()
    .trim()
    .min(1, 'Le libellé est obligatoire.')
    .max(100, 'Le libellé ne peut pas dépasser 100 caractères.'),
  kind: z.enum(['chant', 'lecture', 'priere', 'annonce', 'antienne', 'autre']),
  category_id: z.string(),
  sunday_only: z.boolean(),
  allows_song: z.boolean(),
  allows_text: z.boolean(),
  // Lecture du jour reçue de l'AELF (KAN-109) : '' pour aucune.
  reading: z.enum(['', 'lecture_1', 'psaume', 'lecture_2', 'acclamation', 'evangile']),
});

// Nombre d'éléments de la structure au plus, comme `UpdateMassStructureRequest`
// du back : le schéma et le bouton « Ajouter un élément » le lisent tous deux.
export const MASS_STRUCTURE_MAX_ELEMENTS = 50;

// La structure : 1 à 50 éléments, libellés distincts sans casse ni accents (le
// back refuse le second avec le même message) ; une lecture du jour reçue une
// fois au plus (KAN-109).
export const massStructureSchema = z.object({
  elements: z
    .array(massStructureElementSchema)
    .min(1, 'La structure doit avoir au moins un élément.')
    .max(
      MASS_STRUCTURE_MAX_ELEMENTS,
      `La structure ne peut pas dépasser ${MASS_STRUCTURE_MAX_ELEMENTS} éléments.`,
    )
    .superRefine((elements, context) => {
      const seen = new Set<string>();
      const readings = new Set<string>();

      elements.forEach((element, index) => {
        const key = getElementLabelKey(element.label);

        if (key !== '' && seen.has(key)) {
          context.addIssue({
            code: 'custom',
            path: [index, 'label'],
            message: 'Ce libellé est déjà dans la structure.',
          });
        }

        seen.add(key);

        if (element.reading !== '' && readings.has(element.reading)) {
          context.addIssue({
            code: 'custom',
            path: [index, 'reading'],
            message: 'Cette lecture est déjà reçue par un autre élément.',
          });
        }

        readings.add(element.reading);
      });
    }),
});

export type MassStructureFormInput = z.infer<typeof massStructureSchema>;
export type MassStructureElementFormInput = z.infer<
  typeof massStructureElementSchema
>;
