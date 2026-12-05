import { ChevronDown, ChevronUp } from 'lucide-react';
import { useId, useState } from 'react';

import { LoadMoreTrigger } from '@/components/common/load-more-trigger';
import { Button } from '@/components/ui/button';
import { useCurrentUser } from '@/features/auth';
import { useFirstNewRowFocus } from '@/hooks/use-first-new-row-focus';
import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { hasRight } from '@/lib/rights';

import { useEventHistory } from '../hooks/use-event-history';
import type { EventHistoryEntry } from '../types';
import { EventHistoryEntryItem } from './event-history-entry';

// Liste vide stable : `useFirstNewRowFocus` compare les lignes d'un rendu à
// l'autre.
const NO_ENTRIES: EventHistoryEntry[] = [];

const RETRY_CLASS = 'h-11 rounded-xl px-4 text-base font-semibold';

// Contenu du bloc ouvert : chargement, erreur (un refus ou un événement
// supprimé ne se règlent pas en réessayant : pas de « Réessayer »), liste vide,
// puis les lignes et les pages précédentes au défilement (`LoadMoreTrigger`,
// comme l'historique de présence). Un rechargement en échec garde la liste
// affichée, avec une alerte ; pas quand seule la page suivante a échoué, qui a
// son propre message.
function EventHistoryEntries({ uuid }: { uuid: string }) {
  const history = useEventHistory(uuid);
  const entries = history.data ?? NO_ENTRIES;
  const { listRef, expectNewRows } = useFirstNewRowFocus(
    entries,
    history.isFetchingNextPage,
  );

  if (history.isPending) {
    return (
      <p role="status" className="text-base text-muted-foreground">
        Chargement de l&apos;historique…
      </p>
    );
  }

  if (history.isError && !history.data) {
    const final =
      isForbiddenError(history.error) || isNotFoundError(history.error);

    return (
      <div role="alert" className="flex flex-wrap items-center gap-3">
        <p className="text-base text-destructive">
          {isForbiddenError(history.error)
            ? "Vous n'avez pas le droit de voir l'historique de cet événement."
            : isNotFoundError(history.error)
              ? "Cet événement n'existe plus."
              : "Impossible de charger l'historique."}
        </p>
        {final ? null : (
          <Button
            variant="outline"
            className={RETRY_CLASS}
            onClick={() => void history.refetch()}
          >
            Réessayer
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {history.isRefetchError && !history.isFetchNextPageError ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/40 px-4 py-3"
        >
          <p className="text-base text-destructive">
            Impossible de mettre à jour l&apos;historique.
          </p>
          <Button
            variant="outline"
            className={RETRY_CLASS}
            onClick={() => void history.refetch()}
          >
            Réessayer
          </Button>
        </div>
      ) : null}
      {entries.length === 0 ? (
        <p className="text-base text-muted-foreground">
          Aucune modification pour l&apos;instant.
        </p>
      ) : (
        <div ref={listRef}>
          <ol className="divide-y">
            {entries.map((entry) => (
              <EventHistoryEntryItem key={entry.id} entry={entry} />
            ))}
          </ol>
        </div>
      )}
      {history.hasNextPage ? (
        <LoadMoreTrigger
          label="Afficher les modifications précédentes"
          loading={history.isFetchingNextPage}
          failed={history.isFetchNextPageError}
          onLoadMore={() => void history.fetchNextPage()}
          onFocusedLoad={expectNewRows}
        />
      ) : null}
      {history.isFetchNextPageError ? (
        <p role="alert" className="text-center text-base text-destructive">
          Impossible de charger la suite de l&apos;historique.
        </p>
      ) : null}
    </div>
  );
}


// Bloc « Historique des modifications » de la fiche (KAN-123, décision Q28),
// pour le responsable et le droit « gérer les événements »
// (`can.view_history`) : replié à chaque ouverture de la fiche, en bas. Ouvert,
// il charge l'historique : qui a changé quoi et quand dans les inscriptions,
// les paiements et les présences, avec l'ancienne et la nouvelle valeur, du
// plus récent au plus ancien. Lecture seule : personne ne peut le modifier. Le
// titre est le bouton qui ouvre et ferme le bloc (`aria-expanded`). La phrase
// d'explication ne cite les paiements qu'avec le droit « suivre les
// cotisations », la règle du back pour leurs lignes : le droit seul, et non
// `can.track_dues`, faux sur un événement dont la cotisation a été retirée
// après des paiements annulés, qui restent dans l'historique (revue de la PR).
export function EventHistoryCard({ uuid }: { uuid: string }) {
  const titleId = useId();
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const { data: user } = useCurrentUser();
  const withPayments = hasRight(user, 'track_dues');

  return (
    <section
      aria-labelledby={titleId}
      className="rounded-2xl border bg-card text-card-foreground"
    >
      <h2 id={titleId} className="text-2xl">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
          className="flex min-h-11 w-full items-center justify-between gap-3 rounded-2xl p-4 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:p-6"
        >
          Historique des modifications
          {open ? (
            <ChevronUp
              aria-hidden
              className="size-6 shrink-0 text-muted-foreground"
            />
          ) : (
            <ChevronDown
              aria-hidden
              className="size-6 shrink-0 text-muted-foreground"
            />
          )}
        </button>
      </h2>
      {open ? (
        <div id={panelId} className="space-y-4 border-t p-4 lg:px-6 lg:pb-6">
          <p className="text-base text-muted-foreground">
            {withPayments
              ? 'Les changements des inscriptions, des paiements et des présences, du plus récent au plus ancien.'
              : 'Les changements des inscriptions et des présences, du plus récent au plus ancien.'}
          </p>
          <EventHistoryEntries uuid={uuid} />
        </div>
      ) : null}
    </section>
  );
}
