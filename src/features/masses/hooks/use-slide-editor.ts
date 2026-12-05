import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  use,
  useEffect,
  useState,
  useSyncExternalStore,
} from 'react';

import {
  applyMassSlideAction,
  createMassSlide,
  moveMassSlide,
  restoreMassSlide,
  updateMassSlide,
} from '../api/mass-slides';
import { massKeys } from '../keys';
import {
  SlideEditorStore,
  type SlideChange,
  type SlideChangeResult,
  type SlideSave,
} from '../slide-editor-store';
import { getSlidesScope } from './slides-mutation';

// Éditeur des diapositives d'une messe (KAN-125), partagé par l'écran :
// en-tête (état de l'enregistrement, « Annuler », « Rétablir »), diapositive
// choisie, choix d'une diapositive retouchée, miniatures et actions sur la
// liste (KAN-126). `null` hors de l'écran des diapositives.
export const SlideEditorContext = createContext<SlideEditorStore | null>(null);

// Changement de la liste envoyé à sa route (KAN-126).
async function sendSlideChange(
  massUuid: string,
  change: SlideChange,
): Promise<SlideChangeResult> {
  switch (change.kind) {
    case 'create':
      return createMassSlide(massUuid, change.after, change.objects);
    case 'move':
      return {
        slides: await moveMassSlide(massUuid, change.slideUuid, change.after),
        slideUuid: change.slideUuid,
      };
    case 'restore':
      return {
        slides: await restoreMassSlide(
          massUuid,
          change.slideUuid,
          change.after,
        ),
        slideUuid: change.slideUuid,
      };
    case 'remove':
      return {
        slides: await applyMassSlideAction(
          massUuid,
          change.slideUuid,
          'delete',
        ),
        slideUuid: change.slideUuid,
      };
  }
}

// Crée l'éditeur de l'écran. Tenu par `MassSlides`, au-dessus de la bascule
// mobile / web : un enregistrement en route continue si la fenêtre rétrécit.
export function useSlideEditorStore(massUuid: string): SlideEditorStore {
  const queryClient = useQueryClient();
  const save = useMutation({
    mutationKey: massKeys.slideSaves(massUuid),
    scope: getSlidesScope(massUuid),
    // Hors ligne, l'envoi est tenté quand même : son échec s'affiche (« Non
    // enregistré », « Réessayer ») au lieu d'un enregistrement sans fin.
    networkMode: 'always',
    mutationFn: ({ slideUuid, objects }: SlideSave) =>
      updateMassSlide(massUuid, slideUuid, objects),
  });
  // KAN-126 : ajout, déplacement, suppression, retour d'une diapositive, dans
  // la même file que les enregistrements (l'ordre des gestes est gardé).
  const change = useMutation({
    mutationKey: massKeys.slideChanges(massUuid),
    scope: getSlidesScope(massUuid),
    networkMode: 'always',
    mutationFn: (input: SlideChange) => sendSlideChange(massUuid, input),
  });
  const [store] = useState(
    () =>
      new SlideEditorStore({
        massUuid,
        queryClient,
        save: save.mutateAsync,
        change: change.mutateAsync,
      }),
  );

  useEffect(() => {
    // De retour en ligne, un enregistrement échoué repart.
    const retry = () => store.retry();

    window.addEventListener('online', retry);

    return () => {
      window.removeEventListener('online', retry);
      store.sendPending();
    };
  }, [store]);

  return store;
}

export function useSlideEditorSnapshot(store: SlideEditorStore) {
  return useSyncExternalStore(store.subscribe, store.getSnapshot);
}

export function useSlideEditor(): SlideEditorStore {
  const store = use(SlideEditorContext);

  if (!store) {
    throw new Error('useSlideEditor : hors de l’écran des diapositives.');
  }

  return store;
}
