import { useCallback, useEffect, useRef } from 'react';

import { Button } from '@/components/ui/button';

type LoadMoreTriggerProps = {
  // Libellé du bouton : « Afficher les événements précédents ».
  label: string;
  loading: boolean;
  // La dernière page suivante a échoué : plus de chargement automatique.
  failed: boolean;
  onLoadMore: () => void;
  // Chargement demandé pendant que le bouton a le focus (clavier, lecteur
  // d'écran) : la page peut ensuite donner le focus à la suite.
  onFocusedLoad?: () => void;
};

// Bas d'une liste chargée page par page (historique de présence, KAN-22 ;
// historique des modifications d'un événement, KAN-123) : « Chargement des
// pages suivantes au défilement ». Le bouton charge la page suivante dès qu'il
// approche de l'écran (IntersectionObserver, 200 px d'avance), et reste un vrai
// bouton pour le clavier et les lecteurs d'écran. Après un échec, l'observateur
// s'arrête : seul un appui sur « Réessayer » relance le chargement, sinon la
// requête repartirait en boucle tant que le réseau ou le back sont en panne
// (revue de la PR). Pendant le chargement, le bouton est `aria-disabled` et
// non `disabled` : un bouton désactivé perd le focus du clavier, qui
// retomberait sur la page ; un appui est alors ignoré (revue de la PR).
export function LoadMoreTrigger({
  label,
  loading,
  failed,
  onLoadMore,
  onFocusedLoad,
}: LoadMoreTriggerProps) {
  const ref = useRef<HTMLButtonElement>(null);
  // Dernières fonctions reçues, lues par l'observateur sans le recréer.
  const handlersRef = useRef({ onLoadMore, onFocusedLoad });

  useEffect(() => {
    handlersRef.current = { onLoadMore, onFocusedLoad };
  }, [onLoadMore, onFocusedLoad]);

  // Lance le chargement, et prévient la page si le bouton a le focus.
  const load = useCallback(() => {
    if (document.activeElement === ref.current) {
      handlersRef.current.onFocusedLoad?.();
    }

    handlersRef.current.onLoadMore();
  }, []);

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
          load();
        }
      },
      { rootMargin: '200px' },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [loading, failed, load]);

  return (
    <div className="flex justify-center pt-2">
      <Button
        ref={ref}
        type="button"
        variant="outline"
        data-load-more
        aria-disabled={loading || undefined}
        aria-busy={loading || undefined}
        onClick={() => {
          if (!loading) {
            load();
          }
        }}
        className="h-11 rounded-xl px-5 text-base font-semibold aria-disabled:opacity-50"
      >
        {loading
          ? 'Chargement…'
          : failed
            ? 'Réessayer'
            : label}
      </Button>
    </div>
  );
}
