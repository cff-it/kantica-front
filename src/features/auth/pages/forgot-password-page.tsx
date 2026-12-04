import { MailCheck } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router';

import { ActionButton } from '@/components/common/action-button';
import { AuthHeading } from '@/components/common/auth-heading';
import { AuthPanel } from '@/components/common/auth-panel';
import { paths } from '@/lib/paths';

import { AuthBackLink } from '../components/auth-back-link';
import { AuthMessage } from '../components/auth-message';
import { ForgotPasswordForm } from '../components/forgot-password-form';
import { readStateMail } from '../utils';

// Mot de passe oublié (KAN-85), écran non maquetté : demande du lien, puis
// confirmation neutre. Le back répond de même que l'adresse ait un compte ou
// non : l'écran ne le dit pas non plus. L'adresse saisie sur l'écran de
// connexion arrive par l'état de la navigation.
export function ForgotPasswordPage() {
  const location = useLocation();
  const [mail, setMail] = useState(() => readStateMail(location.state));
  const [sent, setSent] = useState(false);
  const [retyping, setRetyping] = useState(false);

  if (sent) {
    return (
      <AuthPanel size="lg">
        <AuthMessage
          icon={<MailCheck className="size-10" />}
          title="Vérifiez vos mails"
          actions={
            <>
              <ActionButton asChild className="lg:w-auto">
                <Link to={paths.login} state={{ mail }}>
                  Retour à la connexion
                </Link>
              </ActionButton>
              <ActionButton
                type="button"
                variant="ghost"
                onClick={() => {
                  setSent(false);
                  setRetyping(true);
                }}
                className="text-muted-foreground lg:w-auto"
              >
                Saisir une autre adresse
              </ActionButton>
            </>
          }
        >
          <p>
            Si un compte existe pour{' '}
            <span className="font-semibold break-all text-foreground">
              {mail}
            </span>
            , un lien pour choisir un nouveau mot de passe vient d'y être
            envoyé.
          </p>
          <p className="text-base">
            Rien reçu d'ici quelques minutes ? Regardez dans les courriers
            indésirables, ou vérifiez l'adresse.
          </p>
        </AuthMessage>
      </AuthPanel>
    );
  }

  return (
    <AuthPanel>
      <AuthBackLink to={paths.login} label="Retour à la connexion" />
      <AuthHeading
        title="Mot de passe oublié"
        description="Indiquez l'adresse email de votre compte : vous recevrez un lien pour choisir un nouveau mot de passe."
      />
      <div className="mt-8 flex flex-1 flex-col lg:flex-none">
        <ForgotPasswordForm
          defaultMail={mail}
          autoFocus={retyping}
          onSent={(sentTo) => {
            setMail(sentTo);
            setSent(true);
          }}
        />
      </div>
      <p className="flex min-h-11 flex-wrap items-center justify-center gap-1.5 pt-6 text-muted-foreground">
        Vous vous en souvenez ?
        <Link to={paths.login} className="font-semibold text-link">
          Se connecter
        </Link>
      </p>
    </AuthPanel>
  );
}
