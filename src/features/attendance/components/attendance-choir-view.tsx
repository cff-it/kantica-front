import { useState } from 'react';

import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';

import type {
  AttendanceExternal,
  AttendanceMember,
  FoundExternal,
} from '../types';
import { filterMembers } from '../utils';
import { AttendanceExternalsSection } from './attendance-externals-section';
import { AttendanceMembersList } from './attendance-members-list';
import { AttendanceSearch } from './attendance-search';
import { AttendanceVoiceGroups } from './attendance-voice-groups';

type AttendanceChoirViewProps = {
  members: AttendanceMember[];
  externals: AttendanceExternal[];
  hostNames: ReadonlyMap<number, string>;
  present: ReadonlySet<number>;
  presentExternals: ReadonlySet<number>;
  disabled: boolean;
  onToggleMember: (memberId: number, checked: boolean) => void;
  onToggleExternal: (externalId: number, checked: boolean) => void;
  onPickExternal: (external: FoundExternal) => string;
};

// Toute la chorale (KAN-12), seule vue d'un événement sans inscriptions :
// deux mises en page, une seule montée (`useMediaQuery`) : liste plate sous
// `lg`, cartes par pupitre dès `lg`. La recherche ne filtre que l'affichage :
// les cases cochées restent dans le formulaire. Puis les externes (KAN-121).
export function AttendanceChoirView({
  members,
  externals,
  hostNames,
  present,
  presentExternals,
  disabled,
  onToggleMember,
  onToggleExternal,
  onPickExternal,
}: AttendanceChoirViewProps) {
  const isDesktop = useMediaQuery(LG_MEDIA_QUERY);
  const [search, setSearch] = useState('');
  const visibleMembers = filterMembers(members, search);
  const listProps = {
    members: visibleMembers,
    present,
    disabled,
    onToggle: onToggleMember,
  };

  return (
    <>
      {members.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">
          Aucun membre actif à pointer.
        </p>
      ) : (
        <>
          <AttendanceSearch value={search} onChange={setSearch} />
          {visibleMembers.length === 0 ? (
            <p role="status" className="py-12 text-center text-muted-foreground">
              Aucun membre ne correspond à « {search.trim()} ».
            </p>
          ) : isDesktop ? (
            <AttendanceVoiceGroups {...listProps} allMembers={members} />
          ) : (
            <AttendanceMembersList {...listProps} />
          )}
        </>
      )}
      <AttendanceExternalsSection
        externals={externals}
        hostNames={hostNames}
        present={presentExternals}
        disabled={disabled}
        onToggle={onToggleExternal}
        onPick={onPickExternal}
      />
    </>
  );
}
