import { SlidersHorizontal } from 'lucide-react';
import type { Ref } from 'react';

import { Button } from '@/components/ui/button';

type SongFiltersButtonProps = {
  // Filtres actifs, en pastille à côté du libellé.
  count: number;
  onClick: () => void;
  ref?: Ref<HTMLButtonElement>;
};

// Bouton « Filtrer » du répertoire et du choix d'un chant (KAN-102) : ouvre la
// fenêtre des filtres ; le nombre de filtres actifs est lu avec le libellé.
export function SongFiltersButton({ count, onClick, ref }: SongFiltersButtonProps) {
  return (
    <Button
      ref={ref}
      type="button"
      variant="outline"
      onClick={onClick}
      aria-label={
        count > 0
          ? `Filtrer, ${count} filtre${count > 1 ? 's' : ''} actif${count > 1 ? 's' : ''}`
          : 'Filtrer'
      }
      // Plus serré sous `lg` : à 390 px, le champ de recherche voisin garde la
      // place de « Rechercher un chant ».
      className="h-12 shrink-0 gap-1.5 rounded-xl px-3 text-base font-semibold lg:gap-2 lg:px-4"
    >
      <SlidersHorizontal aria-hidden className="size-5" />
      Filtrer
      {count > 0 ? (
        <span
          aria-hidden
          className="grid h-6 min-w-6 place-items-center rounded-full bg-primary px-1.5 text-sm text-primary-foreground tabular-nums"
        >
          {count}
        </span>
      ) : null}
    </Button>
  );
}
