import { toast } from 'sonner';

import { useCurrentUser } from '@/features/auth';
import { copyText } from '@/lib/clipboard';
import { getMassPath } from '@/lib/paths';
import { hasRight } from '@/lib/rights';

import type { ShareableProgram } from '../types';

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
// ou terminé part dans la feuille de partage du téléphone, ou est copié. Depuis
// KAN-105, ce lien est l'adresse de la messe (`/masses/{uuid}`), déjà connue :
// aucune requête, le partage part du geste lui-même, ce qu'exige iOS. Un
// brouillon ne se lit pas sans connexion : une notification dit de le marquer
// comme prêt, ou, à qui ne peut pas modifier les messes (KAN-114), qu'il se
// partagera une fois prêt. Le statut est rechargé à chaque ouverture de
// l'écran et au retour sur la fenêtre.
export function useShareProgram(program: ShareableProgram) {
  const { data: user } = useCurrentUser();
  const canEdit = hasRight(user, 'edit_masses');

  return async () => {
    if (program.status === 'draft') {
      toast('Ce programme est un brouillon.', {
        description: canEdit
          ? 'Marquez-le comme prêt pour partager son lien.'
          : 'Son lien se partagera une fois le programme marqué comme prêt.',
      });

      return;
    }

    const url = new URL(getMassPath(program.uuid), window.location.origin).href;

    await shareLink(url, `Programme · ${program.liturgical_name ?? 'Messe'}`);
  };
}
