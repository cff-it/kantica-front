import { useId } from 'react';

import { PageHeader } from '@/components/common/page-header';
import { RoleGuard } from '@/components/common/role-guard';

import { AttendanceEntryLink } from '../components/attendance-entry-link';

// « Présences et Classements » (onglet Classements, `/rankings`). Pour l'instant :
// l'entrée vers la saisie des présences (KAN-12, secrétaire et admin). Les
// classements arrivent avec un lot ultérieur : pas d'interface inventée en
// attendant, comme pour les autres écrans « Bientôt ».
export function AttendanceRankingsPage() {
  // Identifiant sans espaces : `aria-labelledby` découpe sa valeur dessus.
  const presenceTitleId = useId();

  return (
    <>
      <PageHeader
        title="Présences et Classements"
        description="Les classements seront disponibles dans un prochain lot."
      />
      <RoleGuard roles={['admin', 'secretaire']}>
        <section
          aria-labelledby={presenceTitleId}
          className="max-w-xl space-y-3"
        >
          <h2
            id={presenceTitleId}
            className="px-2 font-sans text-sm font-bold tracking-widest text-muted-foreground uppercase"
          >
            Présences
          </h2>
          <AttendanceEntryLink />
        </section>
      </RoleGuard>
    </>
  );
}
