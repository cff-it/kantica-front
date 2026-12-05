import type { EventsQuery } from './types';

export const eventKeys = {
  all: ['events'] as const,
  // Listes « À venir » et « Passés » (période, type et page), « À saisir » et
  // fiches : `records()` les regroupe, pour les recharger après un changement
  // d'événement ou une saisie des présences.
  records: () => [...eventKeys.all, 'records'] as const,
  lists: () => [...eventKeys.records(), 'list'] as const,
  list: (query: EventsQuery) => [...eventKeys.lists(), query] as const,
  toRecord: (type: number | undefined) =>
    [...eventKeys.records(), 'to-record', type ?? null] as const,
  detail: (uuid: string) => [...eventKeys.records(), 'detail', uuid] as const,
  // Liste des inscrits d'un événement (KAN-119), rechargée avec les fiches.
  subscriptions: (uuid: string) =>
    [...eventKeys.records(), 'subscriptions', uuid] as const,
  // Tableau des cotisations d'un événement et « Mes cotisations » (KAN-120),
  // rechargés avec les fiches : une inscription, son annulation ou un
  // changement de l'événement les modifient.
  dues: (uuid: string) => [...eventKeys.records(), 'dues', uuid] as const,
  myDues: () => [...eventKeys.records(), 'my-dues'] as const,
  // Historique des modifications d'un événement (KAN-123), rechargé avec les
  // fiches : une inscription, une saisie des présences ou un changement de
  // l'événement l'allongent.
  history: (uuid: string) =>
    [...eventKeys.records(), 'history', uuid] as const,
  // Réglages (KAN-117) : types d'événements et lieux.
  types: () => [...eventKeys.all, 'types'] as const,
  places: () => [...eventKeys.all, 'places'] as const,
};
