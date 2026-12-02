import { cn } from '@/lib/utils';

import { getIgnoredPartLabel } from '../program';
import type { MassProgramPart } from '../types';
import { PartIcon } from './part-icon';

type ProgramPartsProps = {
  parts: MassProgramPart[];
  // Web : en-tête « PROGRAMME DES CHANTS » et résumé à droite ; mobile : résumé
  // sous le titre.
  variant: 'web' | 'mobile';
};

// Parties du programme (KAN-5, maquettes 04-Previsualisation-PPTX) :
// pictogramme du type de l'élément (KAN-105, à la place du numéro), nom de la
// partie en capitales, titre du chant et résumé de l'ordre de chant (« R · C1 ·
// R · C2 », « Texte complet »). Une partie que le PPTX ignore (sans chant, ou
// sans strophe cochée) est sur fond ambré, avec la raison.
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
      <ul className="divide-y">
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
              {/* Le programme ne liste encore que les éléments qui acceptent un
                  chant (KAN-107) : note de musique pour tous. */}
              <PartIcon kind="chant" filled={part.song !== null} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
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
                      'text-base text-warning-foreground italic',
                      part.song ? 'mt-1' : 'mt-0.5',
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
      </ul>
    </section>
  );
}
