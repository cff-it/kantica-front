import { Trash2 } from 'lucide-react';
import { useId } from 'react';

import { Button } from '@/components/ui/button';
import { getSongAuthorAndCategories } from '@/features/songs';
import { cn } from '@/lib/utils';

import { getPartLabel } from '../composition';
import { getElementKindOption, isProjectableKind } from '../elements';
import type { MassPart } from '../types';
import { MassPartEditor } from './mass-part-editor';
import { MassPartProjectToggle } from './mass-part-project-toggle';
import { SectionOrderEditor } from './section-order-editor';

type MassPartDetailsProps = {
  massUuid: string;
  part: MassPart;
  index: number;
  // Panneau de droite (web) ou carte dépliée (mobile).
  variant: 'panel' | 'card';
  onChoose: () => void;
  // Retire le chant de l'élément.
  onRemove: () => void;
  // Retire l'élément de la messe (KAN-107).
  onRemoveElement: () => void;
};

// Détail d'un élément de la messe (maquettes 03-Composition-messe ; KAN-107).
// Pour un élément qui accepte un chant : web, libellé, titre du chant,
// « Auteur · Catégories », « Changer de chant », puis les strophes ; mobile,
// dans la carte dépliée, « Strophes à chanter, dans l'ordre » et « Changer » ;
// sans chant, « Choisir un chant » ; « Retirer ce chant » (non maquetté, validé
// au cadrage). Puis, pour tout élément, sa lecture du jour (KAN-109 : référence
// et titre, lus de l'AELF), son libellé et son texte s'il en porte
// (`MassPartEditor`), « Projeter » pour une annonce, une prière ou une antienne
// (KAN-112), et « Retirer l'élément ».
export function MassPartDetails({
  massUuid,
  part,
  index,
  variant,
  onChoose,
  onRemove,
  onRemoveElement,
}: MassPartDetailsProps) {
  const headingId = useId();
  const partName = getPartLabel(part, index);
  const song = part.song;
  const panel = variant === 'panel';

  return (
    <div className="space-y-6">
      {part.allows_song ? (
        song ? (
          <div className="space-y-5">
            {panel ? (
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 space-y-1">
                  <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                    {partName}
                  </p>
                  <h2 className="text-[28px] leading-tight wrap-anywhere">
                    {song.title}
                  </h2>
                  {getSongAuthorAndCategories(song) ? (
                    <p className="text-muted-foreground">
                      {getSongAuthorAndCategories(song)}
                    </p>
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
                    aria-label={`Changer le chant de « ${partName} »`}
                    className="h-11 shrink-0 px-0 text-base font-semibold text-link"
                  >
                    Changer
                  </Button>
                )}
              </div>
              <SectionOrderEditor massUuid={massUuid} part={part} labelledBy={headingId} />
            </div>
            <Button
              type="button"
              variant="ghost"
              onClick={onRemove}
              className={cn(
                'h-11 rounded-xl px-3 text-base font-semibold text-destructive hover:text-destructive',
                '-ml-3',
              )}
            >
              Retirer ce chant
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {panel ? (
              <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                {partName}
              </p>
            ) : null}
            <p className="text-muted-foreground italic">Aucun chant choisi</p>
            <Button
              type="button"
              onClick={onChoose}
              className="h-11 rounded-xl px-5 text-base font-semibold"
            >
              Choisir un chant
            </Button>
          </div>
        )
      ) : panel ? (
        <div className="space-y-1">
          <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
            {partName}
          </p>
          <p className="text-base text-muted-foreground">
            {getElementKindOption(part.kind).label}
          </p>
        </div>
      ) : null}
      <div className="space-y-4 border-t pt-5">
        {part.reference || part.title ? (
          <div className="space-y-1 rounded-xl bg-muted px-4 py-3 dark:bg-secondary">
            <p className="text-sm font-semibold text-muted-foreground">
              Lecture du jour (AELF)
            </p>
            {part.reference ? (
              <p className="font-semibold lining-nums">{part.reference}</p>
            ) : null}
            {part.title ? (
              <p className="whitespace-pre-line italic">{part.title}</p>
            ) : null}
          </div>
        ) : null}
        <MassPartEditor
          key={`${part.id}-${part.label}-${part.text ?? ''}`}
          massUuid={massUuid}
          part={part}
        />
        {isProjectableKind(part.kind) ? (
          <MassPartProjectToggle massUuid={massUuid} part={part} />
        ) : null}
        <Button
          type="button"
          variant="ghost"
          onClick={onRemoveElement}
          className="-ml-3 h-11 gap-2 rounded-xl px-3 text-base font-semibold text-destructive hover:text-destructive"
        >
          <Trash2 aria-hidden className="size-5" />
          Retirer l'élément
          <span className="sr-only"> « {partName} »</span>
        </Button>
      </div>
    </div>
  );
}
