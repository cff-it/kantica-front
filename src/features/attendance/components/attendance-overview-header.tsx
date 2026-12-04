import { ArrowLeft, ChevronLeft } from 'lucide-react';
import { Link } from 'react-router';

import { RightGuard } from '@/components/common/right-guard';
import { paths } from '@/lib/paths';

import { CreateEventDialog } from './create-event-dialog';

const FOCUS_RING =
  'outline-none focus-visible:ring-3 focus-visible:ring-ring/50';

// En-tête de l'écran « Présences » (maquettes 05 et 04). Une seule arborescence
// (le bouton « Nouvel événement » n'est monté qu'une fois), deux mises en page
// par la grille :
// - mobile : flèche de retour et bouton sur la première ligne, titre dessous ;
// - web : « Présences et Classements » sur la première ligne, puis le titre et
//   son bouton à droite.
// « Nouvel événement » suit le droit « gérer les événements » (KAN-114).
export function AttendanceOverviewHeader() {
  return (
    <header className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 lg:gap-y-1">
      <Link
        to={paths.rankings}
        aria-label="Retour à Présences et Classements"
        className={`col-start-1 row-start-1 -ml-3 flex size-11 items-center justify-center rounded-full lg:hidden ${FOCUS_RING}`}
      >
        <ArrowLeft aria-hidden className="size-6" />
      </Link>
      <Link
        to={paths.rankings}
        className={`col-start-1 row-start-1 -ml-1 hidden min-h-11 items-center gap-1 justify-self-start rounded-lg pr-2 text-base font-semibold text-link lg:inline-flex ${FOCUS_RING}`}
      >
        <ChevronLeft aria-hidden className="size-5" />
        Présences et Classements
      </Link>
      <RightGuard rights={['manage_events']}>
        <div className="col-start-2 row-start-1 lg:row-start-2 lg:self-end">
          <CreateEventDialog />
        </div>
      </RightGuard>
      <div className="col-span-2 row-start-2 space-y-1 lg:col-span-1 lg:col-start-1">
        <h1 className="text-4xl">Présences</h1>
        <p className="text-muted-foreground">
          Choisissez l'événement à pointer.
          <span className="hidden lg:inline">
            {' '}
            Un événement déjà pointé peut être rouvert pour corriger la saisie.
          </span>
        </p>
      </div>
    </header>
  );
}
