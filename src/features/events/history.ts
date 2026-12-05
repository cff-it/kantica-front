import type { InfiniteData } from '@tanstack/react-query';

import {
  formatChoirDay,
  formatChoirTime,
  toChoirDateInput,
} from '@/lib/choir-time';

import type {
  EventHistoryEntry,
  EventHistoryPage,
  EventHistoryType,
} from './types';

// Ce que raconte une ligne de l'historique (KAN-123). La personne concernée
// suit les deux-points (« Inscription modifiée : Nirina Rabe ») : ni accord
// ni élision à faire (« d'Andry »), quel que soit le nom.
const TITLES: Record<EventHistoryType, string> = {
  subscription_created: 'Inscription',
  subscription_updated: 'Inscription modifiée',
  subscription_cancelled: 'Inscription annulée',
  subscription_resumed: 'Réinscription',
  payment_recorded: 'Paiement enregistré',
  payment_cancelled: 'Paiement annulé',
  attendances_recorded: 'Présences saisies',
  attendances_corrected: 'Présences corrigées',
  external_deleted: 'Externe supprimé',
};

// Au-delà de 6 valeurs (une saisie des présences de toute la chorale), les 5
// premières s'affichent, puis « Afficher les 40 autres ».
export const HISTORY_LINES_FOLD_ABOVE = 6;
export const HISTORY_LINES_VISIBLE = 5;

// Titre d'une ligne ; un type que ce front ne connaît pas encore (back plus
// récent) reste lisible.
export function getEventHistoryTitle(entry: EventHistoryEntry): string {
  const title = TITLES[entry.type] ?? 'Modification';

  return entry.subject ? `${title}\u00a0: ${entry.subject}` : title;
}

// « Samedi 5 décembre à 17 h 23 », à l'heure de la chorale, avec l'année
// quand ce n'est pas celle d'aujourd'hui (« Mardi 30 décembre 2025 à 9 h 05 »).
export function formatEventHistoryMoment(value: string): string {
  const withYear =
    toChoirDateInput(value).slice(0, 4) !== toChoirDateInput().slice(0, 4);

  return `${formatChoirDay(value, withYear)} à ${formatChoirTime(value)}`;
}

// Les pages chargées en une seule liste, de la plus récente à la plus
// ancienne (puis la dernière écrite d'abord, comme le back). Sans doublon :
// une modification écrite entre deux pages décale la suivante, dont les
// premières lignes ont déjà été lues.
export function selectEventHistory(
  data: InfiniteData<EventHistoryPage, number>,
): EventHistoryEntry[] {
  const entries = new Map<number, EventHistoryEntry>();

  for (const entry of data.pages.flatMap((page) => page.data)) {
    if (!entries.has(entry.id)) {
      entries.set(entry.id, entry);
    }
  }

  return [...entries.values()].sort(
    (a, b) =>
      Date.parse(b.created_at) - Date.parse(a.created_at) || b.id - a.id,
  );
}
