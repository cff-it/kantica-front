import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { paths } from '@/lib/paths';

// UUID inconnu (404 du back) ou illisible dans l'adresse (ancien numéro des
// adresses de KAN-12 compris).
export function EventNotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-12 text-center">
      <h1 className="text-3xl">Événement introuvable</h1>
      <p className="text-muted-foreground">
        Cet événement n'existe pas ou n'existe plus.
      </p>
      <Button
        asChild
        variant="outline"
        className="h-12 rounded-xl px-5 text-base font-semibold"
      >
        <Link to={paths.events}>Retour aux événements</Link>
      </Button>
    </div>
  );
}
