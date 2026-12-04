import { useParams } from 'react-router';

import { parseUuid } from '@/lib/uuid';

import { MemberEdit } from '../components/member-edit';
import { MemberLoader } from '../components/member-loader';
import { MemberNotFound } from '../components/member-not-found';

// « Modifier la fiche » d'un membre (droit « gérer les membres »). `key`
// repart d'un formulaire neuf quand on passe d'un membre à un autre.
export function MemberEditPage() {
  // UUID du membre (KAN-113) : un ancien numéro ne mène qu'à « Membre
  // introuvable », sans appel au back.
  const memberUuid = parseUuid(useParams().uuid);

  if (memberUuid === null) {
    return <MemberNotFound />;
  }

  return (
    <MemberLoader key={memberUuid} uuid={memberUuid}>
      {(member) => <MemberEdit member={member} />}
    </MemberLoader>
  );
}
