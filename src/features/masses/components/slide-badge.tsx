import { cn } from '@/lib/utils';

import { getSlideBadge } from '../slides';
import type { MassSlide } from '../types';

// Repère d'une diapositive (KAN-124) : « Retirée de la messe », « À mettre à
// jour », « Ajoutée » ou « Retouchée », de la forme du badge de statut du
// programme ; rien pour une diapositive générée telle quelle.
export function SlideBadge({
  slide,
  className,
}: {
  slide: MassSlide;
  className?: string;
}) {
  const badge = getSlideBadge(slide);

  if (!badge) {
    return null;
  }

  return (
    <span
      className={cn(
        'inline-flex h-7 items-center rounded-lg px-2.5 text-[13px] font-semibold whitespace-nowrap',
        badge.className,
        className,
      )}
    >
      {badge.label}
    </span>
  );
}
