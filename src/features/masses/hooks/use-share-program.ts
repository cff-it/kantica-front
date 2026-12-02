import { toast } from 'sonner';

import { copyText } from '@/lib/clipboard';
import { getPublicMassPath } from '@/lib/paths';

import type { MassProgram } from '../types';

// Sur un téléphone, la feuille de partage du système (messagerie, mail…) ; sur
// un ordinateur, le lien est copié.
function canShareNatively(): boolean {
  return (
    typeof navigator.share === 'function' &&
    window.matchMedia('(pointer: coarse)').matches
  );
}

async function copyLink(url: string) {
  if (await copyText(url)) {
    toast.success('Lien du programme copié.');

    return;
  }

  // Copie refusée (navigateur sans geste récent de l'utilisateur, par exemple
  // après la requête de partage) : le lien s'affiche, avec un bouton qui
  // relance la copie depuis un nouveau geste.
  toast('Lien du programme prêt.', {
    description: url,
    duration: 15_000,
    action: {
      label: 'Copier',
      onClick: () => void copyLink(url),
    },
  });
}

async function shareLink(url: string, title: string) {
  if (canShareNatively()) {
    try {
      await navigator.share({ title, url });

      return;
    } catch (error) {
      // Partage annulé par l'utilisateur : rien à dire.
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
      // Partage refusé (iOS l'exige au moment même du geste, perdu après la
      // requête de partage) : le lien est copié à la place.
    }
  }

  await copyLink(url);
}

// Partage du programme (KAN-11) : depuis KAN-110, le lien d'un programme prêt
// ou terminé part dans la feuille de partage du téléphone, ou est copié. Le
// jeton (`share_token` du programme, rechargé à chaque ouverture de l'écran et
// au retour sur la fenêtre) est déjà là : aucune requête, le partage part du
// geste lui-même, ce qu'exige iOS. Un brouillon n'a pas de lien : une
// notification dit de le marquer comme prêt.
export function useShareProgram(program: MassProgram) {
  return async () => {
    if (program.status === 'draft') {
      toast('Ce programme est un brouillon.', {
        description: 'Marquez-le comme prêt pour partager son lien.',
      });

      return;
    }

    const token = program.share_token;

    // Un programme prêt a toujours un lien (le back le crée) : sans jeton, la
    // réponse est incomplète, pas un brouillon (revue de la PR).
    if (!token) {
      toast.error(
        'Le lien de ce programme est indisponible. Rechargez la page.',
      );

      return;
    }

    const url = new URL(getPublicMassPath(token), window.location.origin).href;

    await shareLink(url, `Programme · ${program.liturgical_name ?? 'Messe'}`);
  };
}
