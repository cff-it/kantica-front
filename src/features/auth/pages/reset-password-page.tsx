import { Link2Off } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { AuthHeading } from '@/components/common/auth-heading';
import { AuthPanel } from '@/components/common/auth-panel';
import { paths } from '@/lib/paths';

import { AuthBackLink } from '../components/auth-back-link';
import { AuthMessage } from '../components/auth-message';
import { ResetPasswordForm } from '../components/reset-password-form';

const INCOMPLETE_LINK_MESSAGE =
  "Il manque une partie du lien : ouvrez-le tel qu'il figure dans le mail, ou demandez-en un nouveau.";

// « Nouveau mot de passe » (KAN-85), écran non maquetté, ouvert par le lien du
// mail (`?token=…&mail=…`). Une fois le mot de passe enregistré, retour à la
// connexion, adresse remplie. Un lien incomplet, ou refusé par le back, mène à
// « Demander un nouveau lien ».
export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') ?? '';
  const mail = searchParams.get('mail') ?? '';
  const [linkError, setLinkError] = useState<string | null>(null);

  if (!token || !mail || linkError) {
    return (
      <AuthPanel size="lg">
        <AuthMessage
          icon={<Link2Off className="size-10" />}
          title="Lien non valable"
          actions={
            <>
              <ActionButton asChild className="lg:w-auto">
                <Link to={paths.forgotPassword} state={{ mail }}>
                  Demander un nouveau lien
                </Link>
              </ActionButton>
              <ActionButton
                asChild
                variant="ghost"
                className="text-muted-foreground lg:w-auto"
              >
                <Link to={paths.login} state={{ mail }}>
                  Retour à la connexion
                </Link>
              </ActionButton>
            </>
          }
        >
          <p>{linkError ?? INCOMPLETE_LINK_MESSAGE}</p>
          <p className="text-base">
            Un lien ne sert qu'une fois, pendant une durée limitée.
          </p>
        </AuthMessage>
      </AuthPanel>
    );
  }

  return (
    <AuthPanel>
      <AuthBackLink to={paths.login} label="Retour à la connexion" />
      <AuthHeading
        title="Nouveau mot de passe"
        description={`Choisissez le nouveau mot de passe du compte ${mail}.`}
      />
      <div className="mt-8 flex flex-1 flex-col lg:flex-none">
        <ResetPasswordForm
          mail={mail}
          token={token}
          onDone={(message) => {
            toast.success(message);
            void navigate(paths.login, { replace: true, state: { mail } });
          }}
          onInvalidLink={setLinkError}
        />
      </div>
      <p className="flex min-h-11 flex-wrap items-center justify-center gap-1.5 pt-6 text-muted-foreground">
        <Link to={paths.login} className="font-semibold text-link">
          Retour à la connexion
        </Link>
      </p>
    </AuthPanel>
  );
}
