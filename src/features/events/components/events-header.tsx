import { Plus, Settings, Trophy } from 'lucide-react';
import { Link } from 'react-router';

import { RightGuard } from '@/components/common/right-guard';
import { Button } from '@/components/ui/button';
import { paths } from '@/lib/paths';

import { EventFormDialog } from './event-form-dialog';

const LINK_CLASS =
  'h-11 shrink-0 gap-2 rounded-xl px-3 text-base font-semibold text-link hover:text-link lg:px-4';

// En-tête de « Répétitions et événements » (KAN-118) : titre, puis les
// classements (tous les rôles), les « Réglages des événements » et « Nouvel
// événement » (droit « gérer les événements », KAN-114). Sous `lg`, les deux
// liens n'ont que leur icône (nom accessible gardé).
export function EventsHeader() {
  return (
    <header className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        <h1 className="-mt-2 text-4xl leading-tight">
          Répétitions et événements
        </h1>
        <p className="text-muted-foreground">
          Répétitions, messes, concerts et autres rendez-vous de la chorale.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button asChild variant="outline" className={LINK_CLASS}>
          <Link to={paths.eventRankings}>
            <Trophy aria-hidden className="size-5" />
            <span className="max-lg:sr-only">Classements</span>
          </Link>
        </Button>
        <RightGuard rights={['manage_events']}>
          <Button asChild variant="outline" className={LINK_CLASS}>
            <Link to={paths.eventsSettings}>
              <Settings aria-hidden className="size-5" />
              <span className="max-lg:sr-only">Réglages</span>
            </Link>
          </Button>
          <EventFormDialog
            trigger={
              <Button className="h-11 gap-2 rounded-xl px-4 text-base font-semibold">
                <Plus aria-hidden className="size-5" />
                Nouvel événement
              </Button>
            }
          />
        </RightGuard>
      </div>
    </header>
  );
}
