import { useState } from 'react';

import type { AttendanceOverviewQuery, EventType } from '../types';

// Filtre de type et page de « Déjà saisis ». Changer de type ramène à la page
// 1 dans le même événement : l'ancienne page n'est jamais demandée avec le
// nouveau type.
export function useAttendanceFilters() {
  const [type, setTypeState] = useState<EventType | undefined>(undefined);
  const [page, setPage] = useState(1);

  const setType = (next: EventType | undefined) => {
    setTypeState(next);
    setPage(1);
  };

  const query: AttendanceOverviewQuery = { type, page };

  return { type, query, setType, setPage };
}
