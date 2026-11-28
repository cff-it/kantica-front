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

// Props communes aux deux mises en page de la liste (mobile et web).
export type AttendanceListProps = {
  members: AttendanceMember[];
  present: ReadonlySet<number>;
  disabled: boolean;
  onToggle: (memberId: number, checked: boolean) => void;
};
