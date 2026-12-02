import { FileText, Headphones } from 'lucide-react';

import { cn } from '@/lib/utils';

import { isSafeLinkUrl, isSafeScoreUrl } from '../links';
import type { SongListItem } from '../types';
import { YoutubeIcon } from './youtube-icon';

type SongQuickButtonsProps = {
  title: string;
  link: SongListItem['first_link'];
  score: SongListItem['first_score'];
  className?: string;
};

const BUTTON =
  'grid size-11 shrink-0 place-items-center rounded-full text-link outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50';

// Boutons rapides d'une ligne du répertoire (KAN-100) : « Écouter » ouvre le
// premier lien du chant, « Partition » sa première partition visible, chacun
// dans un nouvel onglet (décision du cadrage). Absents sans lien ou sans
// partition. Posés au-dessus du lien de la ligne (`relative z-10` chez
// l'appelant) : un lien ne peut pas en contenir un autre.
export function SongQuickButtons({
  title,
  link: firstLink,
  score: firstScore,
  className,
}: SongQuickButtonsProps) {
  // Adresses sûres seulement (défense en profondeur, voir `links.ts`).
  const link = firstLink && isSafeLinkUrl(firstLink.url) ? firstLink : null;
  const score =
    firstScore && isSafeScoreUrl(firstScore.url) ? firstScore : null;

  if (!link && !score) {
    return null;
  }

  return (
    <span className={cn('flex shrink-0 items-center', className)}>
      {link ? (
        <a
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Écouter « ${title} » (nouvel onglet)`}
          title="Écouter"
          className={BUTTON}
        >
          {link.type === 'youtube' ? (
            <YoutubeIcon />
          ) : (
            <Headphones aria-hidden className="size-5" />
          )}
        </a>
      ) : null}
      {score ? (
        <a
          href={score.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Partition de « ${title} » (nouvel onglet)`}
          title="Partition"
          className={BUTTON}
        >
          <FileText aria-hidden className="size-5" />
        </a>
      ) : null}
    </span>
  );
}
