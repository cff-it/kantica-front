import { LoaderCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { useSetMassStatus } from '../hooks/use-set-mass-status';
import type { MassStatus } from '../types';

type MassStatusButtonProps = {
  massId: number;
  status: MassStatus;
  className?: string;
};

// Changement de statut du programme (KAN-110) : « Marquer comme prêt » pour un
// brouillon, « Repasser en brouillon » pour un programme prêt ou terminé.
// Pendant l'envoi, le bouton tourne et ne répond plus (`aria-disabled` : il
// garde le focus du clavier).
export function MassStatusButton({
  massId,
  status,
  className,
}: MassStatusButtonProps) {
  const { mutate, isPending } = useSetMassStatus(massId);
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
