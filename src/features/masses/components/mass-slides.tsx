import { useEffect, useEffectEvent, useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';
import { useReturnFocus } from '@/hooks/use-return-focus';
import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { requestPageFullscreen } from '@/lib/fullscreen';

import { useMassSlides } from '../hooks/use-mass-slides';
import {
  SlideEditorContext,
  useSlideEditorSnapshot,
  useSlideEditorStore,
} from '../hooks/use-slide-editor';
import { useSlideSelection } from '../hooks/use-slide-selection';
import {
  applySlideDrafts,
  applySlideLayout,
  getHistoryShortcut,
  isTextEntry,
} from '../slide-editing';
import type { MassComposition, MassSlide } from '../types';
import { DownloadPptxButton } from './download-pptx-button';
import { MassNotFound } from './mass-not-found';
import { MassSlidesHeader } from './mass-slides-header';
import { SlideSaveControls } from './slide-save-controls';
import { SlideSavesGuard } from './slide-saves-guard';
import { SlidesEmpty } from './slides-empty';
import { SlidesList } from './slides-list';
import { SlidesProjection } from './slides-projection';
import { SlidesWorkspace } from './slides-workspace';

const NO_SLIDES: MassSlide[] = [];

// Écran des diapositives d'une messe (KAN-124, cadrage du lot 9) : dès `lg`,
// les miniatures à gauche et la diapositive choisie au centre, avec les choix
// qu'attend une diapositive retouchée et « Réinitialiser les diapositives » ;
// sous `lg`, la consultation seule (diapositives et repères). La lecture des
// diapositives les génère la première fois, puis les accorde à la messe.
// KAN-128 : « Télécharger le PPTX » (dans l'en-tête dès `lg`, fixé en bas
// dessous) et « Projeter », qui part de la diapositive choisie (la première
// sous `lg`) ; à la fin de la projection, la dernière diapositive affichée
// devient le choix. KAN-125 : l'éditeur (`useSlideEditorStore`) tient les
// retouches pas encore enregistrées, que tout l'écran montre (diapositive,
// miniatures, projection), leur enregistrement automatique et l'historique ;
// « Annuler » et « Rétablir » (boutons de l'en-tête, Ctrl ou ⌘ + Z, Maj + Ctrl
// ou ⌘ + Z, Ctrl + Y) choisissent la diapositive qu'ils changent. KAN-126 : les
// changements de la liste en route (déplacement, suppression, retour) se
// voient avant la réponse du back (`layout` de l'éditeur).
export function MassSlides({ mass }: { mass: MassComposition }) {
  const isWeb = useMediaQuery(LG_MEDIA_QUERY);
  const slides = useMassSlides(mass.uuid);
  const editor = useSlideEditorStore(mass.uuid);
  const { drafts, layout } = useSlideEditorSnapshot(editor);
  const list = useMemo(
    () =>
      applySlideDrafts(applySlideLayout(slides.data ?? NO_SLIDES, layout), drafts),
    [slides.data, layout, drafts],
  );
  const selection = useSlideSelection(list);
  // Place de départ de la projection en cours, `null` hors projection.
  const [projection, setProjection] = useState<number | null>(null);
  const returnFocus = useReturnFocus();

  // Plus rien à projeter (diapositives supprimées entre-temps) : la projection
  // s'arrête.
  if (projection !== null && list.length === 0) {
    setProjection(null);
  }

  // La diapositive changée devient le choix ; sa place est corrigée au rendu
  // (une diapositive remise n'est pas encore dans `list`).
  const travel = (direction: 'undo' | 'redo') => {
    const slideUuid = direction === 'undo' ? editor.undo() : editor.redo();

    if (slideUuid) {
      selection.select(slideUuid, selection.index);
    }
  };

  // Raccourcis de l'historique, hors d'un champ de saisie (le texte en cours
  // de frappe a son propre « Annuler ») et hors d'une fenêtre ouverte
  // (projection, confirmation).
  const onHistoryKey = useEffectEvent((event: KeyboardEvent) => {
    const direction = getHistoryShortcut(event);

    if (
      !direction ||
      event.defaultPrevented ||
      isTextEntry(event.target) ||
      (event.target instanceof Element &&
        event.target.closest('[role="dialog"], [role="alertdialog"]'))
    ) {
      return;
    }

    event.preventDefault();
    travel(direction);
  });

  useEffect(() => {
    if (!isWeb) {
      return;
    }

    const listener = (event: KeyboardEvent) => onHistoryKey(event);

    window.addEventListener('keydown', listener);

    return () => window.removeEventListener('keydown', listener);
  }, [isWeb]);

  if (slides.isError && isNotFoundError(slides.error)) {
    return <MassNotFound />;
  }

  const project = (opener: HTMLElement) => {
    returnFocus.remember(opener);
    // Pendant le clic : le navigateur refuse le plein écran demandé plus tard.
    requestPageFullscreen();
    setProjection(isWeb ? Math.max(selection.index, 0) : 0);
  };

  const hasSlides = list.length > 0;

  return (
    <SlideEditorContext value={editor}>
      <MassSlidesHeader
        mass={mass}
        count={slides.data ? list.length : null}
        canReset={isWeb && slides.data !== undefined}
        onProject={hasSlides ? project : null}
        showDownload={isWeb && hasSlides}
        prepareDownload={editor.flush}
        editorControls={
          isWeb && slides.data !== undefined ? (
            <SlideSaveControls
              onUndo={() => travel('undo')}
              onRedo={() => travel('redo')}
            />
          ) : null
        }
      />
      {slides.data ? (
        isWeb ? (
          <SlidesWorkspace
            massUuid={mass.uuid}
            slides={list}
            selectedUuid={selection.uuid}
            onSelect={selection.select}
          />
        ) : list.length === 0 ? (
          <SlidesEmpty massUuid={mass.uuid} />
        ) : (
          <div className="pb-20">
            <SlidesList massUuid={mass.uuid} slides={list} />
            {/* Au-dessus de la barre d'onglets de `AppLayout`
                (`--tabbar-height`), comme dans l'aperçu du programme. */}
            <div className="fixed inset-x-0 bottom-(--tabbar-height) z-30 border-t bg-background px-4 py-3 lg:hidden">
              <DownloadPptxButton
                massUuid={mass.uuid}
                prepare={editor.flush}
                className="mx-auto flex max-w-xl"
              />
            </div>
          </div>
        )
      ) : slides.isPending ? (
        <p role="status" className="py-12 text-center text-muted-foreground">
          Chargement des diapositives…
        </p>
      ) : (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 py-12 text-center"
        >
          <p className="text-destructive">
            {isForbiddenError(slides.error)
              ? "Votre compte n'a pas le droit de modifier cette messe."
              : 'Impossible de charger les diapositives.'}
          </p>
          {isForbiddenError(slides.error) ? null : (
            <Button
              variant="outline"
              className="h-12 rounded-xl px-5 text-base font-semibold"
              onClick={() => void slides.refetch()}
            >
              Réessayer
            </Button>
          )}
        </div>
      )}
      {projection !== null && hasSlides ? (
        <SlidesProjection
          massUuid={mass.uuid}
          slides={list}
          startIndex={projection}
          onClose={(index) => {
            setProjection(null);

            const last = list[index];

            if (isWeb && last) {
              selection.select(last.uuid, index);
            }
          }}
          onCloseAutoFocus={returnFocus.onCloseAutoFocus}
        />
      ) : null}
      <SlideSavesGuard />
    </SlideEditorContext>
  );
}
