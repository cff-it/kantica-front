import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { copyText } from '@/lib/clipboard';
import { getPublicMassPath } from '@/lib/paths';

import { publishMass } from '../api/publish-mass';
import { massKeys } from '../keys';
import type { MassProgram } from '../types';

// Sur un téléphone, la feuille de partage du système (messagerie, mail…) ; sur
// un ordinateur, le lien est copié.
function canShareNatively(): boolean {
  return (
    typeof navigator.share === 'function' &&
    window.matchMedia('(pointer: coarse)').matches
  );
}

function getShareErrorMessage(error: unknown): string {
  if (isNotFoundError(error)) {
    return "Cette messe n'existe plus.";
  }

  if (isForbiddenError(error)) {
    return "Vous n'avez pas le droit de partager ce programme.";
  }

  return 'Impossible de partager le programme. Réessayez.';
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

// Partage du programme (KAN-11) : la messe est publiée (lien public, le même à
// chaque partage), puis le lien part dans la feuille de partage du téléphone,
// ou est copié. Quand la messe est déjà partagée (`share_token` du programme,
// rechargé à chaque ouverture de l'écran et au retour sur la fenêtre), aucune
// requête : le partage part du geste lui-même, ce qu'exige iOS. Toasts posés
// ici : ils s'affichent même si l'écran est quitté pendant la requête.
export function useShareProgram(program: MassProgram) {
  const queryClient = useQueryClient();
  const publish = useMutation({
    mutationFn: () => publishMass(program.id),
    networkMode: 'always',
    onSuccess: (share) => {
      queryClient.setQueryData<MassProgram>(
        massKeys.program(program.id),
        (current) => current && { ...current, share_token: share.share_token },
      );
    },
  });

  const share = async () => {
    if (publish.isPending) {
      return;
    }

    let token = program.share_token;

    if (!token) {
      try {
        token = (await publish.mutateAsync()).share_token;
      } catch (error) {
        toast.error(getShareErrorMessage(error));

        return;
      }
    }

    if (!token) {
      return;
    }

    const url = new URL(getPublicMassPath(token), window.location.origin).href;

    await shareLink(url, `Programme · ${program.liturgical_name ?? 'Messe'}`);
  };

  return { share, pending: publish.isPending };
}
