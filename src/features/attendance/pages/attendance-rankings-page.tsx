import { useId } from 'react';

import { RoleGuard } from '@/components/common/role-guard';

import { AttendanceEntryLink } from '../components/attendance-entry-link';
import { RankingCard } from '../components/ranking-card';
import { RankingsHeader } from '../components/rankings-header';
import { useAttendanceRanking } from '../hooks/use-attendance-ranking';
import { formatRankingSince, PRESENCE_UNIT } from '../rankings';

// « Présences et Classements » (onglet Classements, `/rankings`, maquettes
// 04-Presence-et-classements/{mobile,web}/03-Classements). La secrétaire et
// l'admin y trouvent d'abord l'entrée de la saisie des présences (KAN-12),
// puis tous les rôles le Top 7 de la présence (KAN-3) : podium des trois
// premiers et rangs 4 à 7. Dès `lg`, la carte du classement occupe la colonne
// de gauche de la maquette. Sous `lg`, `px-1` donne les marges de 20 px de la
// maquette (16 px pour les autres écrans).
export function AttendanceRankingsPage() {
  // Identifiant sans espaces : `aria-labelledby` découpe sa valeur dessus.
  const presenceTitleId = useId();
  const presenceRanking = useAttendanceRanking();
  const since = presenceRanking.data?.meta.since;

  return (
    <div className="space-y-6 px-1 lg:px-0">
      <RankingsHeader since={since} />
      <RoleGuard roles={['admin', 'secretaire']}>
        <section
          aria-labelledby={presenceTitleId}
          className="max-w-xl space-y-3"
        >
          <h2
            id={presenceTitleId}
            className="px-2 font-sans text-sm font-bold tracking-widest text-muted-foreground uppercase"
          >
            Présences
          </h2>
          <AttendanceEntryLink />
        </section>
      </RoleGuard>
      <div className="lg:grid lg:grid-cols-[7fr_5fr] lg:items-start lg:gap-6">
        <RankingCard
          query={presenceRanking}
          title="Présence · Top 7"
          thanks="Merci pour votre fidélité !"
          unit={PRESENCE_UNIT}
          emptyMessage={
            since
              ? `Aucune présence saisie depuis ${formatRankingSince(since)}.`
              : 'Aucune présence saisie.'
          }
          withList
        />
      </div>
    </div>
  );
}
