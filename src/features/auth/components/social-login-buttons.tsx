import { useLocation } from 'react-router';

import { ActionButton } from '@/components/common/action-button';

import { useSocialProviders } from '../hooks/use-social-providers';
import { useStartSocialRequest } from '../hooks/use-start-social-request';
import { SOCIAL_PROVIDER_LABELS } from '../social';
import { readReturnPath } from '../social-request';
import { SocialProviderIcon } from './social-provider-icon';

// « Continuer avec Google » et « Continuer avec Facebook » (KAN-2), sous le
// formulaire de la connexion et de l'inscription : le même bouton connecte un
// compte déjà lié, ou mène à la création du compte. Seuls les fournisseurs
// dont le back a les clés sont proposés ; sans aucun (ou tant que la liste
// n'est pas lue), rien n'est affiché, pas même le séparateur. L'écran demandé
// avant la connexion (`location.state.from`) suit la demande : la personne y
// revient ensuite.
export function SocialLoginButtons() {
  const location = useLocation();
  const { data: providers = [] } = useSocialProviders();
  const { start, isLeaving, provider: leavingProvider } = useStartSocialRequest();

  if (providers.length === 0) {
    return null;
  }

  return (
    <div className="mt-6 space-y-6">
      <p className="flex items-center gap-4 text-muted-foreground">
        <span aria-hidden className="h-px flex-1 bg-border" />
        ou
        <span aria-hidden className="h-px flex-1 bg-border" />
      </p>
      <ul className="space-y-3">
        {providers.map((provider) => {
          const leaving = isLeaving && leavingProvider === provider;

          return (
            <li key={provider}>
              <ActionButton
                type="button"
                variant="outline"
                loading={leaving}
                disabled={isLeaving}
                className="gap-3"
                onClick={() =>
                  start({
                    provider,
                    intent: 'login',
                    returnTo: readReturnPath(location.state),
                  })
                }
              >
                {leaving ? null : <SocialProviderIcon provider={provider} />}
                Continuer avec {SOCIAL_PROVIDER_LABELS[provider]}
              </ActionButton>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
