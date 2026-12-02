import { Repeat } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { SortableList } from '@/components/common/sortable-list';
import { Button } from '@/components/ui/button';
import { haveSameOrder, moveItem } from '@/lib/sortable';
import { cn } from '@/lib/utils';

import {
  getChorus,
  getCompositionErrorMessage,
  getEditorItems,
  getOrderItemKeys,
  getSectionExcerpt,
  getSectionLabel,
  hasRepeatedChorus,
  toggleChorusBetweenVerses,
  toggleOrderItem,
  toOrderItems,
  type EditorItem,
} from '../composition';
import { useSetMassSectionOrder } from '../hooks/use-set-mass-section-order';
import type { MassPart } from '../types';

type SectionOrderEditorProps = {
  massUuid: string;
  part: MassPart;
  // Identifiant du titre visible « Sections à chanter, dans l'ordre ».
  labelledBy: string;
};

type Row = EditorItem & { key: string };

// « Sections à chanter, dans l'ordre » (KAN-17, maquettes 03-Composition-messe
// : carte dépliée en mobile, panneau de droite en web). Une ligne par élément :
// poignée de glisser-déposer (KAN-93), case à cocher (chantée ou non), libellé
// (« Refrain » en bleu, « Couplet 2 ») et début des paroles, flèches haut et
// bas. Le déplacement, ses annonces et le retour du focus sont ceux de la liste
// triable commune (`SortableList`). Un refrain peut revenir plusieurs fois :
// « Refrain entre les couplets » le place avant chaque couplet, puis le retire
// (décision du cadrage). Chaque changement envoie la liste complète.
export function SectionOrderEditor({
  massUuid,
  part,
  labelledBy,
}: SectionOrderEditorProps) {
  const setOrder = useSetMassSectionOrder(massUuid);
  const items = getEditorItems(part);
  // Clés posées par le dernier déplacement : chaque ligne garde la sienne, même
  // un refrain répété passé au-dessus de son jumeau (les clés calculées d'après
  // le rang d'occurrence s'échangeraient, et le focus partirait sur le jumeau,
  // revue de la PR). Valables tant que la suite des sections reçue est celle
  // attendue ; sinon (refrain ajouté ou retiré, autre cantique), les clés
  // repartent du rang d'occurrence.
  const [movedKeys, setMovedKeys] = useState<{
    sections: number[];
    keys: string[];
  } | null>(null);
  const sectionIds = items.map((item) => item.section_id);
  const keys =
    movedKeys !== null && haveSameOrder(movedKeys.sections, sectionIds)
      ? movedKeys.keys
      : getOrderItemKeys(items);
  const rows: Row[] = items.map((item, index) => ({ ...item, key: keys[index] }));
  const chorus = getChorus(items);
  const [announcement, setAnnouncement] = useState('');

  const save = (next: EditorItem[]) => {
    setOrder.mutate(
      { partId: part.id, items: toOrderItems(next) },
      {
        onError: (error) =>
          toast.error(
            getCompositionErrorMessage(
              error,
              'items',
              "Impossible d'enregistrer l'ordre des strophes. Réessayez.",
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

  if (items.length === 0) {
    return (
      <p className="text-muted-foreground">
        Aucune parole saisie pour ce chant.
      </p>
    );
  }

  const repeated = chorus !== null && hasRepeatedChorus(items, chorus);

  return (
    <div className="space-y-3">
      <SortableList
        items={rows}
        getId={(row) => row.key}
        getLabel={(row) => getSectionLabel(row.section)}
        onMove={(from, to) => {
          const next = moveItem(items, from, to);

          setMovedKeys({
            sections: next.map((item) => item.section_id),
            keys: moveItem(keys, from, to),
          });
          save(next);
        }}
        aria-labelledby={labelledBy}
        className="space-y-2"
        itemClassName={(row) =>
          cn(
            'flex items-center gap-1 rounded-xl py-2.5 pr-1 pl-1 lg:py-3',
            // En sombre, `muted` est le gris des cartes : les lignes prennent
            // `secondary` pour rester visibles.
            row.section.type === 'refrain' && row.selected
              ? 'bg-chorus'
              : 'bg-muted dark:bg-secondary',
            !row.selected && 'bg-muted/50 dark:bg-secondary/50',
          )
        }
        renderPreview={(row) => (
          <span className="flex h-full min-w-0 flex-col justify-center px-4 py-2.5">
            <span className="block font-semibold">
              {getSectionLabel(row.section)}
            </span>
            <span className="block truncate text-muted-foreground">
              {getSectionExcerpt(row.section)}
            </span>
          </span>
        )}
        renderItem={(row, { handle, arrows }) => {
          const chorusRow = row.section.type === 'refrain';

          return (
            <>
              {handle}
              <label className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3 lg:gap-4">
                <input
                  type="checkbox"
                  checked={row.selected}
                  onChange={() =>
                    save(
                      toggleOrderItem(
                        items,
                        rows.findIndex(({ key }) => key === row.key),
                      ),
                    )
                  }
                  className="size-7 shrink-0 cursor-pointer accent-primary"
                />
                <span
                  className={cn(
                    'min-w-0 flex-1',
                    !row.selected && 'text-muted-foreground opacity-70',
                  )}
                >
                  <span
                    className={cn(
                      'block font-semibold',
                      chorusRow && row.selected && 'text-chorus-label',
                    )}
                  >
                    {getSectionLabel(row.section)}
                  </span>
                  <span className="block truncate text-muted-foreground">
                    {getSectionExcerpt(row.section)}
                  </span>
                </span>
              </label>
              {arrows}
            </>
          );
        }}
      />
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
