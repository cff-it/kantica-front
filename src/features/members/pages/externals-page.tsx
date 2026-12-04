import { ChevronLeft, Plus } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router';

import { SearchField } from '@/components/common/search-field';
import { Button } from '@/components/ui/button';
import { usePageInRange } from '@/hooks/use-page-in-range';
import { useReturnFocus } from '@/hooks/use-return-focus';
import { paths } from '@/lib/paths';

import { DeleteExternalDialog } from '../components/delete-external-dialog';
import { ExternalFormDialog } from '../components/external-form-dialog';
import { ExternalTypeFilter } from '../components/external-type-filter';
import { ExternalsResults } from '../components/externals-results';
import { getExternalsCountLabel } from '../externals';
import { useExternals } from '../hooks/use-externals';
import { useExternalsFilters } from '../hooks/use-externals-filters';
import type { External } from '../types';

// Fenêtre « Nouvel externe » ou « Modifier l'externe ». À la fermeture, seul
// `open` change : le titre reste celui de l'externe pendant l'animation de
// sortie.
type FormState = {
  open: boolean;
  external?: External;
};

// « Externes » (KAN-115, droit « gérer les membres » ; aucune maquette,
// décisions du cadrage du lot 7), ouvert depuis la liste des membres : la
// famille des membres, les invités et les musiciens, qui n'ont ni compte ni
// pupitre. Liste avec recherche et filtre par type, sur le modèle de la liste
// des membres ; ajout, modification et suppression dans des fenêtres.
export function ExternalsPage() {
  const filters = useExternalsFilters();
  const externals = useExternals(filters.query);
  usePageInRange(
    externals.data?.meta,
    filters.query.page ?? 1,
    filters.setPage,
  );
  const meta = externals.data?.meta;
  // Après une suppression, le focus va à « Ajouter un externe » (le bouton
  // « Supprimer » a disparu avec sa ligne).
  const addRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useReturnFocus(addRef);
  const [form, setForm] = useState<FormState>({ open: false });
  const [deleting, setDeleting] = useState<External | null>(null);

  return (
    <>
      <header className="space-y-2 pb-6">
        <Link
          to={paths.members}
          aria-label="Retour à la liste des membres"
          className="-ml-2 inline-flex h-11 items-center gap-1 rounded-lg px-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ChevronLeft
            aria-hidden
            className="size-6 text-foreground lg:size-5 lg:text-link"
          />
          <span className="hidden lg:inline">Membres</span>
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <h1 className="text-4xl lg:text-5xl">Externes</h1>
            {meta ? (
              <p className="text-lg text-muted-foreground">
                {getExternalsCountLabel(meta.externals_count)}
              </p>
            ) : null}
          </div>
          <Button
            ref={addRef}
            className="h-12 w-full gap-2 rounded-xl px-5 text-base font-semibold sm:w-auto"
            onClick={(event) => {
              returnFocus.remember(event.currentTarget);
              setForm({ open: true });
            }}
          >
            <Plus aria-hidden className="size-5" />
            Ajouter un externe
          </Button>
        </div>
        <p className="max-w-3xl text-lg text-muted-foreground">
          La famille des membres, les invités et les musiciens : ils n'ont ni
          compte ni pupitre.
        </p>
      </header>
      <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <SearchField
          value={filters.search}
          onChange={filters.setSearch}
          placeholder="Rechercher un nom"
          label="Rechercher un externe"
          className="lg:w-80"
        />
        <ExternalTypeFilter
          value={filters.type}
          onChange={filters.setType}
          counts={meta?.type_counts}
        />
      </div>
      <ExternalsResults
        query={externals}
        filtered={filters.filtered}
        onPageChange={filters.setPage}
        onEdit={(external, opener) => {
          returnFocus.remember(opener);
          setForm({ open: true, external });
        }}
        onDelete={(external, opener) => {
          returnFocus.remember(opener);
          setDeleting(external);
        }}
      />

      <ExternalFormDialog
        open={form.open}
        onOpenChange={(open) => {
          if (!open) {
            setForm((current) => ({ ...current, open: false }));
          }
        }}
        external={form.external}
        onCloseAutoFocus={returnFocus.onCloseAutoFocus}
      />
      <DeleteExternalDialog
        external={deleting}
        onClose={() => setDeleting(null)}
        onCloseAutoFocus={returnFocus.onCloseAutoFocus}
      />
    </>
  );
}
