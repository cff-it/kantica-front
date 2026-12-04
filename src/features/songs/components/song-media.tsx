import { Headphones } from 'lucide-react';

import {
  getFileSizeLabel,
  getLinkLabel,
  isSafeLinkUrl,
  isSafeScoreUrl,
} from '../links';
import type { SongLink, SongScore } from '../types';
import { ScoreIcon } from './score-icon';
import { YoutubeIcon } from './youtube-icon';

type SongMediaProps = {
  links: SongLink[];
  // Partitions renvoyées par le back : sans les masquées, sauf pour qui peut
  // déposer des partitions (KAN-114).
  scores: SongScore[];
};

const PILL =
  'inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border bg-card px-4 py-2 text-base font-semibold text-link outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50';

// Bloc « Écouter » et « Partitions » de la fiche d'un chant (KAN-100) : chaque
// lien et chaque partition ouvre un nouvel onglet (décision du cadrage). Le
// premier de chaque rangée est le bouton rapide du répertoire. Une partition
// masquée (montrée à qui peut déposer des partitions) le dit. Rien sans lien
// ni partition.
export function SongMedia({
  links: allLinks,
  scores: allScores,
}: SongMediaProps) {
  const links = allLinks.filter(({ url }) => isSafeLinkUrl(url));
  const scores = allScores.filter(({ url }) => isSafeScoreUrl(url));

  if (links.length === 0 && scores.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Écouter et partitions"
      className="mx-auto mt-5 max-w-180 space-y-3 lg:mt-6"
    >
      {links.length > 0 ? (
        <ul aria-label="Écouter" className="flex flex-wrap gap-2">
          {links.map((link) => (
            <li key={link.id} className="max-w-full">
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className={PILL}
              >
                {link.type === 'youtube' ? (
                  <YoutubeIcon className="shrink-0" />
                ) : (
                  <Headphones aria-hidden className="size-5 shrink-0" />
                )}
                <span className="min-w-0 wrap-anywhere">
                  {`Écouter · ${getLinkLabel(link.url, link.type)}`}
                </span>
                <span className="sr-only"> (nouvel onglet)</span>
              </a>
            </li>
          ))}
        </ul>
      ) : null}
      {scores.length > 0 ? (
        <ul aria-label="Partitions" className="flex flex-wrap gap-2">
          {scores.map((score) => (
            <li key={score.id} className="max-w-full">
              <a
                href={score.url}
                target="_blank"
                rel="noopener noreferrer"
                className={PILL}
              >
                <ScoreIcon mime={score.mime} />
                <span className="min-w-0 wrap-anywhere">{score.name}</span>
                {/* Virgule lue seulement : sans elle, un lecteur d'écran
                    collerait le nom et la taille (« partition.pdf391 Ko »). */}
                <span className="sr-only">, </span>
                <span className="shrink-0 font-normal text-muted-foreground">
                  {getFileSizeLabel(score.size)}
                  {score.is_masked ? ' · masquée' : ''}
                </span>
                <span className="sr-only"> (nouvel onglet)</span>
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
