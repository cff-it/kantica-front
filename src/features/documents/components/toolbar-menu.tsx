import { ChevronDown } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

type ToolbarMenuProps = {
  label: string;
  icon: ReactNode;
  // Le texte porte ce style, ou le curseur est dans un tableau.
  active?: boolean;
  // Contenu du panneau ; `close` le referme après un choix.
  children: (close: () => void) => ReactNode;
};

// Bouton de la barre d'outils qui ouvre un panneau (couleurs, tableau). Le
// panneau se ferme avec Échap, un appui à côté ou la sortie du focus. Sous
// `lg`, il prend la largeur de la barre, juste en dessous : à côté du bouton, il
// sortirait de l'écran.
export function ToolbarMenu({
  label,
  icon,
  active = false,
  children,
}: ToolbarMenuProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const closeOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('pointerdown', closeOutside);

    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="lg:relative"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.stopPropagation();
          setOpen(false);
          buttonRef.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        title={label}
        aria-label={label}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          'flex h-11 min-w-11 items-center justify-center gap-0.5 rounded-lg px-2 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50',
          (active || open) && 'bg-secondary text-link hover:bg-secondary',
        )}
      >
        {icon}
        <ChevronDown aria-hidden className="size-4" />
      </button>
      {open ? (
        <div
          id={panelId}
          role="group"
          aria-label={label}
          className="absolute inset-x-2 top-full z-30 mt-1 rounded-xl border bg-popover p-2 text-popover-foreground shadow-lg lg:right-auto lg:left-0 lg:w-72"
        >
          {children(() => setOpen(false))}
        </div>
      ) : null}
    </div>
  );
}
