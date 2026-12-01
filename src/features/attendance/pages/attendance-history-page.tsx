import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { isForbiddenError } from '@/lib/api-errors';
import { paths } from '@/lib/paths';

import { AttendanceHistoryList } from '../components/attendance-history-list';
import { AttendanceHistorySummary } from '../components/attendance-history-summary';
import { LoadMoreTrigger } from '../components/load-more-trigger';
import { useAttendanceHistory } from '../hooks/use-attendance-history';

// « Mon historique de présence » (`/profile/attendances`, KAN-22, US-12),
// ouvert depuis le Profil, pour tous les rôles (maquettes
// 04-Presence-et-classements/{mobile,web}/02-Historique-presence) : retour au
// Profil, titre, résumé, puis les événements saisis depuis la première
// présence, chargés page par page au défilement.
export function AttendanceHistoryPage() {
  const history = useAttendanceHistory();
  // Une saisie faite entre deux pages peut décaler la liste : une ligne déjà
  // chargée reviendrait dans la page suivante. Chaque événement n'est gardé
  // qu'une fois (revue de la PR).
  const items = uniqueById(
    history.data?.pages.flatMap((page) => page.data) ?? [],
  );
  const meta = history.data?.pages[0]?.meta;

  return (
    <div className="space-y-6 px-1 lg:px-0">
      <header>
        <div className="-mt-3 lg:-mt-3.5">
          {/* Nom accessible « Mon profil », le texte affiché dès `lg` (masqué
              visuellement sous `lg`, où seul le chevron s'affiche) : une
              commande vocale qui dit « Mon profil » trouve le lien (revue de
              la PR). */}
          <Link
            to={paths.profile}
            className="-ml-2 inline-flex h-11 items-center gap-1 rounded-lg px-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <ChevronLeft aria-hidden className="size-6 text-foreground lg:size-5 lg:text-link" />
            <span className="max-lg:sr-only">Mon profil</span>
          </Link>
        </div>
        <h1 className="mt-1 text-[32px] leading-tight lg:-mt-2 lg:text-4xl lg:leading-tight">
          Mon historique de présence
        </h1>
      </header>

      {history.isPending ? (
        <p role="status" className="py-12 text-center text-muted-foreground">
          Chargement de l&apos;historique…
        </p>
      ) : history.isError && !history.data ? (
        // Un refus (403) ne se règle pas en réessayant : pas de « Réessayer ».
        <div
          role="alert"
          className="flex flex-col items-center gap-4 py-12 text-center"
        >
          <p className="text-destructive">
            {isForbiddenError(history.error)
              ? "Votre compte n'a pas accès à l'historique de présence."
              : "Impossible de charger l'historique."}
          </p>
          {isForbiddenError(history.error) ? null : (
            <Button
              variant="outline"
              className="h-12 rounded-xl px-5 text-base font-semibold"
              onClick={() => void history.refetch()}
            >
              Réessayer
            </Button>
          )}
        </div>
      ) : (
        <>
          {/* Rechargement en échec (après une saisie, par exemple) : la liste
              du cache reste affichée, mais peut être périmée (revue de la PR).
              `isRefetchError` est vrai aussi quand seule la page suivante a
              échoué : ce cas a son propre message sous la liste. */}
          {history.isRefetchError && !history.isFetchNextPageError ? (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/40 px-4 py-3"
            >
              <p className="text-destructive">
                Impossible de mettre à jour l&apos;historique.
              </p>
              <Button
                variant="outline"
                className="h-11 rounded-xl px-4 text-base font-semibold"
                onClick={() => void history.refetch()}
              >
                Réessayer
              </Button>
            </div>
          ) : null}
          {meta ? <AttendanceHistorySummary meta={meta} /> : null}
          {items.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">
              Aucune présence enregistrée pour l&apos;instant.
            </p>
          ) : (
            <AttendanceHistoryList items={items} />
          )}
          {history.hasNextPage ? (
            <LoadMoreTrigger
              loading={history.isFetchingNextPage}
              failed={history.isFetchNextPageError}
              onLoadMore={() => void history.fetchNextPage()}
            />
          ) : null}
          {history.isFetchNextPageError ? (
            <p role="alert" className="text-center text-destructive">
              Impossible de charger la suite de l&apos;historique.
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}

function uniqueById<T extends { id: number }>(items: T[]): T[] {
  const seen = new Set<number>();

  return items.filter((item) => {
    if (seen.has(item.id)) {
      return false;
    }

    seen.add(item.id);

    return true;
  });
}
