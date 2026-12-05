import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';

type ListMessageProps = {
  kind: 'loading' | 'empty' | 'error';
  children: ReactNode;
  // Erreur qui peut se régler en réessayant (réseau, 5xx) : « Réessayer ».
  onRetry?: () => void;
};

// Message à la place d'une liste d'événements : chargement (`role="status"`),
// liste vide, ou erreur (`role="alert"`) avec « Réessayer ».
export function ListMessage({ kind, children, onRetry }: ListMessageProps) {
  if (kind === 'loading') {
    return (
      <p role="status" className="py-12 text-center text-muted-foreground">
        {children}
      </p>
    );
  }

  if (kind === 'empty') {
    return <p className="py-12 text-center text-muted-foreground">{children}</p>;
  }

  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-4 py-12 text-center"
    >
      <p className="text-destructive">{children}</p>
      {onRetry ? (
        <Button
          variant="outline"
          className="h-12 rounded-xl px-5 text-base font-semibold"
          onClick={onRetry}
        >
          Réessayer
        </Button>
      ) : null}
    </div>
  );
}
