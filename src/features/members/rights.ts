import type { QueryClient } from '@tanstack/react-query';

import { RIGHT_OPTIONS } from '@/lib/rights';
import { findRole } from '@/lib/roles';
import type { Right } from '@/types';

import { rightsKeys } from './keys';
import type { Commission, RightsHolder, RoleRights } from './types';

// Un titulaire de droits de « Commissions et droits » (KAN-114) : une colonne
// du tableau, une pastille de la liste mobile.
export type RightsHolderEntry = {
  key: string;
  label: string;
  holder: RightsHolder;
  rights: Right[];
};

export function isSameHolder(a: RightsHolder, b: RightsHolder): boolean {
  return a.kind === 'role'
    ? b.kind === 'role' && a.role === b.role
    : b.kind === 'commission' && a.id === b.id;
}

// Titulaires dont les droits se règlent, dans l'ordre de l'écran : le Bureau
// et le Membre (rôles `editable`), puis les commissions par nom (ordre du
// back). L'admin n'en fait pas partie : il a tous les droits, toujours.
export function getRightsHolders(
  roles: RoleRights[],
  commissions: Commission[],
): RightsHolderEntry[] {
  const roleEntries = roles.flatMap((role): RightsHolderEntry[] =>
    role.editable && role.name !== 'admin'
      ? [
          {
            key: `role-${role.name}`,
            label: findRole(role.name)?.label ?? role.name,
            holder: { kind: 'role', role: role.name },
            rights: role.rights,
          },
        ]
      : [],
  );

  return [
    ...roleEntries,
    ...commissions.map(
      (commission): RightsHolderEntry => ({
        key: `commission-${commission.id}`,
        label: commission.name,
        holder: { kind: 'commission', id: commission.id },
        rights: commission.rights,
      }),
    ),
  ];
}

// Droits d'un titulaire dans le cache des requêtes, ou `undefined` s'il n'y est
// pas (liste pas encore lue, commission supprimée).
export function readHolderRights(
  queryClient: QueryClient,
  holder: RightsHolder,
): Right[] | undefined {
  if (holder.kind === 'role') {
    return queryClient
      .getQueryData<RoleRights[]>(rightsKeys.roles())
      ?.find((role) => role.name === holder.role)?.rights;
  }

  return queryClient
    .getQueryData<Commission[]>(rightsKeys.commissions())
    ?.find((commission) => commission.id === holder.id)?.rights;
}

// Range les droits d'un titulaire dans le cache (mise à jour optimiste).
export function writeHolderRights(
  queryClient: QueryClient,
  holder: RightsHolder,
  rights: Right[],
): void {
  if (holder.kind === 'role') {
    queryClient.setQueryData<RoleRights[]>(rightsKeys.roles(), (current) =>
      current?.map((role) =>
        role.name === holder.role ? { ...role, rights } : role,
      ),
    );

    return;
  }

  queryClient.setQueryData<Commission[]>(rightsKeys.commissions(), (current) =>
    current?.map((commission) =>
      commission.id === holder.id ? { ...commission, rights } : commission,
    ),
  );
}

// Libellés des droits donnés, dans l'ordre du back (« Gérer le répertoire,
// Déposer des partitions »).
export function getRightsLabel(rights: readonly Right[]): string {
  return RIGHT_OPTIONS.filter((option) => rights.includes(option.right))
    .map((option) => option.label)
    .join(', ');
}

// « Aucune commission », « 1 commission », « 3 commissions ».
export function getCommissionsCountLabel(count: number): string {
  if (count === 0) {
    return 'Aucune commission';
  }

  return count === 1 ? '1 commission' : `${count} commissions`;
}

// « Aucun membre », « 1 membre », « 3 membres ».
export function getCommissionMembersLabel(count: number): string {
  if (count === 0) {
    return 'Aucun membre';
  }

  return count === 1 ? '1 membre' : `${count} membres`;
}
