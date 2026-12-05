import type { EventType } from '@/features/events';
import type { Paginated } from '@/types';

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
