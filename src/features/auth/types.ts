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
