import { cn } from '@/lib/utils';

import { getIgnoredPartLabel } from '../program';
import type { MassProgramPart } from '../types';

type ProgramPartsProps = {
  parts: MassProgramPart[];
  // Web : en-tête « PROGRAMME DES CHANTS » et résumé à droite ; mobile : résumé
  // sous le titre.
  variant: 'web' | 'mobile';
};

// Liste numérotée des parties du programme (KAN-5, maquettes 04-
// Previsualisation-PPTX) : numéro en Cormorant Garamond bleu, nom de la partie
// en capitales, titre du cantique et résumé de l'ordre de chant (« R · C1 · R ·
// C2 », « Texte complet »). Une partie que le PPTX ignore (sans cantique, ou
// sans section cochée) est sur fond ambré, avec la raison.
export function ProgramParts({ parts, variant }: ProgramPartsProps) {
  const web = variant === 'web';

  return (
    <section
      aria-labelledby={web ? 'program-parts-title' : undefined}
      aria-label={web ? undefined : 'Programme des chants'}
      className="overflow-hidden rounded-2xl border bg-card"
    >
      {web ? (
        <h2
          id="program-parts-title"
          className="border-b px-5 pt-[15px] pb-3.5 font-sans text-xs font-bold tracking-[0.12em] text-muted-foreground uppercase"
        >
          Programme des chants
        </h2>
      ) : null}
      <ol className="divide-y">
        {parts.map((part) => {
          const ignored = getIgnoredPartLabel(part);

          return (
            <li
              key={part.id}
              className={cn(
                'flex items-center gap-4',
                web ? 'min-h-[75px] px-5 py-3' : 'min-h-[84px] px-4 py-2.5',
                ignored && 'bg-warning/70',
              )}
            >
              <span
                aria-hidden
                className="w-5 shrink-0 font-heading text-xl font-semibold text-link lining-nums"
              >
                {part.number}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                  <span className="sr-only">{part.number}. </span>
                  {part.name}
                </p>
                {part.song ? (
                  <p
                    className={cn(
                      'font-semibold wrap-anywhere text-foreground',
                      web ? 'mt-0.5 text-[17px] leading-snug' : 'mt-0.5 text-xl leading-tight',
                    )}
                  >
                    {part.song.title}
                  </p>
                ) : null}
                {ignored ? (
                  <p
                    className={cn(
                      'text-warning-foreground italic',
                      part.song ? 'mt-1 text-sm' : 'mt-0.5 text-base',
                    )}
                  >
                    {ignored}
                  </p>
                ) : web ? null : (
                  <p className="text-sm text-muted-foreground">{part.summary}</p>
                )}
              </div>
              {web && !ignored ? (
                <p className="shrink-0 text-sm text-muted-foreground">
                  {part.summary}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
