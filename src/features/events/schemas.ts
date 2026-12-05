import { z } from 'zod';

import { formatAriary, parseAriary } from '@/lib/ariary';
import { toChoirDateInput } from '@/lib/choir-time';

import { parseCoordinates } from './coordinates';

// Montant en ariary d'une cotisation ou d'un paiement (KAN-120) : de 1 à
// 10 000 000, comme le back. Commentaire d'un paiement : 500 caractères.
export const DUES_AMOUNT_MAX = 10_000_000;
export const DUES_COMMENT_MAX = 500;

const AMOUNT_FORMAT_MESSAGE =
  'Saisissez un montant en ariary, sans virgule (ex. 10 000).';

// Message d'un montant saisi (« 10 000 ») hors des bornes, ou `null` : `what`
// nomme le montant (« La cotisation », « Le montant »).
function getAmountIssue(value: string, what: string): string | null {
  const amount = parseAriary(value);

  if (amount === null) {
    return AMOUNT_FORMAT_MESSAGE;
  }

  if (amount < 1) {
    return `${what} doit être d'au moins ${formatAriary(1)}.`;
  }

  return amount > DUES_AMOUNT_MAX
    ? `${what} ne peut pas dépasser ${formatAriary(DUES_AMOUNT_MAX)}.`
    : null;
}

// Formulaire d'un événement (KAN-117) : la date et l'heure de début, puis de
// fin, viennent de champs natifs et sont jointes à l'envoi (`toEventInput`).
// Le front contrôle la présence et l'ordre visible ; le back valide le reste,
// son erreur s'affiche sous le champ. `manager_is_default` : à la création,
// responsable laissé au créateur (le back le pose lui-même). Inscriptions
// (KAN-119) : ouverture et clôture facultatives, chacune en date et heure.
// Cotisation (KAN-120) : montant par personne facultatif, saisi en texte
// (« 10 000 »), lu seulement quand l'événement prend des inscriptions.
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
    subscriptions_enabled: z.boolean(),
    open_date: z.string(),
    open_time: z.string(),
    close_date: z.string(),
    close_time: z.string(),
    dues_amount: z.string(),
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

    if (!values.subscriptions_enabled) {
      return;
    }

    // Ouverture et clôture des inscriptions : la date et l'heure vont ensemble
    // (vides toutes les deux : tout de suite, ou au début de l'événement).
    for (const prefix of ['open', 'close'] as const) {
      const date = values[`${prefix}_date`];
      const time = values[`${prefix}_time`];

      if (date !== '' && time === '') {
        context.addIssue({
          code: 'custom',
          path: [`${prefix}_time`],
          message: 'Heure requise',
        });
      }

      if (date === '' && time !== '') {
        context.addIssue({
          code: 'custom',
          path: [`${prefix}_date`],
          message: 'Date requise',
        });
      }
    }

    // Inscriptions décochées : le champ est masqué et la cotisation ne part
    // pas, une saisie invalide n'y bloque pas l'envoi.
    const duesIssue =
      !values.subscriptions_enabled || values.dues_amount.trim() === ''
        ? null
        : getAmountIssue(values.dues_amount, 'La cotisation');

    if (duesIssue) {
      context.addIssue({
        code: 'custom',
        path: ['dues_amount'],
        message: duesIssue,
      });
    }
  });
export type EventFormInput = z.infer<typeof eventFormSchema>;

// « Enregistrer un paiement » (KAN-120) : montant (au plus le reste à payer de
// la personne, que le back contrôle de nouveau), jour du paiement (jamais
// après aujourd'hui, à l'heure de la chorale) et commentaire facultatif. Le
// montant saisi (« 10 000 ») sort de la validation en nombre : l'envoi n'a
// jamais de valeur de repli (revue de la PR).
export function createDuesPaymentSchema(remaining: number) {
  return z.object({
    amount: z.string().transform((value, context) => {
      const amount = parseAriary(value);
      const issue =
        value.trim() === ''
          ? 'Montant requis'
          : getAmountIssue(value, 'Le montant');

      if (issue !== null || amount === null) {
        context.addIssue({
          code: 'custom',
          message: issue ?? AMOUNT_FORMAT_MESSAGE,
        });

        return z.NEVER;
      }

      if (amount > remaining) {
        context.addIssue({
          code: 'custom',
          message: `Le paiement dépasse le reste à payer (${formatAriary(remaining)}).`,
        });

        return z.NEVER;
      }

      return amount;
    }),
    paid_on: z
      .string()
      .min(1, 'Date requise')
      .refine(
        (value) => value <= toChoirDateInput(),
        'La date du paiement ne peut pas être dans le futur.',
      ),
    comment: z
      .string()
      .trim()
      .max(
        DUES_COMMENT_MAX,
        `Commentaire trop long (${DUES_COMMENT_MAX} caractères au plus)`,
      ),
  });
}
// Saisie du formulaire (montant en texte), puis valeurs validées (montant en
// nombre), que reçoit l'envoi.
export type DuesPaymentFormInput = z.input<
  ReturnType<typeof createDuesPaymentSchema>
>;
export type DuesPaymentFormValues = z.output<
  ReturnType<typeof createDuesPaymentSchema>
>;

// Message d'une inscription et de son annulation : 1000 caractères au plus,
// comme le back. Dix invités au plus.
export const SUBSCRIPTION_MESSAGE_MAX = 1000;
export const SUBSCRIPTION_GUESTS_MAX = 10;

const subscriptionMessageSchema = z
  .string()
  .trim()
  .max(
    SUBSCRIPTION_MESSAGE_MAX,
    `Message trop long (${SUBSCRIPTION_MESSAGE_MAX} caractères au plus)`,
  );

// « S'inscrire » et « Modifier mon inscription » (KAN-119) : motif, message
// et invités facultatifs. `reason` vide : sans motif.
export const subscriptionFormSchema = z.object({
  reason: z.enum(['', 'invitation', 'possible_absence', 'other']),
  message: subscriptionMessageSchema,
  guests: z
    .array(
      z.object({
        id: z.number(),
        last_name: z.string(),
        first_name: z.string().nullable(),
        type: z.enum(['family', 'guest', 'musician']),
      }),
    )
    .max(
      SUBSCRIPTION_GUESTS_MAX,
      `${SUBSCRIPTION_GUESTS_MAX} invités au plus.`,
    ),
});
export type SubscriptionFormInput = z.infer<typeof subscriptionFormSchema>;

// « Annuler mon inscription » : un message pour le responsable, obligatoire
// (même phrase que le back).
export const cancelSubscriptionSchema = z.object({
  message: subscriptionMessageSchema.min(
    1,
    'Dites au responsable pourquoi vous annulez votre inscription.',
  ),
});
export type CancelSubscriptionInput = z.infer<typeof cancelSubscriptionSchema>;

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
