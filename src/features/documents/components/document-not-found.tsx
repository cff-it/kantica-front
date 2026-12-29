import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { paths } from '@/lib/paths';

// Document inconnu ou supprimé, ou brouillon pour un membre : le back ne dit pas
// lequel.
export function DocumentNotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-12 text-center">
      <h1 className="text-3xl">Document introuvable</h1>
      <p className="text-muted-foreground">
        Il a été supprimé, ou il n&apos;est pas encore publié.
      </p>
      <Button
        asChild
        variant="outline"
        className="h-12 rounded-xl px-5 text-base font-semibold"
      >
        <Link to={paths.documents}>Voir la documentation</Link>
      </Button>
    </div>
  );
}
