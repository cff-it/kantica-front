import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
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
  const items = history.data?.pages.flatMap((page) => page.data) ?? [];
  const meta = history.data?.pages[0]?.meta;

  return (
    <div className="space-y-6 px-1 lg:px-0">
      <header>
        <div className="-mt-3 lg:-mt-3.5">
          <Link
            to={paths.profile}
            aria-label="Retour au profil"
            className="-ml-2 inline-flex h-11 items-center gap-1 rounded-lg px-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <ChevronLeft aria-hidden className="size-6 text-foreground lg:size-5 lg:text-link" />
            <span aria-hidden className="max-lg:hidden">
              Mon profil
            </span>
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
        <div
          role="alert"
          className="flex flex-col items-center gap-4 py-12 text-center"
        >
          <p className="text-destructive">
            Impossible de charger l&apos;historique.
          </p>
          <Button
            variant="outline"
            className="h-12 rounded-xl px-5 text-base font-semibold"
            onClick={() => void history.refetch()}
          >
            Réessayer
          </Button>
        </div>
      ) : (
        <>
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
