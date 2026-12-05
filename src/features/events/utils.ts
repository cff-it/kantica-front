import { parseAriary } from '@/lib/ariary';
import {
  formatChoirDay,
  formatChoirTime,
  getChoirDateParts,
  toChoirDateInput,
  toChoirTimeInput,
} from '@/lib/choir-time';
import { getFullName } from '@/lib/names';
import { paths } from '@/lib/paths';

import { formatCoordinates, parseCoordinates } from './coordinates';
import type {
  EventFormInput,
  EventTypeFormInput,
  EventTypesFormInput,
  PlaceFormInput,
  SubscriptionFormInput,
} from './schemas';
import type {
  EventDetail,
  EventInput,
  EventListItem,
  EventManager,
  EventStatus,
  EventType,
  EventTypeInput,
  ListSubscriptionBadge,
  OwnSubscription,
  OwnSubscriptionInput,
  Place,
  PlaceInput,
  SubscriptionGuest,
  SubscriptionReason,
} from './types';

// Erreur du back posée sous une rangée de deux champs (date et heure du début,
// de la fin, de l'ouverture ou de la clôture des inscriptions) : les deux
// champs la signalent et y renvoient.
export function getRowErrorProps(errorId: string, error: unknown) {
  return error
    ? { 'aria-invalid': true as const, 'aria-describedby': errorId }
    : {};
}

export const EVENT_STATUS_LABELS: Record<EventStatus, string> = {
  upcoming: 'À venir',
  ongoing: 'En cours',
  finished: 'Terminé',
  cancelled: 'Annulé',
};

// Couleur de départ d'un type ajouté : une valeur (le Bleu CFF de la charte),
// que la chorale change à son gré, comme pour une catégorie de chants.
export const NEW_EVENT_TYPE_COLOR = '#3a6fc9';

// Heure de départ d'un nouvel événement : celle des répétitions (15 h, comme
// le formulaire de KAN-12).
const DEFAULT_START_TIME = '15:00';

type EventDates = Pick<EventListItem, 'date_start' | 'date_end'>;

function isSameChoirDay(a: string, b: string): boolean {
  return toChoirDateInput(a) === toChoirDateInput(b);
}

function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

// Heures d'une ligne de liste, à l'heure de la chorale : « 17 h 00 – 19 h 30 »
// quand l'événement finit le jour même, « 17 h 00, jusqu'au dim. 6 déc. » sur
// plusieurs jours, l'heure de début seule sans fin.
export function formatEventHours(event: EventDates): string {
  const start = formatChoirTime(event.date_start);

  if (!event.date_end) {
    return start;
  }

  if (isSameChoirDay(event.date_start, event.date_end)) {
    return `${start} – ${formatChoirTime(event.date_end)}`;
  }

  const { weekday, day, month } = getChoirDateParts(event.date_end);

  return `${start}, jusqu'au ${weekday} ${day} ${month}`;
}

// « 17 h 00 – 19 h 30 · Salle paroissiale », ou les heures seules sans lieu.
export function formatEventHoursAndPlace(
  event: EventDates & { place: Pick<Place, 'name'> | null },
): string {
  return [formatEventHours(event), event.place?.name]
    .filter(Boolean)
    .join(' · ');
}

// Date et heures de la fiche, en deux lignes : « Samedi 5 décembre 2026 » et
// « 17 h 00 – 19 h 30 » ; sur plusieurs jours, « Samedi 5 décembre 2026,
// 17 h 00 » et « jusqu'au dimanche 6 décembre 2026, 12 h 00 ».
export function formatEventSchedule(event: EventDates): {
  day: string;
  hours: string;
} {
  if (event.date_end && !isSameChoirDay(event.date_start, event.date_end)) {
    return {
      day: `${formatChoirDay(event.date_start, true)}, ${formatChoirTime(event.date_start)}`,
      hours: `jusqu'au ${lowerFirst(formatChoirDay(event.date_end, true))}, ${formatChoirTime(event.date_end)}`,
    };
  }

  return {
    day: formatChoirDay(event.date_start, true),
    hours: formatEventHours(event),
  };
}

// Lien « Voir sur la carte » d'un lieu (décision du cadrage) : ses coordonnées,
// sinon son adresse ; sans l'une ni l'autre, pas de lien. Adresse universelle
// de Google Maps, qui ouvre l'application sur un téléphone.
export function getPlaceMapUrl(
  place: Pick<Place, 'address' | 'latitude' | 'longitude'>,
): string | null {
  const query =
    place.latitude !== null && place.longitude !== null
      ? `${place.latitude},${place.longitude}`
      : place.address?.trim();

  return query
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
    : null;
}

// Retour de la fiche : la liste quittée (onglet, type et page), posée par le
// lien de la ligne (`state.from`) ; sinon, ou pour toute autre valeur, la
// liste « À venir ».
export function readEventsListPath(state: unknown): string {
  const from =
    typeof state === 'object' && state !== null && 'from' in state
      ? state.from
      : undefined;

  return typeof from === 'string' &&
    (from === paths.events || from.startsWith(`${paths.events}?`))
    ? from
    : paths.events;
}

// « 1 événement », « 3 événements ».
export function formatEventsCount(count: number): string {
  return `${count} ${count > 1 ? 'événements' : 'événement'}`;
}

// Intitulé proposé pour un type : son nom, vide pour « Autre » (l'intitulé est
// alors à écrire, comme dans le formulaire de KAN-12).
export function getDefaultEventName(
  type: Pick<EventType, 'name' | 'code'> | undefined,
): string {
  return !type || type.code === 'autre' ? '' : type.name;
}

// « 0 inscrit », « 1 inscrit », « 3 inscrits ».
export function formatSubscriptionsCount(count: number): string {
  return `${count} ${count > 1 ? 'inscrits' : 'inscrit'}`;
}

// « 1 invité », « 3 invités ».
export function formatGuestsCount(count: number): string {
  return `${count} ${count > 1 ? 'invités' : 'invité'}`;
}

// Motifs d'une inscription (KAN-119), dans l'ordre du choix.
export const SUBSCRIPTION_REASON_LABELS: Record<SubscriptionReason, string> = {
  invitation: 'Invitation',
  possible_absence: 'Absence possible',
  other: 'Autre',
};

// Nom d'un invité : prénom (facultatif) et nom.
export function getGuestName(
  guest: Pick<SubscriptionGuest, 'first_name' | 'last_name'>,
): string {
  return getFullName(guest);
}

// Clôture des inscriptions qui vaut : la date fixée, jamais après le début
// (même avancé depuis) ; sans elle, le début de l'événement (comme le back).
export function getSubscriptionsCloseAt(
  event: Pick<EventDetail, 'date_start' | 'subscriptions_close_at'>,
): string {
  const close = event.subscriptions_close_at;

  return close && new Date(close) < new Date(event.date_start)
    ? close
    : event.date_start;
}

// « samedi 12 décembre 2026, 17 h 00 ».
function formatChoirMoment(value: string): string {
  return `${lowerFirst(formatChoirDay(value, true))}, ${formatChoirTime(value)}`;
}

// Badge d'inscription d'une ligne « À venir » (KAN-119) : « Inscrit » quand le
// compte connecté l'est, sinon « Inscriptions ouvertes » tant qu'on peut
// s'inscrire ; rien pour un événement annulé.
export function getListSubscriptionBadge(
  event: EventListItem,
): ListSubscriptionBadge | null {
  if (event.status === 'cancelled') {
    return null;
  }

  if (event.me?.subscribed) {
    return 'subscribed';
  }

  return event.subscriptions_status === 'open' ? 'open' : null;
}

// État des inscriptions de la fiche : un libellé court (le badge) et une
// phrase avec la date qui compte.
export function getSubscriptionsState(
  event: Pick<
    EventDetail,
    | 'date_start'
    | 'status'
    | 'subscriptions_status'
    | 'subscriptions_open_at'
    | 'subscriptions_close_at'
    | 'subscriptions_count'
  >,
): { label: string; detail: string | null } {
  switch (event.subscriptions_status) {
    case 'open':
      return {
        label: 'Ouvertes',
        detail: `Jusqu'au ${formatChoirMoment(getSubscriptionsCloseAt(event))}.`,
      };
    case 'planned':
      return {
        label: 'Pas encore ouvertes',
        detail: event.subscriptions_open_at
          ? `À partir du ${formatChoirMoment(event.subscriptions_open_at)}.`
          : null,
      };
    case 'closed':
      return {
        label: 'Closes',
        detail:
          event.status === 'cancelled'
            ? "L'événement est annulé."
            : `Depuis le ${formatChoirMoment(getSubscriptionsCloseAt(event))}.`,
      };
    default:
      // Inscriptions retirées d'un événement qui en avait : elles restent
      // enregistrées (et reviennent si on les rouvre).
      return event.subscriptions_count > 0
        ? {
            label: 'Closes',
            detail:
              "L'événement ne prend plus d'inscriptions : celles déjà enregistrées restent.",
          }
        : {
            label: 'Sans inscription',
            detail: "Cet événement ne prend pas d'inscriptions.",
          };
  }
}

// « le samedi 5 décembre » : date d'une inscription ou de son annulation.
export function formatSubscriptionDay(value: string): string {
  return `le ${lowerFirst(formatChoirDay(value))}`;
}

// Inscription en cours du compte connecté : null sans inscription, ou si elle
// est annulée.
export function getActiveSubscription(
  subscription: OwnSubscription | null | undefined,
): OwnSubscription | null {
  return subscription && subscription.cancelled_at === null
    ? subscription
    : null;
}

// Valeurs de départ de « S'inscrire » et « Modifier mon inscription » : une
// inscription en cours est reprise ; une réinscription repart de zéro (ses
// invités ont été libérés par l'annulation).
export function getSubscriptionFormDefaults(
  subscription: OwnSubscription | null | undefined,
): SubscriptionFormInput {
  const active = getActiveSubscription(subscription);

  if (!active) {
    return { reason: '', message: '', guests: [] };
  }

  return {
    reason: active.reason ?? '',
    message: active.message ?? '',
    guests: active.guests,
  };
}

// Corps du PUT de l'inscription : motif et message vides en `null`, invités
// par identifiant (la liste remplace la précédente).
export function toOwnSubscriptionInput(
  values: SubscriptionFormInput,
): OwnSubscriptionInput {
  return {
    reason: values.reason === '' ? null : values.reason,
    message: values.message.trim() || null,
    guest_ids: values.guests.map((guest) => guest.id),
  };
}

// Inscriptions proposées par défaut à la création (comme le back) : non pour
// une répétition, oui pour les autres types.
export function getDefaultSubscriptionsEnabled(
  type: Pick<EventType, 'code'> | undefined,
): boolean {
  return type !== undefined && !isRehearsalType(type);
}

// La répétition ne se masque pas : le Top 7 la compte (KAN-122).
export function isRehearsalType(type: { code: string | null }): boolean {
  return type.code === 'repetition';
}

// Types proposés pour un événement : ceux qui ne sont pas masqués, plus celui
// que l'événement porte déjà (masqué depuis, il reste accepté par le back).
export function getSelectableTypes(
  types: EventType[],
  currentTypeId?: number,
): EventType[] {
  return types.filter((type) => !type.hidden || type.id === currentTypeId);
}

// Nom du responsable sur la fiche et dans le formulaire ; un compte inscrit
// sans nom ni prénom, comme dans la saisie des présences.
export function getManagerName(manager: {
  first_name: string | null;
  last_name: string | null;
}): string {
  return getFullName(manager) || 'Nom non renseigné';
}

// Le compte connecté en responsable (valeur de départ d'un nouvel événement) :
// ses prénoms dans l'ordre, rejoints comme le back les rejoint pour la fiche.
export function getCreatorAsManager(user: {
  id: number;
  uuid: string;
  last_name: string;
  firstnames?: { first_name: string; order: number }[];
}): EventManager {
  const firstNames = [...(user.firstnames ?? [])]
    .sort((a, b) => a.order - b.order)
    .map((firstname) => firstname.first_name)
    .join(' ');

  return {
    id: user.id,
    uuid: user.uuid,
    first_name: firstNames || null,
    last_name: user.last_name,
  };
}

// Valeurs de départ du formulaire. Création : le premier type proposé, son
// nom pour intitulé, aujourd'hui à 15 h, sans fin ni lieu, et le créateur pour
// responsable quand il est choriste (`manager_is_default` : le back le pose
// lui-même ; `creator` null pour le compte administrateur originel, envoyé sans
// responsable) ; inscriptions selon le type, sans dates (KAN-119).
// Modification : les valeurs de l'événement, la fin sans date quand elle tombe
// le jour même.
export function getEventFormDefaults(
  event: EventDetail | undefined,
  types: EventType[],
  creator: EventManager | null,
): EventFormInput {
  if (!event) {
    const type = getSelectableTypes(types)[0];

    return {
      event_type_id: type?.id ?? 0,
      name: getDefaultEventName(type),
      date: toChoirDateInput(),
      time: DEFAULT_START_TIME,
      end_date: '',
      end_time: '',
      place_id: null,
      manager: creator,
      manager_is_default: creator !== null,
      subscriptions_enabled: getDefaultSubscriptionsEnabled(type),
      open_date: '',
      open_time: '',
      close_date: '',
      close_time: '',
      dues_amount: '',
    };
  }

  const end = event.date_end;
  const openAt = event.subscriptions_open_at;
  const closeAt = event.subscriptions_close_at;

  return {
    event_type_id: event.type.id,
    name: event.name,
    date: toChoirDateInput(event.date_start),
    time: toChoirTimeInput(event.date_start),
    end_date:
      end && !isSameChoirDay(event.date_start, end) ? toChoirDateInput(end) : '',
    end_time: end ? toChoirTimeInput(end) : '',
    place_id: event.place?.id ?? null,
    manager: event.manager,
    manager_is_default: false,
    subscriptions_enabled: event.subscriptions_enabled,
    open_date: openAt ? toChoirDateInput(openAt) : '',
    open_time: openAt ? toChoirTimeInput(openAt) : '',
    close_date: closeAt ? toChoirDateInput(closeAt) : '',
    close_time: closeAt ? toChoirTimeInput(closeAt) : '',
    dues_amount: event.dues_amount === null ? '' : String(event.dues_amount),
  };
}

// Corps du POST ou du PUT : dates et heures jointes sans décalage
// (« 2026-12-05 15:00 »), lues par le back à l'heure de la chorale ; une heure
// de fin sans date vaut pour le jour du début. À la création, le responsable
// laissé au créateur n'est pas envoyé (le back le pose, sauf pour le compte
// administrateur originel) ; une modification l'envoie toujours (un champ
// absent serait effacé). Inscriptions : le choix part toujours ; sans
// inscriptions, les dates partent vides (le back les efface).
export function toEventInput(
  values: EventFormInput,
  creating: boolean,
): EventInput {
  const input: EventInput = {
    event_type_id: values.event_type_id,
    name: values.name.trim(),
    date_start: `${values.date} ${values.time}`,
    date_end:
      values.end_time === ''
        ? null
        : `${values.end_date || values.date} ${values.end_time}`,
    place_id: values.place_id,
    subscriptions_enabled: values.subscriptions_enabled,
    subscriptions_open_at: joinSubscriptionDate(
      values.subscriptions_enabled,
      values.open_date,
      values.open_time,
    ),
    subscriptions_close_at: joinSubscriptionDate(
      values.subscriptions_enabled,
      values.close_date,
      values.close_time,
    ),
    // Vide, ou sans inscriptions : pas de cotisation.
    dues_amount: values.subscriptions_enabled
      ? parseAriary(values.dues_amount)
      : null,
  };

  if (!creating || !values.manager_is_default) {
    input.manager_id = values.manager?.id ?? null;
  }

  return input;
}

// Ouverture ou clôture des inscriptions : « 2026-12-01 08:00 », ou `null`
// quand le champ est vide ou que l'événement ne prend pas d'inscriptions.
function joinSubscriptionDate(
  enabled: boolean,
  date: string,
  time: string,
): string | null {
  return enabled && date !== '' && time !== '' ? `${date} ${time}` : null;
}

export function getPlaceFormDefaults(place?: Place): PlaceFormInput {
  return {
    name: place?.name ?? '',
    address: place?.address ?? '',
    coordinates: place ? formatCoordinates(place) : '',
  };
}

// Corps du POST ou du PUT d'un lieu : adresse vide en `null`, coordonnées
// lues dans le texte collé (vides : sans coordonnées).
export function toPlaceInput(values: PlaceFormInput): PlaceInput {
  const coordinates = parseCoordinates(values.coordinates);

  return {
    name: values.name.trim(),
    address: values.address.trim() || null,
    latitude: coordinates?.latitude ?? null,
    longitude: coordinates?.longitude ?? null,
  };
}

export function toEventTypesFormValues(
  types: EventType[],
): EventTypesFormInput {
  return {
    types: types.map((type) => ({
      type_id: type.id,
      code: type.code,
      name: type.name,
      color: type.color,
      hidden: type.hidden,
    })),
  };
}

// Nouveau type, à nommer : visible, couleur de départ.
export function createEmptyEventType(): EventTypeFormInput {
  return {
    code: null,
    name: '',
    color: NEW_EVENT_TYPE_COLOR,
    hidden: false,
  };
}

// Corps du PUT des types : la liste complète, dans l'ordre affiché. La
// répétition part toujours visible (sa case est désactivée).
export function toEventTypesInput(
  values: EventTypesFormInput,
): EventTypeInput[] {
  return values.types.map((type) => ({
    ...(type.type_id === undefined ? {} : { id: type.type_id }),
    name: type.name.trim(),
    color: type.color.toLowerCase(),
    hidden: type.hidden && !isRehearsalType(type),
  }));
}
