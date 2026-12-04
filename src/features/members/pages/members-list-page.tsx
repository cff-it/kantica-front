import { PageHeader } from '@/components/common/page-header';
import { SearchField } from '@/components/common/search-field';
import { usePageInRange } from '@/hooks/use-page-in-range';

import { AddMemberLink } from '../components/add-member-link';
import { ExportMembersDialog } from '../components/export-members-dialog';
import { ImportMembersLink } from '../components/import-members-link';
import { MemberCommissionsLink } from '../components/member-commissions-link';
import { MemberExternalsLink } from '../components/member-externals-link';
import { MemberRolesLink } from '../components/member-roles-link';
import { MemberVoiceTypesLink } from '../components/member-voice-types-link';
import { MembersResults } from '../components/members-results';
import { VoiceFilter } from '../components/voice-filter';
import { useMembers } from '../hooks/use-members';
import { useMembersFilters } from '../hooks/use-members-filters';
import { getExportCount, getRegisteredLabel } from '../utils';

// Liste des membres (droit « gérer les membres », KAN-114), maquette
// 05-Liste-membres. L'export reprend le filtre de pupitre actif, mais pas la
// recherche (le back n'exporte que par pupitre). « Externes » (KAN-115) : pour
// tous ceux qui voient la liste. « Gestion des rôles », « Commissions et
// droits » et « Types de voix » (KAN-116) : admin seulement. Dès `sm`, les
// boutons passent à la ligne : les sept de l'admin ne tiennent pas sur une
// rangée, même à 1440 px.
export function MembersListPage() {
  const filters = useMembersFilters();
  const members = useMembers(filters.query);
  usePageInRange(members.data?.meta, filters.query.page ?? 1, filters.setPage);
  const meta = members.data?.meta;

  return (
    <>
      <PageHeader
        title="Membres"
        description={meta ? getRegisteredLabel(meta.registered_count) : undefined}
        actions={
          <div className="grid w-full grid-cols-2 gap-3 sm:flex sm:w-auto sm:flex-wrap">
            <AddMemberLink className="col-span-2 sm:col-span-1" />
            <ImportMembersLink />
            <ExportMembersDialog
              count={getExportCount(meta, filters.voice)}
              voice={filters.voice}
            />
            <MemberExternalsLink className="col-span-2 sm:col-span-1" />
            <MemberRolesLink className="col-span-2 sm:col-span-1" />
            <MemberCommissionsLink className="col-span-2 sm:col-span-1" />
            <MemberVoiceTypesLink className="col-span-2 sm:col-span-1" />
          </div>
        }
      />
      <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <SearchField
          value={filters.search}
          onChange={filters.setSearch}
          placeholder="Rechercher un nom"
          label="Rechercher un nom"
          className="lg:w-80"
        />
        <VoiceFilter
          value={filters.voice}
          onChange={filters.setVoice}
          counts={meta?.voice_counts}
        />
      </div>
      <MembersResults
        query={members}
        filtered={filters.filtered}
        onPageChange={filters.setPage}
      />
    </>
  );
}
