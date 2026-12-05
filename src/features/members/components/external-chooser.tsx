import { Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { ListPagination } from '@/components/common/list-pagination';
import { SearchField } from '@/components/common/search-field';
import { Button } from '@/components/ui/button';
import { useDebounce } from '@/hooks/use-debounce';
import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';
import { isPageOutOfRange, usePageInRange } from '@/hooks/use-page-in-range';
import { isForbiddenError } from '@/lib/api-errors';
import { getFullName } from '@/lib/names';
import { cn } from '@/lib/utils';

import { getExternalTypeLabel } from '../externals';
import { useExternals } from '../hooks/use-externals';
import type { ChosenExternal } from '../types';

type ExternalChooserProps = {
  // Nom du groupe pour les lecteurs d'écran (« Choisir un invité »).
  label: string;
  // Externes déjà choisis : marqués, et non proposés une seconde fois.
  chosenIds: number[];
  onPick: (external: ChosenExternal) => void;
  // Retour au formulaire sans rien changer.
  onCancel: () => void;
};

// Choix d'un externe dans la fenêtre d'un formulaire, à la place de celui-ci,
// sur le modèle de `MemberChooser` : invités d'une inscription (KAN-119). La
// liste des externes (`GET /api/externals`, ouverte à tout membre depuis
// KAN-119, sans téléphone ni rattachement), sa recherche et sa pagination ;
// toucher un externe le choisit et revient au formulaire. Le focus va à la
// recherche dès `lg`, au groupe lui-même sur un téléphone (le clavier
// couvrirait la liste).
export function ExternalChooser({
  label,
  chosenIds,
  onPick,
  onCancel,
}: ExternalChooserProps) {
  const isDesktop = useMediaQuery(LG_MEDIA_QUERY);
  const groupRef = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const query = useDebounce(search.trim(), 300);
  // Nouvelle recherche : retour en page 1, pendant le rendu (même motif que
  // `MemberChooser`).
  const [pageQuery, setPageQuery] = useState(query);

  if (pageQuery !== query) {
    setPageQuery(query);
    setPage(1);
  }

  const externals = useExternals({
    search: query || undefined,
    page: pageQuery === query ? page : 1,
  });
  usePageInRange(externals.data?.meta, page, setPage);

  useEffect(() => {
    if (!isDesktop) {
      groupRef.current?.focus({ preventScroll: true });
    }
    // Une seule fois, à l'affichage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const list = externals.data?.data ?? [];
  const loading =
    externals.isPending ||
    (externals.data !== undefined &&
      list.length === 0 &&
      isPageOutOfRange(externals.data.meta));

  return (
    <div
      ref={groupRef}
      role="group"
      aria-label={label}
      tabIndex={-1}
      className="flex min-h-0 flex-1 flex-col gap-3 outline-none"
    >
      <SearchField
        value={search}
        onChange={setSearch}
        placeholder="Nom ou prénom"
        label="Rechercher un externe"
        autoFocus={isDesktop}
        inDialog
      />
      <div className="-mx-2 min-h-0 flex-1 overflow-y-auto px-2">
        {loading ? (
          <p role="status" className="py-8 text-center text-muted-foreground">
            Chargement des externes…
          </p>
        ) : externals.isError ? (
          <div
            role="alert"
            className="flex flex-col items-center gap-3 py-8 text-center"
          >
            <p className="text-destructive">
              {isForbiddenError(externals.error)
                ? "Vous n'avez pas le droit de voir les externes."
                : 'Impossible de charger les externes.'}
            </p>
            {isForbiddenError(externals.error) ? null : (
              <Button
                variant="outline"
                className="h-11 rounded-xl px-5 text-base font-semibold"
                onClick={() => void externals.refetch()}
              >
                Réessayer
              </Button>
            )}
          </div>
        ) : list.length === 0 ? (
          <p className="py-8 text-center text-muted-foreground">
            {query
              ? 'Aucun externe ne correspond à votre recherche.'
              : 'Aucun externe pour le moment.'}
          </p>
        ) : (
          <>
            <ul
              aria-busy={externals.isPlaceholderData || undefined}
              className={cn(
                'divide-y transition-opacity',
                externals.isPlaceholderData && 'opacity-60',
              )}
            >
              {list.map((external) => {
                const chosen = chosenIds.includes(external.id);

                return (
                  <li key={external.id}>
                    <button
                      type="button"
                      disabled={chosen}
                      onClick={() =>
                        onPick({
                          id: external.id,
                          last_name: external.last_name,
                          first_name: external.first_name,
                          type: external.type,
                        })
                      }
                      className={cn(
                        'flex min-h-14 w-full items-center gap-3 rounded-lg px-2 py-2 text-left',
                        'outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50',
                        'disabled:cursor-default disabled:hover:bg-transparent',
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block text-lg wrap-anywhere">
                          {getFullName(external)}
                        </span>
                        <span className="block text-base text-muted-foreground">
                          {getExternalTypeLabel(external.type)}
                        </span>
                      </span>
                      {chosen ? (
                        <>
                          <Check
                            aria-hidden
                            className="size-5 shrink-0 text-primary"
                            strokeWidth={3}
                          />
                          <span className="sr-only">, déjà choisi</span>
                        </>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
            {externals.data ? (
              <ListPagination
                page={externals.data.meta.current_page}
                lastPage={externals.data.meta.last_page}
                onPageChange={setPage}
              />
            ) : null}
          </>
        )}
      </div>
      <div className="flex pt-1 md:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="h-12 w-full rounded-xl px-5 text-base font-semibold md:w-auto"
        >
          Retour
        </Button>
      </div>
    </div>
  );
}
