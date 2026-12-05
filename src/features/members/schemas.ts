import { z } from 'zod';

import {
  EMERGENCY_PHONES_MAX_LENGTH,
  isValidPhone,
  PROFILE_PHONES_MAX_LENGTH,
} from '@/lib/phone';
import { optionalPhonesSchema } from '@/lib/phone-schema';

import { IMPORT_FILE_MAX_BYTES } from './imports';

// Pupitre : valeurs de l'enum VoicePart du back, ou `null` sans pupitre.
const voiceGroupSchema = z.enum(['S', 'A', 'T', 'B']).nullable();

// Texte obligatoire, nettoyé (`trim`) avant validation.
function requiredText(message: string, max: number) {
  return z.string().trim().min(1, message).max(max, 'Texte trop long');
}

// Texte facultatif : une saisie vide reste une chaîne vide dans le formulaire
// et part en `null` (voir `toUpdateMemberInput`).
function optionalText(max: number) {
  return z.string().trim().max(max, 'Texte trop long');
}

// Les dates restent du texte : le back lit jj/mm/aaaa, mm/aaaa, aaaa ou
// « Septembre 2019 », vérifie le format et refuse le futur ; l'erreur 422
// s'affiche sous le champ.
const DATE_MAX_LENGTH = 30;

// Un sacrement : date et lieu facultatifs, l'un sans l'autre possible. Sans
// l'un ni l'autre, le back retire le sacrement de la fiche.
function sacramentSchema() {
  return z.object({
    date: optionalText(DATE_MAX_LENGTH),
    place: optionalText(255),
  });
}

// UpdateMemberProfileRequest : fiche de recensement complète, telle que la
// maquette 11-Modification-fiche-membre la saisit. Les clés imbriquées
// (`baptism.date`...) suivent le corps du PUT, pour que les erreurs 422 du back
// tombent sur le bon champ. Seuls le nom et le prénom sont obligatoires
// (correction du 5 décembre 2026, comme côté back) : un membre s'ajoute avec
// son nom et son prénom, le reste de la fiche se remplit plus tard.
export const memberRecordSchema = z.object({
  last_name: requiredText('Nom requis', 100),
  first_name: requiredText('Prénom requis', 100),
  birth_date: optionalText(DATE_MAX_LENGTH),
  birth_place: optionalText(255),
  // Aucun, un ou plusieurs numéros E.164 joints par « / » (`PhoneListField`).
  phone: optionalPhonesSchema(PROFILE_PHONES_MAX_LENGTH),
  address: optionalText(2000),
  social_pseudo: optionalText(255),
  voice_group: voiceGroupSchema,
  // Type de voix dans le pupitre (KAN-116), facultatif : son nom, ou null.
  voice: z.string().nullable(),
  adhesion_date: optionalText(DATE_MAX_LENGTH),
  engagement_date: optionalText(DATE_MAX_LENGTH),
  engagement_place: optionalText(255),
  region_registration_number: optionalText(255),
  baptism: sacramentSchema(),
  first_communion: sacramentSchema(),
  confirmation: sacramentSchema(),
  marriage: z.object({
    spouse: optionalText(255),
    date: optionalText(DATE_MAX_LENGTH),
    place: optionalText(255),
  }),
  emergency_contact: z.object({
    relationships: z.array(z.string()),
    name: optionalText(255),
    // Aucun, un ou plusieurs numéros E.164 joints par « / » (`PhoneListField`).
    phone: optionalPhonesSchema(EMERGENCY_PHONES_MAX_LENGTH),
  }),
});

export type MemberRecordInput = z.infer<typeof memberRecordSchema>;

// Adresse email bien formée (même règle que `z.email()`), pour contrôler une
// saisie facultative.
const emailSchema = z.email();

// CreateMemberRequest : la fiche complète et l'email du compte, facultatif
// (correction du 5 décembre 2026) : sans adresse, le compte n'a ni connexion ni
// invitation. L'email est nettoyé avant validation (les claviers mobiles
// ajoutent souvent une espace finale) ; le back l'écrit en minuscules et
// refuse une adresse déjà utilisée (422 sur `mail`, affiché sous le champ).
export const createMemberSchema = memberRecordSchema.extend({
  mail: z
    .string()
    .trim()
    .max(255, 'Adresse email trop longue')
    .refine(
      (value) => value === '' || emailSchema.safeParse(value).success,
      'Adresse email invalide',
    ),
});

export type CreateMemberFormInput = z.infer<typeof createMemberSchema>;

// Fichier d'import (ImportUsersRequest du back : .xlsx, 5 Mo). Ces deux règles
// sont contrôlées avant l'envoi, pour ne pas téléverser un fichier refusé
// d'avance ; les autres refus (illisible, colonnes manquantes, plus de 500
// lignes) viennent du back en 422, sur le champ `file`.
export const importFileSchema = z.object({
  file: z
    .instanceof(File, { error: 'Choisissez un fichier Excel.' })
    .refine((file) => /\.xlsx$/i.test(file.name), {
      error: 'Le fichier doit être au format Excel (.xlsx).',
    })
    .refine((file) => file.size <= IMPORT_FILE_MAX_BYTES, {
      error: 'Le fichier ne doit pas dépasser 5 Mo.',
    }),
});

export type ImportFileInput = z.infer<typeof importFileSchema>;

// Nom d'une commission (KAN-114), mêmes règles que `CommissionRequest` :
// obligatoire, 50 caractères au plus. L'unicité, sans tenir compte de la casse
// ni des accents, se juge côté back (422 sous le champ).
export const commissionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Le nom de la commission est obligatoire.')
    .max(50, 'Le nom de la commission ne peut pas dépasser 50 caractères.'),
});

export type CommissionFormInput = z.infer<typeof commissionSchema>;

// Nom d'un type de voix (KAN-116), mêmes règles que `VoiceTypeRequest` :
// obligatoire, 50 caractères au plus. L'unicité dans le pupitre, sans tenir
// compte de la casse ni des accents, se juge côté back (422 sous le champ).
export const voiceTypeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Le nom du type de voix est obligatoire.')
    .max(50, 'Le nom du type de voix ne peut pas dépasser 50 caractères.'),
});

export type VoiceTypeFormInput = z.infer<typeof voiceTypeSchema>;

// Fiche d'un externe (KAN-115), mêmes règles que `ExternalRequest` : nom et
// type obligatoires ; prénom (100 caractères au plus), membre de rattachement
// (choisi dans la liste des membres) et téléphone (un numéro E.164 valide pour
// son pays) facultatifs. Que le membre fasse partie de la chorale se juge côté
// back (422 sur `member_id`, posé sous le choix du membre).
export const externalSchema = z.object({
  last_name: z
    .string()
    .trim()
    .min(1, 'Le nom est obligatoire.')
    .max(100, 'Le nom ne peut pas dépasser 100 caractères.'),
  first_name: z
    .string()
    .trim()
    .max(100, 'Le prénom ne peut pas dépasser 100 caractères.'),
  type: z.enum(['family', 'guest', 'musician'], {
    error: 'Choisissez le type.',
  }),
  member: z
    .object({
      id: z.number(),
      uuid: z.string(),
      first_name: z.string().nullable(),
      last_name: z.string(),
    })
    .nullable(),
  phone: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || isValidPhone(value),
      'Numéro de téléphone invalide',
    ),
});

export type ExternalFormInput = z.infer<typeof externalSchema>;
