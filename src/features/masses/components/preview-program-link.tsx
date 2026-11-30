import { Link } from 'react-router';

import { ActionButton } from '@/components/common/action-button';
import { Button } from '@/components/ui/button';
import { getMassProgramPath } from '@/lib/paths';

const LABEL = 'Prévisualiser le programme';

// « Prévisualiser le programme » de la composition (KAN-5), dès `lg` : en haut
// à droite de l'en-tête (maquette web 03-Composition-messe).
export function PreviewProgramButton({ massId }: { massId: number }) {
  return (
    <Button
      asChild
      className="h-11 shrink-0 rounded-xl px-6 text-base font-semibold"
    >
      <Link to={getMassProgramPath(massId)}>{LABEL}</Link>
    </Button>
  );
}

// Le même lien sous `lg`, fixé en bas de l'écran (maquette mobile 03-
// Composition-messe), au-dessus de la barre d'onglets de `AppLayout`
// (`--tabbar-height`). La composition garde du vide en bas pour ne rien cacher.
export function PreviewProgramBar({ massId }: { massId: number }) {
  return (
    <div className="fixed inset-x-0 bottom-(--tabbar-height) z-30 border-t bg-background px-4 py-3 lg:hidden">
      <ActionButton asChild className="mx-auto flex max-w-xl">
        <Link to={getMassProgramPath(massId)}>{LABEL}</Link>
      </ActionButton>
    </div>
  );
}
