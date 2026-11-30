import { ChevronDown, ChevronUp, Repeat } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import {
  getChorus,
  getCompositionErrorMessage,
  getEditorItems,
  getSectionExcerpt,
  getSectionLabel,
  hasRepeatedChorus,
  moveOrderItem,
  toggleChorusBetweenVerses,
  toggleOrderItem,
  toOrderItems,
  type EditorItem,
} from '../composition';
import { useSetMassSectionOrder } from '../hooks/use-set-mass-section-order';
import type { MassPart } from '../types';

type SectionOrderEditorProps = {
  massId: number;
  part: MassPart;
  // Identifiant du titre visible « Sections à chanter, dans l'ordre ».
  labelledBy: string;
};

type ArrowDirection = 'up' | 'down';

// « Sections à chanter, dans l'ordre » (KAN-17, maquettes 03-Composition-messe
// : carte dépliée en mobile, panneau de droite en web). Une ligne par élément :
// case à cocher (chantée ou non), libellé (« Refrain » en bleu, « Couplet 2 »)
// et début des paroles, flèches haut et bas. Un refrain peut revenir plusieurs
// fois : « Refrain entre les couplets » le place avant chaque couplet, puis le
// retire (décision du cadrage). Chaque changement envoie la liste complète.
//
// Accessibilité : après un déplacement, le focus reste sur la flèche utilisée
// (sur l'autre si la ligne arrive en bout de liste) ; une région `status`
// annonce la nouvelle position.
export function SectionOrderEditor({
  massId,
  part,
  labelledBy,
}: SectionOrderEditorProps) {
  const setOrder = useSetMassSectionOrder(massId);
  const items = getEditorItems(part);
  const chorus = getChorus(items);
  const [announcement, setAnnouncement] = useState('');
  const arrows = useRef(new Map<string, HTMLButtonElement>());
  const pendingFocus = useRef<string | null>(null);

  // Rendu après un déplacement : le focus suit la ligne déplacée.
  useEffect(() => {
    if (pendingFocus.current === null) {
      return;
    }

    const arrow = arrows.current.get(pendingFocus.current);

    if (arrow) {
      arrow.focus();
      pendingFocus.current = null;
    }
  });

  const save = (next: EditorItem[]) => {
    setOrder.mutate(
      { partId: part.id, items: toOrderItems(next) },
      {
        onError: (error) =>
          toast.error(
            getCompositionErrorMessage(
              error,
              'items',
              "Impossible d'enregistrer l'ordre des sections. Réessayez.",
            ),
          ),
      },
    );
  };

  // Deux annonces identiques de suite ne seraient pas relues : une espace
  // insécable les distingue, une fois sur deux.
  const announce = (message: string) => {
    setAnnouncement((previous) =>
      previous === message ? `${message}\u00a0` : message,
    );
  };

  const move = (index: number, offset: -1 | 1) => {
    const next = moveOrderItem(items, index, offset);
    const target = index + offset;
    let direction: ArrowDirection = offset === -1 ? 'up' : 'down';

    if (target === 0) {
      direction = 'down';
    } else if (target === next.length - 1) {
      direction = 'up';
    }

    pendingFocus.current = `${target}-${direction}`;
    announce(
      `${getSectionLabel(items[index].section)} déplacé en position ${target + 1} sur ${next.length}`,
    );
    save(next);
  };

  if (items.length === 0) {
    return (
      <p className="text-muted-foreground">
        Aucune parole saisie pour ce cantique.
      </p>
    );
  }

  const repeated = chorus !== null && hasRepeatedChorus(items, chorus);

  return (
    <div className="space-y-3">
      <ol aria-labelledby={labelledBy} className="space-y-2">
        {items.map((item, index) => {
          const label = getSectionLabel(item.section);
          const chorusRow = item.section.type === 'refrain';
          const arrowLabel = `« ${label} », ligne ${index + 1}`;

          return (
            <li
              // Les éléments n'ont pas d'identifiant : un refrain peut revenir
              // plusieurs fois, la ligne est sa position.
              key={index}
              className={cn(
                'flex items-center gap-1 rounded-xl py-2.5 pr-1 pl-3 lg:py-3 lg:pl-3.5',
                // En sombre, `muted` est le gris des cartes : les lignes prennent
                // `secondary` pour rester visibles.
                chorusRow && item.selected
                  ? 'bg-chorus'
                  : 'bg-muted dark:bg-secondary',
                !item.selected && 'bg-muted/50 dark:bg-secondary/50',
              )}
            >
              <label className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3 lg:gap-4">
                <input
                  type="checkbox"
                  checked={item.selected}
                  onChange={() => save(toggleOrderItem(items, index))}
                  className="size-7 shrink-0 cursor-pointer accent-primary"
                />
                <span
                  className={cn(
                    'min-w-0 flex-1',
                    !item.selected && 'text-muted-foreground opacity-70',
                  )}
                >
                  <span
                    className={cn(
                      'block font-semibold',
                      chorusRow && item.selected && 'text-chorus-label',
                    )}
                  >
                    {label}
                  </span>
                  <span className="block truncate text-muted-foreground">
                    {getSectionExcerpt(item.section)}
                  </span>
                </span>
              </label>
              {(['up', 'down'] as const).map((direction) => {
                const edge =
                  direction === 'up' ? index === 0 : index === items.length - 1;

                return (
                  <Button
                    key={direction}
                    ref={(node) => {
                      const key = `${index}-${direction}`;

                      if (node) {
                        arrows.current.set(key, node);
                      } else {
                        arrows.current.delete(key);
                      }
                    }}
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={edge}
                    aria-label={`${direction === 'up' ? 'Monter' : 'Descendre'} ${arrowLabel}`}
                    onClick={() => move(index, direction === 'up' ? -1 : 1)}
                    className="size-11 shrink-0 rounded-lg text-muted-foreground hover:text-foreground"
                  >
                    {direction === 'up' ? (
                      <ChevronUp aria-hidden className="size-5" />
                    ) : (
                      <ChevronDown aria-hidden className="size-5" />
                    )}
                  </Button>
                );
              })}
            </li>
          );
        })}
      </ol>
      {chorus ? (
        <Button
          type="button"
          variant="outline"
          aria-pressed={repeated}
          onClick={() => {
            announce(
              repeated
                ? 'Refrain retiré entre les couplets'
                : 'Refrain placé avant chaque couplet',
            );
            save(toggleChorusBetweenVerses(items, chorus));
          }}
          className={cn(
            'h-11 gap-2 rounded-xl px-4 text-base font-semibold',
            repeated &&
              'border-primary bg-secondary text-secondary-foreground hover:bg-secondary',
          )}
        >
          <Repeat aria-hidden className="size-4" />
          Refrain entre les couplets
        </Button>
      ) : null}
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
