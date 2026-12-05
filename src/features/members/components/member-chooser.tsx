import { Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { ListPagination } from '@/components/common/list-pagination';
import { SearchField } from '@/components/common/search-field';
import { Button } from '@/components/ui/button';
import { useDebounce } from '@/hooks/use-debounce';
import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';
import { isPageOutOfRange, usePageInRange } from '@/hooks/use-page-in-range';
import { cn } from '@/lib/utils';

import { useMembers } from '../hooks/use-members';
import type { CommissionMember } from '../types';

type MemberChooserProps = {
  // Nom du groupe pour les lecteurs d'écran (« Choisir le membre de
  // rattachement », « Choisir le responsable »).
  label: string;
  // Membre actuel, marqué dans la liste ; null sans membre.
  selectedId: number | null;
  onPick: (member: CommissionMember) => void;
  // Retour au formulaire sans rien changer.
  onCancel: () => void;
};

// Choix d'un membre dans la fenêtre d'un formulaire, à la place de celui-ci :
// membre de rattachement d'un externe (KAN-115), responsable d'un événement
// (KAN-117). La liste des membres (`GET /api/members`), sa recherche et sa
// pagination ; toucher un membre le choisit et revient au formulaire. Un seul
// membre, à la différence de `MembersPicker` (cases à cocher). Monté à chaque
// ouverture : il repart de la liste complète. Le focus va à la recherche dès
// `lg`, au groupe lui-même sur un téléphone (le clavier couvrirait la liste).
export function MemberChooser({
  label,
  selectedId,
  onPick,
  onCancel,
}: MemberChooserProps) {
  const isDesktop = useMediaQuery(LG_MEDIA_QUERY);
  const groupRef = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const query = useDebounce(search.trim(), 300);
  // Nouvelle recherche : retour en page 1, pendant le rendu (même motif que
  // `useMembersFilters`).
  const [pageQuery, setPageQuery] = useState(query);

  if (pageQuery !== query) {
    setPageQuery(query);
    setPage(1);
  }

  const members = useMembers({
    search: query || undefined,
    page: pageQuery === query ? page : 1,
  });
  usePageInRange(members.data?.meta, page, setPage);

  useEffect(() => {
    if (!isDesktop) {
      groupRef.current?.focus({ preventScroll: true });
    }
    // Une seule fois, à l'affichage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const list = members.data?.data ?? [];
  const loading =
    members.isPending ||
    (members.data !== undefined &&
      list.length === 0 &&
      isPageOutOfRange(members.data.meta));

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
        label="Rechercher un membre"
        autoFocus={isDesktop}
        inDialog
      />
      <div className="-mx-2 min-h-0 flex-1 overflow-y-auto px-2">
        {loading ? (
          <p role="status" className="py-8 text-center text-muted-foreground">
            Chargement des membres…
          </p>
        ) : members.isError ? (
          <div
            role="alert"
            className="flex flex-col items-center gap-3 py-8 text-center"
          >
            <p className="text-destructive">
              Impossible de charger les membres.
            </p>
            <Button
              variant="outline"
              className="h-11 rounded-xl px-5 text-base font-semibold"
              onClick={() => void members.refetch()}
            >
              Réessayer
            </Button>
          </div>
        ) : list.length === 0 ? (
          <p className="py-8 text-center text-muted-foreground">
            {query
              ? 'Aucun membre ne correspond à votre recherche.'
              : 'Aucun membre pour le moment.'}
          </p>
        ) : (
          <>
            <ul
              aria-busy={members.isPlaceholderData || undefined}
              className={cn(
                'divide-y transition-opacity',
                members.isPlaceholderData && 'opacity-60',
              )}
            >
              {list.map((member) => {
                const selected = member.id === selectedId;

                return (
                  <li key={member.id}>
                    <button
                      type="button"
                      aria-current={selected || undefined}
                      onClick={() =>
                        onPick({
                          id: member.id,
                          uuid: member.uuid,
                          first_name: member.first_name,
                          last_name: member.last_name,
                        })
                      }
                      className={cn(
                        'flex min-h-14 w-full items-center gap-3 rounded-lg px-2 py-2 text-left',
                        'outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50',
                        selected && 'bg-secondary hover:bg-secondary',
                      )}
                    >
                      <span className="min-w-0 flex-1 text-lg wrap-anywhere">
                        <span className="font-semibold">
                          {member.first_name}
                        </span>{' '}
                        {member.last_name}
                      </span>
                      {selected ? (
                        <>
                          <Check
                            aria-hidden
                            className="size-5 shrink-0 text-primary"
                            strokeWidth={3}
                          />
                          <span className="sr-only">, membre actuel</span>
                        </>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
            {members.data ? (
              <ListPagination
                page={members.data.meta.current_page}
                lastPage={members.data.meta.last_page}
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
