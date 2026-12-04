import type { ExternalsQuery, MembersQuery, UsersQuery } from './types';

// `voiceTypes` : types de voix de chaque pupitre (KAN-116, `GET
// /api/voice-types`), sous `all` : une fiche enregistrée recharge aussi le
// nombre de membres de chaque type, et un type renommé ou supprimé recharge les
// fiches et la liste qui l'affichent. `externals` : liste des externes
// (KAN-115), sous `all` : une écriture sur un externe recharge aussi les fiches
// des membres, qui listent leurs externes.
export const memberKeys = {
  all: ['members'] as const,
  list: (params: MembersQuery) => [...memberKeys.all, 'list', params] as const,
  detail: (uuid: string) => [...memberKeys.all, 'detail', uuid] as const,
  voiceTypes: () => [...memberKeys.all, 'voice-types'] as const,
  externals: (params: ExternalsQuery) =>
    [...memberKeys.all, 'externals', params] as const,
};

// Imports Excel : historique (`lists` regroupe toutes les pages) et rapport
// d'un import. Hors de `memberKeys` : recharger les membres ne doit pas
// relancer le suivi d'un import.
export const memberImportKeys = {
  all: ['member-imports'] as const,
  lists: () => [...memberImportKeys.all, 'list'] as const,
  list: (page: number) => [...memberImportKeys.lists(), page] as const,
  detail: (id: number) => [...memberImportKeys.all, 'detail', id] as const,
};

// Gestion des rôles : liste des comptes et de leur rôle (`GET /api/users`).
export const userRoleKeys = {
  all: ['user-roles'] as const,
  list: (params: UsersQuery) => [...userRoleKeys.all, 'list', params] as const,
};

// « Commissions et droits » (KAN-114) : droits des rôles (`GET /api/roles`) et
// commissions (`GET /api/commissions`), rechargés ensemble après un changement.
// `set` est la clé des envois de droits (mutations) : `useToggleRight` y relit
// la dernière liste demandée.
export const rightsKeys = {
  all: ['rights'] as const,
  roles: () => [...rightsKeys.all, 'roles'] as const,
  commissions: () => [...rightsKeys.all, 'commissions'] as const,
  set: () => [...rightsKeys.all, 'set'] as const,
};
