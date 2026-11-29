import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';

import type { AttendanceOverview } from '../types';
import { getMoreUpcomingLabel } from '../utils';
import { OverviewGroup } from './overview-group';
import { OverviewRowMobile } from './overview-row-mobile';
import { OverviewRowWeb, OverviewWebHeader } from './overview-row-web';

type AttendanceOverviewGroupsProps = {
  overview: AttendanceOverview;
};

// Les trois groupes de l'écran « Présences » : « À saisir », « À venir » et
// « Déjà saisis ». Un groupe sans ligne n'est pas affiché. Une seule des deux
// mises en page est montée (`useMediaQuery`) : lignes empilées sous `lg`,
// colonnes dès `lg`. Les colonnes web ont une largeur minimale : sous environ
// 1280 px, l'ensemble défile sur place, en-tête compris.
export function AttendanceOverviewGroups({
  overview,
}: AttendanceOverviewGroupsProps) {
  const isWeb = useMediaQuery(LG_MEDIA_QUERY);
  const { data, meta } = overview;
  const Row = isWeb ? OverviewRowWeb : OverviewRowMobile;
  // « À venir » n'affiche que les 10 prochains événements : le reste est
  // annoncé, pour que le total de la pastille s'explique.
  const hiddenUpcoming = meta.counts.upcoming - data.upcoming.length;
  // Seul « Déjà saisis » est paginé : le back renvoie « À saisir » et « À venir »
  // à chaque page. Les répéter au-dessus de la page 2 obligerait à défiler pour
  // voir ce qui a changé : ils ne s'affichent qu'en page 1.
  const firstPage = meta.page <= 1;

  const groups = (
    <>
      {firstPage && data.to_record.length > 0 ? (
        <OverviewGroup title="À saisir" count={meta.counts.to_record} highlighted>
          {data.to_record.map((event) => (
            <Row key={event.id} group="to_record" event={event} />
          ))}
        </OverviewGroup>
      ) : null}
      {firstPage && data.upcoming.length > 0 ? (
        <OverviewGroup title="À venir" count={meta.counts.upcoming}>
          {data.upcoming.map((event) => (
            <Row key={event.id} group="upcoming" event={event} />
          ))}
          {hiddenUpcoming > 0 ? (
            <li className="px-4 py-3 text-center text-base text-muted-foreground lg:px-6">
              {getMoreUpcomingLabel(hiddenUpcoming)}
            </li>
          ) : null}
        </OverviewGroup>
      ) : null}
      {data.recorded.length > 0 ? (
        <OverviewGroup title="Déjà saisis" count={meta.counts.recorded}>
          {data.recorded.map((event) => (
            <Row key={event.id} group="recorded" event={event} />
          ))}
        </OverviewGroup>
      ) : null}
    </>
  );

  if (!isWeb) {
    return <div className="space-y-8">{groups}</div>;
  }

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[58.5rem] space-y-6">
        <OverviewWebHeader />
        {groups}
      </div>
    </div>
  );
}
