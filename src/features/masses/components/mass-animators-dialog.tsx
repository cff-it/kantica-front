import { Check, X } from 'lucide-react';
import { useState } from 'react';

import { ListPagination } from '@/components/common/list-pagination';
import { SearchField } from '@/components/common/search-field';
import { SheetDialogContent } from '@/components/common/sheet-dialog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useMembers } from '@/features/members';
import { useDebounce } from '@/hooks/use-debounce';
import { isPageOutOfRange, usePageInRange } from '@/hooks/use-page-in-range';
import { getFullName } from '@/lib/names';
import { cn } from '@/lib/utils';

import { useSetMassAnimators } from '../hooks/use-set-mass-animators';
import type { MassAnimator } from '../types';

type MassAnimatorsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  massUuid: string;
  // Animateurs enregistrés : cochés à l'ouverture.
  animators: MassAnimator[];
};

// Choix des animateurs d'une messe (KAN-26, secrétaire et admin). Aucune
// maquette (décision du cadrage) : feuille en bas sur mobile, fenêtre centrée
// dès `md`, comme le choix d'un cantique. Recherche dans la liste des membres
// (`GET /api/members`), cases à cocher, puis « Enregistrer » envoie la liste
// complète.
//
// Pendant l'envoi, la fenêtre ne se ferme pas (Échap, clic à côté, croix),
// comme « Nouvelle messe » : fermée, elle perdrait la sélection en cas
// d'erreur (revue de la PR). La mutation vit ici, et non dans la liste, pour
// que la fermeture après le succès ait lieu même si la liste change.
export function MassAnimatorsDialog({
  open,
  onOpenChange,
  massUuid,
  animators,
}: MassAnimatorsDialogProps) {
  const save = useSetMassAnimators(massUuid);

  const changeOpen = (next: boolean) => {
    if (!next && save.isPending) {
      return;
    }

    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <SheetDialogContent
        closeDisabled={save.isPending}
        className="flex h-[85dvh] flex-col gap-4 md:h-[min(44rem,90dvh)] md:max-w-xl"
      >
        <DialogHeader className="gap-1 text-left md:pr-12">
          <DialogTitle className="text-2xl font-semibold md:text-3xl">
            Animation de la messe
          </DialogTitle>
          <DialogDescription className="text-base text-muted-foreground">
            Cochez le ou les membres qui animent cette messe.
          </DialogDescription>
        </DialogHeader>
        {open ? (
          <AnimatorsPicker
            animators={animators}
            pending={save.isPending}
            onSave={(memberIds) =>
              save.mutate(memberIds, { onSuccess: () => onOpenChange(false) })
            }
          />
        ) : null}
      </SheetDialogContent>
    </Dialog>
  );
}

// Monté à l'ouverture : chaque ouverture repart des animateurs enregistrés et
// de la liste complète.
function AnimatorsPicker({
  animators,
  pending,
  onSave,
}: {
  animators: MassAnimator[];
  // Enregistrement en cours : la liste et les boutons ne répondent plus.
  pending: boolean;
  onSave: (memberIds: number[]) => void;
}) {
  // Les membres cochés, avec leur nom : ils restent affichés en tête même quand
  // la recherche ou la page ne les montre plus.
  const [selected, setSelected] = useState(
    () => new Map(animators.map((animator) => [animator.id, animator])),
  );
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

  const members = useMembers({ search: query || undefined, page });
  usePageInRange(members.data?.meta, page, setPage);

  const list = members.data?.data ?? [];
  const loading =
    members.isPending ||
    (members.data !== undefined &&
      list.length === 0 &&
      isPageOutOfRange(members.data.meta));

  const toggle = (animator: MassAnimator, checked: boolean) => {
    setSelected((current) => {
      const next = new Map(current);

      if (checked) {
        next.set(animator.id, animator);
      } else {
        next.delete(animator.id);
      }

      return next;
    });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {selected.size > 0 ? (
        <ul aria-label="Animateurs choisis" className="flex flex-wrap gap-2">
          {[...selected.values()].map((animator) => (
            <li key={animator.id}>
              <button
                type="button"
                disabled={pending}
                onClick={() => toggle(animator, false)}
                aria-label={`Retirer ${getFullName(animator)}`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-secondary px-4 text-base font-semibold text-secondary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
              >
                {getFullName(animator)}
                <X aria-hidden className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground">Aucun animateur choisi.</p>
      )}
      <SearchField
        value={search}
        onChange={setSearch}
        placeholder="Nom ou prénom"
        label="Rechercher un membre"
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
                const checked = selected.has(member.id);
                const animator: MassAnimator = {
                  id: member.id,
                  first_name: member.first_name,
                  last_name: member.last_name,
                };

                return (
                  <li key={member.id}>
                    <label
                      className={cn(
                        'flex min-h-14 cursor-pointer items-center gap-3 rounded-lg px-2 py-2',
                        'has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50',
                        checked && 'bg-secondary',
                      )}
                    >
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={checked}
                        disabled={pending}
                        onChange={(event) =>
                          toggle(animator, event.target.checked)
                        }
                      />
                      <span
                        aria-hidden
                        className={cn(
                          'flex size-7 shrink-0 items-center justify-center rounded-lg border-2',
                          checked
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-muted-foreground/40',
                        )}
                      >
                        {checked ? (
                          <Check className="size-5" strokeWidth={3} />
                        ) : null}
                      </span>
                      <span className="min-w-0 flex-1 text-lg wrap-anywhere">
                        <span className="font-semibold">
                          {member.first_name}
                        </span>{' '}
                        {member.last_name}
                      </span>
                    </label>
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
      <div className="flex flex-col-reverse gap-3 pt-1 md:flex-row md:justify-end">
        <DialogClose asChild>
          <Button
            variant="outline"
            disabled={pending}
            className="h-12 rounded-xl px-5 text-base font-semibold"
          >
            Annuler
          </Button>
        </DialogClose>
        <Button
          disabled={pending}
          onClick={() => onSave([...selected.keys()])}
          className="h-12 rounded-xl px-5 text-base font-semibold"
        >
          {pending ? 'Enregistrement…' : 'Enregistrer'}
        </Button>
      </div>
    </div>
  );
}
