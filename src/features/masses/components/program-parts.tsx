import { cn } from '@/lib/utils';

import {
  getIgnoredPartLabel,
  getProjectedTextLabel,
  isActionableSkip,
} from '../program';
import type { MassProgramPart } from '../types';
import { PartIcon } from './part-icon';

type ProgramPartsProps = {
  parts: MassProgramPart[];
  // Web : en-tête « PROGRAMME DES CHANTS » et résumé à droite ; mobile : résumé
  // sous le titre.
  variant: 'web' | 'mobile';
};

// Éléments du programme (KAN-5, maquettes 04-Previsualisation-PPTX ; tous les
// éléments depuis KAN-112) : pictogramme du type de l'élément, libellé en
// capitales, titre du chant et résumé de l'ordre de chant (« R · C1 · R · C2 »,
// « Texte complet »), ou ce qui est projeté sans chant (refrain du psaume, texte
// d'une annonce cochée). Un élément que le PPTX ne projette pas dit pourquoi ;
// il est sur fond ambré quand il manque quelque chose (un chant, une strophe,
// un texte, un refrain), pas pour une lecture ou une annonce non cochée.
export function ProgramParts({ parts, variant }: ProgramPartsProps) {
  const web = variant === 'web';

  return (
    <section
      aria-labelledby={web ? 'program-parts-title' : undefined}
      aria-label={web ? undefined : 'Programme'}
      className="overflow-hidden rounded-2xl border bg-card"
    >
      {web ? (
        <h2
          id="program-parts-title"
          className="border-b px-5 pt-[15px] pb-3.5 font-sans text-xs font-bold tracking-[0.12em] text-muted-foreground uppercase"
        >
          Programme
        </h2>
      ) : null}
      <ul className="divide-y">
        {parts.map((part) => {
          const ignored = getIgnoredPartLabel(part);
          const projectedText = getProjectedTextLabel(part);
          const actionable = isActionableSkip(part);

          return (
            <li
              key={part.id}
              className={cn(
                'flex items-center gap-4',
                web ? 'min-h-[75px] px-5 py-3' : 'min-h-[84px] px-4 py-2.5',
                actionable && 'bg-warning/70',
              )}
            >
              <PartIcon kind={part.kind} filled={part.slides_count > 0} />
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
                      'text-base italic',
                      actionable ? 'text-warning-foreground' : 'text-muted-foreground',
                      part.song ? 'mt-1' : 'mt-0.5',
                    )}
                  >
                    {ignored}
                  </p>
                ) : projectedText ? (
                  <p className="mt-0.5 text-base text-muted-foreground">
                    {projectedText}
                  </p>
                ) : web ? null : (
                  <p className="text-sm text-muted-foreground">{part.summary}</p>
                )}
              </div>
              {web && !ignored && part.summary ? (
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
