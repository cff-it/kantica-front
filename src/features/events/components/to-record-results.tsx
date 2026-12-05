import type { UseQueryResult } from '@tanstack/react-query';
import { useLocation } from 'react-router';

import { isForbiddenError } from '@/lib/api-errors';
import { cn } from '@/lib/utils';

import type { AttendanceOverview } from '../types';
import { ListMessage } from './list-message';
import { ToRecordRow } from './to-record-row';

type ToRecordResultsProps = {
  query: UseQueryResult<AttendanceOverview>;
  filtered: boolean;
};

// Onglet « À saisir » (KAN-118, droit « saisir les présences ») : les
// événements passés ou du jour dont les présences n'ont pas été saisies, du
// plus récent au plus ancien, sans pagination (le back les renvoie tous). Il
// remplace l'écran « Présences » de KAN-12 ; un événement déjà saisi se
// corrige depuis sa fiche.
export function ToRecordResults({ query, filtered }: ToRecordResultsProps) {
  const location = useLocation();

  if (query.isPending) {
    return <ListMessage kind="loading">Chargement des événements…</ListMessage>;
  }

  if (query.isError) {
    return isForbiddenError(query.error) ? (
      <ListMessage kind="error">
        Vous n&apos;avez pas accès à la saisie des présences.
      </ListMessage>
    ) : (
      <ListMessage kind="error" onRetry={() => void query.refetch()}>
        Impossible de charger les événements à saisir.
      </ListMessage>
    );
  }

  const events = query.data.data.to_record;
  // Adresse de l'onglet, rendue par le retour de la fiche après la saisie.
  const from = `${location.pathname}${location.search}`;

  if (events.length === 0) {
    return (
      <ListMessage kind="empty">
        {filtered
          ? 'Aucune présence à saisir pour ce type.'
          : 'Aucune présence à saisir. Un événement déjà saisi se corrige depuis sa fiche.'}
      </ListMessage>
    );
  }

  return (
    <ul
      aria-busy={query.isPlaceholderData || undefined}
      className={cn(
        'divide-y overflow-hidden rounded-2xl border bg-card transition-opacity',
        query.isPlaceholderData && 'opacity-60',
      )}
    >
      {events.map((event) => (
        <ToRecordRow key={event.id} event={event} from={from} />
      ))}
    </ul>
  );
}
