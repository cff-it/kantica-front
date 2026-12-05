import type { QueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { getValidationMessage } from '@/lib/form-errors';

import { applySlides } from './hooks/slides-mutation';
import { massKeys } from './keys';
import type { MassSlide, SlideObject } from './types';

export type SlideSave = {
  slideUuid: string;
  objects: SlideObject[];
};

// État de l'enregistrement automatique, affiché dans l'en-tête : `idle` tant
// que rien n'a changé, `saving` pendant l'attente de la fin de la frappe et
// l'envoi, `saved` une fois tout enregistré, `failed` après un échec.
export type SlideSaveStatus = 'idle' | 'saving' | 'saved' | 'failed';

export type SlideEditorSnapshot = {
  // Contenu pas encore enregistré, par UUID de diapositive.
  drafts: ReadonlyMap<string, SlideObject[]>;
  status: SlideSaveStatus;
  canUndo: boolean;
  canRedo: boolean;
};

type HistoryEntry = {
  slideUuid: string;
  before: SlideObject[];
  after: SlideObject[];
  // Saisie qui prolonge cette entrée (frappe d'un texte, couleur, taille
  // tapée) ; `null` une fois l'entrée close.
  mergeKey: string | null;
};

type SlideEditorOptions = {
  massUuid: string;
  queryClient: QueryClient;
  save: (input: SlideSave) => Promise<MassSlide[]>;
};

// Envoi après une pause de la frappe, et au plus tard après 3 s de frappe
// continue.
const SAVE_DELAY_MS = 700;
const SAVE_MAX_DELAY_MS = 3000;
const HISTORY_LIMIT = 100;
// Un échec remplace la notification du précédent au lieu de s'empiler.
const SAVE_TOAST_ID = 'slide-save';

function getSaveFailureMessage(error: unknown): string {
  const validation = getValidationMessage(error, 'objects');

  if (validation) {
    return `Modification non enregistrée. ${validation}`;
  }

  if (isForbiddenError(error)) {
    return "Vous n'avez pas le droit de modifier cette messe.";
  }

  return "Impossible d'enregistrer vos modifications. Réessayez.";
}

// Éditeur des diapositives d'une messe (KAN-125), hors de React (lu par
// `useSyncExternalStore`) :
// - chaque changement devient le **brouillon** de sa diapositive, affiché tout
//   de suite (miniature comprise) à la place du contenu reçu du back ;
// - les brouillons partent après une pause de la frappe
//   (`PUT …/slides/{slide}`, liste complète des objets), dans la file des
//   envois sur les diapositives (`getSlidesScope`). Un brouillon n'est retiré
//   qu'une fois enregistré tel quel : changé pendant l'envoi, il repart ;
// - l'historique (« Annuler », « Rétablir ») garde, pour chaque changement, la
//   diapositive et son contenu avant et après. Une frappe continue dans une
//   zone n'y fait qu'une entrée. Annuler remet le contenu d'avant, qui
//   s'enregistre comme un changement.
export class SlideEditorStore {
  readonly #options: SlideEditorOptions;
  readonly #drafts = new Map<string, SlideObject[]>();
  // Diapositives dont le brouillon attend d'être envoyé.
  readonly #queued = new Set<string>();
  // Diapositives dont le dernier envoi a échoué (brouillon gardé).
  readonly #failed = new Set<string>();
  #inFlight = 0;
  #hasSaved = false;
  #past: HistoryEntry[] = [];
  #future: HistoryEntry[] = [];
  #timer: ReturnType<typeof setTimeout> | null = null;
  #firstQueuedAt: number | null = null;
  readonly #listeners = new Set<() => void>();
  #draftsChanged = false;
  #snapshot: SlideEditorSnapshot = {
    drafts: new Map(),
    status: 'idle',
    canUndo: false,
    canRedo: false,
  };

  constructor(options: SlideEditorOptions) {
    this.#options = options;
  }

  subscribe = (listener: () => void) => {
    this.#listeners.add(listener);

    return () => {
      this.#listeners.delete(listener);
    };
  };

  getSnapshot = (): SlideEditorSnapshot => this.#snapshot;

  // Contenu affiché d'une diapositive : son brouillon, sinon celui reçu du
  // back ; `null` si elle n'existe plus.
  objectsOf(slideUuid: string): SlideObject[] | null {
    return (
      this.#drafts.get(slideUuid) ??
      this.#serverSlides().find((slide) => slide.uuid === slideUuid)
        ?.objects ??
      null
    );
  }

  // Changement fait dans l'éditeur, calculé sur le contenu affiché.
  // `mergeKey` : une saisie continue (même clé, sans geste entre-temps) ne
  // fait qu'une entrée de l'historique.
  update = (
    slideUuid: string,
    change: (objects: SlideObject[]) => SlideObject[],
    mergeKey: string | null = null,
  ) => {
    const before = this.objectsOf(slideUuid);

    if (!before) {
      return;
    }

    const after = change(before);

    if (after === before) {
      return;
    }

    this.#record({ slideUuid, before, after, mergeKey });
    this.#setDraft(slideUuid, after);
  };

  // Clôt la saisie en cours : le changement suivant fera une autre entrée
  // (fin de la frappe dans une zone, choix de couleur fermé).
  seal = () => {
    const last = this.#past.at(-1);

    if (last) {
      last.mergeKey = null;
    }
  };

  // UUID de la diapositive changée, `null` sans rien à annuler. Une entrée
  // dont la diapositive a disparu est passée.
  undo = (): string | null => this.#travel(this.#past, this.#future, 'before');

  redo = (): string | null => this.#travel(this.#future, this.#past, 'after');

  // « Mettre à jour » ou « Supprimer » une diapositive : son brouillon et son
  // historique n'ont plus de sens.
  discard = (slideUuid: string) => {
    this.#forget(slideUuid);
    this.#emit();
  };

  // « Réinitialiser les diapositives » : tout repart du programme.
  clear = () => {
    this.#clearTimer();
    this.#drafts.clear();
    this.#draftsChanged = true;
    this.#queued.clear();
    this.#failed.clear();
    this.#past = [];
    this.#future = [];
    this.#emit();
  };

  // « Réessayer » après un échec, ou retour en ligne.
  retry = () => {
    for (const slideUuid of this.#failed) {
      if (this.#drafts.has(slideUuid)) {
        this.#queued.add(slideUuid);
      }
    }

    this.#failed.clear();
    this.#sendQueued();
  };

  // Envoie tout de suite ce qui attend et attend la fin des envois : avant de
  // télécharger le PPTX ou de quitter l'écran. Rejetée si un envoi échoue.
  flush = (): Promise<void> => {
    this.retry();

    return new Promise((resolve, reject) => {
      const settle = () => {
        if (this.#queued.size > 0 || this.#inFlight > 0) {
          return;
        }

        unsubscribe();

        if (this.#failed.size > 0) {
          reject(new Error('Modifications des diapositives non enregistrées.'));
        } else {
          resolve();
        }
      };
      const unsubscribe = this.subscribe(settle);

      settle();
    });
  };

  // Écran quitté : ce qui attendait la fin de la frappe part tout de suite.
  sendPending = () => {
    if (this.#queued.size > 0) {
      this.#sendQueued();
    }
  };

  #serverSlides(): MassSlide[] {
    return (
      this.#options.queryClient.getQueryData<MassSlide[]>(
        massKeys.slides(this.#options.massUuid),
      ) ?? []
    );
  }

  #travel(
    from: HistoryEntry[],
    to: HistoryEntry[],
    side: 'before' | 'after',
  ): string | null {
    this.seal();

    for (let entry = from.pop(); entry; entry = from.pop()) {
      if (this.objectsOf(entry.slideUuid)) {
        to.push(entry);
        this.#setDraft(entry.slideUuid, entry[side]);

        return entry.slideUuid;
      }
    }

    this.#emit();

    return null;
  }

  #record(entry: HistoryEntry) {
    this.#future = [];

    const last = this.#past.at(-1);

    if (
      entry.mergeKey !== null &&
      last?.mergeKey === entry.mergeKey &&
      last.slideUuid === entry.slideUuid
    ) {
      last.after = entry.after;

      return;
    }

    this.#past.push(entry);

    if (this.#past.length > HISTORY_LIMIT) {
      this.#past.shift();
    }
  }

  #forget(slideUuid: string) {
    if (this.#drafts.delete(slideUuid)) {
      this.#draftsChanged = true;
    }

    this.#queued.delete(slideUuid);
    this.#failed.delete(slideUuid);
    this.#past = this.#past.filter((entry) => entry.slideUuid !== slideUuid);
    this.#future = this.#future.filter(
      (entry) => entry.slideUuid !== slideUuid,
    );
  }

  #setDraft(slideUuid: string, objects: SlideObject[]) {
    this.#drafts.set(slideUuid, objects);
    this.#draftsChanged = true;
    this.#queued.add(slideUuid);
    this.#failed.delete(slideUuid);
    this.#schedule();
    this.#emit();
  }

  #schedule() {
    const now = Date.now();

    this.#firstQueuedAt ??= now;

    if (this.#timer !== null) {
      clearTimeout(this.#timer);
    }

    const wait = Math.min(
      SAVE_DELAY_MS,
      Math.max(0, this.#firstQueuedAt + SAVE_MAX_DELAY_MS - now),
    );

    this.#timer = setTimeout(this.#sendQueued, wait);
  }

  #clearTimer() {
    if (this.#timer !== null) {
      clearTimeout(this.#timer);
      this.#timer = null;
    }

    this.#firstQueuedAt = null;
  }

  #sendQueued = () => {
    this.#clearTimer();

    const slideUuids = [...this.#queued];

    this.#queued.clear();

    for (const slideUuid of slideUuids) {
      const objects = this.#drafts.get(slideUuid);

      if (objects) {
        void this.#send(slideUuid, objects);
      }
    }

    this.#emit();
  };

  async #send(slideUuid: string, objects: SlideObject[]) {
    const { massUuid, queryClient, save } = this.#options;

    this.#inFlight += 1;

    try {
      const slides = await save({ slideUuid, objects });

      // La liste reçue d'abord : retiré avant, le brouillon laisserait voir
      // un instant l'ancien contenu.
      await applySlides(queryClient, massUuid, slides);

      // Rien changé depuis l'envoi : le back a ce contenu.
      if (this.#drafts.get(slideUuid) === objects) {
        this.#drafts.delete(slideUuid);
        this.#draftsChanged = true;
      }

      this.#failed.delete(slideUuid);
      this.#hasSaved = true;
    } catch (error) {
      this.#fail(slideUuid, objects, error);
    } finally {
      this.#inFlight -= 1;
      this.#emit();
    }
  }

  #fail(slideUuid: string, objects: SlideObject[], error: unknown) {
    const { massUuid, queryClient } = this.#options;

    // Diapositive supprimée entre-temps (autre appareil) : son contenu n'a
    // plus où aller, la liste est relue.
    if (isNotFoundError(error)) {
      this.#forget(slideUuid);
      toast.error("Cette diapositive n'existe plus : la liste a été rechargée.", {
        id: SAVE_TOAST_ID,
      });
      void queryClient.invalidateQueries({
        queryKey: massKeys.slides(massUuid),
      });

      return;
    }

    // Changé depuis l'envoi : le nouveau brouillon est déjà en attente.
    if (this.#drafts.get(slideUuid) === objects && !this.#queued.has(slideUuid)) {
      this.#failed.add(slideUuid);
    }

    toast.error(getSaveFailureMessage(error), { id: SAVE_TOAST_ID });
  }

  #emit() {
    const status: SlideSaveStatus =
      this.#queued.size > 0 || this.#inFlight > 0
        ? 'saving'
        : this.#failed.size > 0
          ? 'failed'
          : this.#hasSaved
            ? 'saved'
            : 'idle';

    this.#snapshot = {
      drafts: this.#draftsChanged
        ? new Map(this.#drafts)
        : this.#snapshot.drafts,
      status,
      canUndo: this.#past.length > 0,
      canRedo: this.#future.length > 0,
    };
    this.#draftsChanged = false;

    for (const listener of this.#listeners) {
      listener();
    }
  }
}
