import { useId, type ReactNode } from 'react';

type AttendanceListSectionProps = {
  title: string;
  // À droite du titre : « 8 / 15 présents ».
  aside?: ReactNode;
  // Sous le titre : une phrase d'explication.
  description?: ReactNode;
  // Avant la liste : la recherche des externes.
  before?: ReactNode;
  // Lignes de la liste (`<li>`) ; vide, `empty` s'affiche à la place.
  children?: ReactNode;
  isEmpty: boolean;
  empty: ReactNode;
};

// Une section de la saisie (KAN-121) : « Inscrits », « Sans inscription »,
// « Externes ». Lignes d'un bord à l'autre de l'écran sous `lg` (`-mx-4`
// annule le `px-4` du layout, comme la liste mobile), dans une carte dès `lg`.
export function AttendanceListSection({
  title,
  aside,
  description,
  before,
  children,
  isEmpty,
  empty,
}: AttendanceListSectionProps) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id={titleId} className="text-2xl">
          {title}
        </h2>
        {aside}
      </div>
      {description}
      {before}
      {isEmpty ? (
        <p className="text-base text-muted-foreground">{empty}</p>
      ) : (
        <ul className="-mx-4 divide-y border-y lg:mx-0 lg:overflow-hidden lg:rounded-2xl lg:border lg:bg-card">
          {children}
        </ul>
      )}
    </section>
  );
}
