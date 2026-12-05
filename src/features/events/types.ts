import type { Paginated } from '@/types';

// Types calqués sur les Resources du back (KAN-117, KAN-118) : `EventResource`,
// `EventDetailResource`, `EventTypeResource` et `PlaceResource`. Les champs
// restent en snake_case, comme renvoyés par l'API ; les dates sont en UTC (ISO
// 8601) et se lisent à l'heure de la chorale (`lib/choir-time.ts`).

// Code des types de départ : la clé stable du back (le Top 7 compte les
// répétitions). Un type ajouté par la chorale n'en a pas.
export type EventTypeCode =
  | 'repetition'
  | 'messe'
  | 'concert'
  | 'recollection'
  | 'autre';

// Type d'événement (`EventTypeResource`) : nom, couleur (« #rrggbb », une
// donnée choisie par la chorale) et `hidden` (masqué : plus proposé pour un
// nouvel événement, ses événements le gardent).
export type EventType = {
  id: number;
  name: string;
  color: string;
  code: EventTypeCode | null;
  hidden: boolean;
};

// Lieu (`PlaceResource`) : adresse et coordonnées GPS facultatives (degrés
// décimaux) ; `events_count` dans la liste des lieux seulement (un lieu qui
// sert ne se supprime pas).
export type Place = {
  id: number;
  name: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  events_count?: number;
};

// Statut calculé par le back, sauf « Annulé », posé à la main.
export type EventStatus = 'upcoming' | 'ongoing' | 'finished' | 'cancelled';

// Un événement de la liste (`EventResource`). `me.present` : vrai si le compte
// connecté est présent, faux une fois les présences saisies sans lui, null
// avant la saisie.
export type EventListItem = {
  id: number;
  uuid: string;
  name: string;
  type: EventType;
  date_start: string;
  date_end: string | null;
  place: Place | null;
  status: EventStatus;
  cancelled_at: string | null;
  me?: { present: boolean | null };
};

// Responsable d'un événement : un membre (prénoms rejoints, null sans prénom ;
// nom null pour un compte inscrit sans l'avoir saisi, accepté par le back).
export type EventManager = {
  id: number;
  uuid: string;
  first_name: string | null;
  last_name: string | null;
};

// Fiche d'un événement (`EventDetailResource`) : ce que le compte connecté peut
// faire est dans `can` (`delete` : sans présence, inscription ni paiement ;
// `record_attendances` : événement non annulé dont le jour est arrivé).
export type EventDetail = EventListItem & {
  manager: EventManager | null;
  subscriptions_count: number;
  attendances_recorded: boolean;
  can: {
    update: boolean;
    cancel: boolean;
    delete: boolean;
    record_attendances: boolean;
  };
};

export type EventPeriod = 'upcoming' | 'past';

// Onglets de la liste : les deux périodes, et « À saisir » (droit « saisir les
// présences »), qui remplace l'écran « Présences » de KAN-12.
export type EventsTab = EventPeriod | 'to-record';

export type EventsQuery = {
  period: EventPeriod;
  // Identifiant d'un type ; sans lui, tous les types.
  type?: number;
  page?: number;
};

export type EventsPage = Paginated<EventListItem>;

// « À saisir » (`GET /api/events/attendance-overview`, groupe `to_record`) :
// les événements passés ou du jour sans saisie, du plus récent au plus ancien.
export type EventToRecord = Pick<
  EventListItem,
  'id' | 'uuid' | 'name' | 'type' | 'date_start' | 'place'
>;

// Réponse de l'écran des présences : seul le groupe « À saisir » sert à la
// liste des événements (les autres groupes sont dans les onglets).
export type AttendanceOverview = {
  data: { to_record: EventToRecord[] };
  meta: { counts: { to_record: number } };
};

// Corps de `POST` et `PUT /api/events` (`EventRequest`). `date_start` et
// `date_end` sans décalage (« 2026-12-05 17:00 ») : le back les lit à l'heure
// de la chorale. `manager_id` absent à la création : le créateur.
export type EventInput = {
  event_type_id: number;
  name: string;
  date_start: string;
  date_end: string | null;
  place_id: number | null;
  manager_id?: number | null;
};

// Corps de `POST` et `PUT /api/places` (`SavePlaceRequest`) : la latitude et la
// longitude vont ensemble.
export type PlaceInput = {
  name: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
};

// Un type de `PUT /api/event-types` : sans `id`, il est ajouté.
export type EventTypeInput = {
  id?: number;
  name: string;
  color: string;
  hidden: boolean;
};
