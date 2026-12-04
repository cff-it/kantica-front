import { Plus } from 'lucide-react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { paths } from '@/lib/paths';

// « + Ajouter » sous `lg`, « + Ajouter un chant » dès `lg` (maquettes
// 01-Repertoire) ; le nom accessible est toujours « Ajouter un chant ».
// Réservé à qui gère le répertoire (KAN-114) : la page le place dans un
// `RightGuard`. Mène à l'ajout d'un chant (KAN-13).
export function AddSongLink() {
  return (
    <Button
      asChild
      className="h-11 shrink-0 gap-2 rounded-xl px-5 text-base font-semibold"
    >
      <Link to={paths.songNew}>
        <Plus aria-hidden className="size-5" />
        <span>
          Ajouter<span className="max-lg:sr-only"> un chant</span>
        </span>
      </Link>
    </Button>
  );
}
