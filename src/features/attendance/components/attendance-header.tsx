import { ArrowLeft, ChevronLeft } from 'lucide-react';
import { Link, useLocation } from 'react-router';

import { ActionButton } from '@/components/common/action-button';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type AttendanceCounterProps = {
  present: number;
  total: number;
  // `stacked` : « présents » sous le compte (mobile) ; `inline` : sur la même
  // ligne (web).
  layout: 'stacked' | 'inline';
};

// Compteur « 5 / 9 présents », mis à jour à chaque case. `role="status"` le
// fait relire par les lecteurs d'écran. Chiffres alignés (`lining-nums`) : la
// police des titres dessine sinon le « 0 » comme la lettre O. L'espace avant
// « présents » est une vraie espace, pas une marge : sans elle, le texte lu
// serait « 9présents ».
function AttendanceCounter({ present, total, layout }: AttendanceCounterProps) {
  const stacked = layout === 'stacked';

  return (
    <p
      role="status"
      aria-atomic="true"
      className={cn('shrink-0 text-muted-foreground', stacked && 'text-right')}
    >
      <span className="font-heading text-5xl leading-none font-semibold text-link lining-nums">
        {present}
      </span>
      <span className={stacked ? 'text-2xl' : 'text-xl'}>{` / ${total}`}</span>
      <span className={stacked ? 'mt-1 block text-base' : 'text-xl'}>
        {' '}
        présents
      </span>
    </p>
  );
}

type AttendanceHeaderProps = {
  eventName: string;
  // Fiche de l'événement, où mène le retour.
  eventPath: string;
  dayLabel: string;
  present: number;
  total: number;
  // Faux quand tout le monde est déjà coché ou qu'il n'y a aucun membre :
  // « Tout cocher » est alors grisé.
  canCheckAll: boolean;
  saving: boolean;
  onCheckAll: () => void;
  onUncheckAll: () => void;
};

const FOCUS_RING =
  'outline-none focus-visible:ring-3 focus-visible:ring-ring/50';

// En-tête de la saisie. Deux mises en page, une seule bascule (`lg`) :
// - mobile : flèche de retour, « Tout cocher » et « Tout décocher », puis date,
//   intitulé de l'événement et compteur à droite (le bouton d'enregistrement est
//   dans la barre fixe, `AttendanceSubmitBar`) ;
// - web : fil de retour, intitulé et date, puis compteur, « Tout cocher »,
//   « Tout décocher » et « Enregistrer les présences » à droite.
// « Tout décocher » est grisé quand personne n'est coché (compteur à 0).
// Le retour mène à la fiche de l'événement (KAN-118), avec l'état reçu : la
// fiche y lit l'adresse de la liste quittée (`from`, onglet « À saisir »
// compris) pour son propre retour.
export function AttendanceHeader({
  eventName,
  eventPath,
  dayLabel,
  present,
  total,
  canCheckAll,
  saving,
  onCheckAll,
  onUncheckAll,
}: AttendanceHeaderProps) {
  const { state } = useLocation();

  return (
    <>
      <header className="space-y-4 lg:hidden">
        <div className="flex items-center justify-between">
          <Link
            to={eventPath}
            state={state}
            aria-label="Retour à l'événement"
            className={`-ml-3 flex size-11 items-center justify-center rounded-full ${FOCUS_RING}`}
          >
            <ArrowLeft aria-hidden className="size-6" />
          </Link>
          <div className="-mr-2 flex items-center">
            <Button
              type="button"
              variant="ghost"
              disabled={!canCheckAll || saving}
              onClick={onCheckAll}
              className="h-11 px-2 text-base font-semibold text-link"
            >
              Tout cocher
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={present === 0 || saving}
              onClick={onUncheckAll}
              className="h-11 px-2 text-base font-semibold text-link"
            >
              Tout décocher
            </Button>
          </div>
        </div>
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-base font-semibold text-muted-foreground">
              {dayLabel}
            </p>
            <h1 className="text-4xl wrap-anywhere">{eventName}</h1>
          </div>
          <AttendanceCounter present={present} total={total} layout="stacked" />
        </div>
      </header>

      <header className="hidden lg:block">
        <Link
          to={eventPath}
          state={state}
          className={`-ml-1 inline-flex min-h-11 items-center gap-1 rounded-lg pr-2 text-base font-semibold text-link ${FOCUS_RING}`}
        >
          <ChevronLeft aria-hidden className="size-5" />
          Retour à l'événement
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="min-w-0">
            <h1 className="text-4xl wrap-anywhere">{eventName}</h1>
            <p className="text-lg text-muted-foreground">{dayLabel}</p>
          </div>
          <div className="flex shrink-0 items-center gap-4">
            <AttendanceCounter present={present} total={total} layout="inline" />
            <Button
              type="button"
              variant="outline"
              disabled={!canCheckAll || saving}
              onClick={onCheckAll}
              className="h-12 rounded-xl px-5 text-base font-semibold text-link"
            >
              Tout cocher
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={present === 0 || saving}
              onClick={onUncheckAll}
              className="h-12 rounded-xl px-5 text-base font-semibold text-link"
            >
              Tout décocher
            </Button>
            <ActionButton
              type="submit"
              loading={saving}
              className="h-12 w-auto px-5"
            >
              Enregistrer les présences
            </ActionButton>
          </div>
        </div>
      </header>
    </>
  );
}
