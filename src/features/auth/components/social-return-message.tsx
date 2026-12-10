import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { ActionButton } from '@/components/common/action-button';
import { AuthPanel } from '@/components/common/auth-panel';
import { paths } from '@/lib/paths';

import type { SocialIntent } from '../types';
import { AuthMessage } from './auth-message';

type SocialReturnMessageProps = {
  icon: ReactNode;
  title: string;
  // Ce que la personne faisait, quand on le sait : une liaison ramène à
  // « Comptes liés », le reste à la connexion.
  intent: SocialIntent | null;
  // Une session est déjà ouverte sur l'appareil : hors liaison, la personne
  // n'a rien à recommencer, le bouton la ramène dans l'application.
  sessionOpen?: boolean;
  children: ReactNode;
};

// Message plein écran au retour de Google ou de Facebook (KAN-2) : demande
// annulée, expirée ou refusée. Un seul bouton, vers l'écran d'où la personne
// peut recommencer, ou continuer.
export function SocialReturnMessage({
  icon,
  title,
  intent,
  sessionOpen = false,
  children,
}: SocialReturnMessageProps) {
  const linking = intent === 'link';

  return (
    <AuthPanel size="lg">
      <AuthMessage
        icon={icon}
        title={title}
        actions={
          <ActionButton asChild className="lg:w-auto">
            {linking ? (
              <Link to={paths.linkedAccounts}>Retour aux comptes liés</Link>
            ) : sessionOpen ? (
              // Les guards choisissent l'écran : accueil, ou parcours d'un
              // compte en attente.
              <Link to={paths.home}>Continuer</Link>
            ) : (
              <Link to={paths.login}>Retour à la connexion</Link>
            )}
          </ActionButton>
        }
      >
        {children}
      </AuthMessage>
    </AuthPanel>
  );
}
