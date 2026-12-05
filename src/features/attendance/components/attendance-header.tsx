import { ArrowLeft, ChevronLeft } from 'lucide-react';
import { Link, useLocation } from 'react-router';

import { ActionButton } from '@/components/common/action-button';
import { Button } from '@/components/ui/button';
import { EventTypeLabel, type EventType } from '@/features/events';
import { cn } from '@/lib/utils';

import { formatExternalsCount } from '../utils';

type AttendanceCounterProps = {
  present: number;
  total: number;
  // Externes présents (KAN-121) : « + 2 externes » sous le compteur, qui ne
  // compte que les membres.
  externals: number;
  // `stacked` : « présents » sous le compte (mobile) ; `inline` : sur la même
  // ligne (web).
  layout: 'stacked' | 'inline';
};

// Compteur « 5 / 9 présents », mis à jour à chaque case. `role="status"` le
// fait relire par les lecteurs d'écran. Chiffres alignés (`lining-nums`) : la
// police des titres dessine sinon le « 0 » comme la lettre O. L'espace avant
// « présents » est une vraie espace, pas une marge : sans elle, le texte lu
// serait « 9présents ».
function AttendanceCounter({
  present,
  total,
  externals,
  layout,
}: AttendanceCounterProps) {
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
      {externals > 0 ? (
        <span className="block text-base">
          {` ${formatExternalsCount(externals)}`}
        </span>
      ) : null}
    </p>
  );
}

type AttendanceHeaderProps = {
  eventName: string;
  // Type de l'événement (KAN-121), au-dessus de l'intitulé.
  eventType: EventType;
  // Fiche de l'événement, où mène le retour.
  eventPath: string;
  // « Samedi 5 décembre · 17 h 00 – 19 h 30 · Salle paroissiale ».
  scheduleLabel: string;
  present: number;
  total: number;
  externals: number;
  // Faux quand toutes les personnes de la vue sont déjà cochées : « Tout
  // cocher » est alors grisé.
  canCheckAll: boolean;
  // Faux quand personne n'est coché, membre ou externe : « Tout décocher » est
  // alors grisé.
  canUncheckAll: boolean;
  saving: boolean;
  onCheckAll: () => void;
  onUncheckAll: () => void;
};

const FOCUS_RING =
  'outline-none focus-visible:ring-3 focus-visible:ring-ring/50';

// En-tête de la saisie. Deux mises en page, une seule bascule (`lg`) :
// - mobile : flèche de retour, « Tout cocher » et « Tout décocher », puis type,
//   intitulé de l'événement, date, heures et lieu, et compteur à droite (le
//   bouton d'enregistrement est dans la barre fixe, `AttendanceSubmitBar`) ;
// - web : fil de retour, type, intitulé, date, heures et lieu, puis compteur,
//   « Tout cocher », « Tout décocher » et « Enregistrer les présences » à
//   droite.
// Le retour mène à la fiche de l'événement (KAN-118), avec l'état reçu : la
// fiche y lit l'adresse de la liste quittée (`from`, onglet « À saisir »
// compris) pour son propre retour.
export function AttendanceHeader({
  eventName,
  eventType,
  eventPath,
  scheduleLabel,
  present,
  total,
  externals,
  canCheckAll,
  canUncheckAll,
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
              disabled={!canUncheckAll || saving}
              onClick={onUncheckAll}
              className="h-11 px-2 text-base font-semibold text-link"
            >
              Tout décocher
            </Button>
          </div>
        </div>
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <EventTypeLabel
              type={eventType}
              className="text-base font-semibold text-muted-foreground"
            />
            <h1 className="text-4xl wrap-anywhere">{eventName}</h1>
            <p className="text-base text-muted-foreground">{scheduleLabel}</p>
          </div>
          <AttendanceCounter
            present={present}
            total={total}
            externals={externals}
            layout="stacked"
          />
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
          <div className="min-w-0 space-y-1">
            <EventTypeLabel
              type={eventType}
              className="text-base font-semibold text-muted-foreground"
            />
            <h1 className="text-4xl wrap-anywhere">{eventName}</h1>
            <p className="text-lg text-muted-foreground">{scheduleLabel}</p>
          </div>
          <div className="flex shrink-0 items-center gap-4">
            <AttendanceCounter
              present={present}
              total={total}
              externals={externals}
              layout="inline"
            />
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
              disabled={!canUncheckAll || saving}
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
