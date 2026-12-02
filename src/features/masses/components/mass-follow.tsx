import { Sun } from 'lucide-react';
import { useId } from 'react';

import { TextSizeButtons } from '@/components/common/text-size-buttons';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { SongLyrics } from '@/features/songs';
import { useLyricsSize } from '@/hooks/use-lyrics-size';
import { useWakeLock } from '@/hooks/use-wake-lock';
import { cn } from '@/lib/utils';

import { toSongSections } from '../reading';
import type { PublicMassPart } from '../types';

// Ancre d'un élément dans la page.
function getSectionId(part: PublicMassPart): string {
  return `element-${part.id}`;
}

// Ce que la ligne du sommaire dit sous le nom : le chant, sinon la référence de
// la lecture, sinon le début du texte.
function getSummaryLine(part: PublicMassPart): string | null {
  return part.title ?? part.reference ?? part.text?.split('\n')[0] ?? null;
}

// Va à un élément : la page défile jusqu'à lui, et son titre prend le focus (un
// lecteur d'écran y reprend la lecture). Sans changer l'adresse : le retour
// arrière quitte la page, il ne rejoue pas les sauts.
function jumpTo(part: PublicMassPart) {
  const heading = document.getElementById(`${getSectionId(part)}-title`);

  heading?.scrollIntoView({ block: 'start' });
  heading?.focus({ preventScroll: true });
}

type FollowSectionProps = {
  part: PublicMassPart;
  // Cran de taille du texte (« A− » et « A+ »).
  step: number;
};

// Un élément du déroulé : son nom, puis son chant (titre, auteur, paroles dans
// l'ordre de chant, au format de la fiche du chant), sa lecture du jour
// (référence, titre ou refrain) et son texte.
function FollowSection({ part, step }: FollowSectionProps) {
  const sections = part.sections ?? [];

  return (
    <section
      id={getSectionId(part)}
      aria-labelledby={`${getSectionId(part)}-title`}
      className="border-t pt-6 pb-8 lg:pt-8"
    >
      <h2
        id={`${getSectionId(part)}-title`}
        tabIndex={-1}
        className="scroll-mt-20 font-sans text-sm font-bold tracking-[0.12em] text-muted-foreground uppercase outline-none"
      >
        {part.name}
      </h2>
      {part.title ? (
        <p className="mt-1 font-heading text-[28px] leading-tight font-semibold wrap-anywhere lining-nums lg:text-[32px]">
          {part.title}
        </p>
      ) : null}
      {part.author ? (
        <p className="mt-0.5 text-base text-muted-foreground">{part.author}</p>
      ) : null}
      {part.reference ? (
        <p className="mt-1 text-lg font-semibold wrap-anywhere lining-nums">
          {part.reference}
        </p>
      ) : null}
      {part.reading_title ? (
        <p className="mt-1 text-lg whitespace-pre-line text-muted-foreground italic wrap-anywhere">
          {part.reading_title}
        </p>
      ) : null}
      {sections.length > 0 ? (
        <SongLyrics sections={toSongSections(sections)} step={step} />
      ) : null}
      {part.text ? (
        <p
          // Même taille que les paroles (`SongLyrics`) : 22 px sous `lg`, 26 px
          // dès `lg`, plus 2 px par cran.
          style={{ fontSize: `calc(var(--lyrics-base) + ${step * 0.125}rem)` }}
          className="mx-auto mt-5 max-w-180 leading-[1.55] whitespace-pre-line wrap-break-word [--lyrics-base:1.375rem] lg:[--lyrics-base:1.625rem]"
        >
          {part.text}
        </p>
      ) : null}
    </section>
  );
}

type MassFollowProps = {
  parts: PublicMassPart[];
};

// Suivre la messe (KAN-111, décisions du cadrage du lot 6), pour le public
// comme pour les membres : une longue page. En haut, une barre collée avec
// « A− » et « A+ » (la taille des paroles de la fiche d'un chant, KAN-25) et le
// mode sombre ; puis le sommaire, dont chaque ligne mène à son élément sans
// quitter la page ; puis le déroulé complet, élément par élément. L'écran reste
// allumé pendant la lecture quand l'appareil le permet (`useWakeLock`), et la
// barre le dit. Pas de mode « Projeter » (le PPTX s'en charge).
export function MassFollow({ parts }: MassFollowProps) {
  const size = useLyricsSize();
  // Rien à suivre : l'écran n'est pas maintenu allumé.
  const awake = useWakeLock(parts.length > 0);
  const summaryId = useId();

  if (parts.length === 0) {
    return (
      <p className="mt-6.5 rounded-2xl border bg-card px-4 py-6 text-muted-foreground lg:mt-7 lg:px-5.5">
        Rien n'est encore prévu pour cette messe.
      </p>
    );
  }

  return (
    <div className="mt-6.5 lg:mt-7">
      <div className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center gap-2 border-b bg-background/95 px-4 py-2 backdrop-blur lg:mx-0 lg:rounded-2xl lg:border lg:px-3">
        <TextSizeButtons size={size} />
        <ThemeToggle />
        {awake ? (
          <p className="ml-auto inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            <Sun aria-hidden className="size-4" />
            Écran maintenu allumé
          </p>
        ) : null}
      </div>
      <nav
        aria-labelledby={summaryId}
        className="mt-5 overflow-hidden rounded-2xl border bg-card"
      >
        <h2
          id={summaryId}
          className="border-b px-4 pt-[15px] pb-3.5 font-sans text-sm font-bold tracking-[0.12em] text-muted-foreground uppercase lg:px-5.5"
        >
          Sommaire
        </h2>
        <ol className="divide-y">
          {parts.map((part) => {
            const line = getSummaryLine(part);

            return (
              <li key={part.id}>
                <button
                  type="button"
                  onClick={() => jumpTo(part)}
                  className="flex min-h-14 w-full flex-col items-start justify-center px-4 py-2.5 text-left outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset lg:px-5.5"
                >
                  <span className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                    {part.name}
                  </span>
                  {line ? (
                    <span
                      className={cn(
                        'mt-0.5 wrap-anywhere lining-nums',
                        part.title
                          ? 'font-heading text-xl leading-tight font-semibold'
                          : 'text-base',
                      )}
                    >
                      {line}
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
      <div className="mt-8">
        {parts.map((part) => (
          <FollowSection key={part.id} part={part} step={size.step} />
        ))}
      </div>
    </div>
  );
}
