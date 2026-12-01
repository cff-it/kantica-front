import { useQuery } from '@tanstack/react-query';

import { attendanceKeys } from '../keys';
import { renderRankingPoster, type PosterType } from '../poster';
import type { Ranking } from '../types';

// Affiche d'un classement (KAN-16), dessinée dès que la fenêtre de partage
// l'affiche : l'image est prête avant l'appui sur « Partager », que iOS exige
// pendant le geste. Le dessin (fichier PNG et adresse `data:` de l'aperçu) est
// gardé une minute tant que le classement ne change pas. Si le classement
// change pendant que la fenêtre est ouverte, l'image précédente du même
// classement reste affichée le temps du nouveau dessin (`isPlaceholderData`) :
// l'aperçu ne disparaît pas, et la fenêtre l'estompe sans le partager (revue
// de la PR). Pas pour un autre classement, dont l'aperçu ne doit pas montrer
// l'affiche d'avant.
export function useRankingPoster(type: PosterType, ranking: Ranking | undefined) {
  const entries = ranking?.data ?? [];
  const since = ranking?.meta.since;

  return useQuery({
    queryKey: attendanceKeys.poster(type, since, entries),
    queryFn: () =>
      renderRankingPoster({ type, entries, since: since ?? '' }),
    enabled: since !== undefined && entries.length > 0,
    // L'affiche porte son classement : on le compare, plutôt qu'une place
    // dans la clé (revue de la PR : la place lue était fausse).
    placeholderData: (previous) =>
      previous?.type === type ? previous : undefined,
    staleTime: Infinity,
    gcTime: 60_000,
    // Dessin local, sans réseau : jamais mis en pause hors ligne.
    networkMode: 'always',
    retry: false,
  });
}
