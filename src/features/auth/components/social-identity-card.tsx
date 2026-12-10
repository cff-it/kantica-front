import { SOCIAL_PROVIDER_LABELS } from '../social';
import type { SocialIdentity, SocialProvider } from '../types';
import { SocialProviderIcon } from './social-provider-icon';

type SocialIdentityCardProps = {
  provider: SocialProvider;
  identity: SocialIdentity;
};

// Compte que Google ou Facebook vient de reconnaître (KAN-2) : la personne
// vérifie que c'est le bon avant de créer son compte ou de le lier. Facebook
// peut ne donner ni nom ni adresse.
export function SocialIdentityCard({
  provider,
  identity,
}: SocialIdentityCardProps) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border bg-card p-4">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full border bg-background">
        <SocialProviderIcon provider={provider} className="size-6" />
      </span>
      <div className="min-w-0">
        <p className="text-muted-foreground">
          Compte {SOCIAL_PROVIDER_LABELS[provider]}
        </p>
        {identity.name ? (
          <p className="font-semibold wrap-anywhere">{identity.name}</p>
        ) : null}
        <p className="wrap-anywhere">
          {identity.email ?? 'Adresse email non communiquée'}
        </p>
      </div>
    </div>
  );
}
