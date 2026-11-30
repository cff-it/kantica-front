import { Copy } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type DuplicateMassButtonProps = {
  name: string;
  onClick: () => void;
  // Contour carré à côté de « Composer » (web) ou icône seule sur la carte
  // (mobile), comme sur les maquettes 01-Liste-messes.
  variant: 'outline' | 'ghost';
  className?: string;
};

// Icône de duplication d'une messe de la liste (KAN-24) : ouvre « Dupliquer la
// messe ». Zone tactile de 44 px ; le nom accessible cite la messe.
export function DuplicateMassButton({
  name,
  onClick,
  variant,
  className,
}: DuplicateMassButtonProps) {
  return (
    <Button
      type="button"
      variant={variant}
      size="icon"
      aria-label={`Dupliquer ${name}`}
      onClick={onClick}
      className={cn(
        'size-11 shrink-0 rounded-xl',
        variant === 'ghost' && 'text-muted-foreground',
        className,
      )}
    >
      <Copy aria-hidden className={variant === 'ghost' ? 'size-5' : 'size-4'} />
    </Button>
  );
}
