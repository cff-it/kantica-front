import type { SongListColumn } from '@/features/profile';

import type { SongListItem } from '../types';
import { getMatchedAliasLabel, getSearchHint } from '../utils';

type SongMatchDetailsProps = {
  song: SongListItem;
  // Informations que la ligne montre déjà (KAN-103) : elles ne sont pas
  // rappelées.
  shown: readonly SongListColumn[];
};

// Ce qui a fait trouver un chant, sous son titre dans le répertoire et le choix
// d'un chant : le nom usuel trouvé (KAN-98), l'extrait des paroles quand il a
// fallu les chercher, et l'information trouvée qui n'est pas déjà sur la ligne
// (auteur, catégories, cote, livret, messe chantée ; KAN-101). Rien sans
// recherche.
export function SongMatchDetails({ song, shown }: SongMatchDetailsProps) {
  const excerpt = song.match?.excerpt;
  const hint = getSearchHint(song, shown);

  return (
    <>
      {song.matched_alias ? (
        <span className="block wrap-anywhere text-muted-foreground italic">
          {getMatchedAliasLabel(song.matched_alias)}
        </span>
      ) : null}
      {excerpt ? (
        <span className="block wrap-anywhere text-muted-foreground italic">
          <span className="sr-only">Paroles : </span>
          {`« ${excerpt} »`}
        </span>
      ) : null}
      {hint ? (
        <span className="block wrap-anywhere text-muted-foreground">{hint}</span>
      ) : null}
    </>
  );
}
