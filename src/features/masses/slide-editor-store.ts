import type { QueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { getValidationMessage } from '@/lib/form-errors';

import { applySlides } from './hooks/slides-mutation';
import { massKeys } from './keys';
import {
  applySlideLayout,
  getSlidePlace,
  moveSlideAfter,
  resolveSlidePlace,
  type SlideLayoutChange,
  type SlidePlace,
} from './slide-editing';
import type { MassSlide, SlideObject } from './types';

export type SlideSave = {
  slideUuid: string;
  objects: SlideObject[];
};

// Changement de la liste des diapositives (KAN-126), envoyé au back : ajout
// (« Nouvelle diapositive », « Dupliquer »), déplacement, retour d'une
// diapositive supprimée (« Annuler »), suppression.
export type SlideChange =
  | { kind: 'create'; after: string | null; objects: SlideObject[] }
  | { kind: 'move'; slideUuid: string; after: string | null }
  | { kind: 'restore'; slideUuid: string; after: string | null }
  | { kind: 'remove'; slideUuid: string };

// Réponse à un changement : la liste à jour et la diapositive changée (celle
// ajoutée, pour un ajout).
export type SlideChangeResult = {
  slides: MassSlide[];
  slideUuid: string;
};

// État de l'enregistrement automatique, affiché dans l'en-tête : `idle` tant
// que rien n'a changé, `saving` pendant l'attente de la fin de la frappe et
// l'envoi, `saved` une fois tout enregistré, `failed` après un échec.
export type SlideSaveStatus = 'idle' | 'saving' | 'saved' | 'failed';

export type SlideEditorSnapshot = {
  // Contenu pas encore enregistré, par UUID de diapositive.
  drafts: ReadonlyMap<string, SlideObject[]>;
  // Changements de la liste en route, montrés avant la réponse (KAN-126).
  layout: readonly SlideLayoutChange[];
  status: SlideSaveStatus;
  canUndo: boolean;
  canRedo: boolean;
  // Un changement de la liste est en route : « Annuler » et « Rétablir »
  // attendent sa réponse.
  busy: boolean;
  // Une image est en cours d'envoi (KAN-127) : quitter l'écran attend qu'elle
  // soit posée sur sa diapositive.
  uploading: boolean;
};

type ContentEntry = {
  kind: 'content';
  slideUuid: string;
  before: SlideObject[];
  after: SlideObject[];
  // Saisie qui prolonge cette entrée (frappe d'un texte, couleur, taille
  // tapée) ; `null` une fois l'entrée close.
  mergeKey: string | null;
};

type MoveEntry = {
  kind: 'move';
  slideUuid: string;
  from: SlidePlace;
  to: SlidePlace;
};

// Diapositive ajoutée ou supprimée, gardée telle qu'affichée (montrée de
// nouveau avant la réponse quand elle revient).
type PresenceEntry = {
  kind: 'insert' | 'remove';
  slide: MassSlide;
  place: SlidePlace;
};

type HistoryEntry = ContentEntry | MoveEntry | PresenceEntry;

type Direction = 'undo' | 'redo';

type SlideEditorOptions = {
  massUuid: string;
  queryClient: QueryClient;
  save: (input: SlideSave) => Promise<MassSlide[]>;
  change: (input: SlideChange) => Promise<SlideChangeResult>;
};

// Envoi après une pause de la frappe, et au plus tard après 3 s de frappe
// continue.
const SAVE_DELAY_MS = 700;
const SAVE_MAX_DELAY_MS = 3000;
const HISTORY_LIMIT = 100;
// Un échec remplace la notification du précédent au lieu de s'empiler.
const SAVE_TOAST_ID = 'slide-save';
const CHANGE_TOAST_ID = 'slide-change';

const CHANGE_FAILURE_MESSAGES: Record<SlideChange['kind'], string> = {
  create: "Impossible d'ajouter la diapositive. Réessayez.",
  move: 'Impossible de déplacer la diapositive. Réessayez.',
  restore: 'Impossible de remettre la diapositive. Réessayez.',
  remove: 'Impossible de supprimer la diapositive. Réessayez.',
};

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

// Refus qu'un nouvel essai ne changerait pas : diapositive ou messe disparue,
// voisine qui n'existe plus, droit retiré.
function isDefinitiveFailure(error: unknown): boolean {
  return (
    isNotFoundError(error) ||
    isForbiddenError(error) ||
    getValidationMessage(error, 'after') !== null
  );
}

function getChangeFailureMessage(
  error: unknown,
  kind: SlideChange['kind'],
): string {
  if (isNotFoundError(error)) {
    return kind === 'create'
      ? "Cette messe n'existe plus."
      : "Cette diapositive n'existe plus : la liste a été rechargée.";
  }

  const validation = getValidationMessage(error, 'after');

  if (validation) {
    return validation;
  }

  if (isForbiddenError(error)) {
    return "Vous n'avez pas le droit de modifier cette messe.";
  }

  return CHANGE_FAILURE_MESSAGES[kind];
}

// Éditeur des diapositives d'une messe (KAN-125, KAN-126), hors de React (lu
// par `useSyncExternalStore`) :
// - chaque retouche devient le **brouillon** de sa diapositive, affiché tout
//   de suite (miniature comprise) à la place du contenu reçu du back ;
// - les brouillons partent après une pause de la frappe
//   (`PUT …/slides/{slide}`, liste complète des objets), dans la file des
//   envois sur les diapositives (`getSlidesScope`). Un brouillon n'est retiré
//   qu'une fois enregistré tel quel : changé pendant l'envoi, il repart ;
// - les changements de la liste (KAN-126 : ajout, déplacement, suppression)
//   partent tout de suite, dans la même file. Un déplacement ou une
//   suppression se voient avant la réponse (`layout`) ; un ajout, à la
//   réponse (le back donne son UUID) ;
// - l'historique (« Annuler », « Rétablir ») garde chaque retouche (contenu
//   avant et après ; une frappe continue dans une zone n'y fait qu'une
//   entrée) et chaque changement de la liste. Annuler une retouche remet le
//   contenu d'avant, qui s'enregistre comme une retouche ; annuler un
//   changement de la liste envoie le changement inverse (une diapositive
//   supprimée sort de la corbeille du back, avec son contenu). Pendant un
//   changement de la liste en route, « Annuler » et « Rétablir » attendent
//   (`busy`) : l'entrée doit d'abord être confirmée.
export class SlideEditorStore {
  readonly #options: SlideEditorOptions;
  readonly #drafts = new Map<string, SlideObject[]>();
  // Diapositives dont le brouillon attend d'être envoyé.
  readonly #queued = new Set<string>();
  // Diapositives dont le dernier envoi a échoué (brouillon gardé).
  readonly #failed = new Set<string>();
  #inFlight = 0;
  // Changements de la liste en route (KAN-126), et leur effet affiché.
  #changing = 0;
  // Images en cours d'envoi (KAN-127), jusqu'à leur pose sur la diapositive.
  #uploads = 0;
  #layout: SlideLayoutChange[] = [];
  #hasSaved = false;
  #past: HistoryEntry[] = [];
  #future: HistoryEntry[] = [];
  #timer: ReturnType<typeof setTimeout> | null = null;
  #firstQueuedAt: number | null = null;
  readonly #listeners = new Set<() => void>();
  #draftsChanged = false;
  #snapshot: SlideEditorSnapshot = {
    drafts: new Map(),
    layout: [],
    status: 'idle',
    canUndo: false,
    canRedo: false,
    busy: false,
    uploading: false,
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
  // back ; `null` si elle n'est pas affichée (supprimée, ou en train de
  // l'être).
  objectsOf(slideUuid: string): SlideObject[] | null {
    const slide = this.#displayed().find((item) => item.uuid === slideUuid);

    return slide ? (this.#drafts.get(slideUuid) ?? slide.objects) : null;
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

    this.#record({ kind: 'content', slideUuid, before, after, mergeKey });
    this.#setDraft(slideUuid, after);
  };

  // Clôt la saisie en cours : le changement suivant fera une autre entrée
  // (fin de la frappe dans une zone, choix de couleur fermé).
  seal = () => {
    const last = this.#past.at(-1);

    if (last?.kind === 'content') {
      last.mergeKey = null;
    }
  };

  // « Nouvelle diapositive » (sans objet) ou « Dupliquer » (objets de la
  // diapositive copiée), derrière `after` (`null` : au début). Renvoie l'UUID
  // de la diapositive ajoutée, `null` après un échec (notification posée).
  create = async (
    after: string | null,
    objects: SlideObject[],
  ): Promise<string | null> => {
    this.seal();
    this.#future = [];

    const result = await this.#change(
      { kind: 'create', after, objects },
      null,
      () => {},
    );

    if (!result) {
      return null;
    }

    const displayed = this.#displayed();
    const slide = displayed.find((item) => item.uuid === result.slideUuid);

    if (slide) {
      this.#record({
        kind: 'insert',
        slide,
        place: getSlidePlace(displayed, slide.uuid),
      });
      this.#emit();
    }

    return result.slideUuid;
  };

  // Déplace une diapositive derrière `after` (`null` : au début) :
  // glisser-déposer des miniatures.
  move = (slideUuid: string, after: string | null) => {
    const displayed = this.#displayed();
    const from = getSlidePlace(displayed, slideUuid);

    if (
      after === slideUuid ||
      from.after === after ||
      !displayed.some((slide) => slide.uuid === slideUuid) ||
      (after !== null && !displayed.some((slide) => slide.uuid === after))
    ) {
      return;
    }

    const entry: MoveEntry = {
      kind: 'move',
      slideUuid,
      from,
      to: getSlidePlace(moveSlideAfter(displayed, slideUuid, after), slideUuid),
    };

    this.seal();
    this.#record(entry);
    void this.#change(
      { kind: 'move', slideUuid, after },
      { kind: 'move', slideUuid, after },
      () => this.#drop(entry),
    );
  };

  // Supprime une diapositive : mise en corbeille par le back, « Annuler » la
  // remet. Ses retouches en attente partent d'abord : la corbeille garde son
  // dernier contenu. La diapositive disparaît tout de suite ; la promesse dit
  // si le back a confirmé (l'annonce aux lecteurs d'écran attend sa réponse).
  remove = (slideUuid: string): Promise<boolean> => {
    const displayed = this.#displayed();
    const slide = displayed.find((item) => item.uuid === slideUuid);

    if (!slide) {
      return Promise.resolve(false);
    }

    const entry: PresenceEntry = {
      kind: 'remove',
      slide: this.#shown(slide),
      place: getSlidePlace(displayed, slideUuid),
    };

    this.seal();
    this.#record(entry);

    return this.#sendRemoval(slideUuid, () => this.#drop(entry));
  };

  // UUID de la diapositive à choisir pour voir le changement annulé ou
  // rétabli (celle qui prend la place d'une diapositive retirée), `null` sans
  // rien à faire ou pendant un changement de la liste en route. Une entrée
  // dont la diapositive a disparu est passée.
  undo = (): string | null => this.#travel('undo');

  redo = (): string | null => this.#travel('redo');

  // « Mettre à jour » une diapositive : son brouillon et ses retouches dans
  // l'historique n'ont plus de sens.
  discard = (slideUuid: string) => {
    this.#forget(slideUuid, false);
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

  // Envoi d'une image et pose de son objet sur la diapositive (KAN-127) :
  // l'en-tête dit « Enregistrement… », et `flush` attend la fin de `task`
  // (l'objet posé, son enregistrement part comme toute retouche).
  track = async <T>(task: () => Promise<T>): Promise<T> => {
    this.#uploads += 1;
    this.#emit();

    try {
      return await task();
    } finally {
      this.#uploads -= 1;
      this.#emit();
    }
  };

  // Envoie tout de suite ce qui attend et attend la fin des envois, changements
  // de la liste et images comprises : avant de télécharger le PPTX ou de
  // quitter l'écran. Rejetée si l'enregistrement d'une retouche échoue.
  flush = (): Promise<void> => {
    this.retry();

    return new Promise((resolve, reject) => {
      const settle = () => {
        if (
          this.#queued.size > 0 ||
          this.#inFlight > 0 ||
          this.#changing > 0 ||
          this.#uploads > 0
        ) {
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

  // Diapositives dans l'ordre affiché, changements en route compris.
  #displayed(): MassSlide[] {
    return applySlideLayout(this.#serverSlides(), this.#layout);
  }

  // Diapositive telle qu'affichée, brouillon compris.
  #shown(slide: MassSlide): MassSlide {
    const draft = this.#drafts.get(slide.uuid);

    return draft ? { ...slide, objects: draft } : slide;
  }

  #travel(direction: Direction): string | null {
    if (this.#changing > 0) {
      return null;
    }

    this.seal();

    const from = direction === 'undo' ? this.#past : this.#future;

    for (let entry = from.pop(); entry; entry = from.pop()) {
      const slideUuid = this.#replay(entry, direction);

      if (slideUuid !== undefined) {
        return slideUuid;
      }
    }

    this.#emit();

    return null;
  }

  // Applique une entrée de l'historique dans un sens et la passe à l'autre
  // pile. `undefined` : l'entrée ne s'applique plus (diapositive disparue),
  // elle est oubliée.
  #replay(entry: HistoryEntry, direction: Direction): string | null | undefined {
    const undoing = direction === 'undo';
    const displayed = this.#displayed();

    if (entry.kind === 'content') {
      if (!displayed.some((slide) => slide.uuid === entry.slideUuid)) {
        return undefined;
      }

      this.#pass(entry, direction);
      this.#setDraft(entry.slideUuid, undoing ? entry.before : entry.after);

      return entry.slideUuid;
    }

    if (entry.kind === 'move') {
      if (!displayed.some((slide) => slide.uuid === entry.slideUuid)) {
        return undefined;
      }

      const after = resolveSlidePlace(
        displayed.filter((slide) => slide.uuid !== entry.slideUuid),
        undoing ? entry.from : entry.to,
      );

      this.#pass(entry, direction);
      void this.#change(
        { kind: 'move', slideUuid: entry.slideUuid, after },
        { kind: 'move', slideUuid: entry.slideUuid, after },
        (definitive) => this.#revert(entry, direction, definitive),
      );

      return entry.slideUuid;
    }

    const slideUuid = entry.slide.uuid;
    const index = displayed.findIndex((slide) => slide.uuid === slideUuid);
    // Ajoutée puis annulée, ou supprimée puis rétablie : elle repart.
    const present = (entry.kind === 'insert') !== undoing;

    if (present) {
      if (index >= 0) {
        return undefined;
      }

      const after = resolveSlidePlace(displayed, entry.place);

      this.#pass(entry, direction);
      void this.#change(
        { kind: 'restore', slideUuid, after },
        { kind: 'insert', slide: entry.slide, after },
        (definitive) => this.#revert(entry, direction, definitive),
      );

      return slideUuid;
    }

    if (index < 0) {
      return undefined;
    }

    entry.slide = this.#shown(displayed[index]);
    this.#pass(entry, direction);
    void this.#sendRemoval(slideUuid, (definitive) =>
      this.#revert(entry, direction, definitive),
    );

    return displayed[index + 1]?.uuid ?? displayed[index - 1]?.uuid ?? null;
  }

  // Entrée appliquée : elle passe à l'autre pile.
  #pass(entry: HistoryEntry, direction: Direction) {
    if (direction === 'undo') {
      this.#future.push(entry);
    } else {
      this.#past.push(entry);
    }
  }

  // Annulation ou rétablissement refusés : l'entrée quitte la pile où elle
  // était passée. Après un échec passager (réseau), elle revient à sa pile
  // d'origine, pour un nouvel essai ; après un refus définitif, elle est
  // oubliée.
  #revert(entry: HistoryEntry, direction: Direction, definitive: boolean) {
    if (direction === 'undo') {
      this.#future = this.#future.filter((item) => item !== entry);

      if (!definitive) {
        this.#past.push(entry);
      }
    } else {
      this.#past = this.#past.filter((item) => item !== entry);

      if (!definitive) {
        this.#future.push(entry);
      }
    }
  }

  // Geste refusé : son entrée quitte l'historique.
  #drop(entry: HistoryEntry) {
    this.#past = this.#past.filter((item) => item !== entry);
  }

  // Suppression envoyée après les retouches en attente ; une fois faite, le
  // brouillon de la diapositive n'a plus où aller. Vrai une fois faite.
  async #sendRemoval(
    slideUuid: string,
    onFailure: (definitive: boolean) => void,
  ): Promise<boolean> {
    this.sendPending();

    const result = await this.#change(
      { kind: 'remove', slideUuid },
      { kind: 'remove', slideUuid },
      onFailure,
    );

    if (result) {
      this.#dropDraft(slideUuid);
      this.#emit();
    }

    return result !== null;
  }

  // Envoie un changement de la liste, montré avant la réponse par `layout`.
  // Renvoie la réponse, `null` après un échec : `onFailure` est appelé
  // (`definitive` pour un refus qu'un nouvel essai ne changerait pas, la liste
  // est alors relue), puis une notification est posée.
  async #change(
    change: SlideChange,
    layout: SlideLayoutChange | null,
    onFailure: (definitive: boolean) => void,
  ): Promise<SlideChangeResult | null> {
    const { massUuid, queryClient } = this.#options;

    if (layout) {
      this.#layout = [...this.#layout, layout];
    }

    this.#changing += 1;
    this.#emit();

    try {
      const result = await this.#options.change(change);

      // La liste reçue d'abord : retiré avant, le changement montré laisserait
      // voir un instant l'ancien ordre.
      await applySlides(queryClient, massUuid, result.slides);
      this.#hasSaved = true;

      return result;
    } catch (error) {
      const definitive = isDefinitiveFailure(error);

      onFailure(definitive);
      toast.error(getChangeFailureMessage(error, change.kind), {
        id: CHANGE_TOAST_ID,
      });

      if (definitive) {
        void queryClient.invalidateQueries({
          queryKey: massKeys.slides(massUuid),
        });
      }

      return null;
    } finally {
      if (layout) {
        this.#layout = this.#layout.filter((item) => item !== layout);
      }

      this.#changing -= 1;
      this.#emit();
    }
  }

  #record(entry: HistoryEntry) {
    this.#future = [];

    const last = this.#past.at(-1);

    if (
      entry.kind === 'content' &&
      entry.mergeKey !== null &&
      last?.kind === 'content' &&
      last.mergeKey === entry.mergeKey &&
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

  #dropDraft(slideUuid: string) {
    if (this.#drafts.delete(slideUuid)) {
      this.#draftsChanged = true;
    }

    this.#queued.delete(slideUuid);
    this.#failed.delete(slideUuid);
  }

  // Oublie le brouillon d'une diapositive et ses retouches dans l'historique ;
  // `everything` : aussi ses changements de place (diapositive disparue).
  #forget(slideUuid: string, everything: boolean) {
    this.#dropDraft(slideUuid);

    const concerns = (entry: HistoryEntry) =>
      entry.kind === 'content' || entry.kind === 'move'
        ? entry.slideUuid === slideUuid &&
          (everything || entry.kind === 'content')
        : everything && entry.slide.uuid === slideUuid;

    this.#past = this.#past.filter((entry) => !concerns(entry));
    this.#future = this.#future.filter((entry) => !concerns(entry));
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
      this.#forget(slideUuid, true);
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
      this.#queued.size > 0 ||
      this.#inFlight > 0 ||
      this.#changing > 0 ||
      this.#uploads > 0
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
      layout: this.#layout,
      status,
      canUndo: this.#past.length > 0,
      canRedo: this.#future.length > 0,
      busy: this.#changing > 0,
      uploading: this.#uploads > 0,
    };
    this.#draftsChanged = false;

    for (const listener of this.#listeners) {
      listener();
    }
  }
}
