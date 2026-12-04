import { z } from 'zod';

import { PROFILE_PHONES_MAX_LENGTH } from '@/lib/phone';
import { phonesSchema } from '@/lib/phone-schema';

// Le back attend le champ `mail` (LoginRequest), pas `email`. L'email est
// nettoyé avant validation : l'autocomplétion des claviers mobiles ajoute
// souvent une espace finale. Le mot de passe, lui, n'est jamais modifié.
export const loginSchema = z.object({
  mail: z
    .string()
    .trim()
    .min(1, 'Adresse email requise')
    .pipe(z.email('Adresse email invalide')),
  password: z.string().min(1, 'Mot de passe requis'),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const PASSWORD_MIN_LENGTH = 8;

// Mot de passe choisi et sa confirmation : inscription et mot de passe oublié
// (KAN-85), mêmes règles côté back (`ValidatesNewPassword`). Le back impose en
// plus majuscule, minuscule, chiffre et symbole : ces règles ne sont pas dans
// la maquette, leurs erreurs 422 s'affichent sous le champ.
const newPasswordFields = {
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, `Au moins ${PASSWORD_MIN_LENGTH} caractères`),
  password_confirmation: z.string().min(1, 'Confirmez votre mot de passe'),
};

function passwordsMatch(values: {
  password: string;
  password_confirmation: string;
}): boolean {
  return values.password === values.password_confirmation;
}

const PASSWORDS_MISMATCH = {
  path: ['password_confirmation'],
  message: 'Les mots de passe ne correspondent pas',
};

// RegisterRequest : `mail`, `password` et `password_confirmation`.
export const registerSchema = z
  .object({
    mail: z
      .email('Adresse email invalide')
      .max(255, 'Adresse email trop longue'),
    ...newPasswordFields,
  })
  .refine(passwordsMatch, PASSWORDS_MISMATCH);

export type RegisterInput = z.infer<typeof registerSchema>;

// ForgotPasswordRequest (KAN-85) : l'adresse du compte, nettoyée comme à la
// connexion.
export const forgotPasswordSchema = z.object({
  mail: z
    .string()
    .trim()
    .min(1, 'Adresse email requise')
    .pipe(
      z.email('Adresse email invalide').max(255, 'Adresse email trop longue'),
    ),
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

// ResetPasswordRequest (KAN-85) : le nouveau mot de passe ; l'adresse et le
// jeton viennent du lien du mail, pas d'une saisie.
export const resetPasswordSchema = z
  .object(newPasswordFields)
  .refine(passwordsMatch, PASSWORDS_MISMATCH);

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

// Pupitre : valeurs de l'enum VoicePart du back.
const voiceGroupSchema = z.enum(['S', 'A', 'T', 'B'], {
  error: 'Choisissez votre pupitre',
});

// UpdateOwnProfileRequest : nom, prénom, pupitre et téléphone. Le type de voix
// (KAN-116) n'est pas saisi par le membre lui-même : qui gère les membres le
// choisit sur sa fiche. Le pupitre n'est obligatoire que si le membre peut
// encore le modifier (`canUpdateOwnVoice`) : une fois le pupitre réservé, le
// formulaire ne le saisit plus et la requête ne l'envoie pas.
export function createProfileSchema(voiceEditable: boolean) {
  return z.object({
    last_name: z.string().trim().min(1, 'Nom requis').max(100, 'Nom trop long'),
    first_name: z
      .string()
      .trim()
      .min(1, 'Prénom requis')
      .max(100, 'Prénom trop long'),
    voice_group: voiceEditable ? voiceGroupSchema : voiceGroupSchema.optional(),
    // Un ou plusieurs numéros E.164 joints par « / » (`PhoneListField`).
    phone: phonesSchema('Téléphone requis', PROFILE_PHONES_MAX_LENGTH),
  });
}

export type ProfileInput = z.infer<ReturnType<typeof createProfileSchema>>;
