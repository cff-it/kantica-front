import type { Announcements, Modifier, ScreenReaderInstructions } from '@dnd-kit/core';

// Listes triables (KAN-93) : fonctions pures partagées par `useSortableList` et
// `SortableList` (`components/common/sortable-list.tsx`). Les phrases lues aux
// lecteurs d'écran évitent l'accord en genre (« Refrain », « Antienne ») : le
// libellé de l'élément est cité entre guillemets.

// Déplace un élément de `from` à `to`, les autres gardent leur ordre. Renvoie la
// même liste si l'un des deux rangs est hors de la liste.
export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  if (
    from === to ||
    from < 0 ||
    to < 0 ||
    from >= list.length ||
    to >= list.length
  ) {
    return [...list];
  }

  const moved = [...list];
  const [item] = moved.splice(from, 1);
  moved.splice(to, 0, item);

  return moved;
}

// Mêmes éléments, quel que soit l'ordre : l'ordre déposé n'est gardé que tant
// que la liste reçue contient exactement les mêmes éléments.
export function hasSameMembers(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) {
    return false;
  }

  const members = new Set(a);

  return b.every((id) => members.has(id));
}

export function haveSameOrder<T>(a: readonly T[], b: readonly T[]): boolean {
  return a.length === b.length && a.every((id, index) => id === b[index]);
}

// « « Couplet 2 » passe en position 1 sur 4. » : déplacement par les flèches.
export function getMovedAnnouncement(
  label: string,
  position: number,
  count: number,
): string {
  return `« ${label} » passe en position ${position} sur ${count}.`;
}

// Geste fait pendant que la liste reçue rattrape le précédent : ignoré, mais
// annoncé.
export const MOVE_PENDING_ANNOUNCEMENT =
  'Déplacement précédent en cours d\'enregistrement : réessayez dans un instant.';

export const SORTABLE_INSTRUCTIONS: ScreenReaderInstructions = {
  draggable:
    'Pour déplacer cet élément, appuyez sur Espace ou Entrée, puis sur les flèches haut et bas. ' +
    'Appuyez de nouveau sur Espace ou Entrée pour le poser, ou sur Échap pour annuler.',
};

type AnnouncementSource = {
  // Libellé de l'élément (« Couplet 2 ») d'après son identifiant.
  getLabel: (id: string) => string;
  // Rang de l'élément (à partir de 1) d'après son identifiant.
  getPosition: (id: string) => number;
  count: number;
};

// Annonces du glisser-déposer (souris, doigt ou clavier), en français.
export function getSortableAnnouncements({
  getLabel,
  getPosition,
  count,
}: AnnouncementSource): Announcements {
  return {
    onDragStart: ({ active }) =>
      `Déplacement de « ${getLabel(String(active.id))} », en position ${getPosition(String(active.id))} sur ${count}.`,
    onDragOver: ({ active, over }) =>
      over
        ? `« ${getLabel(String(active.id))} » : position ${getPosition(String(over.id))} sur ${count}.`
        : `« ${getLabel(String(active.id))} » est hors de la liste.`,
    onDragEnd: ({ active, over }) =>
      over
        ? `Fin du déplacement : « ${getLabel(String(active.id))} » en position ${getPosition(String(over.id))} sur ${count}.`
        : `Fin du déplacement : « ${getLabel(String(active.id))} » reste à sa place.`,
    onDragCancel: ({ active }) =>
      `Déplacement annulé : « ${getLabel(String(active.id))} » reste en position ${getPosition(String(active.id))} sur ${count}.`,
  };
}

// Les listes ne se réordonnent que de haut en bas : l'élément tiré ne glisse
// pas de côté.
export const restrictToVerticalAxis: Modifier = ({ transform }) => ({
  ...transform,
  x: 0,
});
