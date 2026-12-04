import type { Paginated } from '@/types';

// Types calqués sur `EventAttendanceResource` du back (`GET` et `PUT
// /api/events/{event}/attendances`). Les champs restent en snake_case, comme
// renvoyés par l'API ; la réponse est enveloppée dans `{ data }`.

export type AttendanceEvent = {
  id: number;
  name: string;
  // ISO 8601, avec le fuseau du back.
  date_start: string;
};

export type AttendanceMember = {
  id: number;
  // Null pour un compte sans nom (relevé sur la base de dev, comme `NameParts`
  // de `lib/names.ts`).
  last_name: string | null;
  // Null tant que la fiche n'a aucun prénom.
  first_name: string | null;
  // Groupe de voix (« S », « A », « T », « B ») ; null sans fiche.
  voice_group: string | null;
  // Voix précise (« A2 »), non affichée par cet écran.
  voice: string | null;
  // Surnom du compte (`users.nick_name`), affiché entre parenthèses et cherché
  // par la recherche. `EventAttendanceResource` ne le renvoie pas encore : le
  // champ est absent tant que le back ne l'ajoute pas, l'écran n'affiche alors
  // que le nom.
  nick_name?: string | null;
  present: boolean;
};

// `present_count` et `total_count` donnent le « 5 / 9 présents » de la lecture ;
// l'écran le recalcule en direct à chaque case cochée.
export type EventAttendance = {
  event: AttendanceEvent;
  present_count: number;
  total_count: number;
  members: AttendanceMember[];
};

// Type d'un événement (`EventType` du back) : filtre et pastille de couleur de
// l'écran « Présences ».
export type EventType = 'repetition' | 'messe' | 'concert' | 'autre';

// Un événement de `GET /api/events/attendance-overview`. `date_start` est en
// UTC (ISO 8601) : l'écran le lit à l'heure de la chorale (voir `utils.ts`).
export type OverviewEvent = {
  id: number;
  name: string;
  type: EventType;
  date_start: string;
  location: string | null;
};

// Événement « Déjà saisi » : `present_count` sur `total`, l'effectif de la
// liste de saisie (« 8 / 9 présents »).
export type RecordedEvent = OverviewEvent & {
  present_count: number;
  total: number;
};

// Totaux de chaque groupe, pour les pastilles : `upcoming` peut dépasser les 10
// lignes affichées.
export type OverviewCounts = {
  to_record: number;
  upcoming: number;
  recorded: number;
};

// Réponse de l'aperçu : trois groupes, dont seul « Déjà saisis » est paginé.
export type AttendanceOverview = {
  data: {
    to_record: OverviewEvent[];
    upcoming: OverviewEvent[];
    recorded: RecordedEvent[];
  };
  meta: {
    counts: OverviewCounts;
    page: number;
    per_page: number;
    last_page: number;
  };
};

// Filtre de type (sans lui, tous les types) et page de « Déjà saisis ».
export type AttendanceOverviewQuery = {
  type?: EventType;
  page?: number;
};

// Corps de `POST /api/events` (formulaire « Nouvel événement »). `date_start`
// sans décalage (« 2026-12-05 17:00 ») : le back le lit à l'heure de la chorale.
export type CreateEventInput = {
  type: EventType;
  name: string;
  date_start: string;
  location: string | null;
};

// Début de l'`EventResource` renvoyée à la création (le front n'en lit rien
// d'autre : la liste est rechargée).
export type CreatedEvent = {
  id: number;
  name: string;
  type: EventType;
  date_start: string;
  location: string | null;
};

// Une ligne de l'aperçu : le groupe dit dans quelle section elle est, donc ce
// qu'elle porte (« Déjà saisis » ajoute le décompte des présences).
export type OverviewRowProps =
  | { group: 'to_record' | 'upcoming'; event: OverviewEvent }
  | { group: 'recorded'; event: RecordedEvent };

// Une ligne d'un classement (`RankingResource` du back, KAN-3) : rang de 1 à 7
// sans ex-aequo (égalité départagée par le nom), le membre et son total.
export type RankingEntry = {
  rank: number;
  id: number;
  // Prénoms rejoints (« Marie Hélène ») ; null sans prénom.
  first_name: string | null;
  last_name: string | null;
  // Initiales de l'avatar, calculées par le back (« VR »).
  initials: string;
  total: number;
};

// Réponse d'un classement : les rangs, du premier au dernier (moins de 7, ou
// aucun, si peu de membres ont un total), et la période.
export type Ranking = {
  data: RankingEntry[];
  meta: {
    // Début de la période (« 2023-01-01 ») : « Présences depuis janvier 2023 ».
    since: string;
    // Nombre de rangs du classement (7 pour la présence).
    limit: number;
  };
};

// Une ligne de l'historique de présence (`AttendanceHistoryItemResource`,
// KAN-22) : l'événement (date en UTC, lue à l'heure de la chorale) et le
// statut du membre connecté.
export type AttendanceHistoryItem = {
  id: number;
  name: string;
  type: EventType;
  date_start: string;
  present: boolean;
};

// `meta` de l'historique : la pagination de Laravel, le résumé « 8/10 » (les
// 10 derniers événements, tous types, moins si l'historique est court) et le
// total des présences aux répétitions depuis janvier 2023 (même compte que le
// Top 7, KAN-122).
export type AttendanceHistoryMeta = {
  summary: { present: number; events: number };
  presences_since: { since: string; total: number };
};

export type AttendanceHistoryPage = Paginated<
  AttendanceHistoryItem,
  AttendanceHistoryMeta
>;

// Props communes aux deux mises en page de la liste (mobile et web).
export type AttendanceListProps = {
  members: AttendanceMember[];
  present: ReadonlySet<number>;
  disabled: boolean;
  onToggle: (memberId: number, checked: boolean) => void;
};
