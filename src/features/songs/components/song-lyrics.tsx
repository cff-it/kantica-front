import { cn } from '@/lib/utils';

import type { SongSection } from '../types';

type SongLyricsProps = {
  sections: SongSection[];
  // Cran de taille choisi par « A− » et « A+ » (`useLyricsSize`).
  step: number;
};

// Paroles d'un texte de section : retours à la ligne saisis conservés, mot trop
// long coupé plutôt que de faire défiler l'écran.
const LYRICS_TEXT = 'leading-[1.55] whitespace-pre-line wrap-break-word';

// Paroles de la fiche du cantique (maquettes 03-Repertoire-et-voix, « Fiche
// cantique ») : les sections dans l'ordre du cantique, telles que saisies (un
// refrain saisi une fois n'est pas répété après chaque couplet). Refrain dans un
// bloc bleu clair avec l'étiquette « REFRAIN », texte en gras ; couplet précédé
// de la pastille de son numéro (`display_number`, calculé par le back) ; un pont
// (type que seul le back connaît) se lit comme un couplet, sans numéro.
//
// Seules les paroles changent de taille avec « A− » et « A+ » : l'étiquette et
// la pastille restent fixes, comme sur la maquette sombre (cran au-dessus).
export function SongLyrics({ sections, step }: SongLyricsProps) {
  if (sections.length === 0) {
    return (
      <p className="mx-auto mt-6.5 max-w-180 text-muted-foreground lg:mt-8">
        Aucune parole saisie pour ce cantique.
      </p>
    );
  }

  return (
    <div
      // Taille de la maquette (`--lyrics-base` : 22 px sous `lg`, 26 px dès
      // `lg`) plus 2 px par cran, en rem pour suivre la taille de police
      // choisie dans le navigateur.
      style={{ fontSize: `calc(var(--lyrics-base) + ${step * 0.125}rem)` }}
      className="mx-auto mt-6.5 flex max-w-180 flex-col gap-5.5 [--lyrics-base:1.375rem] lg:mt-8 lg:gap-6.5 lg:[--lyrics-base:1.625rem]"
    >
      {sections.map((section) =>
        section.type === 'refrain' ? (
          <div
            key={section.id}
            className="rounded-2xl bg-chorus px-5 pt-4.25 pb-4.5 lg:px-7 lg:pt-5.5 lg:pb-5.5"
          >
            <p className="text-[13px] leading-5 font-bold tracking-widest text-chorus-label uppercase">
              Refrain
            </p>
            <p
              className={cn(
                'mt-1.5 font-semibold text-chorus-foreground',
                LYRICS_TEXT,
              )}
            >
              {section.text}
            </p>
          </div>
        ) : (
          // `items-baseline` : le numéro de la pastille est posé sur la ligne
          // de base du premier vers, à toutes les tailles.
          <div
            key={section.id}
            className="flex items-baseline gap-4 pl-1 lg:gap-5 lg:pl-2"
          >
            {/* Sans numéro (pont), la place de la pastille reste vide pour
                aligner le texte : l'espace insécable donne au cercle invisible
                une ligne de base, comme le numéro d'un couplet. */}
            <span
              className={cn(
                'grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold text-verse-badge-foreground lg:size-9',
                section.display_number !== null && 'border border-verse-badge',
              )}
            >
              <span aria-hidden>{section.display_number ?? ' '}</span>
              <span className="sr-only">{getSectionLabel(section)}</span>
            </span>
            <p className={cn('min-w-0 flex-1', LYRICS_TEXT)}>{section.text}</p>
          </div>
        ),
      )}
    </div>
  );
}

// Nom de la section pour un lecteur d'écran, qui ne voit pas la pastille.
function getSectionLabel(section: SongSection): string {
  if (section.type === 'pont') {
    return 'Pont';
  }

  return section.display_number === null
    ? 'Couplet'
    : `Couplet ${section.display_number}`;
}
