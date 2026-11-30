import { LoaderCircle, Share } from 'lucide-react';

import { Button } from '@/components/ui/button';

import { useShareProgram } from '../hooks/use-share-program';
import type { MassProgram } from '../types';

type ShareProgramButtonProps = {
  program: MassProgram;
  // Web : « Partager le programme » à contour, à gauche de « Générer le PPTX » ;
  // mobile : icône seule, à droite de la barre du haut (maquettes 04-
  // Previsualisation-PPTX).
  variant: 'web' | 'mobile';
};

// Partage du programme (KAN-11) : publie la messe puis partage ou copie son
// lien public (`useShareProgram`). Le bouton tourne pendant la publication.
export function ShareProgramButton({ program, variant }: ShareProgramButtonProps) {
  const { share, pending } = useShareProgram(program);
  const icon = pending ? (
    <LoaderCircle aria-hidden className="size-5 animate-spin" />
  ) : (
    <Share aria-hidden className={variant === 'web' ? 'size-5' : 'size-6'} />
  );

  if (variant === 'mobile') {
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Partager le programme"
        aria-busy={pending || undefined}
        disabled={pending}
        onClick={() => void share()}
        className="size-11 rounded-full"
      >
        {icon}
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant="outline"
      aria-busy={pending || undefined}
      disabled={pending}
      onClick={() => void share()}
      className="h-11 gap-2 rounded-xl px-5 text-base font-semibold text-link"
    >
      {icon}
      Partager le programme
    </Button>
  );
}
