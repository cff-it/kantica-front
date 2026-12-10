import { ChevronLeft } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { useReturnFocus } from '@/hooks/use-return-focus';
import { paths } from '@/lib/paths';

import { SocialAccountRow } from '../components/social-account-row';
import { UnlinkSocialAccountDialog } from '../components/unlink-social-account-dialog';
import { useSocialAccounts } from '../hooks/use-social-accounts';
import { useStartSocialRequest } from '../hooks/use-start-social-request';
import { getSocialProvidersLabel } from '../social';
import type { SocialAccount } from '../types';

// « Comptes liés » (`/profile/linked-accounts`, KAN-2), ouvert depuis le
// Profil, pour tous les rôles : les comptes Google et Facebook liés au compte
// connecté. « Lier » part chez le fournisseur, qui renvoie à l'écran de retour
// (`SocialCallbackPage`) puis ici ; « Délier » demande confirmation. Le back
// ne liste que les fournisseurs dont il a les clés, ou qui portent encore un
// compte lié, et dit si un compte peut être délié (il garde toujours un moyen
// de connexion).
export function LinkedAccountsPage() {
  const accounts = useSocialAccounts();
  const {
    start,
    isLeaving,
    provider: leavingProvider,
  } = useStartSocialRequest();
  // Le titre reçoit le focus quand le bouton « Délier » a disparu avec la
  // liaison.
  const titleRef = useRef<HTMLHeadingElement>(null);
  const { remember, onCloseAutoFocus } = useReturnFocus(titleRef);
  const [unlinking, setUnlinking] = useState<SocialAccount | null>(null);
  const data = accounts.data;
  // « Google ou Facebook » : les fournisseurs qu'on peut lier aujourd'hui.
  const linkable = getSocialProvidersLabel(
    (data ?? [])
      .filter((account) => account.available)
      .map((account) => account.provider),
  );

  return (
    <div className="space-y-6 px-1 lg:space-y-8 lg:px-0">
      <header>
        <div className="-mt-3 lg:-mt-3.5">
          {/* Nom accessible « Mon profil », le texte affiché dès `lg` (masqué
              visuellement sous `lg`, où seul le chevron s'affiche), comme
              « Préférences ». */}
          <Link
            to={paths.profile}
            className="-ml-2 inline-flex h-11 items-center gap-1 rounded-lg px-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <ChevronLeft
              aria-hidden
              className="size-6 text-foreground lg:size-5 lg:text-link"
            />
            <span className="max-lg:sr-only">Mon profil</span>
          </Link>
        </div>
        <h1
          ref={titleRef}
          tabIndex={-1}
          className="mt-1 text-[32px] leading-tight outline-none lg:-mt-2 lg:text-4xl lg:leading-tight"
        >
          Comptes liés
        </h1>
        {linkable ? (
          <p className="mt-3 text-muted-foreground lg:max-w-3xl">
            Un compte {linkable} lié vous permet de vous connecter à Kantica
            sans mot de passe.
          </p>
        ) : null}
      </header>

      {data ? (
        data.length > 0 ? (
          <ul className="divide-y rounded-2xl border bg-card lg:max-w-3xl">
            {data.map((account) => (
              <SocialAccountRow
                key={account.provider}
                account={account}
                busy={isLeaving}
                leaving={isLeaving && leavingProvider === account.provider}
                onLink={() =>
                  start(
                    { provider: account.provider, intent: 'link' },
                    // Refus du back (fournisseur retiré, autre compte déjà
                    // lié) : la liste affichée n'était plus à jour.
                    { onError: () => void accounts.refetch() },
                  )
                }
                onUnlink={(opener) => {
                  remember(opener);
                  setUnlinking(account);
                }}
              />
            ))}
          </ul>
        ) : (
          <p className="py-12 text-center text-muted-foreground">
            Aucun compte ne peut être lié pour l'instant.
          </p>
        )
      ) : accounts.isError ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 py-12 text-center"
        >
          <p className="text-destructive">
            Impossible de charger vos comptes liés.
          </p>
          <Button
            variant="outline"
            className="h-12 rounded-xl px-5 text-base font-semibold"
            onClick={() => void accounts.refetch()}
          >
            Réessayer
          </Button>
        </div>
      ) : (
        <p role="status" className="py-12 text-center text-muted-foreground">
          Chargement des comptes liés…
        </p>
      )}

      <UnlinkSocialAccountDialog
        account={unlinking}
        onClose={() => setUnlinking(null)}
        onCloseAutoFocus={onCloseAutoFocus}
      />
    </div>
  );
}
