import { ThemeSwitch } from '@/components/common/theme-switch';
import {
  LogoutButton,
  useCurrentUser,
  useLinkedAccountsSummary,
} from '@/features/auth';
import { paths } from '@/lib/paths';

import { ProfileIdentityCard } from '../components/profile-identity-card';
import {
  ProfileControlRow,
  ProfileLinkRow,
  ProfileSection,
} from '../components/profile-section';

// « Mon profil » (maquettes 06-Administration-et-navigation/03-Profil).
// « Mon historique de présence » ouvre l'historique (KAN-22) ; « Événements »
// ouvre « Répétitions et événements » (KAN-118) ; « Mes cotisations » (KAN-120)
// remplace la ligne « Paiements » de la maquette ; « Documentation » n'a pas
// d'onglet sur mobile, c'est là qu'elle s'ouvre. Réglages : « Modifier ma
// fiche » (fiche de choriste, retour au Profil) et « Préférences » (KAN-103),
// « Comptes liés » (KAN-2, quand le back propose Google ou Facebook, ou que le
// compte en a un de lié), puis « Mode sombre ». « Gestion des rôles », fonction
// d'admin, est dans Membres et non dans Réglages comme sur la maquette ;
// « Saisir les présences » est l'onglet « À saisir » de « Répétitions et
// événements », et non une ligne de Présence.
// « Se déconnecter » : en haut à droite dès `lg`, en bas de l'écran en dessous.
export function ProfilePage() {
  const { data: user } = useCurrentUser();
  const linkedAccountsSummary = useLinkedAccountsSummary();

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-6 lg:space-y-8">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-4xl lg:text-5xl">Mon profil</h1>
        <div className="hidden lg:block">
          <LogoutButton />
        </div>
      </header>

      <ProfileIdentityCard user={user} />

      <div className="grid gap-6 lg:grid-cols-3 lg:items-start lg:gap-8">
        <ProfileSection title="Présence">
          <ProfileLinkRow
            label="Mon historique de présence"
            to={paths.attendanceHistory}
          />
        </ProfileSection>
        <ProfileSection title="Vie de la chorale">
          <ProfileLinkRow
            label="Événements"
            description="Répétitions, messes, concerts"
            to={paths.events}
          />
          <ProfileLinkRow
            label="Mes cotisations"
            description="Cotisations des événements, reste à payer"
            to={paths.myDues}
          />
          <ProfileLinkRow
            label="Documentation"
            description="Statuts, règlement, informations pratiques"
            to={paths.documents}
          />
        </ProfileSection>
        <ProfileSection title="Réglages">
          <ProfileLinkRow
            label="Modifier ma fiche"
            description="Coordonnées, paroisse, contact d'urgence"
            to={paths.profileEdit}
            state={{ from: paths.profile }}
          />
          <ProfileLinkRow
            label="Préférences"
            description="Liste du répertoire, thème, taille du texte"
            to={paths.preferences}
          />
          {linkedAccountsSummary ? (
            <ProfileLinkRow
              label="Comptes liés"
              description={linkedAccountsSummary}
              to={paths.linkedAccounts}
            />
          ) : null}
          <ProfileControlRow label="Mode sombre" labelId="profile-dark-mode">
            <ThemeSwitch labelId="profile-dark-mode" />
          </ProfileControlRow>
        </ProfileSection>
      </div>

      <div className="lg:hidden">
        <LogoutButton />
      </div>
    </div>
  );
}
