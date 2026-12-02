import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';

import { getMassLyricsPath } from '@/lib/paths';

import type { PublicMassPart } from '../types';

type PublicProgramProps = {
  // UUID de la messe (KAN-105) : les liens « Paroles » en dépendent.
  uuid: string;
  parts: PublicMassPart[];
};

// « Programme des chants » de la page de lecture (maquettes 06-Programme-
// public), pour le public comme pour les membres (KAN-105) : une ligne par
// partie chantée (nom en capitales, titre du cantique
// en Cormorant Garamond) avec « Paroles › », qui ouvre les paroles dans l'ordre
// de la messe. L'intitulé est dans la carte dès `lg`, au-dessus sous `lg`.
export function PublicProgram({ uuid, parts }: PublicProgramProps) {
  return (
    <section aria-labelledby="public-program-title" className="mt-6.5 lg:mt-7">
      <h2
        id="public-program-title"
        className="px-1 font-sans text-sm font-bold tracking-[0.12em] text-muted-foreground uppercase lg:hidden"
      >
        Programme des chants
      </h2>
      <div className="mt-2 overflow-hidden rounded-2xl border bg-card lg:mt-0">
        <p
          aria-hidden
          className="hidden border-b px-5.5 pt-[15px] pb-[15px] text-sm font-bold tracking-[0.12em] text-muted-foreground uppercase lg:block"
        >
          Programme des chants
        </p>
        {parts.length === 0 ? (
          <p className="px-4 py-6 text-muted-foreground lg:px-5.5">
            Aucun chant n'est encore prévu pour cette messe.
          </p>
        ) : (
          <ul className="divide-y">
            {parts.map((part) => (
              <li
                key={part.id}
                className="flex min-h-21 items-center gap-4 px-4 py-3 lg:min-h-22.5 lg:px-5.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                    {part.name}
                  </p>
                  <p className="mt-0.5 font-heading text-xl leading-tight font-semibold wrap-anywhere lining-nums lg:text-[22px]">
                    {part.title}
                  </p>
                </div>
                <Link
                  to={getMassLyricsPath(uuid, part.id)}
                  aria-label={`Paroles de ${part.title}`}
                  className="-mr-2 inline-flex h-11 shrink-0 items-center gap-1 rounded-lg px-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  Paroles
                  <ChevronRight aria-hidden className="size-5" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
