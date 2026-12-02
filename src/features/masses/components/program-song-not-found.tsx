import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { getMassPath } from '@/lib/paths';

// Paroles d'une partie que le programme ne montre pas (sans chant, sans strophe
// cochée, ou partie d'une autre messe), ouvertes par un membre connecté.
export function ProgramSongNotFound({ uuid }: { uuid: string }) {
  return (
    <div className="flex flex-col items-center gap-4 py-12 text-center">
      <h1 className="text-3xl">Chant introuvable</h1>
      <p className="text-muted-foreground">
        Ce chant n'est pas, ou n'est plus, au programme de cette messe.
      </p>
      <Button
        asChild
        variant="outline"
        className="h-12 rounded-xl px-5 text-base font-semibold"
      >
        <Link to={getMassPath(uuid)}>Retour au programme</Link>
      </Button>
    </div>
  );
}
