import { useEffect, useRef } from 'react';

import { Button } from '@/components/ui/button';

type LoadMoreTriggerProps = {
  loading: boolean;
  onLoadMore: () => void;
};

// Bas de l'historique (KAN-22) : « Chargement des pages suivantes au
// défilement ». Le bouton charge la page suivante dès qu'il approche de
// l'écran (IntersectionObserver, 200 px d'avance), et reste un vrai bouton
// pour le clavier et les lecteurs d'écran.
export function LoadMoreTrigger({ loading, onLoadMore }: LoadMoreTriggerProps) {
  const ref = useRef<HTMLButtonElement>(null);
  // Dernière fonction reçue, lue par l'observateur sans le recréer.
  const onLoadMoreRef = useRef(onLoadMore);

  useEffect(() => {
    onLoadMoreRef.current = onLoadMore;
  }, [onLoadMore]);

  useEffect(() => {
    const element = ref.current;

    if (!element || loading || typeof IntersectionObserver === 'undefined') {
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
  }, [loading]);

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
        {loading ? 'Chargement…' : 'Afficher les événements précédents'}
      </Button>
    </div>
  );
}
