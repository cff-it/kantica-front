import { useEffect, useRef, useState } from 'react';

import { keepSelection } from '../slides';
import type { MassSlide } from '../types';
import { SlidePendingNotice } from './slide-pending-notice';
import { SlideThumbnails } from './slide-thumbnails';
import { SlideView } from './slide-view';

type SlidesWorkspaceProps = {
  massUuid: string;
  slides: MassSlide[];
};

// Grand écran (KAN-124) : les miniatures à gauche, la diapositive choisie au
// centre, qui reste en vue pendant qu'on fait défiler les miniatures, et sous
// elle les choix qu'elle attend. L'éditeur s'y ajoutera (KAN-125 à KAN-127).
// Une diapositive qui disparaît (supprimée, réinitialisation) laisse la place
// choisie à celle qui la suit.
export function SlidesWorkspace({ massUuid, slides }: SlidesWorkspaceProps) {
  const [selection, setSelection] = useState<{
    uuid: string | null;
    index: number;
  }>({ uuid: slides[0]?.uuid ?? null, index: 0 });
  const selectedUuid = keepSelection(slides, selection.uuid, selection.index);
  const index = slides.findIndex((slide) => slide.uuid === selectedUuid);
  const slide = slides[index];

  // Celle qui a pris la place d'une diapositive disparue devient le choix, et
  // la place retenue suit la diapositive choisie : un changement suivant de la
  // liste part de là (motif « ajuster un état pendant le rendu »).
  if (selectedUuid !== selection.uuid || index !== selection.index) {
    setSelection({ uuid: selectedUuid, index });
  }

  // Après un choix enregistré, l'encadré disparaît avec le bouton touché : le
  // focus passe à la miniature de la diapositive choisie dans la liste reçue
  // (la suivante après « Supprimer »), présente aussi dans la liste d'avant.
  // Seulement si le focus était encore dans la diapositive ou s'est perdu :
  // une personne passée à une autre miniature pendant l'envoi le garde. La
  // demande attend la miniature si elle n'est pas encore là (rendu suivant).
  const listRef = useRef<HTMLOListElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const focusAfterRender = useRef<string | null>(null);
  const [focusRequest, setFocusRequest] = useState(0);

  useEffect(() => {
    const target = focusAfterRender.current;

    if (!target) {
      return;
    }

    const active = document.activeElement;
    const focusLost =
      !active ||
      active === document.body ||
      sectionRef.current?.contains(active) === true;

    if (!focusLost) {
      focusAfterRender.current = null;
      return;
    }

    const button = listRef.current?.querySelector<HTMLElement>(
      `[data-slide-uuid="${CSS.escape(target)}"]`,
    );

    if (button) {
      focusAfterRender.current = null;
      button.focus();
    }
  }, [focusRequest, slides]);

  return (
    <div className="grid grid-cols-[11rem_minmax(0,1fr)] items-start gap-6 xl:grid-cols-[13rem_minmax(0,1fr)]">
      <SlideThumbnails
        listRef={listRef}
        slides={slides}
        selectedUuid={selectedUuid}
        onSelect={(uuid, position) => setSelection({ uuid, index: position })}
      />
      {slide ? (
        <section
          ref={sectionRef}
          aria-label={`Diapositive ${index + 1} sur ${slides.length}`}
          className="sticky top-6 space-y-4"
        >
          <SlideView
            slide={slide}
            className="rounded-xl shadow-lg shadow-slide/25"
          />
          <p className="text-base text-muted-foreground">
            Diapositive {index + 1} sur {slides.length}
          </p>
          <SlidePendingNotice
            massUuid={massUuid}
            slide={slide}
            onDone={(next) => {
              focusAfterRender.current = keepSelection(
                next,
                slide.uuid,
                index,
              );
              setFocusRequest((request) => request + 1);
            }}
          />
        </section>
      ) : null}
    </div>
  );
}
