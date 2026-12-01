import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { getValidationMessage } from '@/lib/form-errors';
import { VOICES, type VoiceOption } from '@/lib/voices';

import { getDefaultEventName } from './event-types';
import type { CreateEventFormInput } from './schemas';
import type {
  AttendanceMember,
  AttendanceOverview,
  CreateEventInput,
  OverviewEvent,
} from './types';

// Identifiant d'événement de l'adresse : entier positif, comme la route du back
// (chiffres seulement). Sinon `undefined` : l'écran « introuvable » s'affiche
// sans appel au back.
export function parseEventId(value: string | undefined): number | undefined {
  if (!value || !/^[0-9]+$/.test(value)) {
    return undefined;
  }

  const id = Number(value);

  return Number.isSafeInteger(id) && id > 0 ? id : undefined;
}

// Fuseau de la chorale (Antananarivo, UTC+3). Le back renvoie les dates en UTC,
// mais « le jour de l'événement » (règle du jour J) se lit à cette heure : les
// événements s'affichent donc à l'heure de la chorale, quel que soit le fuseau
// de l'appareil, et la date saisie dans « Nouvel événement » s'y lit aussi.
const CHOIR_TIME_ZONE = 'Indian/Antananarivo';

const dayFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: CHOIR_TIME_ZONE,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

const dateBlockFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: CHOIR_TIME_ZONE,
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});

const timeFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: CHOIR_TIME_ZONE,
  hour: 'numeric',
  minute: '2-digit',
  hourCycle: 'h23',
});

// Le format anglais du Canada écrit la date comme un champ `type="date"`
// (« 2026-12-05 »).
const todayFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: CHOIR_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function readPart(
  parts: Intl.DateTimeFormatPart[],
  type: Intl.DateTimeFormatPartTypes,
): string {
  return parts.find((part) => part.type === type)?.value ?? '';
}

// « Samedi 24 octobre », à l'heure de la chorale.
export function formatEventDay(value: string): string {
  const text = dayFormatter.format(new Date(value));

  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Bloc date des lignes de l'écran « Présences » : « sam. », « 7 », « nov. ».
export function getEventDateParts(value: string): {
  weekday: string;
  day: string;
  month: string;
} {
  const parts = dateBlockFormatter.formatToParts(new Date(value));

  return {
    weekday: readPart(parts, 'weekday'),
    day: readPart(parts, 'day'),
    month: readPart(parts, 'month'),
  };
}

const monthFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: CHOIR_TIME_ZONE,
  month: 'long',
  year: 'numeric',
});

// Historique de présence (KAN-22), date d'une ligne web : « sam. 7 nov. », à
// l'heure de la chorale.
export function formatHistoryDate(value: string): string {
  return dateBlockFormatter.format(new Date(value));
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

// « 15 h 00 » (« 9 h 00 » le matin), à l'heure de la chorale.
export function formatEventTime(value: string): string {
  const parts = timeFormatter.formatToParts(new Date(value));

  return `${Number(readPart(parts, 'hour'))} h ${readPart(parts, 'minute')}`;
}

// « 15 h 00 · Salle paroissiale », ou l'heure seule quand le lieu est absent.
export function formatEventTimeAndPlace(
  event: Pick<OverviewEvent, 'date_start' | 'location'>,
): string {
  return [formatEventTime(event.date_start), event.location?.trim()]
    .filter(Boolean)
    .join(' · ');
}

// Mention sous « À venir » : le groupe n'affiche que les 10 prochains
// événements, son total en compte parfois davantage.
export function getMoreUpcomingLabel(count: number): string {
  return count === 1
    ? 'et 1 autre événement à venir'
    : `et ${count} autres événements à venir`;
}

// Page de « Déjà saisis » sous la forme que lisent `usePageInRange` et
// `isPageOutOfRange` (`current_page`, `last_page`).
export function getPageMeta(meta: AttendanceOverview['meta']): {
  current_page: number;
  last_page: number;
} {
  return { current_page: meta.page, last_page: meta.last_page };
}

// Identifiants des membres déjà présents : valeur de départ de la saisie.
export function getPresentIds(members: AttendanceMember[]): number[] {
  return members.filter((member) => member.present).map((member) => member.id);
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
// (un nouvel essai échouerait pareil) ; réseau et 5xx : « Réessayez ».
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

// Valeurs de départ du formulaire « Nouvel événement » : une répétition le jour
// même (à l'heure de la chorale) à 15 h, l'heure des répétitions de la maquette.
export function getCreateEventDefaults(): CreateEventFormInput {
  return {
    type: 'repetition',
    name: getDefaultEventName('repetition'),
    date: todayFormatter.format(new Date()),
    time: '15:00',
    location: '',
  };
}

// Corps du POST : date et heure jointes sans décalage (« 2026-12-05 15:00 »), le
// back les lit à l'heure de la chorale. Un lieu vide part en `null`.
export function toCreateEventInput(
  values: CreateEventFormInput,
): CreateEventInput {
  return {
    type: values.type,
    name: values.name.trim(),
    date_start: `${values.date} ${values.time}`,
    location: values.location.trim() || null,
  };
}
