import { Fragment } from 'react';

import { getFullName } from '@/lib/names';

import type { AttendanceMember, FoundExternal } from '../types';
import type { SubscribersTable } from '../utils';
import { AttendanceExternalRow } from './attendance-external-row';
import { AttendanceListSection } from './attendance-list-section';
import { AttendancePersonSearch } from './attendance-person-search';
import { AttendanceRow } from './attendance-row';

type AttendanceSubscribersViewProps = {
  table: SubscribersTable;
  // Tous les membres de la saisie, proposés par la recherche.
  members: AttendanceMember[];
  hostNames: ReadonlyMap<number, string>;
  present: ReadonlySet<number>;
  presentExternals: ReadonlySet<number>;
  disabled: boolean;
  onToggleMember: (memberId: number, checked: boolean) => void;
  onToggleExternal: (externalId: number, checked: boolean) => void;
  onPickMember: (member: AttendanceMember) => string;
  onPickExternal: (external: FoundExternal) => string;
};

// « 8 / 15 présents » d'une section.
function PresentCount({ present, total }: { present: number; total: number }) {
  return (
    <p className="text-base text-muted-foreground tabular-nums">
      {`${present} / ${total} présents`}
    </p>
  );
}

// Tableau des inscrits (KAN-121), vue par défaut d'un événement qui prend des
// inscriptions : la recherche, pour cocher un inscrit ou ajouter une personne
// venue sans inscription (membre ou externe) ; « Inscrits », chacun suivi des
// externes qu'il invite, en retrait ; « Sans inscription », les membres et
// externes présents ou ajoutés. Une seule mise en page, une colonne bornée dès
// `lg`.
export function AttendanceSubscribersView({
  table,
  members,
  hostNames,
  present,
  presentExternals,
  disabled,
  onToggleMember,
  onToggleExternal,
  onPickMember,
  onPickExternal,
}: AttendanceSubscribersViewProps) {
  const { subscribers, otherMembers, otherExternals } = table;
  const guests = subscribers.flatMap((entry) => entry.guests);
  const subscribedPresent =
    subscribers.filter(({ member }) => present.has(member.id)).length +
    guests.filter((guest) => presentExternals.has(guest.id)).length;
  const othersPresent =
    otherMembers.filter((member) => present.has(member.id)).length +
    otherExternals.filter((external) => presentExternals.has(external.id))
      .length;
  const othersCount = otherMembers.length + otherExternals.length;

  return (
    <div className="space-y-6 lg:max-w-3xl lg:space-y-8">
      <AttendancePersonSearch
        label="Cocher ou ajouter une personne"
        placeholder="Nom, prénom ou surnom"
        members={members}
        presentMemberIds={present}
        presentExternalIds={presentExternals}
        disabled={disabled}
        onPickMember={onPickMember}
        onPickExternal={onPickExternal}
      />
      <AttendanceListSection
        title="Inscrits"
        aside={
          subscribers.length > 0 ? (
            <PresentCount
              present={subscribedPresent}
              total={subscribers.length + guests.length}
            />
          ) : null
        }
        isEmpty={subscribers.length === 0}
        empty="Aucun inscrit pour l'instant : cherchez une personne pour la cocher présente."
      >
        {subscribers.map(({ member, guests: memberGuests }) => (
          <Fragment key={member.id}>
            <li>
              <AttendanceRow
                member={member}
                checked={present.has(member.id)}
                disabled={disabled}
                showVoice
                onChange={(checked) => onToggleMember(member.id, checked)}
              />
            </li>
            {memberGuests.map((guest) => (
              <li key={`e${guest.id}`}>
                <AttendanceExternalRow
                  external={guest}
                  hostName={getFullName(member) || null}
                  checked={presentExternals.has(guest.id)}
                  disabled={disabled}
                  indented
                  onChange={(checked) => onToggleExternal(guest.id, checked)}
                />
              </li>
            ))}
          </Fragment>
        ))}
      </AttendanceListSection>
      {othersCount > 0 ? (
        <AttendanceListSection
          title="Sans inscription"
          aside={<PresentCount present={othersPresent} total={othersCount} />}
          isEmpty={false}
          empty={null}
        >
          {otherMembers.map((member) => (
            <li key={`m${member.id}`}>
              <AttendanceRow
                member={member}
                checked={present.has(member.id)}
                disabled={disabled}
                showVoice
                onChange={(checked) => onToggleMember(member.id, checked)}
              />
            </li>
          ))}
          {otherExternals.map((external) => (
            <li key={`e${external.id}`}>
              <AttendanceExternalRow
                external={external}
                hostName={
                  external.guest_of === null
                    ? null
                    : (hostNames.get(external.guest_of) ?? null)
                }
                checked={presentExternals.has(external.id)}
                disabled={disabled}
                onChange={(checked) => onToggleExternal(external.id, checked)}
              />
            </li>
          ))}
        </AttendanceListSection>
      ) : null}
    </div>
  );
}
