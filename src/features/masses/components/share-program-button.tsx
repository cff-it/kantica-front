import { Share } from 'lucide-react';
import { useId } from 'react';

import { Button } from '@/components/ui/button';
import { useCurrentUser } from '@/features/auth';
import { hasRight } from '@/lib/rights';

import { useShareProgram } from '../hooks/use-share-program';
import type { ShareableProgram } from '../types';

type ShareProgramButtonProps = {
  program: ShareableProgram;
  // Web : « Partager le programme » à contour, à gauche de « Télécharger le PPTX » ;
  // mobile : icône seule, à droite de la barre du haut (maquettes 04-
  // Previsualisation-PPTX).
  variant: 'web' | 'mobile';
};

// Partage du programme (KAN-11, KAN-110) : partage ou copie le lien public d'un
// programme prêt ou terminé (`useShareProgram`). Pour un brouillon, le bouton
// est grisé (`aria-disabled` : il garde le focus du clavier) ; son explication
// est une info-bulle à la souris et une description pour les lecteurs d'écran
// (`aria-describedby`, l'info-bulle n'apparaissant ni au toucher ni de façon
// fiable à l'écoute, revue de la PR), et un appui la redit en notification.
// Elle ne demande de marquer le programme comme prêt qu'à qui peut modifier
// les messes (KAN-114).
export function ShareProgramButton({ program, variant }: ShareProgramButtonProps) {
  const share = useShareProgram(program);
  const { data: user } = useCurrentUser();
  const hintId = useId();
  const draft = program.status === 'draft';
  const hint = draft
    ? hasRight(user, 'edit_masses')
      ? 'Brouillon : marquez le programme comme prêt pour le partager.'
      : 'Brouillon : le programme se partagera une fois marqué comme prêt.'
    : undefined;
  const common = {
    type: 'button' as const,
    'aria-disabled': draft || undefined,
    'aria-describedby': draft ? hintId : undefined,
    title: hint,
    onClick: () => void share(),
  };
  const description = hint ? (
    <span id={hintId} className="sr-only">
      {hint}
    </span>
  ) : null;

  if (variant === 'mobile') {
    return (
      <>
        <Button
          {...common}
          variant="ghost"
          size="icon"
          aria-label="Partager le programme"
          className="size-11 rounded-full aria-disabled:opacity-50"
        >
          <Share aria-hidden className="size-6" />
        </Button>
        {description}
      </>
    );
  }

  return (
    <>
      <Button
        {...common}
        variant="outline"
        className="h-11 gap-2 rounded-xl px-5 text-base font-semibold text-link aria-disabled:opacity-50"
      >
        <Share aria-hidden className="size-5" />
        Partager le programme
      </Button>
      {description}
    </>
  );
}
