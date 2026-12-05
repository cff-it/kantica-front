// Fuseau de la chorale (Antananarivo, UTC+3). Le back renvoie les dates en UTC,
// mais le jour d'un événement (règle du jour J, période « À venir ») se lit à
// cette heure : les événements s'affichent donc à l'heure de la chorale, quel
// que soit le fuseau de l'appareil, et une date saisie s'y lit aussi (le back
// lit « 2026-12-05 15:00 » à cette heure). Partagé par les événements
// (KAN-118) et les présences (KAN-12, KAN-22).
export const CHOIR_TIME_ZONE = 'Indian/Antananarivo';

const dayFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: CHOIR_TIME_ZONE,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

const dayWithYearFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: CHOIR_TIME_ZONE,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const datePartsFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: CHOIR_TIME_ZONE,
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});

const timeFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: CHOIR_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

// Le format anglais du Canada écrit la date comme un champ `type="date"`
// (« 2026-12-05 »).
const inputDateFormatter = new Intl.DateTimeFormat('en-CA', {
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

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// « Samedi 24 octobre », ou « Samedi 24 octobre 2026 » avec l'année.
export function formatChoirDay(value: string, withYear = false): string {
  const formatter = withYear ? dayWithYearFormatter : dayFormatter;

  return capitalize(formatter.format(new Date(value)));
}

// Bloc date des lignes d'événements : « sam. », « 7 », « nov. ».
export function getChoirDateParts(value: string): {
  weekday: string;
  day: string;
  month: string;
} {
  const parts = datePartsFormatter.formatToParts(new Date(value));

  return {
    weekday: readPart(parts, 'weekday'),
    day: readPart(parts, 'day'),
    month: readPart(parts, 'month'),
  };
}

// « 15 h 00 » (« 9 h 00 » le matin), avec des espaces insécables : l'heure
// ne se coupe pas en fin de ligne (« 23 h » puis « 30 » à la ligne suivante).
export function formatChoirTime(value: string): string {
  const parts = timeFormatter.formatToParts(new Date(value));

  return `${Number(readPart(parts, 'hour'))}\u00a0h\u00a0${readPart(parts, 'minute')}`;
}

// Jour d'une date (« 2026-12-05 »), pour un champ `type="date"` ; sans date,
// aujourd'hui.
export function toChoirDateInput(value?: string): string {
  return inputDateFormatter.format(value ? new Date(value) : new Date());
}

// Heure d'une date (« 15:00 »), pour un champ `type="time"`.
export function toChoirTimeInput(value: string): string {
  const parts = timeFormatter.formatToParts(new Date(value));

  return `${readPart(parts, 'hour')}:${readPart(parts, 'minute')}`;
}
