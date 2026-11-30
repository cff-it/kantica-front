import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';

import { attendanceKeys } from '../keys';
import { renderRankingPoster, type PosterType } from '../poster';
import type { Ranking } from '../types';

// Affiche d'un classement (KAN-16), dessinée dès que la fenêtre de partage
// l'affiche : l'image est prête avant l'appui sur « Partager », que iOS exige
// pendant le geste. Le dessin est gardé tant que le classement ne change pas.
// `url` sert à l'aperçu ; elle est libérée quand l'image change ou que la
// fenêtre se ferme.
export function useRankingPoster(type: PosterType, ranking: Ranking | undefined) {
  const entries = ranking?.data ?? [];
  const since = ranking?.meta.since;

  const query = useQuery({
    queryKey: [...attendanceKeys.all, 'poster', type, since, entries] as const,
    queryFn: () =>
      renderRankingPoster({ type, entries, since: since ?? '' }),
    enabled: since !== undefined && entries.length > 0,
    staleTime: Infinity,
    gcTime: 60_000,
    // Dessin local, sans réseau : jamais mis en pause hors ligne.
    networkMode: 'always',
    retry: false,
  });

  const url = useMemo(
    () => (query.data ? URL.createObjectURL(query.data) : undefined),
    [query.data],
  );

  useEffect(
    () => () => {
      if (url) {
        URL.revokeObjectURL(url);
      }
    },
    [url],
  );

  return { ...query, url };
}
