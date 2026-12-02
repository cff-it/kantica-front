import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type SensorDescriptor,
  type SensorOptions,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronDown, ChevronUp, GripVertical } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { Button } from '@/components/ui/button';
import { useMediaQuery } from '@/hooks/use-media-query';
import {
  useSortableList,
  type SortableDirection,
} from '@/hooks/use-sortable-list';
import { SORTABLE_INSTRUCTIONS, restrictToVerticalAxis } from '@/lib/sortable';
import { cn } from '@/lib/utils';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
// Animation courte des éléments qui s'écartent et du dépôt, coupée quand la
// personne a demandé moins d'animations.
const ANIMATION = { duration: 150, easing: 'ease' };

// Glisser-déposer coupé : aucun capteur, la liste ne réagit qu'aux flèches.
const NO_SENSORS: SensorDescriptor<SensorOptions>[] = [];

const CONTROL_CLASS =
  'size-11 shrink-0 rounded-lg text-muted-foreground hover:text-foreground';

export type SortableItemControls = {
  // Rang affiché, à partir de 0.
  index: number;
  count: number;
  // Vrai pour l'élément en cours de déplacement : il reste dans la liste, en
  // pointillés, à l'emplacement où il sera posé.
  isDragging: boolean;
  // Poignée de glisser-déposer (souris, doigt, clavier), à placer dans
  // l'élément ; `null` quand le glisser-déposer est coupé.
  handle: ReactNode;
  // Flèches « Monter » et « Descendre ».
  arrows: ReactNode;
};

type SortableListProps<T> = {
  items: readonly T[];
  // Identifiant stable de chaque élément, unique dans la liste.
  getId: (item: T) => string;
  // Libellé de l'élément (« Couplet 2 ») : poignée, flèches et annonces.
  getLabel: (item: T, index: number) => string;
  // Déplacement de `from` à `to` (rangs dans `items`) : glisser-déposer et
  // flèches. La liste reçue doit ensuite refléter le nouvel ordre.
  onMove: (from: number, to: number) => void;
  // Contenu de chaque élément ; la liste pose elle-même le `<li>`.
  renderItem: (item: T, controls: SortableItemControls) => ReactNode;
  // Copie qui suit le pointeur pendant le geste (le libellé par défaut).
  renderPreview?: (item: T) => ReactNode;
  className?: string;
  itemClassName?: (
    item: T,
    state: { index: number; isDragging: boolean },
  ) => string | undefined;
  previewClassName?: string;
  'aria-labelledby'?: string;
  // Coupe le glisser-déposer (pas de poignée) ; les flèches restent.
  dragDisabled?: boolean;
};

// Liste triable commune (KAN-93) : un élément se déplace en le faisant glisser
// par sa poignée (souris, doigt) ou au clavier (Espace ou Entrée pour le
// saisir, flèches pour le déplacer, Espace ou Entrée pour le poser, Échap pour
// annuler), ou par ses flèches « Monter » et « Descendre ». Le glissement ne
// part que de la poignée : sur un téléphone, le reste de la ligne fait défiler
// la page. Pendant le geste, une copie suit le pointeur et l'élément attend en
// pointillés à l'emplacement où il sera posé. Chaque déplacement est annoncé
// aux lecteurs d'écran, en français.
export function SortableList<T>({
  items,
  getId,
  getLabel,
  onMove,
  renderItem,
  renderPreview,
  className,
  itemClassName,
  previewClassName,
  'aria-labelledby': labelledBy,
  dragDisabled = false,
}: SortableListProps<T>) {
  const sortable = useSortableList({ items, getId, getLabel, onMove });
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(
    // Quelques pixels avant de partir : un simple appui sur la poignée n'est
    // pas un déplacement.
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  const activeIndex =
    activeId === null ? -1 : sortable.displayedIds.indexOf(activeId);
  const activeItem =
    activeIndex < 0 ? null : sortable.displayedItems[activeIndex];

  return (
    <DndContext
      sensors={dragDisabled ? NO_SENSORS : sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis]}
      accessibility={{
        announcements: sortable.announcements,
        screenReaderInstructions: SORTABLE_INSTRUCTIONS,
      }}
      onDragStart={({ active }) => setActiveId(String(active.id))}
      onDragEnd={(event) => {
        setActiveId(null);
        sortable.handleDragEnd(event);
      }}
      onDragCancel={() => setActiveId(null)}
    >
      <SortableContext
        items={sortable.displayedIds}
        strategy={verticalListSortingStrategy}
        disabled={dragDisabled}
      >
        <ol aria-labelledby={labelledBy} className={className}>
          {sortable.displayedItems.map((item, index) => {
            const id = sortable.displayedIds[index];

            return (
              <SortableRow
                key={id}
                id={id}
                index={index}
                count={sortable.displayedIds.length}
                label={getLabel(item, index)}
                reducedMotion={reducedMotion}
                dragDisabled={dragDisabled}
                className={(isDragging) =>
                  itemClassName?.(item, { index, isDragging })
                }
                registerArrow={sortable.registerArrow}
                onArrow={(offset) => sortable.moveBy(id, offset)}
                render={(controls) => renderItem(item, controls)}
              />
            );
          })}
        </ol>
      </SortableContext>
      {dragDisabled
        ? null
        : createPortal(
            <DragOverlay
              dropAnimation={reducedMotion ? null : ANIMATION}
              modifiers={[restrictToVerticalAxis]}
            >
              {activeItem === null ? null : (
                <div
                  className={cn(
                    'h-full cursor-grabbing rounded-xl bg-card shadow-lg ring-2 ring-primary',
                    previewClassName,
                  )}
                >
                  {renderPreview
                    ? renderPreview(activeItem)
                    : getLabel(activeItem, activeIndex)}
                </div>
              )}
            </DragOverlay>,
            document.body,
          )}
      <p role="status" className="sr-only">
        {sortable.announcementText}
      </p>
    </DndContext>
  );
}

type SortableRowProps = {
  id: string;
  index: number;
  count: number;
  label: string;
  reducedMotion: boolean;
  dragDisabled: boolean;
  className: (isDragging: boolean) => string | undefined;
  registerArrow: (
    id: string,
    direction: SortableDirection,
  ) => (node: HTMLButtonElement | null) => void;
  onArrow: (offset: -1 | 1) => void;
  render: (controls: SortableItemControls) => ReactNode;
};

function SortableRow({
  id,
  index,
  count,
  label,
  reducedMotion,
  dragDisabled,
  className,
  registerArrow,
  onArrow,
  render,
}: SortableRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id,
    transition: reducedMotion ? null : ANIMATION,
    attributes: { roleDescription: 'élément déplaçable' },
  });
  const position = `« ${label} », ligne ${index + 1}`;

  const handle = dragDisabled ? null : (
    <Button
      ref={setActivatorNodeRef}
      type="button"
      variant="ghost"
      size="icon"
      {...attributes}
      {...listeners}
      aria-label={`Déplacer ${position}`}
      // `touch-none` : sur un écran tactile, le doigt posé sur la poignée
      // déplace l'élément au lieu de faire défiler la page.
      className={cn(
        CONTROL_CLASS,
        'cursor-grab touch-none active:cursor-grabbing',
      )}
    >
      <GripVertical aria-hidden className="size-5" />
    </Button>
  );

  const arrows = (['up', 'down'] as const).map((direction) => {
    const up = direction === 'up';

    return (
      <Button
        key={direction}
        ref={registerArrow(id, direction)}
        type="button"
        variant="ghost"
        size="icon"
        disabled={up ? index === 0 : index === count - 1}
        aria-label={`${up ? 'Monter' : 'Descendre'} ${position}`}
        onClick={() => onArrow(up ? -1 : 1)}
        className={CONTROL_CLASS}
      >
        {up ? (
          <ChevronUp aria-hidden className="size-5" />
        ) : (
          <ChevronDown aria-hidden className="size-5" />
        )}
      </Button>
    );
  });

  return (
    <li
      ref={setNodeRef}
      data-sortable-id={id}
      style={{
        transform: CSS.Translate.toString(transform),
        transition: transition ?? undefined,
      }}
      className={cn(
        className(isDragging),
        // L'emplacement où l'élément sera posé : en pointillés, estompé.
        isDragging &&
          'opacity-60 outline-2 outline-offset-2 outline-primary outline-dashed',
      )}
    >
      {render({ index, count, isDragging, handle, arrows: <>{arrows}</> })}
    </li>
  );
}
