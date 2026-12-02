import { ChevronDown, ChevronRight } from 'lucide-react';
import { useId, useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { getMassLyricsPath } from '@/lib/paths';
import { cn } from '@/lib/utils';

import type { PublicMassPart } from '../types';

type PublicProgramProps = {
  // UUID de la messe (KAN-105) : les liens « Paroles » en dépendent.
  uuid: string;
  parts: PublicMassPart[];
};

// Texte d'une lecture du jour (KAN-109), replié : « Lire le texte » l'ouvre sous
// la ligne. Seulement pour un membre connecté (le programme public n'a pas le
// texte).
function ReadingText({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const textId = useId();

  return (
    <div className="mt-1.5">
      <Button
        type="button"
        variant="link"
        aria-expanded={open}
        aria-controls={textId}
        onClick={() => setOpen((current) => !current)}
        className="-ml-0.5 h-11 gap-1 px-0.5 text-base font-semibold text-link"
      >
        {open ? 'Masquer le texte' : 'Lire le texte'}
        <ChevronDown
          aria-hidden
          className={cn('size-5 transition-transform', open && 'rotate-180')}
        />
      </Button>
      <p
        id={textId}
        hidden={!open}
        className="mt-1 text-base leading-relaxed whitespace-pre-line wrap-anywhere"
      >
        {text}
      </p>
    </div>
  );
}

// Programme de la page de lecture (maquettes 06-Programme-public), pour le
// public comme pour les membres (KAN-105) : une ligne par partie chantée (nom en
// capitales, titre du chant en Cormorant Garamond) avec « Paroles › », qui ouvre
// les paroles dans l'ordre de la messe, et, à leur place, les lectures du jour
// (KAN-109) : référence et titre (le refrain pour le psaume) ; pour un membre,
// « Lire le texte ». L'intitulé est dans la carte dès `lg`, au-dessus sous `lg`.
export function PublicProgram({ uuid, parts }: PublicProgramProps) {
  return (
    <section aria-labelledby="public-program-title" className="mt-6.5 lg:mt-7">
      <h2
        id="public-program-title"
        className="px-1 font-sans text-sm font-bold tracking-[0.12em] text-muted-foreground uppercase lg:hidden"
      >
        Programme
      </h2>
      <div className="mt-2 overflow-hidden rounded-2xl border bg-card lg:mt-0">
        <p
          aria-hidden
          className="hidden border-b px-5.5 pt-[15px] pb-[15px] text-sm font-bold tracking-[0.12em] text-muted-foreground uppercase lg:block"
        >
          Programme
        </p>
        {parts.length === 0 ? (
          <p className="px-4 py-6 text-muted-foreground lg:px-5.5">
            Rien n'est encore prévu pour cette messe.
          </p>
        ) : (
          <ul className="divide-y">
            {parts.map((part) => (
              <li
                key={part.id}
                className={cn(
                  'flex min-h-21 gap-4 px-4 py-3 lg:min-h-22.5 lg:px-5.5',
                  part.reference || part.reading_title
                    ? 'items-start'
                    : 'items-center',
                )}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                    {part.name}
                  </p>
                  {part.title ? (
                    <p className="mt-0.5 font-heading text-xl leading-tight font-semibold wrap-anywhere lining-nums lg:text-[22px]">
                      {part.title}
                    </p>
                  ) : null}
                  {part.reference ? (
                    <p className="mt-0.5 font-semibold wrap-anywhere lining-nums">
                      {part.reference}
                    </p>
                  ) : null}
                  {part.reading_title ? (
                    <p className="mt-0.5 whitespace-pre-line text-muted-foreground italic wrap-anywhere">
                      {part.reading_title}
                    </p>
                  ) : null}
                  {part.text ? <ReadingText text={part.text} /> : null}
                </div>
                {part.title ? (
                  <Link
                    to={getMassLyricsPath(uuid, part.id)}
                    aria-label={`Paroles de ${part.title}`}
                    className="-mr-2 inline-flex h-11 shrink-0 items-center gap-1 rounded-lg px-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    Paroles
                    <ChevronRight aria-hidden className="size-5" />
                  </Link>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
