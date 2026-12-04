import { useId, useState } from 'react';

import { RightGuard } from '@/components/common/right-guard';
import { SegmentedControl } from '@/components/common/segmented-control';
import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';
import { cn } from '@/lib/utils';

import { AttendanceEntryLink } from '../components/attendance-entry-link';
import { RankingCard } from '../components/ranking-card';
import { RankingsHeader } from '../components/rankings-header';
import { SharePosterButton } from '../components/share-poster-button';
import { useAnimationRanking } from '../hooks/use-animation-ranking';
import { useAttendanceRanking } from '../hooks/use-attendance-ranking';
import {
  ANIMATION_UNIT,
  formatRankingSince,
  PRESENCE_UNIT,
} from '../rankings';

type RankingTab = 'attendance' | 'animation';

const RANKING_TABS = [
  { value: 'attendance', label: 'Répétitions · Top 7' },
  { value: 'animation', label: 'Animation · Top 3' },
] as const;

// « Présences et Classements » (onglet Classements, `/rankings`, maquettes
// 04-Presence-et-classements/{mobile,web}/03-Classements). Qui a le droit
// « saisir les présences » (KAN-114) y trouve d'abord l'entrée de la saisie
// des présences (KAN-12), puis tous les rôles les classements : Top 7 de la
// présence aux répétitions (KAN-3, KAN-122 : les répétitions seulement),
// podium et rangs 4 à 7, et Top 3 de l'animation (KAN-26), podium seul. Sous
// `lg`, un classement à la fois, choisi par les onglets segmentés
// (« Répétitions · Top 7 » par défaut, la forme courte du titre de la carte,
// « Présence aux répétitions · Top 7 ») ; dès `lg`, les deux cartes côte
// à côte (colonnes `7fr / 5fr` de la maquette). « Partager » (KAN-16) ouvre
// l'affiche du classement affiché. Sous `lg`, `px-1` donne les marges de 20 px
// de la maquette (16 px pour les autres écrans).
export function AttendanceRankingsPage() {
  // Identifiant sans espaces : `aria-labelledby` découpe sa valeur dessus.
  const presenceTitleId = useId();
  const [tab, setTab] = useState<RankingTab>('attendance');
  // Dès `lg`, les deux classements sont affichés : l'affiche proposée est celle
  // de la présence, quel que soit l'onglet choisi avant un agrandissement de
  // la fenêtre (revue de la PR).
  const isLarge = useMediaQuery(LG_MEDIA_QUERY);
  const presenceRanking = useAttendanceRanking();
  const animationRanking = useAnimationRanking();
  const since =
    presenceRanking.data?.meta.since ?? animationRanking.data?.meta.since;
  const sinceLabel = since ? ` depuis ${formatRankingSince(since)}` : '';

  return (
    <div className="space-y-6 px-1 lg:px-0">
      <RankingsHeader
        since={since}
        actions={
          <SharePosterButton
            initialType={isLarge ? 'attendance' : tab}
            rankings={{
              attendance: presenceRanking,
              animation: animationRanking,
            }}
          />
        }
      />
      <RightGuard rights={['record_attendances']}>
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
      </RightGuard>
      <div className="space-y-4 lg:space-y-0">
        <SegmentedControl
          name="ranking-tab"
          legend="Classement affiché"
          options={RANKING_TABS}
          value={tab}
          onChange={setTab}
          className="lg:hidden"
        />
        <div className="lg:grid lg:grid-cols-[7fr_5fr] lg:items-start lg:gap-6">
          <RankingCard
            query={presenceRanking}
            title="Présence aux répétitions · Top 7"
            thanks="Merci pour votre fidélité !"
            unit={PRESENCE_UNIT}
            emptyMessage={`Aucune présence aux répétitions${sinceLabel}.`}
            withList
            className={cn(tab !== 'attendance' && 'max-lg:hidden')}
          />
          <RankingCard
            query={animationRanking}
            title="Animation · Top 3"
            thanks="Merci pour votre engagement !"
            unit={ANIMATION_UNIT}
            emptyMessage={`Aucune animation saisie${sinceLabel}.`}
            className={cn(tab !== 'animation' && 'max-lg:hidden')}
          />
        </div>
      </div>
    </div>
  );
}
