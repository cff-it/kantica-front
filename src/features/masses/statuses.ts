import type { MassStatus } from './types';

// Statuts du programme d'une messe (KAN-110) : libellé et couleurs du badge
// (jetons du thème : `warning` pour un brouillon, `success-soft` pour un
// programme prêt, gris pour un programme terminé ; en sombre, `muted` a la
// couleur des cartes, d'où `secondary`).
export const MASS_STATUS_OPTIONS: Record<
  MassStatus,
  { label: string; className: string }
> = {
  draft: { label: 'Brouillon', className: 'bg-warning text-warning-foreground' },
  ready: {
    label: 'Prêt',
    className: 'bg-success-soft text-success-soft-foreground',
  },
  done: {
    label: 'Terminé',
    className: 'bg-muted text-foreground/80 dark:bg-secondary',
  },
};

// Message après un changement de statut.
export function getStatusChangedMessage(status: MassStatus): string {
  if (status === 'draft') {
    return 'Programme repassé en brouillon : son lien ne mène plus nulle part.';
  }

  return status === 'done'
    ? 'Programme terminé : il reste lisible par son lien.'
    : 'Programme prêt : il est lisible par son lien.';
}
