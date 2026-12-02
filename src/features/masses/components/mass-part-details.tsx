import { useId } from 'react';

import { Button } from '@/components/ui/button';
import { getSongAuthorAndCategories } from '@/features/songs';
import { cn } from '@/lib/utils';

import type { MassPart } from '../types';
import { SectionOrderEditor } from './section-order-editor';

type MassPartDetailsProps = {
  massId: number;
  part: MassPart;
  index: number;
  // Panneau de droite (web) ou carte dépliée (mobile).
  variant: 'panel' | 'card';
  onChoose: () => void;
  onRemove: () => void;
};

// Détail d'une partie (maquettes 03-Composition-messe). Web : numéro et nom de
// la partie, titre du cantique, « Auteur · Thème », « Changer de chant »,
// puis les sections. Mobile, dans la carte dépliée : « Sections à chanter, dans
// l'ordre » et « Changer », puis les sections. Une partie vide propose
// « Choisir un chant ». « Retirer ce chant » (non maquetté, validé au
// cadrage) termine le détail.
export function MassPartDetails({
  massId,
  part,
  index,
  variant,
  onChoose,
  onRemove,
}: MassPartDetailsProps) {
  const headingId = useId();
  const partName = part.type?.name ?? `Partie ${index + 1}`;
  const song = part.song;
  const panel = variant === 'panel';

  if (!song) {
    return (
      <div className="space-y-4">
        <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
          {index + 1} · {partName}
        </p>
        <p className="text-muted-foreground italic">Aucun chant choisi</p>
        <Button
          type="button"
          onClick={onChoose}
          className="h-11 rounded-xl px-5 text-base font-semibold"
        >
          Choisir un chant
        </Button>
      </div>
    );
  }

  const songLine = getSongAuthorAndCategories(song);

  return (
    <div className="space-y-5">
      {panel ? (
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
              {index + 1} · {partName}
            </p>
            <h2 className="text-[28px] leading-tight wrap-anywhere">
              {song.title}
            </h2>
            {songLine ? (
              <p className="text-muted-foreground">{songLine}</p>
            ) : null}
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={onChoose}
            className="h-11 shrink-0 rounded-xl px-4 text-base font-semibold text-link"
          >
            Changer de chant
          </Button>
        </div>
      ) : null}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 id={headingId} className="font-sans text-base font-semibold">
            Strophes à chanter, dans l'ordre
          </h3>
          {panel ? null : (
            <Button
              type="button"
              variant="link"
              onClick={onChoose}
              aria-label={`Changer le chant de la partie « ${partName} »`}
              className="h-11 shrink-0 px-0 text-base font-semibold text-link"
            >
              Changer
            </Button>
          )}
        </div>
        <SectionOrderEditor massId={massId} part={part} labelledBy={headingId} />
      </div>
      <Button
        type="button"
        variant="ghost"
        onClick={onRemove}
        className={cn(
          'h-11 rounded-xl px-3 text-base font-semibold text-destructive hover:text-destructive',
          !panel && '-ml-3',
        )}
      >
        Retirer ce chant
      </Button>
    </div>
  );
}
