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

// Situation d'une personne pour la cotisation d'un événement (KAN-120), en
// ariary : le dû (montant par personne, pour l'inscrit et chacun de ses
// invités ; rien pour une inscription ou un événement annulés), le payé
// (paiements non annulés), le reste à payer et le trop-perçu (à rendre).
export type DuesSituation = {
  due: number;
  paid: number;
  remaining: number;
  overpaid: number;
};

// Fiche d'un événement (`EventDetailResource`) : ce que le compte connecté peut
// faire est dans `can` (`delete` : sans présence, inscription ni paiement ;
// `record_attendances` : événement non annulé dont le jour est arrivé ;
// `subscribe` : inscriptions ouvertes ; `cancel_subscription` : inscription en
// cours, événement à venir ; `view_subscriptions` : responsable ou droit
// « gérer les événements » ; `track_dues` : droit « suivre les cotisations »,
// sur un événement qui demande une cotisation ; `view_history` : responsable
// ou droit « gérer les événements », KAN-123). Inscriptions (KAN-119) :
// réglage tel que saisi (sans clôture, elles ferment au début), inscriptions en
// cours et leurs invités, et celle du compte connecté (`me.subscription`, même
// annulée). Cotisation (KAN-120) : montant par personne (`dues_amount`, null
// sans cotisation) et situation du compte connecté (`me.dues`, null s'il ne
// doit rien et n'a rien payé).
export type EventDetail = Omit<EventListItem, 'me'> & {
  manager: EventManager | null;
  subscriptions_enabled: boolean;
  subscriptions_open_at: string | null;
  subscriptions_close_at: string | null;
  subscriptions_count: number;
  guests_count: number;
  attendances_recorded: boolean;
  dues_amount: number | null;
  me?: {
    present: boolean | null;
    subscribed?: boolean;
    subscription?: OwnSubscription | null;
    dues?: DuesSituation | null;
  };
  can: {
    update: boolean;
    cancel: boolean;
    delete: boolean;
    record_attendances: boolean;
    subscribe: boolean;
    cancel_subscription: boolean;
    view_subscriptions: boolean;
    track_dues: boolean;
    view_history: boolean;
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

// Compte qui a saisi ou annulé un paiement (`PersonNameResource`, même forme
// que le responsable) ; null pour un compte supprimé depuis.
export type DuesPerson = EventManager;

// Un paiement de cotisation (`DuesPaymentResource`, KAN-120), annulé compris :
// montant en ariary, jour du paiement (« 2026-12-01 »), commentaire, qui l'a
// saisi et quand, et, s'il est annulé, quand et par qui.
export type DuesPayment = {
  id: number;
  amount: number;
  paid_on: string;
  comment: string | null;
  recorded_by: DuesPerson | null;
  recorded_at: string;
  cancelled_at: string | null;
  cancelled_by: DuesPerson | null;
};

// Une ligne du tableau des cotisations (`EventDuesRowResource`) : l'inscrit
// (comme dans la liste des inscrits), son inscription (nombre d'invités,
// annulation), sa situation et tous ses paiements, du plus ancien au plus
// récent.
export type EventDuesRow = DuesSituation & {
  member: EventSubscription['member'];
  subscription: { guests_count: number; cancelled_at: string | null };
  payments: DuesPayment[];
};

// Totaux du tableau : sommes des lignes, personnes qui doivent encore et
// personnes qui ont tout payé.
export type EventDuesTotals = DuesSituation & {
  owing_count: number;
  settled_count: number;
};

// `GET /api/events/{uuid}/dues` (droit « suivre les cotisations ») :
// inscriptions en cours par nom, puis inscriptions annulées qui ont des
// paiements, de la plus récente à la plus ancienne. Les écritures renvoient le
// même tableau.
export type EventDuesResponse = {
  data: EventDuesRow[];
  meta: { dues_amount: number | null; totals: EventDuesTotals };
};

// Corps de `POST /api/events/{uuid}/dues/payments` : la personne qui paie
// (identifiant de son compte), le montant en ariary, le jour du paiement
// (« 2026-12-05 », jamais après aujourd'hui) et un commentaire facultatif.
export type DuesPaymentInput = {
  member_id: number;
  amount: number;
  paid_on: string;
  comment: string | null;
};

// Une cotisation de « Mes cotisations » (`MyDuesResource`) : l'événement
// (comme une ligne de la liste), le montant par personne, la situation du
// compte connecté et ses paiements non annulés (sans commentaire).
export type MyDuesItem = DuesSituation & {
  event: Omit<EventListItem, 'me'>;
  dues_amount: number | null;
  payments: { id: number; amount: number; paid_on: string }[];
};

// `GET /api/me/dues` : du plus récent au plus ancien ; `meta` : reste à payer
// et trop-perçu, tous événements confondus.
export type MyDuesResponse = {
  data: MyDuesItem[];
  meta: { remaining: number; overpaid: number };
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
// Cotisation (KAN-120) : montant par personne en ariary, null sans cotisation
// (toujours null sans inscriptions : le back la refuse).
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
  dues_amount: number | null;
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

// Historique des modifications d'un événement (KAN-123,
// `EventHistoryEntryResource`) : ce qu'une ligne raconte.
export type EventHistoryType =
  | 'subscription_created'
  | 'subscription_updated'
  | 'subscription_cancelled'
  | 'subscription_resumed'
  | 'payment_recorded'
  | 'payment_cancelled'
  | 'attendances_recorded'
  | 'attendances_corrected'
  | 'external_deleted';

// Une valeur avant et après (« Motif : Sans motif → Concert ») ; `old` vaut
// null pour une valeur qui n'existait pas (« Montant : 5 000 Ar »).
export type EventHistoryLine = {
  label: string;
  old: string | null;
  new: string;
};

// Une ligne de l'historique : quand, qui (`author`), la personne concernée
// (`subject`, null pour une saisie des présences), puis les valeurs. Textes
// figés à l'écriture par le back.
export type EventHistoryEntry = {
  id: number;
  type: EventHistoryType;
  created_at: string;
  author: string;
  subject: string | null;
  lines: EventHistoryLine[];
};

// `GET /api/events/{uuid}/history?page=` : 20 lignes par page, de la plus
// récente à la plus ancienne.
export type EventHistoryPage = Paginated<EventHistoryEntry>;
