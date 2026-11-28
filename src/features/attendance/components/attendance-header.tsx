import { ArrowLeft, ChevronLeft } from 'lucide-react';
import { Link } from 'react-router';

import { ActionButton } from '@/components/common/action-button';
import { Button } from '@/components/ui/button';
import { paths } from '@/lib/paths';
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
  dayLabel: string;
  present: number;
  total: number;
  allChecked: boolean;
  saving: boolean;
  onCheckAll: () => void;
};

const FOCUS_RING =
  'outline-none focus-visible:ring-3 focus-visible:ring-ring/50';

// En-tête de la saisie. Deux mises en page, une seule bascule (`lg`) :
// - mobile : flèche de retour et « Tout cocher », puis date, intitulé de
//   l'événement et compteur à droite (le bouton d'enregistrement est dans la
//   barre fixe, `AttendanceSubmitBar`) ;
// - web : fil de retour, intitulé et date, puis compteur, « Tout cocher » et
//   « Enregistrer les présences » à droite.
// Le retour mène au Profil : l'écran « Présences » (choix de l'événement) n'est
// pas encore construit.
export function AttendanceHeader({
  eventName,
  dayLabel,
  present,
  total,
  allChecked,
  saving,
  onCheckAll,
}: AttendanceHeaderProps) {
  return (
    <>
      <header className="space-y-4 lg:hidden">
        <div className="flex items-center justify-between">
          <Link
            to={paths.profile}
            aria-label="Retour au profil"
            className={`-ml-3 flex size-11 items-center justify-center rounded-full ${FOCUS_RING}`}
          >
            <ArrowLeft aria-hidden className="size-6" />
          </Link>
          <Button
            type="button"
            variant="ghost"
            disabled={allChecked || saving}
            onClick={onCheckAll}
            className="-mr-2 h-11 px-2 text-base font-semibold text-link"
          >
            Tout cocher
          </Button>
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
          to={paths.profile}
          className={`-ml-1 inline-flex min-h-11 items-center gap-1 rounded-lg pr-2 text-base font-semibold text-link ${FOCUS_RING}`}
        >
          <ChevronLeft aria-hidden className="size-5" />
          Mon profil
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
              disabled={allChecked || saving}
              onClick={onCheckAll}
              className="h-12 rounded-xl px-5 text-base font-semibold text-link"
            >
              Tout cocher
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
