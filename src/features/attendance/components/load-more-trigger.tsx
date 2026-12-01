import { useEffect, useRef } from 'react';

import { Button } from '@/components/ui/button';

type LoadMoreTriggerProps = {
  loading: boolean;
  // La dernière page suivante a échoué : plus de chargement automatique.
  failed: boolean;
  onLoadMore: () => void;
};

// Bas de l'historique (KAN-22) : « Chargement des pages suivantes au
// défilement ». Le bouton charge la page suivante dès qu'il approche de
// l'écran (IntersectionObserver, 200 px d'avance), et reste un vrai bouton
// pour le clavier et les lecteurs d'écran. Après un échec, l'observateur
// s'arrête : seul un appui sur « Réessayer » relance le chargement, sinon la
// requête repartirait en boucle tant que le réseau ou le back sont en panne
// (revue de la PR).
export function LoadMoreTrigger({
  loading,
  failed,
  onLoadMore,
}: LoadMoreTriggerProps) {
  const ref = useRef<HTMLButtonElement>(null);
  // Dernière fonction reçue, lue par l'observateur sans le recréer.
  const onLoadMoreRef = useRef(onLoadMore);

  useEffect(() => {
    onLoadMoreRef.current = onLoadMore;
  }, [onLoadMore]);

  useEffect(() => {
    const element = ref.current;

    if (
      !element ||
      loading ||
      failed ||
      typeof IntersectionObserver === 'undefined'
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          onLoadMoreRef.current();
        }
      },
      { rootMargin: '200px' },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [loading, failed]);

  return (
    <div className="flex justify-center pt-2">
      <Button
        ref={ref}
        type="button"
        variant="outline"
        disabled={loading}
        aria-busy={loading || undefined}
        onClick={onLoadMore}
        className="h-11 rounded-xl px-5 text-base font-semibold"
      >
        {loading
          ? 'Chargement…'
          : failed
            ? 'Réessayer'
            : 'Afficher les événements précédents'}
      </Button>
    </div>
  );
}
