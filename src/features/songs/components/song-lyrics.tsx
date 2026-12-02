import { cn } from '@/lib/utils';

import type { SongSection } from '../types';

type SongLyricsProps = {
  sections: SongSection[];
  // Cran de taille choisi par « A− » et « A+ » (`useLyricsSize`).
  step: number;
};

// Paroles d'un texte de strophe : retours à la ligne saisis conservés, mot trop
// long coupé plutôt que de faire défiler l'écran.
const LYRICS_TEXT = 'leading-[1.55] whitespace-pre-line wrap-break-word';

// Libellé posé au-dessus de chaque strophe (« COUPLET 2 », « REFRAIN »,
// « PONT ») : repère de 13 px en capitales espacées, relevé sur l'étiquette
// « REFRAIN » de la maquette.
const SECTION_LABEL =
  'text-[13px] leading-5 font-bold tracking-widest uppercase wrap-anywhere';

// Paroles de la fiche du chant (maquettes 03-Repertoire-et-voix, « Fiche
// cantique ») : les strophes dans l'ordre du chant, telles que saisies (un
// refrain saisi une fois n'est pas répété après chaque couplet). Chaque
// strophe porte au-dessus son libellé calculé par le back (`display_label`,
// KAN-97 : « Couplet 2 », « Refrain 2 », « Pont ») : plus de numéro cerclé.
// Refrain dans un bloc bleu clair, texte en gras ; les autres strophes gardent
// le même retrait que le texte du refrain, pour que tous les libellés soient
// alignés.
//
// Seules les paroles changent de taille avec « A− » et « A+ » : les libellés
// restent fixes, comme sur la maquette sombre (cran au-dessus).
export function SongLyrics({ sections, step }: SongLyricsProps) {
  if (sections.length === 0) {
    return (
      <p className="mx-auto mt-6.5 max-w-180 text-muted-foreground lg:mt-8">
        Aucune parole saisie pour ce chant.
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
            <p className={cn(SECTION_LABEL, 'text-chorus-label')}>
              {section.display_label}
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
          <div key={section.id} className="px-5 lg:px-7">
            <p className={cn(SECTION_LABEL, 'text-verse-label')}>
              {section.display_label}
            </p>
            <p className={cn('mt-1.5', LYRICS_TEXT)}>{section.text}</p>
          </div>
        ),
      )}
    </div>
  );
}
