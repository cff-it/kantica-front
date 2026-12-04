import { useQuery } from '@tanstack/react-query';

import { getRoleRights } from '../api/get-role-rights';
import { rightsKeys } from '../keys';

// Droits des rôles (KAN-114, « Commissions et droits »), même réglage que
// `useCommissions`.
export function useRoleRights() {
  return useQuery({
    queryKey: rightsKeys.roles(),
    queryFn: getRoleRights,
    networkMode: 'always',
  });
}
