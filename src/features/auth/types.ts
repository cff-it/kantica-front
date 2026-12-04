import type { User } from '@/types';

import type { ProfileInput } from './schemas';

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

// Corps de PUT /me/profile (UpdateOwnProfileRequest). Sans type de voix
// (KAN-116) : le back garde celui de la fiche tant que le pupitre ne change
// pas, et l'efface avec l'ancien pupitre.
export type UpdateOwnProfileInput = ProfileInput;
