import { useEffect, useRef, useState } from 'react';
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router';

import { getAuthToken } from '@/lib/auth-token';

import { clearPendingSocialRequest, readSocialReturn } from '../social-request';
import { useCompleteSocialLink } from './use-complete-social-link';
import { useCompleteSocialLogin } from './use-complete-social-login';

// Retour de Google ou de Facebook (`/auth/:provider/callback`, KAN-2) : lit
// l'adresse contre la demande gardée avant le départ (`readSocialReturn`),
// retire le code de l'adresse, puis l'envoie au back une seule fois, pour une
// connexion (`login`) ou pour la liaison d'un compte (`link`). L'écran de
// retour affiche ce que rendent la lecture et les deux mutations.
export function useSocialReturn() {
  const params = useParams();
  const [searchParams] = useSearchParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  // L'adresse n'est lue qu'une fois : le premier effet en retire le code.
  // Session déjà ouverte sur l'appareil à l'arrivée : un retour de connexion
  // qui ne peut pas servir n'y demande pas de recommencer (le plus souvent, la
  // personne a fait « retour » après s'être connectée, et la page du
  // fournisseur l'a renvoyée ici avec une demande déjà servie).
  const [{ result, clearStored, sessionOpen }] = useState(() => ({
    ...readSocialReturn(params.provider, searchParams),
    sessionOpen: getAuthToken() !== null,
  }));
  const login = useCompleteSocialLogin();
  const link = useCompleteSocialLink();
  const { mutate: completeLogin } = login;
  const { mutate: completeLink } = link;
  const handledRef = useRef(false);

  useEffect(() => {
    // Une seule fois, même quand React rejoue les effets (mode strict) : le
    // code du fournisseur et le `state` ne servent qu'une fois.
    if (handledRef.current) {
      return;
    }

    handledRef.current = true;

    if (clearStored) {
      clearPendingSocialRequest();
    }

    // Le code et le `state` ne restent ni dans l'adresse ni dans l'historique.
    void navigate(pathname, { replace: true });

    if (result.kind !== 'ready') {
      return;
    }

    const input = {
      provider: result.provider,
      code: result.code,
      state: result.state,
    };

    if (result.intent === 'link') {
      completeLink(input);
    } else {
      completeLogin(input);
    }
  }, [clearStored, completeLink, completeLogin, navigate, pathname, result]);

  return { result, login, link, sessionOpen };
}
