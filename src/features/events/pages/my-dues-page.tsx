import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { isForbiddenError } from '@/lib/api-errors';
import { formatAriary } from '@/lib/ariary';
import { paths } from '@/lib/paths';

import { MyDuesList } from '../components/my-dues-list';
import { useMyDues } from '../hooks/use-my-dues';

// « Mes cotisations » (`/profile/dues`, KAN-120), ouvert depuis le Profil,
// pour tous les rôles : retour au Profil, titre, ce qui reste à payer (et ce
// qui est à rendre) tous événements confondus, puis chaque cotisation. Un
// suivi : les paiements se font en main propre, la personne qui encaisse les
// saisit.
export function MyDuesPage() {
  const query = useMyDues();

  return (
    <div className="space-y-6 lg:max-w-3xl">
      <header className="space-y-3">
        {/* Nom accessible « Mon profil », le texte affiché dès `lg` (masqué
            visuellement sous `lg`, où seul le chevron s'affiche), comme
            l'historique de présence. */}
        <Link
          to={paths.profile}
          className="-ml-2 inline-flex min-h-11 min-w-11 items-center gap-1 rounded-lg pr-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ChevronLeft aria-hidden className="size-6 lg:size-5" />
          <span className="max-lg:sr-only">Mon profil</span>
        </Link>
        <h1 className="text-4xl leading-tight">Mes cotisations</h1>
      </header>

      {query.isError && !query.data ? (
        // Un refus (403) ne se règle pas en réessayant : pas de « Réessayer ».
        <div
          role="alert"
          className="flex flex-col items-center gap-4 py-12 text-center"
        >
          <p className="text-destructive">
            {isForbiddenError(query.error)
              ? "Votre compte n'a pas accès aux cotisations."
              : 'Impossible de charger vos cotisations.'}
          </p>
          {isForbiddenError(query.error) ? null : (
            <Button
              variant="outline"
              className="h-12 rounded-xl px-5 text-base font-semibold"
              onClick={() => void query.refetch()}
            >
              Réessayer
            </Button>
          )}
        </div>
      ) : !query.data ? (
        <p role="status" className="py-12 text-center text-muted-foreground">
          Chargement de vos cotisations…
        </p>
      ) : query.data.data.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">
          Aucune cotisation pour l&apos;instant : celles des événements où vous
          vous inscrivez s&apos;afficheront ici.
        </p>
      ) : (
        <>
          <div className="space-y-1 rounded-2xl bg-attendance-summary px-5 py-4">
            {query.data.meta.remaining > 0 ? (
              <p className="text-lg">
                <span className="font-heading text-3xl font-semibold text-link tabular-nums">
                  {formatAriary(query.data.meta.remaining)}
                </span>{' '}
                à payer, tous événements confondus
              </p>
            ) : (
              <p className="text-lg font-semibold">
                Vous êtes à jour de vos cotisations.
              </p>
            )}
            {query.data.meta.overpaid > 0 ? (
              <p className="text-base">
                {`${formatAriary(query.data.meta.overpaid)} à vous rendre (inscription ou événement annulés après un paiement).`}
              </p>
            ) : null}
          </div>
          <MyDuesList items={query.data.data} />
        </>
      )}
    </div>
  );
}
