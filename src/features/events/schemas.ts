import { z } from 'zod';

import { parseCoordinates } from './coordinates';

// Formulaire d'un événement (KAN-117) : la date et l'heure de début, puis de
// fin, viennent de champs natifs et sont jointes à l'envoi (`toEventInput`).
// Le front contrôle la présence et l'ordre visible ; le back valide le reste,
// son erreur s'affiche sous le champ. `manager_is_default` : à la création,
// responsable laissé au créateur (le back le pose lui-même).
export const eventFormSchema = z
  .object({
    event_type_id: z.number().int().positive('Type requis'),
    name: z
      .string()
      .trim()
      .min(1, 'Intitulé requis')
      .max(255, 'Intitulé trop long (255 caractères au plus)'),
    date: z.string().min(1, 'Date requise'),
    time: z.string().min(1, 'Heure requise'),
    end_date: z.string(),
    end_time: z.string(),
    place_id: z.number().int().positive().nullable(),
    manager: z
      .object({
        id: z.number(),
        uuid: z.string(),
        first_name: z.string().nullable(),
        // Nullable : un compte en attente peut ne pas avoir de nom (le choix
        // du responsable l'accepte, comme le back).
        last_name: z.string().nullable(),
      })
      .nullable(),
    manager_is_default: z.boolean(),
  })
  .superRefine((values, context) => {
    // Une date de fin sans heure ne dit pas quand l'événement finit ; une
    // heure seule vaut pour le jour du début.
    if (values.end_date !== '' && values.end_time === '') {
      context.addIssue({
        code: 'custom',
        path: ['end_time'],
        message: 'Heure de fin requise',
      });
    }
  });
export type EventFormInput = z.infer<typeof eventFormSchema>;

// Fenêtre d'un lieu (KAN-117) : nom, adresse et coordonnées GPS facultatives,
// collées depuis une carte (« -18.9137, 47.5361 »).
export const placeFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Nom requis')
    .max(100, 'Nom trop long (100 caractères au plus)'),
  address: z
    .string()
    .trim()
    .max(255, 'Adresse trop longue (255 caractères au plus)'),
  coordinates: z
    .string()
    .trim()
    .refine((value) => value === '' || parseCoordinates(value) !== null, {
      message:
        'Collez la latitude puis la longitude, séparées par une virgule (ex. -18.9137, 47.5361).',
    }),
});
export type PlaceFormInput = z.infer<typeof placeFormSchema>;

// Nom d'un type comparé sans casse ni accents, comme le back.
function getTypeNameKey(name: string): string {
  return name
    .trim()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase();
}

// Un type des « Réglages des événements » (KAN-117). `type_id` (et non `id`,
// réservé par `useFieldArray`) : absent pour un type ajouté. `code` : la
// répétition (`repetition`) ne se masque pas.
const eventTypeFormSchema = z.object({
  type_id: z.number().int().positive().optional(),
  code: z.string().nullable(),
  name: z
    .string()
    .trim()
    .min(1, 'Nom requis')
    .max(50, 'Nom trop long (50 caractères au plus)'),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Couleur invalide'),
  hidden: z.boolean(),
});

export const EVENT_TYPES_MAX = 50;

export const eventTypesFormSchema = z.object({
  types: z
    .array(eventTypeFormSchema)
    .min(1, 'Il faut au moins un type.')
    .max(EVENT_TYPES_MAX, `${EVENT_TYPES_MAX} types au plus.`)
    .superRefine((types, context) => {
      const seen = new Set<string>();

      types.forEach((type, index) => {
        const key = getTypeNameKey(type.name);

        if (key !== '' && seen.has(key)) {
          context.addIssue({
            code: 'custom',
            path: [index, 'name'],
            message: 'Ce nom est déjà dans la liste.',
          });
        }

        seen.add(key);
      });
    }),
});
export type EventTypesFormInput = z.infer<typeof eventTypesFormSchema>;
export type EventTypeFormInput = z.infer<typeof eventTypeFormSchema>;
