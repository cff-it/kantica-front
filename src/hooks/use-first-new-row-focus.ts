import { useCallback, useEffect, useRef } from 'react';

// Focus après « Afficher les événements précédents » (`LoadMoreTrigger`,
// historique de présence, KAN-22 ; historique d'un événement, KAN-123) : quand
// la page suivante a été demandée pendant que le bouton avait le focus
// (clavier, lecteur d'écran), le focus passe à la première ligne chargée, d'où
// la lecture continue. À la dernière page, le bouton disparaît : le focus ne
// retombe pas sur la page (revue de la PR). Les lignes de la liste portent
// `data-history-row` (leur identifiant) et `tabIndex={-1}`. La
// demande vaut pour un seul chargement (`loading`, celui de la page suivante) :
// à sa fin, réussie ou non, elle est retirée, pour qu'un rechargement ultérieur
// ne déplace pas le focus (revue de la PR).
export function useFirstNewRowFocus(
  items: { id: number }[],
  loading: boolean,
) {
  const listRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef(items);
  // Lignes affichées au moment de la demande ; `null` sans demande en cours.
  const knownIdsRef = useRef<Set<number> | null>(null);

  useEffect(() => {
    itemsRef.current = items;
    const known = knownIdsRef.current;

    // Pas de demande, ou chargement encore en cours.
    if (!known || loading) {
      return;
    }

    knownIdsRef.current = null;
    const firstNew = items.find((item) => !known.has(item.id));

    // Échec du chargement, ou aucune ligne nouvelle.
    if (!firstNew) {
      return;
    }

    const active = document.activeElement;

    // Le focus est allé ailleurs pendant le chargement : il y reste.
    if (
      active &&
      active !== document.body &&
      !active.hasAttribute('data-load-more')
    ) {
      return;
    }

    listRef.current
      ?.querySelector<HTMLElement>(`[data-history-row="${firstNew.id}"]`)
      ?.focus();
  }, [items, loading]);

  const expectNewRows = useCallback(() => {
    knownIdsRef.current = new Set(itemsRef.current.map((item) => item.id));
  }, []);

  return { listRef, expectNewRows };
}
