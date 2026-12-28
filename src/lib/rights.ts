import type { Right, User } from '@/types';

// Le compte a-t-il l'un des droits donnés (KAN-114) ? Ses droits viennent de
// `GET /api/me` (`rights`) : ceux de son rôle et ceux de ses commissions, tous
// pour l'admin. Pure ergonomie : le back contrôle chaque route.
export function hasAnyRight(
  user: User | null | undefined,
  rights: readonly Right[],
): boolean {
  const userRights = user?.rights ?? [];

  return rights.some((right) => userRights.includes(right));
}

export function hasRight(
  user: User | null | undefined,
  right: Right,
): boolean {
  return hasAnyRight(user, [right]);
}

export type RightOption = {
  right: Right;
  label: string;
  // Ce que le droit ouvre, sous son libellé dans « Commissions et droits ».
  description: string;
};

// Les neuf droits, dans l'ordre du back (PermissionName), avec les libellés du
// cadrage du lot 7 ; « Gérer la documentation » est venu après.
export const RIGHT_OPTIONS: readonly RightOption[] = [
  {
    right: 'manage_songs',
    label: 'Gérer le répertoire',
    description: 'Chants, catégories, livrets et messes chantées.',
  },
  {
    right: 'upload_scores',
    label: 'Déposer des partitions',
    description: 'Ajouter, masquer et retirer les partitions des chants.',
  },
  {
    right: 'edit_masses',
    label: 'Modifier les messes',
    description: 'Créer, composer et dupliquer une messe, changer son statut.',
  },
  {
    right: 'configure_masses',
    label: 'Régler les messes',
    description: 'Structure des messes, heure habituelle et animateurs.',
  },
  {
    right: 'manage_members',
    label: 'Gérer les membres',
    description: 'Liste et fiches, ajout, pupitres, validation, export et import.',
  },
  {
    right: 'manage_events',
    label: 'Gérer les événements',
    description: 'Créer un événement, inscrire les membres.',
  },
  {
    right: 'record_attendances',
    label: 'Saisir les présences',
    description: 'Saisie des présences et pointage.',
  },
  {
    right: 'track_dues',
    label: 'Suivre les cotisations',
    description: 'Cotisations des événements.',
  },
  {
    right: 'manage_documents',
    label: 'Gérer la documentation',
    description: 'Rédiger, importer, classer et publier les documents.',
  },
];

// Liste des droits après un changement : `right` ajouté ou retiré, dans l'ordre
// du back, sans doublon.
export function toggleRight(
  rights: readonly Right[],
  right: Right,
  granted: boolean,
): Right[] {
  const next = new Set(rights);

  if (granted) {
    next.add(right);
  } else {
    next.delete(right);
  }

  return RIGHT_OPTIONS.map((option) => option.right).filter((item) =>
    next.has(item),
  );
}
