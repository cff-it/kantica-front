import type { RankingEntry } from './types';

// Classements (KAN-3) : libellés et mises en forme communs au podium, à la
// liste des rangs 4 à 7 et à l'en-tête de l'écran.

// Unité du total d'un classement (« 156 présences », « 1 présence »).
export type RankingUnit = {
  singular: string;
  plural: string;
};

export const PRESENCE_UNIT: RankingUnit = {
  singular: 'présence',
  plural: 'présences',
};

export const ANIMATION_UNIT: RankingUnit = {
  singular: 'animation',
  plural: 'animations',
};

// Unité accordée au total : « présence » pour 0 ou 1, « présences » au-delà.
export function getRankingUnitLabel(total: number, unit: RankingUnit): string {
  return total > 1 ? unit.plural : unit.singular;
}

export function formatRankingTotal(total: number, unit: RankingUnit): string {
  return `${total} ${getRankingUnitLabel(total, unit)}`;
}

// Rang lu par un lecteur d'écran (« 1er », « 2e ») : le chiffre affiché sur la
// marche ou en tête de ligne est décoratif.
export function getRankLabel(rank: number): string {
  return rank === 1 ? '1er' : `${rank}e`;
}

// Prénom affiché sur le podium mobile (« Voahangy ») ; le nom seul pour un
// membre sans prénom.
export function getRankingFirstName(entry: RankingEntry): string {
  return entry.first_name ?? entry.last_name ?? '';
}

// Nom de famille affiché après le prénom, s'il y a un prénom (sinon le nom est
// déjà affiché à sa place).
export function getRankingLastName(entry: RankingEntry): string | null {
  return entry.first_name ? entry.last_name : null;
}

// `meta.since` (« 2023-01-01 ») est un jour sans heure : il est lu en UTC pour
// ne jamais glisser au mois précédent, quel que soit le fuseau de l'appareil.
const sinceFormatter = new Intl.DateTimeFormat('fr-FR', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

// Début de la période d'un classement (« janvier 2023 »).
export function formatRankingSince(since: string): string {
  return sinceFormatter.format(new Date(`${since}T00:00:00Z`));
}
