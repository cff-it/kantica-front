import { RoleGuard } from '@/components/common/role-guard';
import { getFullName } from '@/lib/names';
import { findRole, getHighestRole } from '@/lib/roles';
import { findVoice } from '@/lib/voices';
import type { User } from '@/types';

import { toDisplayDate } from '../record';
import { getMemberName, hasMemberRecord } from '../utils';
import { ChangeRoleDialog } from './change-role-dialog';
import { ChangeVoiceDialog } from './change-voice-dialog';
import { DetailRow, DetailRows, DetailsCard } from './member-detail-row';

// Valeur affichée quand le pupitre ou le rôle n'est pas renseigné.
const EMPTY_VALUE = '-';

type MemberIdentityCardProps = {
  member: User;
};

// Bloc « Identité » de la fiche : nom, prénom, naissance, pupitre et type de
// voix (KAN-116), avec le lien « Changer » qui ouvre la feuille « Attribuer le
// pupitre » (KAN-15), proposé dès que la fiche existe, même incomplète
// (`hasMemberRecord`). Sans fiche, le back répondrait 422 : « Modifier » la
// fait remplir d'abord. Puis le rôle, lisible par qui gère les membres,
// modifiable par l'admin, et les commissions (KAN-114). Comme dans le
// formulaire « Modifier la fiche », sauf le pupitre et le type, qui restent ici
// (ticket KAN-60) au lieu de la carte Chorale.
export function MemberIdentityCard({ member }: MemberIdentityCardProps) {
  const profile = member.profile;
  const name = getMemberName(member);
  const voiceLabel = findVoice(profile?.voice_group)?.label;

  return (
    <DetailsCard title="Identité">
      <DetailRows>
        <DetailRow label="Nom" value={name.last_name} />
        <DetailRow label="Prénom" value={name.first_name} />
        <DetailRow
          label="Date de naissance"
          value={toDisplayDate(profile?.birth_date)}
        />
        <DetailRow label="Lieu de naissance" value={profile?.birth_place} />
        <DetailRow label="Pupitre">
          {voiceLabel ?? EMPTY_VALUE}
          {hasMemberRecord(member) ? (
            <ChangeVoiceDialog member={member} fullName={getFullName(name)} />
          ) : null}
        </DetailRow>
        {/* Type de voix dans le pupitre (KAN-116), changé par « Changer »
            avec le pupitre. */}
        <DetailRow label="Type de voix" value={profile?.voice} />
        {/* Rôle (KAN-63) : visible par qui gère les membres, modifiable par
            l'admin seulement (« Changer » masqué sinon, refusé par le back). */}
        <DetailRow label="Rôle">
          {findRole(getHighestRole(member))?.label ?? EMPTY_VALUE}
          <RoleGuard roles={['admin']}>
            <ChangeRoleDialog member={member} fullName={getFullName(name)} />
          </RoleGuard>
        </DetailRow>
        {/* Commissions (KAN-114), par nom : elles se choisissent dans
            « Commissions et droits » (admin). */}
        <DetailRow
          label="Commissions"
          value={member.commissions?.map(({ name }) => name).join(', ')}
        />
      </DetailRows>
    </DetailsCard>
  );
}
