import { Ban, LoaderCircle, TimerOff, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { Navigate } from 'react-router';

import { AuthPanel } from '@/components/common/auth-panel';
import { paths } from '@/lib/paths';

import { SocialConfirmation } from '../components/social-confirmation';
import { SocialReturnMessage } from '../components/social-return-message';
import { useSocialReturn } from '../hooks/use-social-return';
import {
  getSocialFailureMessage,
  isUnauthenticatedError,
  SOCIAL_PROVIDER_LABELS,
} from '../social';

// Fin d'un message de connexion sur un appareil où une session est déjà
// ouverte : rien à recommencer.
const SESSION_OPEN_HINT =
  'Une session est déjà ouverte sur cet appareil : vous pouvez continuer.';

// Attente pendant que le back confirme l'identité auprès du fournisseur.
function Waiting({ children }: { children: ReactNode }) {
  return (
    <AuthPanel>
      <div
        role="status"
        className="flex flex-1 flex-col items-center justify-center gap-4 py-16 text-center text-muted-foreground"
      >
        <LoaderCircle
          aria-hidden
          className="size-8 animate-spin text-primary"
        />
        <p className="text-lg">{children}</p>
      </div>
    </AuthPanel>
  );
}

// Retour de Google ou de Facebook (`/auth/:provider/callback`, KAN-2), pour
// une connexion comme pour la liaison d'un compte : c'est l'adresse déclarée
// chez chaque fournisseur. `useSocialReturn` compare le `state` revenu à celui
// gardé avant le départ, retire le code de l'adresse, puis l'envoie au back
// une seule fois :
// - connexion : la session s'ouvre et la personne arrive à l'écran demandé,
//   ou une confirmation lui est demandée (`SocialConfirmation`) ;
// - liaison : retour à « Comptes liés ».
// Un retour annulé, expiré ou refusé s'explique, avec le chemin pour
// recommencer. Sans guard : il sert au visiteur comme au compte connecté.
export function SocialCallbackPage() {
  const { result, login, link, sessionOpen } = useSocialReturn();

  // Nom du fournisseur, quand l'adresse en nomme un que l'application connaît.
  const label = result.provider ? SOCIAL_PROVIDER_LABELS[result.provider] : null;
  const withProvider = label ? ` avec ${label}` : '';
  const ofProvider = label ? ` ${label}` : '';

  if (result.kind === 'cancelled') {
    const linking = result.intent === 'link';

    return (
      <SocialReturnMessage
        icon={<Ban className="size-10" />}
        title={
          result.denied
            ? linking
              ? 'Liaison annulée'
              : 'Connexion annulée'
            : linking
              ? 'Liaison interrompue'
              : 'Connexion interrompue'
        }
        intent={result.intent}
        sessionOpen={sessionOpen}
      >
        {linking ? (
          <p>
            {result.denied
              ? `Vous avez annulé la liaison de votre compte${ofProvider}. Rien n'a changé.`
              : `La liaison de votre compte${ofProvider} n'a pas abouti. Rien n'a changé : recommencez dans un instant.`}
          </p>
        ) : (
          <p>
            {result.denied
              ? `Vous avez annulé la connexion${withProvider}.`
              : `La connexion${withProvider} n'a pas abouti.`}{' '}
            {sessionOpen
              ? SESSION_OPEN_HINT
              : result.denied
                ? 'Vous pouvez recommencer, ou vous connecter avec votre mot de passe.'
                : 'Recommencez dans un instant.'}
          </p>
        )}
      </SocialReturnMessage>
    );
  }

  if (result.kind === 'invalid') {
    const linking = result.intent === 'link';

    return (
      <SocialReturnMessage
        icon={<TimerOff className="size-10" />}
        title={linking ? 'Liaison interrompue' : 'Connexion interrompue'}
        intent={result.intent}
        sessionOpen={sessionOpen}
      >
        <p>
          Cette demande n'est plus valable : elle a expiré, elle a déjà servi,
          ou elle a été commencée dans un autre navigateur.
        </p>
        <p>
          {linking
            ? 'Recommencez depuis « Comptes liés », dans votre profil.'
            : sessionOpen
              ? SESSION_OPEN_HINT
              : "Recommencez depuis l'écran de connexion."}
        </p>
      </SocialReturnMessage>
    );
  }

  if (result.intent === 'link') {
    if (link.isSuccess) {
      return <Navigate to={paths.linkedAccounts} replace />;
    }

    if (link.isError) {
      // Session fermée entre le départ et le retour (déconnexion ailleurs,
      // mot de passe changé) : rien n'a été lié.
      if (isUnauthenticatedError(link.error)) {
        return (
          <SocialReturnMessage
            icon={<TimerOff className="size-10" />}
            title="Session expirée"
            intent="login"
          >
            <p>
              Votre session a expiré avant la fin de la liaison :
              connectez-vous, puis recommencez depuis « Comptes liés », dans
              votre profil.
            </p>
          </SocialReturnMessage>
        );
      }

      return (
        <SocialReturnMessage
          icon={<TriangleAlert className="size-10" />}
          title="Liaison impossible"
          intent="link"
        >
          <p>
            {getSocialFailureMessage(
              link.error,
              `La liaison de votre compte${ofProvider} n'a pas abouti. Réessayez dans un instant.`,
            )}
          </p>
        </SocialReturnMessage>
      );
    }

    return <Waiting>{`Liaison de votre compte${ofProvider}…`}</Waiting>;
  }

  if (login.isError) {
    return (
      <SocialReturnMessage
        icon={<TriangleAlert className="size-10" />}
        title="Connexion impossible"
        intent="login"
      >
        <p>
          {getSocialFailureMessage(
            login.error,
            `La connexion${withProvider} n'a pas abouti. Réessayez dans un instant.`,
          )}
        </p>
      </SocialReturnMessage>
    );
  }

  if (login.data?.status === 'confirmation_required') {
    return (
      <SocialConfirmation
        confirmation={login.data}
        returnTo={result.returnTo}
      />
    );
  }

  if (login.data?.status === 'authenticated') {
    // La session est ouverte et le compte lu (`openSession`) : les guards de
    // l'écran d'arrivée envoient un compte en attente vers son parcours.
    return <Navigate to={result.returnTo ?? paths.home} replace />;
  }

  return <Waiting>{`Connexion${withProvider}…`}</Waiting>;
}
