import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';

type DocumentMessageProps = {
  kind: 'loading' | 'empty' | 'error';
  children: ReactNode;
  // Erreur qui peut se régler en réessayant : « Réessayer ».
  onRetry?: () => void;
};

// Message à la place d'une liste ou d'un document : chargement, rien à montrer,
// ou erreur.
export function DocumentMessage({
  kind,
  children,
  onRetry,
}: DocumentMessageProps) {
  return (
    <div
      role={kind === 'loading' ? 'status' : kind === 'error' ? 'alert' : undefined}
      className="flex flex-col items-center gap-4 py-12 text-center"
    >
      <p
        className={
          kind === 'error' ? 'text-destructive' : 'text-muted-foreground'
        }
      >
        {children}
      </p>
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
