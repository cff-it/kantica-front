import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { toast } from 'sonner';

import { startSocialLink } from '../api/start-social-link';
import { startSocialLogin } from '../api/start-social-login';
import { authKeys } from '../keys';
import { getSocialErrorCode, isUnauthenticatedError } from '../social';
import { getSocialStartErrorMessage, leaveForProvider } from '../social-request';
import type { SocialIntent, SocialProvider } from '../types';

type StartSocialRequestVariables = {
  provider: SocialProvider;
  intent: SocialIntent;
  // Redemande au fournisseur une permission déjà refusée (l'adresse, chez
  // Facebook) ; ne sert qu'à la connexion.
  rerequest?: boolean;
  // Écran où revenir après la connexion.
  returnTo?: string | null;
};

// Temps laissé au navigateur pour quitter la page, une fois le départ demandé.
const LEAVE_DELAY_MS = 10_000;

// Départ chez Google ou Facebook (KAN-2), pour se connecter ou pour lier un
// compte : le back donne l'adresse du fournisseur et le `state` de la demande,
// que le navigateur garde avant de quitter la page (`leaveForProvider`).
export function useStartSocialRequest() {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async ({
      provider,
      intent,
      rerequest = false,
      returnTo = null,
    }: StartSocialRequestVariables) => {
      const redirect =
        intent === 'link'
          ? await startSocialLink(provider)
          : await startSocialLogin(provider, rerequest);

      leaveForProvider(redirect, { provider, intent, returnTo });
    },
    networkMode: 'always',
    onError: (error, { provider }) => {
      // Le back ne propose plus ce fournisseur (clés retirées) : la liste des
      // boutons, gardée cinq minutes, est relue.
      if (getSocialErrorCode(error) === 'SOCIAL_PROVIDER_DISABLED') {
        void queryClient.invalidateQueries({
          queryKey: authKeys.socialProviders(),
        });
      }

      if (!isUnauthenticatedError(error)) {
        toast.error(getSocialStartErrorMessage(error, provider));
      }
    },
  });
  const { reset, isSuccess } = mutation;

  // Retour arrière depuis la page du fournisseur : le navigateur peut rendre
  // cette page telle qu'il l'a quittée (cache des pages précédentes), bouton
  // encore en chargement. Elle redevient utilisable.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        reset();
      }
    };

    window.addEventListener('pageshow', onPageShow);

    return () => window.removeEventListener('pageshow', onPageShow);
  }, [reset]);

  // Le départ demandé, la page n'est pas toujours quittée : sur un téléphone,
  // l'adresse du fournisseur peut s'ouvrir dans son application, ou le retour
  // dans un autre onglet ; le chargement peut aussi être arrêté. Les boutons
  // ne restent pas en attente sans fin : ils reviennent quand l'onglet repasse
  // au premier plan, ou après un délai. Un nouvel appui remplace la demande
  // gardée, comme un premier.
  useEffect(() => {
    if (!isSuccess) {
      return;
    }

    const timer = window.setTimeout(reset, LEAVE_DELAY_MS);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        reset();
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [isSuccess, reset]);

  return {
    start: mutation.mutate,
    // Vrai dès l'appui et jusqu'au départ de la page : la réponse du back ne
    // rend pas la main, le navigateur part chez le fournisseur.
    isLeaving: mutation.isPending || mutation.isSuccess,
    // Fournisseur de la demande en cours ou de la dernière.
    provider: mutation.variables?.provider ?? null,
  };
}
