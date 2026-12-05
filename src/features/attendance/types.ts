import type { EventType } from '@/features/events';
import type { ExternalType, Paginated } from '@/types';

// Types calqués sur `EventAttendanceResource` du back (`GET` et `PUT
// /api/events/{uuid}/attendances`). Les champs restent en snake_case, comme
// renvoyés par l'API ; la réponse est enveloppée dans `{ data }`.

export type AttendanceEvent = {
  id: number;
  // Identifiant des adresses depuis KAN-117 (`/events/{uuid}/attendances`).
  uuid: string;
  name: string;
  // ISO 8601, avec le fuseau du back.
  date_start: string;
  // Depuis KAN-121 : fin (null sans heure de fin), type, lieu (null sans lieu)
  // et réglage des inscriptions, pour l'en-tête et le choix de la vue.
  date_end: string | null;
  type: EventType;
  place: { id: number; name: string } | null;
  subscriptions_enabled: boolean;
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
  // par la recherche ; renvoyé depuis KAN-121.
  nick_name: string | null;
  // Inscription en cours à l'événement (KAN-119, KAN-121).
  subscribed: boolean;
  present: boolean;
};

// Un externe de la saisie (KAN-121) : invité d'une inscription en cours
// (`guest_of`, identifiant du membre qui l'invite) ou déjà présent. Ses
// présences sont enregistrées à part et ne comptent jamais dans les
// classements, ni dans « 5 / 9 présents ».
export type AttendanceExternal = {
  id: number;
  last_name: string;
  // Null tant que l'externe n'a pas de prénom.
  first_name: string | null;
  type: ExternalType;
  guest_of: number | null;
  present: boolean;
};

// Externe trouvé par la recherche de la saisie (KAN-121, `GET /api/externals`) :
// ce que sa ligne affiche une fois ajouté.
export type FoundExternal = Pick<
  AttendanceExternal,
  'id' | 'last_name' | 'first_name' | 'type'
>;

// `present_count` et `total_count` donnent le « 5 / 9 présents » de la lecture ;
// l'écran le recalcule en direct à chaque case cochée.
export type EventAttendance = {
  event: AttendanceEvent;
  present_count: number;
  total_count: number;
  members: AttendanceMember[];
  // Par nom puis prénom (KAN-121).
  externals: AttendanceExternal[];
};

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
  uuid: string;
  name: string;
  // Type de l'événement (KAN-117) : nom et couleur choisis par la chorale.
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
