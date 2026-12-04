import type { ReactNode } from 'react';

import { useCurrentUser } from '@/features/auth';
import { hasAnyRight } from '@/lib/rights';
import type { Right } from '@/types';

type RightGuardProps = {
  // L'un de ces droits suffit.
  rights: Right[];
  children: ReactNode;
  fallback?: ReactNode;
};

// Masque les actions qu'aucun des droits du compte n'ouvre (KAN-114). Pure
// ergonomie : la vraie barrière reste les Policies Laravel côté back.
export function RightGuard({
  rights,
  children,
  fallback = null,
}: RightGuardProps) {
  const { data: user } = useCurrentUser();

  return hasAnyRight(user, rights) ? children : fallback;
}
