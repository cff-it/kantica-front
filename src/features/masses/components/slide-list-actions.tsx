import { Copy, LoaderCircle, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';

import { useSlideEditor } from '../hooks/use-slide-editor';
import { getSlideTitle } from '../slides';
import type { MassSlide } from '../types';

type SlideListActionsProps = {
  // Diapositive choisie et sa place ; `null` et -1 sans diapositive.
  slide: MassSlide | null;
  index: number;
  count: number;
  onSelect: (uuid: string, index: number) => void;
  // Phrase lue aux lecteurs d'écran une fois l'action faite.
  onAnnounce: (text: string) => void;
};

type Adding = 'blank' | 'copy';

const BUTTON_CLASS =
  'h-11 gap-2 rounded-xl px-4 text-base font-semibold aria-disabled:opacity-60';

// Actions sur la liste des diapositives (KAN-126, grand écran) :
// - « Nouvelle diapositive » (vierge : fond et logo du gabarit, sans objet) et
//   « Dupliquer » (copie du contenu affiché, retouches en attente comprises)
//   ajoutent derrière la diapositive choisie, au début d'une liste vide ; la
//   diapositive ajoutée devient le choix. Le bouton attend la réponse du back,
//   qui donne son UUID ; un second clic pendant l'attente est ignoré ;
// - « Supprimer » retire la diapositive choisie tout de suite, sans
//   confirmation : le back la met à la corbeille, « Annuler » la remet. La
//   suivante devient le choix, et le focus reste sur le bouton. La suppression
//   n'est annoncée aux lecteurs d'écran qu'une fois confirmée par le back ; un
//   échec l'est par sa notification (revue de la PR). Pendant un ajout, le
//   bouton attend lui aussi : la place de la diapositive ajoutée et son
//   annonce restent justes.
export function SlideListActions({
  slide,
  index,
  count,
  onSelect,
  onAnnounce,
}: SlideListActionsProps) {
  const editor = useSlideEditor();
  const [adding, setAdding] = useState<Adding | null>(null);

  const add = async (kind: Adding) => {
    if (adding) {
      return;
    }

    setAdding(kind);

    // Le bouton se libère même si l'ajout lève une erreur (revue de la PR) :
    // aujourd'hui, un échec est notifié par l'éditeur, qui renvoie `null`.
    const uuid = await editor
      .create(
        slide?.uuid ?? null,
        kind === 'copy' && slide ? slide.objects : [],
      )
      .finally(() => setAdding(null));

    if (uuid) {
      const position = slide ? index + 1 : 0;

      onSelect(uuid, position);
      onAnnounce(
        `${kind === 'copy' ? 'Diapositive dupliquée' : 'Nouvelle diapositive ajoutée'} : diapositive ${position + 1} sur ${count + 1}.`,
      );
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        type="button"
        variant="outline"
        aria-disabled={adding !== null || undefined}
        aria-busy={adding === 'blank' || undefined}
        onClick={() => void add('blank')}
        className={BUTTON_CLASS}
      >
        {adding === 'blank' ? (
          <LoaderCircle aria-hidden className="size-5 animate-spin" />
        ) : (
          <Plus aria-hidden className="size-5" />
        )}
        Nouvelle diapositive
      </Button>
      {slide ? (
        <>
          <Button
            type="button"
            variant="outline"
            aria-disabled={adding !== null || undefined}
            aria-busy={adding === 'copy' || undefined}
            onClick={() => void add('copy')}
            className={BUTTON_CLASS}
          >
            {adding === 'copy' ? (
              <LoaderCircle aria-hidden className="size-5 animate-spin" />
            ) : (
              <Copy aria-hidden className="size-5" />
            )}
            Dupliquer
          </Button>
          <Button
            type="button"
            variant="outline"
            aria-disabled={adding !== null || undefined}
            onClick={() => {
              if (adding) {
                return;
              }

              const title = getSlideTitle(slide);

              void editor.remove(slide.uuid).then((removed) => {
                if (removed) {
                  onAnnounce(`Diapositive « ${title} » supprimée.`);
                }
              });
            }}
            className={BUTTON_CLASS}
          >
            <Trash2 aria-hidden className="size-5" />
            Supprimer
          </Button>
        </>
      ) : null}
    </div>
  );
}
