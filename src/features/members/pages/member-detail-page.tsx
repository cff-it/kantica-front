import { useParams } from 'react-router';

import { parseUuid } from '@/lib/uuid';

import { MemberDetail } from '../components/member-detail';
import { MemberLoader } from '../components/member-loader';
import { MemberNotFound } from '../components/member-not-found';

// Fiche membre (droit « gérer les membres »), maquettes 06-Fiche-membre.
// `key` repart d'un état neuf quand on passe d'un membre à un autre.
export function MemberDetailPage() {
  // UUID du membre (KAN-113) : un ancien numéro ne mène qu'à « Membre
  // introuvable », sans appel au back.
  const memberUuid = parseUuid(useParams().uuid);

  if (memberUuid === null) {
    return <MemberNotFound />;
  }

  return (
    <MemberLoader key={memberUuid} uuid={memberUuid}>
      {(member) => <MemberDetail member={member} />}
    </MemberLoader>
  );
}
