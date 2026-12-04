import { getFullName } from '@/lib/names';
import { formatPhone } from '@/lib/phone';
import type { User } from '@/types';

import { getExternalTypeLabel } from '../externals';
import { DetailsCard } from './member-detail-row';

// Externes rattachés à un membre (KAN-115) : sa famille, avec le type et le
// téléphone de chacun, triés par nom comme la liste des externes. Ils se
// gèrent dans « Externes », depuis la liste des membres. Sans `externals`
// dans la réponse (relation non chargée par le back), la carte n'est pas
// affichée.
export function MemberExternalsCard({ member }: { member: User }) {
  if (!member.externals) {
    return null;
  }

  return (
    <DetailsCard title="Externes rattachés">
      {member.externals.length === 0 ? (
        <p className="flex min-h-14 items-center px-5 py-2 text-base text-muted-foreground">
          Aucun externe rattaché.
        </p>
      ) : (
        <ul className="divide-y">
          {member.externals.map((external) => (
            <li
              key={external.id}
              className="flex min-h-14 flex-col justify-center px-5 py-2 text-base"
            >
              <p className="font-semibold wrap-anywhere">
                {getFullName(external)}
              </p>
              <p className="text-muted-foreground">
                {getExternalTypeLabel(external.type)}
                {external.phone ? ` · ${formatPhone(external.phone)}` : null}
              </p>
            </li>
          ))}
        </ul>
      )}
    </DetailsCard>
  );
}
