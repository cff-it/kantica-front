import { useEffect, useRef, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

type AuthHeadingProps = {
  title: string;
  // Une phrase, ou plusieurs paragraphes (`<p>`).
  description?: ReactNode;
  // Le titre prend le focus à l'affichage : l'écran en remplace un autre sans
  // changer de page (confirmation d'une connexion par Google ou Facebook,
  // KAN-2), un lecteur d'écran l'annonce.
  focusOnMount?: boolean;
};

// Titre des écrans publics (inscription, connexion) : Cormorant Garamond via
// le style de `h1`, description en gris Ardoise.
export function AuthHeading({
  title,
  description,
  focusOnMount = false,
}: AuthHeadingProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (focusOnMount) {
      titleRef.current?.focus();
    }
  }, [focusOnMount]);

  return (
    <header className="space-y-3 pt-8">
      <h1
        ref={titleRef}
        tabIndex={focusOnMount ? -1 : undefined}
        className={cn('text-4xl leading-tight', focusOnMount && 'outline-none')}
      >
        {title}
      </h1>
      {typeof description === 'string' && description ? (
        <p className="text-lg text-muted-foreground">{description}</p>
      ) : description ? (
        // Plusieurs paragraphes : chacun est un `<p>` fourni par l'écran.
        <div className="space-y-3 text-lg text-muted-foreground">
          {description}
        </div>
      ) : null}
    </header>
  );
}
