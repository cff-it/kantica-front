import { useEffect } from 'react';

import { Button } from '@/components/ui/button';

// Écran chargé à part qui n'a pas pu l'être (`lazyRoute`) : connexion coupée,
// ou fichier encore introuvable après un rechargement.
export function LazyRouteError() {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-4 py-12 text-center"
    >
      <p className="text-destructive">
        Impossible d'ouvrir cet écran : vérifiez la connexion, puis rechargez la
        page.
      </p>
      <Button
        type="button"
        variant="outline"
        className="h-12 rounded-xl px-5 text-base font-semibold"
        onClick={() => window.location.reload()}
      >
        Recharger la page
      </Button>
    </div>
  );
}

// Rechargement de la page une fois la route affichée (`lazyRoute`), à son
// adresse : la nouvelle version ouvre l'écran demandé.
export function LazyRouteReload() {
  useEffect(() => {
    window.location.reload();
  }, []);

  return (
    <p role="status" className="py-12 text-center text-muted-foreground">
      Chargement de la nouvelle version…
    </p>
  );
}
