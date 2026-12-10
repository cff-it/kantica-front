import { LoaderCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';

import { SOCIAL_PROVIDER_LABELS } from '../social';
import type { SocialAccount } from '../types';
import { SocialProviderIcon } from './social-provider-icon';

type SocialAccountRowProps = {
  account: SocialAccount;
  // Un départ chez un fournisseur est en cours sur l'écran : les boutons
  // attendent.
  busy: boolean;
  // Ce départ est celui de cette ligne.
  leaving: boolean;
  onLink: () => void;
  // Reçoit le bouton cliqué : le focus lui revient à la fermeture de la
  // fenêtre de confirmation (`useReturnFocus`).
  onUnlink: (opener: HTMLElement) => void;
};

const BUTTON_CLASS =
  'h-11 w-full gap-2 rounded-xl px-5 text-base font-semibold lg:w-auto';

// Ce que la ligne dit du compte : l'adresse (ou le nom) reconnue et la date
// de la liaison, ou « Non lié ».
function getDetails(account: SocialAccount): string {
  if (!account.linked) {
    return 'Non lié';
  }

  const identity = account.email ?? account.name;
  const since = account.linked_at ? formatDate(account.linked_at) : null;

  if (identity) {
    return since ? `${identity} · lié le ${since}` : identity;
  }

  return since ? `Lié le ${since}` : 'Lié';
}

// Ligne d'un fournisseur dans « Comptes liés » (KAN-2) : son compte lié, ou
// le bouton pour en lier un. Le back dit ce qui est permis : `available`
// (fournisseur proposé) et `can_unlink` (un autre moyen de connexion reste).
export function SocialAccountRow({
  account,
  busy,
  leaving,
  onLink,
  onUnlink,
}: SocialAccountRowProps) {
  const label = SOCIAL_PROVIDER_LABELS[account.provider];

  return (
    <li className="space-y-3 px-6 py-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full border bg-background">
            <SocialProviderIcon
              provider={account.provider}
              className="size-6"
            />
          </span>
          <div className="min-w-0">
            <p className="text-lg font-semibold">{label}</p>
            <p className="wrap-anywhere text-muted-foreground">
              {getDetails(account)}
            </p>
          </div>
        </div>
        {!account.linked && account.available ? (
          <Button
            type="button"
            disabled={busy}
            aria-label={`Lier mon compte ${label}`}
            onClick={onLink}
            className={BUTTON_CLASS}
          >
            {leaving ? (
              <LoaderCircle aria-hidden className="size-5 animate-spin" />
            ) : null}
            Lier
          </Button>
        ) : account.linked && account.can_unlink ? (
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            aria-label={`Délier mon compte ${label}`}
            onClick={(event) => onUnlink(event.currentTarget)}
            className={BUTTON_CLASS}
          >
            Délier
          </Button>
        ) : null}
      </div>
      {account.linked && !account.can_unlink ? (
        <p className="text-muted-foreground">
          C'est le seul moyen de connexion de votre compte. Pour le délier,
          liez d'abord un autre compte, ou choisissez un mot de passe avec
          « Mot de passe oublié » sur l'écran de connexion : cela le déliera.
        </p>
      ) : null}
      {account.linked && !account.available ? (
        <p className="text-muted-foreground">
          La connexion avec {label} n'est plus proposée : ce compte ne sert
          plus à vous connecter.
        </p>
      ) : null}
    </li>
  );
}
