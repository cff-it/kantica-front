import { Share } from 'lucide-react';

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

// Partage du programme (KAN-11, KAN-110) : partage ou copie le lien public d'un
// programme prêt ou terminé (`useShareProgram`). Pour un brouillon, le bouton
// est grisé (`aria-disabled` : il garde le focus du clavier) et un appui dit de
// marquer le programme comme prêt.
export function ShareProgramButton({ program, variant }: ShareProgramButtonProps) {
  const share = useShareProgram(program);
  const draft = program.status === 'draft';
  const hint = draft
    ? 'Brouillon : marquez le programme comme prêt pour le partager'
    : undefined;

  if (variant === 'mobile') {
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Partager le programme"
        aria-disabled={draft || undefined}
        title={hint}
        onClick={() => void share()}
        className="size-11 rounded-full aria-disabled:opacity-50"
      >
        <Share aria-hidden className="size-6" />
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant="outline"
      aria-disabled={draft || undefined}
      title={hint}
      onClick={() => void share()}
      className="h-11 gap-2 rounded-xl px-5 text-base font-semibold text-link aria-disabled:opacity-50"
    >
      <Share aria-hidden className="size-5" />
      Partager le programme
    </Button>
  );
}
