import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { CHOIR_TIME_ZONE, getChoirDateParts } from '@/lib/choir-time';
import { getValidationMessage } from '@/lib/form-errors';
import { VOICES, type VoiceOption } from '@/lib/voices';

import type { AttendanceInput } from './schemas';
import type {
  AttendanceExternal,
  AttendanceMember,
  EventAttendance,
} from './types';

const monthFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: CHOIR_TIME_ZONE,
  month: 'long',
  year: 'numeric',
});

// Historique de présence (KAN-22), date d'une ligne web : « sam. 7 nov. », à
// l'heure de la chorale.
export function formatHistoryDate(value: string): string {
  const { weekday, day, month } = getChoirDateParts(value);

  return `${weekday} ${day} ${month}`;
}

// Éléments gardés une seule fois par identifiant, dans l'ordre (le premier
// gagne) : une saisie faite entre deux pages de l'historique peut décaler la
// liste, et une ligne déjà chargée reviendrait dans la page suivante (revue de
// la PR).
export function uniqueById<T extends { id: number }>(items: T[]): T[] {
  const seen = new Set<number>();

  return items.filter((item) => {
    if (seen.has(item.id)) {
      return false;
    }

    seen.add(item.id);

    return true;
  });
}

// Lignes de l'historique du plus récent au plus ancien, dans l'ordre du back
// (date, puis identifiant) : des pages chargées à des moments différents
// peuvent se recouper dans le désordre (événements saisis entre deux
// chargements), et la liste mêlerait alors les mois (revue de la PR).
export function sortHistoryByMostRecent<
  T extends { id: number; date_start: string },
>(items: T[]): T[] {
  return [...items].sort(
    (a, b) =>
      Date.parse(b.date_start) - Date.parse(a.date_start) || b.id - a.id,
  );
}

export type HistoryMonth<T> = {
  // « octobre 2026 » (affiché en capitales).
  label: string;
  items: T[];
};

// Lignes de l'historique groupées par mois, à l'heure de la chorale, dans
// l'ordre reçu (du plus récent au plus ancien). Un seul groupe par mois, même
// si la liste reçue les mêlait : le libellé sert de clé à la liste (revue de
// la PR).
export function groupHistoryByMonth<T extends { date_start: string }>(
  items: T[],
): HistoryMonth<T>[] {
  const groups = new Map<string, HistoryMonth<T>>();

  for (const item of items) {
    const label = monthFormatter.format(new Date(item.date_start));
    const group = groups.get(label);

    if (group) {
      group.items.push(item);
    } else {
      groups.set(label, { label, items: [item] });
    }
  }

  return [...groups.values()];
}

// Résumé de l'historique : « présences sur les 10 derniers événements »,
// accordé au nombre (« présence sur le dernier événement »).
export function getHistorySummaryLabel(present: number, events: number): string {
  const presences = present > 1 ? 'présences' : 'présence';

  return events > 1
    ? `${presences} sur les ${events} derniers événements`
    : `${presences} sur le dernier événement`;
}

// Identifiants des membres déjà présents : valeur de départ de la saisie.
export function getPresentIds(members: AttendanceMember[]): number[] {
  return members.filter((member) => member.present).map((member) => member.id);
}

// Identifiants dans l'ordre croissant. Les externes présents sont toujours
// rangés ainsi dans le formulaire (KAN-121) : une case cochée puis décochée
// ramène le même tableau, et la saisie n'est plus « modifiée ».
export function sortIds(ids: Iterable<number>): number[] {
  return [...ids].sort((a, b) => a - b);
}

// Identifiants des externes déjà présents : valeur de départ de la saisie.
export function getPresentExternalIds(externals: AttendanceExternal[]): number[] {
  return sortIds(
    externals
      .filter((external) => external.present)
      .map((external) => external.id),
  );
}

// Valeurs de départ du formulaire de la saisie, et après un enregistrement.
export function getAttendanceDefaults(
  attendance: EventAttendance,
): AttendanceInput {
  return {
    present_member_ids: getPresentIds(attendance.members),
    present_external_ids: getPresentExternalIds(attendance.externals),
  };
}

// « + 1 externe », « + 3 externes » : présents en plus des membres, sous le
// compteur (KAN-121).
export function formatExternalsCount(count: number): string {
  return `+ ${count} ${count > 1 ? 'externes' : 'externe'}`;
}

// « 1 personne trouvée », « 4 personnes trouvées » : nombre de résultats de la
// recherche, pour les lecteurs d'écran.
export function formatResultsCount(count: number): string {
  if (count === 0) {
    return 'Personne ne correspond.';
  }

  return count > 1
    ? `${count} personnes trouvées.`
    : '1 personne trouvée.';
}

// Un inscrit du tableau et les externes qu'il invite, à la suite.
export type SubscriberEntry = {
  member: AttendanceMember;
  guests: AttendanceExternal[];
};

// Tableau des inscrits (KAN-121) : les membres inscrits par nom, chacun suivi
// de ses invités ; puis, sans inscription, les membres de `otherMemberIds`
// (présents, ou ajoutés par la recherche) et les autres externes (présents sans
// invitation, ajoutés par la recherche, ou invités d'un membre absent de la
// liste).
export type SubscribersTable = {
  subscribers: SubscriberEntry[];
  otherMembers: AttendanceMember[];
  otherExternals: AttendanceExternal[];
};

export function buildSubscribersTable(
  members: AttendanceMember[],
  externals: AttendanceExternal[],
  otherMemberIds: ReadonlySet<number>,
): SubscribersTable {
  const subscribers = members.filter((member) => member.subscribed);
  const subscriberIds = new Set(subscribers.map((member) => member.id));
  const guests = new Map<number, AttendanceExternal[]>();
  const otherExternals: AttendanceExternal[] = [];

  for (const external of externals) {
    if (external.guest_of !== null && subscriberIds.has(external.guest_of)) {
      guests.set(external.guest_of, [
        ...(guests.get(external.guest_of) ?? []),
        external,
      ]);
    } else {
      otherExternals.push(external);
    }
  }

  return {
    subscribers: subscribers.map((member) => ({
      member,
      guests: guests.get(member.id) ?? [],
    })),
    otherMembers: members.filter(
      (member) => !member.subscribed && otherMemberIds.has(member.id),
    ),
    otherExternals,
  };
}

// Texte comparé sans casse ni accents, comme la recherche des listes du back.
function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase();
}

// Membres dont le prénom, le nom ou le surnom contient chaque mot cherché,
// dans n'importe quel ordre (« paul andria » et « andria paul » trouvent
// « Paul ANDRIAMAMPIANINA »). Sans mot, la liste entière.
export function filterMembers(
  members: AttendanceMember[],
  search: string,
): AttendanceMember[] {
  const terms = normalizeSearch(search).split(/\s+/).filter(Boolean);

  if (terms.length === 0) {
    return members;
  }

  return members.filter((member) => {
    const text = normalizeSearch(
      [member.first_name, member.last_name, member.nick_name].join(' '),
    );

    return terms.every((term) => text.includes(term));
  });
}

export function countPresent(
  members: AttendanceMember[],
  present: ReadonlySet<number>,
): number {
  return members.filter((member) => present.has(member.id)).length;
}

export type VoiceGroup = {
  key: string;
  // Null : membres sans voix connue (compte sans fiche).
  voice: VoiceOption | null;
  members: AttendanceMember[];
};

// Cartes par voix du web, dans l'ordre des maquettes (S, A, T, B) ; une voix
// sans membre n'a pas de carte. Les membres sans voix connue vont dans une
// dernière carte, pour qu'aucun ne disparaisse de la saisie.
export function groupMembersByVoice(members: AttendanceMember[]): VoiceGroup[] {
  const known = new Set<string>(VOICES.map((voice) => voice.value));
  const groups: VoiceGroup[] = VOICES.map((voice) => ({
    key: voice.value,
    voice,
    members: members.filter((member) => member.voice_group === voice.value),
  }));

  groups.push({
    key: 'none',
    voice: null,
    members: members.filter((member) => !known.has(member.voice_group ?? '')),
  });

  return groups.filter((group) => group.members.length > 0);
}

// Message du toast d'un enregistrement refusé. Une 422 donne la raison du back
// (un nouvel essai échouerait pareil), celle des membres d'abord, sinon la
// première (externes, KAN-121) ; réseau et 5xx : « Réessayez ».
export function getAttendanceErrorMessage(error: unknown): string {
  const validationMessage = getValidationMessage(error, 'present_member_ids');

  if (validationMessage) {
    return validationMessage;
  }

  if (isNotFoundError(error)) {
    return 'Cet événement n\'existe plus.';
  }

  if (isForbiddenError(error)) {
    return 'Vous n\'avez pas le droit de saisir les présences.';
  }

  return 'Impossible d\'enregistrer les présences. Réessayez.';
}
