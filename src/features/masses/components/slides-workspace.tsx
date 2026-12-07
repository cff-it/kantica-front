import { useEffect, useRef, useState } from 'react';

import { useSlideEditor } from '../hooks/use-slide-editor';
import { useSlideImageUpload } from '../hooks/use-slide-image-upload';
import { getSlideTitle } from '../slides';
import type { MassSlide } from '../types';
import { SlideEditor } from './slide-editor';
import { SlideListActions } from './slide-list-actions';
import { SlidePendingNotice } from './slide-pending-notice';
import { SlideThumbnails } from './slide-thumbnails';
import { SlidesEmpty } from './slides-empty';

type SlidesWorkspaceProps = {
  massUuid: string;
  slides: MassSlide[];
  // Diapositive choisie, tenue par l'écran (`useSlideSelection`, KAN-128) :
  // toujours l'une de `slides`.
  selectedUuid: string | null;
  onSelect: (uuid: string, index: number) => void;
};

// Grand écran (KAN-124) : les miniatures à gauche, la diapositive choisie au
// centre, qui reste en vue pendant qu'on fait défiler les miniatures, et sous
// elle les choix qu'elle attend. KAN-125 : la diapositive choisie s'ouvre dans
// l'éditeur (`SlideEditor`, barre d'outils au-dessus) ; `slides` porte les
// retouches pas encore enregistrées, que les miniatures suivent. KAN-126 : les
// miniatures se réordonnent par glisser-déposer, et sous la diapositive,
// « Nouvelle diapositive », « Dupliquer » et « Supprimer ». Sans diapositive,
// « Nouvelle diapositive » et « Modifier la messe ». KAN-127 : l'envoi d'une
// image est tenu ici, au-dessus de l'éditeur : il se poursuit quand on choisit
// une autre diapositive, et l'image arrive sur celle d'où elle est partie.
export function SlidesWorkspace({
  massUuid,
  slides,
  selectedUuid,
  onSelect,
}: SlidesWorkspaceProps) {
  const editor = useSlideEditor();
  const imageUpload = useSlideImageUpload(massUuid);
  const index = slides.findIndex((slide) => slide.uuid === selectedUuid);
  const slide = slides[index];
  // Deux annonces identiques de suite ne seraient pas relues : `tick` les
  // distingue (espace insécable une fois sur deux).
  const [announcement, setAnnouncement] = useState({ text: '', tick: 0 });
  const announce = (text: string) =>
    setAnnouncement((previous) => ({ text, tick: previous.tick + 1 }));

  // Après un choix de l'encadré (KAN-124), il disparaît avec le bouton
  // touché : le focus passe à la miniature de la diapositive choisie (la
  // suivante après « Supprimer »). Seulement si le focus était encore dans la
  // diapositive ou s'est perdu : une personne passée à une autre miniature
  // pendant l'envoi le garde. La demande attend la miniature si elle n'est pas
  // encore là (rendu suivant). KAN-126 : la dernière diapositive supprimée, le
  // focus perdu passe à « Nouvelle diapositive » de la liste vide ; une
  // diapositive ajoutée depuis la liste vide, il passe à « Nouvelle
  // diapositive » sous elle (le bouton touché a disparu avec la liste vide).
  const listRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const emptyRef = useRef<HTMLDivElement>(null);
  const focusAfterRender = useRef<'thumbnail' | 'actions' | null>(null);
  const hadSlides = useRef(slides.length > 0);
  const [focusRequest, setFocusRequest] = useState(0);

  useEffect(() => {
    const emptied = hadSlides.current && slides.length === 0;

    hadSlides.current = slides.length > 0;

    const active = document.activeElement;
    const focusLost =
      !active ||
      active === document.body ||
      sectionRef.current?.contains(active) === true ||
      emptyRef.current?.contains(active) === true;

    if (emptied) {
      focusAfterRender.current = null;

      if (focusLost) {
        emptyRef.current?.querySelector<HTMLElement>('button')?.focus();
      }

      return;
    }

    if (!focusAfterRender.current || !selectedUuid) {
      return;
    }

    if (!focusLost) {
      focusAfterRender.current = null;
      return;
    }

    const target =
      focusAfterRender.current === 'actions'
        ? actionsRef.current?.querySelector<HTMLElement>('button')
        : listRef.current?.querySelector<HTMLElement>(
            `[data-slide-uuid="${CSS.escape(selectedUuid)}"]`,
          );

    if (target) {
      focusAfterRender.current = null;
      target.focus();
    }
  }, [focusRequest, slides, selectedUuid]);

  const requestFocus = (target: 'thumbnail' | 'actions') => {
    focusAfterRender.current = target;
    setFocusRequest((request) => request + 1);
  };
  const focusThumbnail = () => requestFocus('thumbnail');

  return (
    <>
      {slides.length === 0 ? (
        <SlidesEmpty
          ref={emptyRef}
          massUuid={massUuid}
          actions={
            <SlideListActions
              slide={null}
              index={-1}
              count={0}
              onSelect={(uuid, position) => {
                onSelect(uuid, position);
                requestFocus('actions');
              }}
              onAnnounce={announce}
            />
          }
        />
      ) : (
        <div className="grid grid-cols-[12rem_minmax(0,1fr)] items-start gap-6 xl:grid-cols-[14rem_minmax(0,1fr)]">
          <SlideThumbnails
            massUuid={massUuid}
            listRef={listRef}
            slides={slides}
            selectedUuid={selectedUuid}
            onSelect={onSelect}
            onMove={editor.move}
          />
          {slide ? (
            <section
              ref={sectionRef}
              aria-label={`Diapositive ${index + 1} sur ${slides.length}`}
              className="sticky top-6 space-y-4"
            >
              <SlideEditor
                key={slide.uuid}
                slide={slide}
                massUuid={massUuid}
                imageUpload={imageUpload}
              />
              <div
                ref={actionsRef}
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3"
              >
                <p className="text-base text-muted-foreground">
                  Diapositive {index + 1} sur {slides.length}
                </p>
                <SlideListActions
                  slide={slide}
                  index={index}
                  count={slides.length}
                  onSelect={onSelect}
                  onAnnounce={announce}
                />
              </div>
              <SlidePendingNotice
                massUuid={massUuid}
                slide={slide}
                onDone={focusThumbnail}
                onRemove={() => {
                  const title = getSlideTitle(slide);

                  void editor.remove(slide.uuid).then((removed) => {
                    if (removed) {
                      announce(`Diapositive « ${title} » supprimée.`);
                    }
                  });
                  focusThumbnail();
                }}
              />
            </section>
          ) : null}
        </div>
      )}
      <p role="status" className="sr-only">
        {`${announcement.text}${announcement.tick % 2 === 0 ? '' : ' '}`}
      </p>
    </>
  );
}
