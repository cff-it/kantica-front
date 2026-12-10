import type { User } from '@/types';

import type { ProfileInput, ResetPasswordInput } from './schemas';

// Réponse de POST /auth/login (AuthController::login).
export type LoginResponse = {
  token: string;
};

// Réponse de POST /register (AuthController::register) : le compte est créé en
// attente de validation et connecté d'office grâce au jeton.
export type RegisterResponse = {
  token: string;
  user: User;
};

// Réponse de POST /password/forgot et /password/reset (KAN-85,
// PasswordResetController) : un message à afficher tel quel. Celui de la
// demande est le même que l'adresse ait un compte ou non.
export type PasswordResetResponse = {
  message: string;
};

// Corps de POST /password/reset (ResetPasswordRequest) : l'adresse et le jeton
// du lien du mail, puis le mot de passe saisi.
export type ResetPasswordPayload = ResetPasswordInput & {
  mail: string;
  token: string;
};

// Corps de PUT /me/profile (UpdateOwnProfileRequest). Sans type de voix
// (KAN-116) : le back garde celui de la fiche tant que le pupitre ne change
// pas, et l'efface avec l'ancien pupitre.
export type UpdateOwnProfileInput = ProfileInput;

// Fournisseurs d'identité (KAN-2, enum `SocialProvider` du back).
export type SocialProvider = 'google' | 'facebook';

// Ce que la personne fait chez le fournisseur : se connecter (ou créer son
// compte), ou lier son compte Google ou Facebook au compte déjà connecté.
export type SocialIntent = 'login' | 'link';

// Réponse de POST /auth/{provider}/redirect et de
// POST /me/social-accounts/{provider}/redirect : l'adresse du fournisseur où
// envoyer le navigateur, et le `state` de la demande, que le front garde pour
// le comparer à celui qui revient.
export type SocialRedirect = {
  url: string;
  state: string;
};

// Corps de POST /auth/{provider}/callback et de
// POST /me/social-accounts/{provider}/callback : ce que le fournisseur a rendu
// à l'écran de retour.
export type SocialCallbackInput = {
  provider: SocialProvider;
  code: string;
  state: string;
};

// Identité reconnue par le fournisseur (`SocialLoginResultResource`) :
// Facebook peut ne pas donner d'adresse.
export type SocialIdentity = {
  email: string | null;
  name: string | null;
};

// Aucun compte Kantica n'est encore lié à cette identité : `ticket` la désigne
// pour la suite (création du compte ou liaison), les trois indicateurs disent
// quoi proposer.
export type SocialLoginConfirmation = {
  status: 'confirmation_required';
  ticket: string;
  provider: SocialProvider;
  identity: SocialIdentity;
  // Un compte Kantica porte déjà cette adresse.
  account_exists: boolean;
  // Ce compte se lie sans son mot de passe : le fournisseur fait foi pour
  // l'adresse.
  link_without_password: boolean;
  // Le fournisseur donne une adresse, qu'aucun compte ne porte.
  can_register: boolean;
};

// Réponse de POST /auth/{provider}/callback (`SocialLoginResultResource`, sans
// enveloppe `data`, comme la connexion) : identité déjà liée, le jeton de
// connexion ; sinon, la confirmation à demander.
export type SocialLoginResult =
  | { status: 'authenticated'; token: string }
  | SocialLoginConfirmation;

// Corps de POST /auth/social/link (`SocialLinkRequest`) : le ticket seul
// quand le fournisseur fait foi pour l'adresse du compte, sinon avec
// l'adresse et le mot de passe du compte Kantica.
export type SocialLinkInput = {
  ticket: string;
  mail?: string;
  password?: string;
};

// Ligne de « Comptes liés » (`SocialAccountResource`) : un fournisseur, et le
// compte qui y est lié.
export type SocialAccount = {
  provider: SocialProvider;
  // Le fournisseur a ses clés : « Lier » est possible.
  available: boolean;
  linked: boolean;
  email: string | null;
  name: string | null;
  // Date de la liaison (ISO 8601), `null` sans compte lié.
  linked_at: string | null;
  // Faux quand ce compte lié est le dernier moyen de connexion.
  can_unlink: boolean;
};
