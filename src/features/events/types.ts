import type { ExternalType, Paginated, Voice } from '@/types';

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

// État des inscriptions (KAN-119), calculé par le back : `none` sans
// inscriptions, `planned` avant l'ouverture, `open`, `closed` (clôture
// atteinte ou événement annulé).
export type SubscriptionsStatus = 'none' | 'planned' | 'open' | 'closed';

// Badge d'inscription d'une ligne « À venir » : le compte connecté est inscrit,
// ou les inscriptions sont ouvertes.
export type ListSubscriptionBadge = 'subscribed' | 'open';

// Motif facultatif d'une inscription (`SubscriptionReason` du back).
export type SubscriptionReason = 'invitation' | 'possible_absence' | 'other';

// Invité d'une inscription (`SubscriptionGuestResource`) : un externe, sans
// téléphone ni membre de rattachement.
export type SubscriptionGuest = {
  id: number;
  last_name: string;
  first_name: string | null;
  type: ExternalType;
};

// Inscription du compte connecté (`OwnSubscriptionResource`), même annulée :
// `cancelled_at` et `cancellation_message` sont posés par « Annuler mon
// inscription ».
export type OwnSubscription = {
  id: number;
  reason: SubscriptionReason | null;
  message: string | null;
  guests: SubscriptionGuest[];
  subscribed_at: string;
  cancelled_at: string | null;
  cancellation_message: string | null;
};

// Un événement de la liste (`EventResource`). `me.present` : vrai si le compte
// connecté est présent, faux une fois les présences saisies sans lui, null
// avant la saisie ; `me.subscribed` : inscription en cours (KAN-119).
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
  subscriptions_status: SubscriptionsStatus;
  me?: { present: boolean | null; subscribed?: boolean };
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
// `record_attendances` : événement non annulé dont le jour est arrivé ;
// `subscribe` : inscriptions ouvertes ; `cancel_subscription` : inscription en
// cours, événement à venir ; `view_subscriptions` : responsable ou droit
// « gérer les événements »). Inscriptions (KAN-119) : réglage tel que saisi
// (sans clôture, elles ferment au début), inscriptions en cours et leurs
// invités, et celle du compte connecté (`me.subscription`, même annulée).
export type EventDetail = Omit<EventListItem, 'me'> & {
  manager: EventManager | null;
  subscriptions_enabled: boolean;
  subscriptions_open_at: string | null;
  subscriptions_close_at: string | null;
  subscriptions_count: number;
  guests_count: number;
  attendances_recorded: boolean;
  me?: {
    present: boolean | null;
    subscribed?: boolean;
    subscription?: OwnSubscription | null;
  };
  can: {
    update: boolean;
    cancel: boolean;
    delete: boolean;
    record_attendances: boolean;
    subscribe: boolean;
    cancel_subscription: boolean;
    view_subscriptions: boolean;
  };
};

// Une inscription de la liste du responsable (`EventSubscriptionResource`) :
// le membre, sans coordonnées, son motif, son message et ses invités ; une
// inscription annulée garde son message d'annulation.
export type EventSubscription = OwnSubscription & {
  member: {
    id: number;
    uuid: string;
    last_name: string | null;
    first_name: string | null;
    nick_name: string | null;
    voice_group: Voice | null;
    voice: string | null;
  };
};

// `GET /api/events/{uuid}/subscriptions` : inscriptions en cours par nom, puis
// annulées, de la plus récente à la plus ancienne.
export type EventSubscriptionsResponse = {
  data: EventSubscription[];
  meta: {
    subscriptions_count: number;
    guests_count: number;
    cancelled_count: number;
  };
};

// Corps de `PUT /api/events/{uuid}/subscription` : s'inscrire, ou modifier
// son inscription (les invités sont remplacés).
export type OwnSubscriptionInput = {
  reason: SubscriptionReason | null;
  message: string | null;
  guest_ids: number[];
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
// Inscriptions (KAN-119) : ouverture vide, tout de suite ; clôture vide, au
// début de l'événement ; sans inscriptions, les dates partent vides.
export type EventInput = {
  event_type_id: number;
  name: string;
  date_start: string;
  date_end: string | null;
  place_id: number | null;
  manager_id?: number | null;
  subscriptions_enabled: boolean;
  subscriptions_open_at: string | null;
  subscriptions_close_at: string | null;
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
