import { TimerOff } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { AuthHeading } from '@/components/common/auth-heading';
import { AuthPanel } from '@/components/common/auth-panel';
import { Button } from '@/components/ui/button';
import { paths } from '@/lib/paths';

import { useLinkSocialAccount } from '../hooks/use-link-social-account';
import { useRegisterWithSocialAccount } from '../hooks/use-register-with-social-account';
import { useStartSocialRequest } from '../hooks/use-start-social-request';
import {
  getSocialErrorCode,
  getSocialFailureMessage,
  SOCIAL_PROVIDER_LABELS,
} from '../social';
import type { SocialLinkInput, SocialLoginConfirmation } from '../types';
import { AuthBackLink } from './auth-back-link';
import { SocialIdentityCard } from './social-identity-card';
import { SocialLinkForm } from './social-link-form';
import { SocialReturnMessage } from './social-return-message';

type SocialConfirmationProps = {
  confirmation: SocialLoginConfirmation;
  // Écran demandé avant la connexion, où entrer une fois le compte lié.
  returnTo: string | null;
};

// `choice` : ce que la réponse du back propose (créer le compte, le lier d'un
// appui, autoriser son adresse) ; `password` : lier un compte existant par son
// adresse et son mot de passe.
type View = 'choice' | 'password';

const REGISTER_FAILURE =
  'Impossible de créer le compte. Réessayez dans un instant.';
const LINK_FAILURE = 'Impossible de lier le compte. Réessayez dans un instant.';

// Confirmation demandée au retour de Google ou de Facebook quand aucun compte
// Kantica n'est encore lié à l'identité reconnue (KAN-2). Rien n'a été créé ni
// lié : la personne choisit, le compte reconnu sous les yeux.
// - aucun compte ne porte l'adresse : créer son compte (en attente de
//   validation, comme une inscription), ou lier un compte qu'elle a sous une
//   autre adresse ;
// - un compte la porte et le fournisseur fait foi pour elle : le lier d'un
//   appui ;
// - un compte la porte, sans que le fournisseur fasse foi : son mot de passe ;
// - le fournisseur n'a pas donné d'adresse : l'autoriser, ou lier un compte
//   existant.
// Le ticket qui désigne l'identité côté back reste en mémoire : la page
// rechargée, la connexion se recommence.
export function SocialConfirmation({
  confirmation,
  returnTo,
}: SocialConfirmationProps) {
  const navigate = useNavigate();
  const { ticket, provider, identity } = confirmation;
  const label = SOCIAL_PROVIDER_LABELS[provider];
  // Ce que la réponse du back annonçait, corrigé ensuite par ses refus : la
  // réponse date du retour du fournisseur, et l'écran ne propose jamais un
  // choix que le back vient de refuser.
  // Un compte Kantica porte l'adresse reconnue (créé entre-temps :
  // `SOCIAL_EMAIL_TAKEN`) : il se lie, il ne se crée plus.
  const [accountExists, setAccountExists] = useState(
    confirmation.account_exists,
  );
  // Ce compte ne se lie qu'avec son mot de passe : le fournisseur ne fait pas
  // foi pour son adresse (`SOCIAL_PASSWORD_REQUIRED`).
  const [passwordRequired, setPasswordRequired] = useState(
    confirmation.account_exists && !confirmation.link_without_password,
  );
  const canRegister = confirmation.can_register && !accountExists;
  // Seul le mot de passe lie ce compte : il n'y a pas d'autre choix à montrer.
  const passwordOnly = accountExists && passwordRequired;
  const [view, setView] = useState<View>(passwordOnly ? 'password' : 'choice');
  // Refus du back qui laisse la demande valable, montré au-dessus des actions.
  const [notice, setNotice] = useState<string | null>(null);
  // Demande qui ne vaut plus (expirée, trop de mots de passe faux).
  const [endMessage, setEndMessage] = useState<string | null>(null);
  const register = useRegisterWithSocialAccount();
  const link = useLinkSocialAccount();
  const { start, isLeaving } = useStartSocialRequest();
  // Une mutation réussie garde les boutons en attente : l'écran suivant
  // s'ouvre aussitôt.
  const registering = register.isPending || register.isSuccess;
  const linking = link.isPending || link.isSuccess;
  const busy = registering || linking || isLeaving;

  const showView = (next: View) => {
    setNotice(null);
    setView(next);
  };

  const showRefusal = (error: unknown, fallback: string) => {
    const code = getSocialErrorCode(error);
    const message = getSocialFailureMessage(error, '');

    if (message === '') {
      toast.error(fallback);
    } else if (code === 'SOCIAL_TICKET_INVALID') {
      setEndMessage(message);
    } else {
      setNotice(message);

      if (code === 'SOCIAL_EMAIL_TAKEN') {
        // Un compte porte finalement l'adresse : l'écran propose de le lier,
        // d'un appui. Le ticket vaut toujours, et le back dira s'il faut le
        // mot de passe du compte.
        setAccountExists(true);
        setView('choice');
      } else if (code === 'SOCIAL_PASSWORD_REQUIRED') {
        // Il ne reste que la liaison par mot de passe.
        setAccountExists(true);
        setPasswordRequired(true);
        setView('password');
      }
    }
  };

  // Le compte est lu (`openSession`) : les guards de l'écran d'arrivée
  // envoient un compte en attente vers sa fiche à remplir.
  const enter = (to: string) => void navigate(to, { replace: true });

  const createAccount = () => {
    setNotice(null);
    register.mutate(ticket, {
      onSuccess: () => enter(paths.home),
      onError: (error) => showRefusal(error, REGISTER_FAILURE),
    });
  };

  const linkAccount = (
    input: SocialLinkInput,
    showFieldErrors?: (error: unknown) => boolean,
  ) => {
    setNotice(null);
    link.mutate(input, {
      onSuccess: () => enter(returnTo ?? paths.home),
      onError: (error) => {
        if (!showFieldErrors?.(error)) {
          showRefusal(error, LINK_FAILURE);
        }
      },
    });
  };

  if (endMessage) {
    return (
      <SocialReturnMessage
        icon={<TimerOff className="size-10" />}
        title="Connexion interrompue"
        intent="login"
      >
        <p>{endMessage}</p>
      </SocialReturnMessage>
    );
  }

  const alert = notice ? (
    <p role="alert" className="mt-6 text-destructive">
      {notice}
    </p>
  ) : null;
  const backToLogin = (
    <Link to={paths.login} className="font-semibold text-link">
      Retour à la connexion
    </Link>
  );

  if (view === 'password') {
    return (
      <AuthPanel>
        <AuthBackLink to={paths.login} label="Retour à la connexion" />
        <AuthHeading
          key="password"
          focusOnMount
          title={`Lier votre compte ${label}`}
          description={
            accountExists
              ? `Un compte Kantica existe déjà avec l'adresse de ce compte ${label}. Pour les lier, saisissez son mot de passe.`
              : `Saisissez l'adresse et le mot de passe de votre compte Kantica : votre compte ${label} y sera lié.`
          }
        />
        <div className="mt-6">
          <SocialIdentityCard provider={provider} identity={identity} />
        </div>
        {alert}
        <div className="mt-8 flex flex-1 flex-col lg:flex-none">
          <SocialLinkForm
            defaultMail={accountExists ? (identity.email ?? '') : ''}
            pending={linking}
            onSubmit={({ mail, password }, showFieldErrors) =>
              linkAccount({ ticket, mail, password }, showFieldErrors)
            }
          />
        </div>
        <p className="pt-6 text-muted-foreground">
          Votre compte Kantica n'a pas de mot de passe ? Connectez-vous comme
          d'habitude, puis liez votre compte {label} depuis « Comptes liés »,
          dans votre profil.
        </p>
        <p className="flex min-h-11 flex-wrap items-center justify-center gap-1.5 pt-4 text-muted-foreground">
          {passwordOnly ? (
            backToLogin
          ) : (
            <Button
              type="button"
              variant="ghost"
              disabled={busy}
              onClick={() => showView('choice')}
              className="h-11 rounded-xl px-3 text-base font-semibold text-link hover:text-link"
            >
              Retour
            </Button>
          )}
        </p>
      </AuthPanel>
    );
  }

  const haveAccount = (
    <ActionButton
      type="button"
      variant="ghost"
      disabled={busy}
      onClick={() => showView('password')}
      className="text-link hover:text-link"
    >
      J'ai déjà un compte Kantica
    </ActionButton>
  );

  return (
    <AuthPanel>
      <AuthBackLink to={paths.login} label="Retour à la connexion" />
      {canRegister ? (
        <AuthHeading
          key="register"
          focusOnMount
          title="Créer votre compte ?"
          description={`Aucun compte Kantica n'existe encore pour ce compte ${label}.`}
        />
      ) : accountExists ? (
        <AuthHeading
          key="link"
          focusOnMount
          title={`Lier votre compte ${label} ?`}
          description={`Un compte Kantica existe déjà avec l'adresse de ce compte ${label}.`}
        />
      ) : (
        <AuthHeading
          key="email"
          focusOnMount
          title="Adresse email manquante"
          description={`${label} ne nous a pas donné votre adresse email : elle est nécessaire pour créer un compte.`}
        />
      )}
      <div className="mt-6">
        <SocialIdentityCard provider={provider} identity={identity} />
      </div>
      <p className="mt-6 text-muted-foreground">
        {canRegister
          ? 'Votre compte sera créé avec cette adresse. Vous remplirez ensuite votre fiche de choriste, puis le bureau validera votre inscription.'
          : accountExists
            ? `Une fois liés, vous pourrez vous connecter à Kantica avec ${label}.`
            : `Autorisez ${label} à nous la donner, ou liez ce compte ${label} à un compte Kantica que vous avez déjà.`}
      </p>
      {alert}
      <div className="mt-auto flex flex-col gap-3 pt-10 lg:mt-8 lg:pt-0">
        {canRegister ? (
          <>
            <ActionButton
              type="button"
              loading={registering}
              disabled={busy}
              onClick={createAccount}
            >
              Créer mon compte
            </ActionButton>
            {haveAccount}
          </>
        ) : accountExists ? (
          <ActionButton
            type="button"
            loading={linking}
            disabled={busy}
            onClick={() => linkAccount({ ticket })}
          >
            Lier et me connecter
          </ActionButton>
        ) : (
          <>
            <ActionButton
              type="button"
              loading={isLeaving}
              disabled={busy}
              onClick={() =>
                start({ provider, intent: 'login', rerequest: true, returnTo })
              }
            >
              {provider === 'facebook'
                ? 'Autoriser mon adresse email'
                : `Réessayer avec ${label}`}
            </ActionButton>
            {haveAccount}
          </>
        )}
      </div>
      <p className="flex min-h-11 flex-wrap items-center justify-center gap-1.5 pt-6 text-muted-foreground">
        {backToLogin}
      </p>
    </AuthPanel>
  );
}
