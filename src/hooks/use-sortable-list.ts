import type { DragEndEvent } from '@dnd-kit/core';
import { useEffect, useRef, useState } from 'react';

import {
  MOVE_PENDING_ANNOUNCEMENT,
  getMovedAnnouncement,
  getSortableAnnouncements,
  hasSameMembers,
  haveSameOrder,
  moveItem,
} from '@/lib/sortable';

// Durée pendant laquelle l'ordre déposé est montré tel quel, le temps que la
// liste reçue le reprenne. La composition d'une messe met son cache à jour de
// façon asynchrone (mise à jour optimiste après `cancelQueries`) : sans ce
// relais, la liste reviendrait une image à l'ancien ordre au moment du dépôt.
const DROPPED_ORDER_DURATION = 800;

export type SortableDirection = 'up' | 'down';

type UseSortableListOptions<T> = {
  items: readonly T[];
  // Identifiant stable de chaque élément, unique dans la liste.
  getId: (item: T) => string;
  // Libellé lu aux lecteurs d'écran (« Couplet 2 »), d'après le rang affiché.
  getLabel: (item: T, index: number) => string;
  // Déplacement de `from` à `to`, rangs dans `items`.
  onMove: (from: number, to: number) => void;
};

// Logique commune des listes triables (KAN-93) : glisser-déposer et flèches
// « Monter » / « Descendre » passent par le même déplacement, la même annonce et
// le même retour du focus. Voir `SortableList` (`components/common/`).
export function useSortableList<T>({
  items,
  getId,
  getLabel,
  onMove,
}: UseSortableListOptions<T>) {
  const ids = items.map(getId);
  // Ordre déposé, et liste reçue au moment du dépôt (`basis`).
  const [dropped, setDropped] = useState<{
    order: string[];
    basis: string[];
  } | null>(null);
  const [announcement, setAnnouncement] = useState({ text: '', tick: 0 });
  const arrows = useRef(new Map<string, HTMLButtonElement>());
  // Flèche à focaliser une fois la liste redessinée (`id:direction`).
  const pendingFocus = useRef<string | null>(null);

  // Dès que la liste reçue change (nouvel ordre appliqué, retour en arrière
  // après un échec, élément ajouté), elle fait foi : le relais s'arrête. Motif
  // React « ajuster un état pendant le rendu » ; comparer les identifiants ne
  // suffirait pas, ceux des refrains répétés suivent leur rang.
  const stale = dropped !== null && !haveSameOrder(dropped.basis, ids);

  if (stale) {
    setDropped(null);
  }

  // Relais en cours : l'écran montre l'ordre déposé, mais la liste reçue (celle
  // dont `onMove` attend les rangs) ne l'a pas encore repris.
  const relaying =
    dropped !== null && !stale && hasSameMembers(dropped.order, ids);
  const displayedIds = relaying ? dropped.order : ids;
  const byId = new Map(items.map((item) => [getId(item), item]));
  const displayedItems = displayedIds.map((id) => byId.get(id) as T);

  // Filet : une liste qui ne suit jamais (déplacement refusé avant tout envoi)
  // revient à l'ordre reçu.
  useEffect(() => {
    if (dropped === null) {
      return;
    }

    const timer = window.setTimeout(
      () => setDropped(null),
      DROPPED_ORDER_DURATION,
    );

    return () => window.clearTimeout(timer);
  }, [dropped]);

  // Après un déplacement par une flèche, le focus reste sur elle ; en bout de
  // liste, elle est désactivée et le focus passe à l'autre. La demande n'est
  // vidée qu'une fois le bouton trouvé : un rendu intermédiaire ne la consomme
  // pas trop tôt.
  useEffect(() => {
    if (pendingFocus.current === null) {
      return;
    }

    const arrow = arrows.current.get(pendingFocus.current);

    if (arrow) {
      pendingFocus.current = null;
      arrow.focus();
    }
  });

  const getLabelOf = (id: string) => {
    const index = displayedIds.indexOf(id);

    return index < 0 ? '' : getLabel(displayedItems[index], index);
  };

  // Deux annonces identiques de suite ne seraient pas relues : `tick` les
  // distingue (voir `announcementText`).
  const announce = (text: string) =>
    setAnnouncement((previous) => ({ text, tick: previous.tick + 1 }));

  // Déplace `activeId` à la place de `overId`, rangs calculés dans `items`. Un
  // geste fait pendant le relais est ignoré : ses rangs porteraient sur une liste
  // qui n'a pas encore le déplacement précédent, qui serait alors perdu (revue de
  // la PR). Le relais ne dure que le temps que le cache suive : quelques
  // millisecondes en pratique.
  const commit = (activeId: string, overId: string) => {
    if (relaying) {
      announce(MOVE_PENDING_ANNOUNCEMENT);

      return false;
    }

    const from = ids.indexOf(activeId);
    const to = ids.indexOf(overId);

    if (from < 0 || to < 0 || from === to) {
      return false;
    }

    setDropped({ order: moveItem(ids, from, to), basis: ids });
    onMove(from, to);

    return true;
  };

  const moveBy = (id: string, offset: -1 | 1) => {
    const index = displayedIds.indexOf(id);
    const target = index + offset;

    if (index < 0 || target < 0 || target >= displayedIds.length) {
      return;
    }

    const label = getLabelOf(id);

    if (!commit(id, displayedIds[target])) {
      return;
    }

    let direction: SortableDirection = offset === -1 ? 'up' : 'down';

    if (target === 0) {
      direction = 'down';
    } else if (target === displayedIds.length - 1) {
      direction = 'up';
    }

    pendingFocus.current = `${id}:${direction}`;
    announce(getMovedAnnouncement(label, target + 1, displayedIds.length));
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (over) {
      commit(String(active.id), String(over.id));
    }
  };

  const registerArrow =
    (id: string, direction: SortableDirection) =>
    (node: HTMLButtonElement | null) => {
      const key = `${id}:${direction}`;

      if (node) {
        arrows.current.set(key, node);
      } else {
        arrows.current.delete(key);
      }
    };

  return {
    displayedIds,
    displayedItems,
    getLabelOf,
    moveBy,
    handleDragEnd,
    registerArrow,
    announcements: getSortableAnnouncements({
      getLabel: getLabelOf,
      getPosition: (id) => displayedIds.indexOf(id) + 1,
      count: displayedIds.length,
    }),
    // Une espace insécable une annonce sur deux : le texte change même quand la
    // phrase est la même, et la zone est relue.
    announcementText: `${announcement.text}${announcement.tick % 2 === 0 ? '' : '\u00a0'}`,
  };
}
