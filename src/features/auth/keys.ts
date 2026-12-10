export const authKeys = {
  all: ['auth'] as const,
  me: () => [...authKeys.all, 'me'] as const,
  // Fournisseurs de connexion proposés (KAN-2) : les mêmes pour tout le monde,
  // ils restent en cache d'un compte à l'autre.
  socialProviders: () => [...authKeys.all, 'social-providers'] as const,
};

// Comptes Google et Facebook du compte connecté (KAN-2). Hors de `authKeys` :
// la déconnexion retire du cache tout ce qui n'est pas sous `auth`, et ces
// lignes sont propres à un compte.
export const socialAccountKeys = {
  all: ['social-accounts'] as const,
  list: () => [...socialAccountKeys.all, 'list'] as const,
};
