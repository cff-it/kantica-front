import { useIsMutating } from '@tanstack/react-query';
import { LoaderCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { useSetMassStatus } from '../hooks/use-set-mass-status';
import { massKeys } from '../keys';
import type { MassStatus } from '../types';

type MassStatusButtonProps = {
  massUuid: string;
  status: MassStatus;
  className?: string;
};

// Changement de statut du programme (KAN-110) : « Marquer comme prêt » pour un
// brouillon, « Repasser en brouillon » pour un programme prêt ou terminé.
// Pendant l'envoi, le bouton tourne et ne répond plus (`aria-disabled` : il
// garde le focus du clavier). L'état de l'envoi est lu par sa clé
// (`useIsMutating`) : la composition monte un bouton par mise en page, et les
// deux le partagent (revue de la PR).
export function MassStatusButton({
  massUuid,
  status,
  className,
}: MassStatusButtonProps) {
  const { mutate } = useSetMassStatus(massUuid);
  const isPending =
    useIsMutating({ mutationKey: massKeys.status(massUuid) }) > 0;
  const draft = status === 'draft';

  return (
    <Button
      type="button"
      variant="outline"
      aria-disabled={isPending || undefined}
      aria-busy={isPending || undefined}
      onClick={() => {
        if (!isPending) {
          mutate(draft ? 'ready' : 'draft');
        }
      }}
      className={cn(
        'h-11 gap-2 rounded-xl px-4 text-base font-semibold aria-disabled:opacity-60',
        draft && 'text-link',
        className,
      )}
    >
      {isPending ? (
        <LoaderCircle aria-hidden className="size-5 animate-spin" />
      ) : null}
      {draft ? 'Marquer comme prêt' : 'Repasser en brouillon'}
    </Button>
  );
}
