import type { UseQueryResult } from '@tanstack/react-query';
import { useId, type ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { isForbiddenError } from '@/lib/api-errors';
import { cn } from '@/lib/utils';

import type { RankingUnit } from '../rankings';
import type { Ranking } from '../types';
import { RankingList } from './ranking-list';
import { RankingPodium } from './ranking-podium';

type RankingCardProps = {
  query: UseQueryResult<Ranking>;
  // « Présence aux répétitions · Top 7 » : titre de la carte dès `lg` (lu
  // seulement par les lecteurs d'écran sous `lg`, où l'onglet en porte la
  // forme courte).
  title: string;
  thanks: string;
  unit: RankingUnit;
  // Message d'un classement sans aucun membre classé.
  emptyMessage: string;
  // Rangs 4 et suivants sous le podium (Top 7) ; le Top 3 n'en a pas.
  withList?: boolean;
  className?: string;
};

// Carte d'un classement (KAN-3) : cadre crème du podium, puis la liste des
// rangs suivants. Sous `lg`, le podium et la liste sont deux cartes ; dès `lg`,
// une seule carte bordée, le podium en haut. Le chargement, l'erreur et le
// classement vide s'affichent dans le cadre crème. Un classement déjà affiché
// reste à l'écran si son rechargement échoue (après une saisie des présences,
// par exemple) : l'erreur ne s'affiche que sans données (revue de la PR).
export function RankingCard({
  query,
  title,
  thanks,
  unit,
  emptyMessage,
  withList = false,
  className,
}: RankingCardProps) {
  // Identifiant sans espaces : `aria-labelledby` découpe sa valeur dessus.
  const titleId = useId();
  const entries = query.data?.data ?? [];

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        'lg:overflow-hidden lg:rounded-3xl lg:border lg:bg-card',
        className,
      )}
    >
      <div className="overflow-hidden rounded-3xl bg-podium px-3 pt-5 lg:rounded-none lg:px-6">
        <h2
          id={titleId}
          className="text-center font-sans text-[13px] font-bold tracking-[0.15em] text-podium-foreground uppercase max-lg:sr-only"
        >
          {title}
        </h2>
        {entries.length > 0 ? (
          <RankingPodium
            entries={entries.slice(0, 3)}
            unit={unit}
            thanks={thanks}
          />
        ) : (
          <RankingState query={query} emptyMessage={emptyMessage} />
        )}
      </div>
      {withList ? <RankingList entries={entries.slice(3)} unit={unit} /> : null}
    </section>
  );
}

// Sans données : chargement, erreur (« Réessayer », sauf pour un refus 403) ou
// classement vide, dans le cadre crème.
function RankingState({
  query,
  emptyMessage,
}: {
  query: UseQueryResult<Ranking>;
  emptyMessage: string;
}) {
  let content: ReactNode;

  if (query.isPending) {
    content = (
      <p role="status" className="text-podium-muted">
        Chargement du classement…
      </p>
    );
  } else if (query.isError) {
    const forbidden = isForbiddenError(query.error);

    content = (
      <div role="alert" className="flex flex-col items-center gap-4">
        <p className="text-destructive">
          {forbidden
            ? 'Votre compte n\'a pas accès aux classements.'
            : 'Impossible de charger le classement.'}
        </p>
        {forbidden ? null : (
          <Button
            variant="outline"
            className="h-12 rounded-xl px-5 text-base font-semibold"
            onClick={() => void query.refetch()}
          >
            Réessayer
          </Button>
        )}
      </div>
    );
  } else {
    content = <p className="text-podium-muted">{emptyMessage}</p>;
  }

  return <div className="px-3 pt-4 pb-10 text-center lg:pt-6">{content}</div>;
}
