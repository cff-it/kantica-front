import type { MassFormInput } from './schemas';
import type {
  LiturgicalCycle,
  LiturgicalSeason,
  Mass,
  MassPeriod,
} from './types';

const DAY_MS = 24 * 60 * 60 * 1000;

// Une date de messe est un jour sans heure (« 2026-11-29 ») : elle se lit à
// minuit UTC et s'écrit en UTC, pour ne jamais glisser d'un jour selon le
// fuseau de l'appareil.
const DAY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseDay(value: string): Date | null {
  const match = DAY_PATTERN.exec(value);

  if (!match) {
    return null;
  }

  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(0);

  date.setUTCFullYear(year, month - 1, day);

  // « 2026-02-30 » deviendrait le 2 mars : refusé.
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day
    ? date
    : null;
}

function formatDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

// « Aujourd'hui » se lit à l'heure de la chorale (Antananarivo), comme côté
// back pour l'onglet « À venir ». Le format anglais du Canada écrit la date
// comme un champ `type="date"` (« 2026-11-29 »).
const todayFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Indian/Antananarivo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

// Date proposée à l'ouverture de « Nouvelle messe » : le prochain dimanche, ou
// le jour même si c'est un dimanche.
export function getNextSunday(now: Date = new Date()): string {
  const today = parseDay(todayFormatter.format(now)) ?? now;
  const daysUntilSunday = (7 - today.getUTCDay()) % 7;

  return formatDay(new Date(today.getTime() + daysUntilSunday * DAY_MS));
}

// Le dimanche qui suit une date : « 2026-11-29 » (un dimanche) donne
// « 2026-12-06 », un samedi donne le lendemain. `null` pour une date illisible.
export function getSundayAfter(value: string): string | null {
  const date = parseDay(value);

  if (!date) {
    return null;
  }

  const daysUntilSunday = 7 - date.getUTCDay();

  return formatDay(new Date(date.getTime() + daysUntilSunday * DAY_MS));
}

// Premier dimanche de l'Avent : le dimanche entre le 27 novembre et le 3
// décembre (même calcul que LiturgicalCalendar côté back).
function getFirstSundayOfAdvent(year: number): Date {
  const december3 = new Date(Date.UTC(year, 11, 3));

  return new Date(december3.getTime() - december3.getUTCDay() * DAY_MS);
}

// Le cycle change au premier dimanche de l'Avent. L'année liturgique qui se
// termine en 2026 est l'année A (maquettes : 25 octobre 2026, année A ;
// 29 novembre 2026, année B), puis viennent B, C, A…
const CYCLES_BY_END_YEAR: readonly LiturgicalCycle[] = ['C', 'A', 'B'];

// Cycle proposé pour une date (« 2026-11-29 » : B) ; `null` pour une date vide
// ou illisible.
export function getLiturgicalCycle(value: string): LiturgicalCycle | null {
  const date = parseDay(value);

  if (!date) {
    return null;
  }

  const year = date.getUTCFullYear();
  const endYear = date >= getFirstSundayOfAdvent(year) ? year + 1 : year;

  return CYCLES_BY_END_YEAR[endYear % 3];
}

export const LITURGICAL_CYCLES: readonly LiturgicalCycle[] = ['A', 'B', 'C'];

// « Année A » : badge de la liste.
export function getCycleLabel(cycle: LiturgicalCycle): string {
  return `Année ${cycle}`;
}

// Valeurs de départ du formulaire « Nouvelle messe » : le prochain dimanche et
// son cycle, nom liturgique à saisir.
export function getMassDefaults(): MassFormInput {
  const date = getNextSunday();

  return {
    date,
    liturgical_name: '',
    prayer_cycle: getLiturgicalCycle(date) ?? 'A',
  };
}

// Valeurs de départ de « Dupliquer la messe » (KAN-24, décision du cadrage) :
// le dimanche qui suit la messe source, ou le prochain dimanche si cette date
// est passée ; le nom de la source, à corriger ; le cycle de la date retenue.
export function getDuplicateDefaults(
  source: Mass,
  now: Date = new Date(),
): MassFormInput {
  const nextSunday = getNextSunday(now);
  const sundayAfter = getSundayAfter(source.date);
  const date =
    sundayAfter !== null && sundayAfter >= nextSunday
      ? sundayAfter
      : nextSunday;

  return {
    date,
    liturgical_name: source.liturgical_name ?? '',
    prayer_cycle: getLiturgicalCycle(date) ?? source.prayer_cycle ?? 'A',
  };
}

const dayMonthFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'short',
});

// « 29 nov. » : rappel de la messe source dans « Dupliquer la messe ».
export function formatDayMonth(value: string): string {
  const date = parseDay(value);

  return date ? dayMonthFormatter.format(date) : value;
}

const dateBlockFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'UTC',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});

const fullDateFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'UTC',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

// Bloc date des messes : « dim. », « 25 », « oct. » (mis en capitales à
// l'affichage).
export function getMassDateParts(value: string): {
  weekday: string;
  day: string;
  month: string;
} {
  const date = parseDay(value);

  if (!date) {
    return { weekday: '', day: value, month: '' };
  }

  const parts = dateBlockFormatter.formatToParts(date);
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';

  return { weekday: read('weekday'), day: read('day'), month: read('month') };
}

// « dimanche 25 octobre 2026 » : la date que lit le lecteur d'écran.
export function formatMassDate(value: string): string {
  const date = parseDay(value);

  return date ? fullDateFormatter.format(date) : value;
}

type SeasonOption = {
  label: string;
  dotClassName: string;
};

// Libellés et couleurs du temps liturgique (charte, « Couleurs liturgiques » :
// vert du temps ordinaire, violet de l'Avent et du Carême, or de Noël et de
// Pâques). Le temps vient du back, calculé d'après la date.
const SEASONS: Record<LiturgicalSeason, SeasonOption> = {
  advent: { label: 'Avent', dotClassName: 'bg-liturgical-violet' },
  christmas: { label: 'Noël', dotClassName: 'bg-liturgical-gold' },
  lent: { label: 'Carême', dotClassName: 'bg-liturgical-violet' },
  easter: { label: 'Pâques', dotClassName: 'bg-liturgical-gold' },
  ordinary: { label: 'Temps ordinaire', dotClassName: 'bg-liturgical-green' },
};

// Un temps inconnu de l'interface (ajouté côté back plus tard) s'affiche sous
// sa clé, avec une pastille grise.
export function getSeasonOption(season: LiturgicalSeason): SeasonOption {
  return (
    SEASONS[season] ?? { label: season, dotClassName: 'bg-muted-foreground' }
  );
}

// Colonne « Chants » du web : « 5 / 7 parties ».
export function getPartsLabel(ready: number, total: number): string {
  return `${ready} / ${total} ${total > 1 ? 'parties' : 'partie'}`;
}

// Liste vide, selon l'onglet.
export function getEmptyMassesLabel(period: MassPeriod): string {
  return period === 'upcoming'
    ? 'Aucune messe à venir.'
    : 'Aucune messe passée.';
}
