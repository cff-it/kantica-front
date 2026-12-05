import { useSearchParams } from 'react-router';

import type { EventsQuery, EventsTab } from '../types';

const TABS: readonly EventsTab[] = ['upcoming', 'past', 'to-record'];

// Identifiant d'un type ou numéro de page lu dans l'adresse : entier positif
// sûr, sinon `undefined` (le filtre ou la page sont alors ignorés).
function readPositiveInteger(value: string | null): number | undefined {
  if (!value || !/^[1-9][0-9]{0,14}$/.test(value)) {
    return undefined;
  }

  return Number(value);
}

// Onglet, type et page de la liste des événements (KAN-118), gardés dans
// l'adresse (`?period=past&type=2&page=3`) : le retour depuis une fiche
// retrouve la liste quittée, et les anciennes adresses de l'écran « Présences »
// ouvrent l'onglet « À saisir ». Changer d'onglet ou de type ramène à la
// première page ; l'adresse est remplacée, pas empilée dans l'historique.
// Sans le droit « saisir les présences », « À saisir » revient à « À venir ».
export function useEventsFilters(canRecord: boolean) {
  const [params, setParams] = useSearchParams();
  const rawTab = params.get('period');
  const requestedTab = TABS.find((tab) => tab === rawTab) ?? 'upcoming';
  const tab: EventsTab =
    requestedTab === 'to-record' && !canRecord ? 'upcoming' : requestedTab;
  const type = readPositiveInteger(params.get('type'));
  const page = readPositiveInteger(params.get('page')) ?? 1;

  const update = (next: { tab: EventsTab; type?: number; page: number }) => {
    const search = new URLSearchParams();

    if (next.tab !== 'upcoming') {
      search.set('period', next.tab);
    }

    if (next.type !== undefined) {
      search.set('type', String(next.type));
    }

    if (next.page > 1) {
      search.set('page', String(next.page));
    }

    setParams(search, { replace: true });
  };

  const query: EventsQuery = {
    period: tab === 'past' ? 'past' : 'upcoming',
    type,
    page,
  };

  return {
    tab,
    type,
    query,
    setTab: (next: EventsTab) => update({ tab: next, type, page: 1 }),
    setType: (next: number | undefined) =>
      update({ tab, type: next, page: 1 }),
    setPage: (next: number) => update({ tab, type, page: next }),
  };
}
