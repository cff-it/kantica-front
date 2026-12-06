import { LoaderCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';

import {
  useIsSlideActionPending,
  useMassSlideAction,
} from '../hooks/use-mass-slide-actions';
import type { MassSlide, MassSlideAction } from '../types';

type SlidePendingNoticeProps = {
  massUuid: string;
  slide: MassSlide;
  // Appelé une fois le choix enregistré : le bouton touché disparaît avec
  // l'encadré, l'écran rend le focus ailleurs.
  onDone: () => void;
  // « Supprimer » (KAN-126) : par l'éditeur, comme le bouton de la barre
  // d'actions (la diapositive disparaît tout de suite, « Annuler » la remet).
  onRemove: () => void;
};

type Choice = {
  action: MassSlideAction;
  label: string;
  variant: 'default' | 'destructive' | 'outline';
};

const NOTICES = {
  outdated: {
    title: 'À mettre à jour',
    text: 'La messe a changé depuis vos retouches. « Mettre à jour » reprend son texte, et vos retouches sont perdues ; « Garder mes retouches » laisse la diapositive telle quelle.',
    choices: [
      { action: 'refresh', label: 'Mettre à jour', variant: 'default' },
      { action: 'keep', label: 'Garder mes retouches', variant: 'outline' },
    ],
  },
  removed: {
    title: 'Retirée de la messe',
    text: "Son chant ou son texte n'est plus dans la messe. « Garder » la laisse dans le diaporama, comme une diapositive ajoutée.",
    choices: [
      { action: 'delete', label: 'Supprimer', variant: 'destructive' },
      { action: 'keep', label: 'Garder', variant: 'outline' },
    ],
  },
} satisfies Record<
  NonNullable<MassSlide['status']>,
  { title: string; text: string; choices: Choice[] }
>;

// Ce qu'attend une diapositive retouchée (KAN-124) : « Mettre à jour » ou
// « Garder mes retouches » quand la messe a changé, « Supprimer » ou « Garder »
// quand sa source a quitté la messe. Rien pour les autres. Les boutons
// attendent la réponse d'une action en route sur les diapositives.
export function SlidePendingNotice({
  massUuid,
  slide,
  onDone,
  onRemove,
}: SlidePendingNoticeProps) {
  const action = useMassSlideAction(massUuid);
  const pending = useIsSlideActionPending(massUuid);

  if (!slide.status) {
    return null;
  }

  const notice = NOTICES[slide.status];
  const running =
    action.isPending && action.variables?.slideUuid === slide.uuid
      ? action.variables.action
      : null;

  return (
    <div
      role="region"
      aria-label={notice.title}
      className="rounded-xl bg-warning p-4 text-warning-foreground"
    >
      <p className="text-lg font-semibold">{notice.title}</p>
      <p className="mt-1 text-base">{notice.text}</p>
      <div className="mt-3 flex flex-wrap gap-3">
        {notice.choices.map((choice) => (
          <Button
            key={choice.action}
            type="button"
            variant={choice.variant}
            aria-disabled={pending || undefined}
            aria-busy={running === choice.action || undefined}
            onClick={() => {
              if (pending) {
                return;
              }

              if (choice.action === 'delete') {
                onRemove();
              } else {
                action.mutate(
                  {
                    slideUuid: slide.uuid,
                    action: choice.action,
                    status: slide.status,
                  },
                  { onSuccess: onDone },
                );
              }
            }}
            className="h-11 gap-2 rounded-xl px-5 text-base font-semibold aria-disabled:opacity-60"
          >
            {running === choice.action ? (
              <LoaderCircle aria-hidden className="size-5 animate-spin" />
            ) : null}
            {choice.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
