import { isActiveUser, useCurrentUser } from '@/features/auth';

// Compte actif (KAN-105) : il lit une messe dans l'application, avec ce que le
// public ne voit pas (brouillon, animation, « Modifier »). Un visiteur ou un
// compte en attente lit le programme public. Même règle (`isActiveUser`) que
// `ReadingLayout` du routeur, qui choisit la mise en page.
export function useIsMember(): boolean {
  const { data: user } = useCurrentUser();

  return isActiveUser(user);
}
