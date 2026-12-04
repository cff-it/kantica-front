import { ChevronLeft, Plus } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';
import { useReturnFocus } from '@/hooks/use-return-focus';
import { isForbiddenError } from '@/lib/api-errors';
import { paths } from '@/lib/paths';

import { CommissionCard } from '../components/commission-card';
import { CommissionFormDialog } from '../components/commission-form-dialog';
import { CommissionMembersDialog } from '../components/commission-members-dialog';
import { DeleteCommissionDialog } from '../components/delete-commission-dialog';
import { RightsList } from '../components/rights-list';
import { RightsTable } from '../components/rights-table';
import { useCommissions } from '../hooks/use-commissions';
import { useRoleRights } from '../hooks/use-role-rights';
import { useToggleRight } from '../hooks/use-toggle-right';
import { getCommissionsCountLabel, getRightsHolders } from '../rights';
import type { Commission } from '../types';

// Fenêtre « Nouvelle commission » ou « Renommer la commission ». À la
// fermeture, seul `open` change : le titre reste celui de la commission
// pendant l'animation de sortie.
type FormState = {
  open: boolean;
  commission?: Commission;
};

// « Commissions et droits » (KAN-114, admin ; aucune maquette, décisions du
// cadrage du lot 7), ouvert depuis la liste des membres :
// - les commissions : ajout, renommage, suppression, membres (un membre peut
//   être dans plusieurs commissions) ;
// - les droits du bureau, du membre et de chaque commission : un tableau dès
//   `lg`, une carte par droit en dessous. Chaque case s'enregistre aussitôt.
// Les droits d'un compte sont ceux de son rôle plus ceux de ses commissions ;
// l'admin les a tous, toujours.
export function CommissionsPage() {
  const commissionsTitleId = useId();
  const rightsTitleId = useId();
  const roles = useRoleRights();
  const commissions = useCommissions();
  const toggle = useToggleRight();
  const isWeb = useMediaQuery(LG_MEDIA_QUERY);
  // Les fenêtres rendent le focus au bouton qui les a ouvertes, ou à
  // « Nouvelle commission » quand il a disparu (commission supprimée).
  const addRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useReturnFocus(addRef);
  const [form, setForm] = useState<FormState>({ open: false });
  // Commissions des fenêtres « Membres » et « Supprimer », relues dans la
  // liste à jour : une commission supprimée entre-temps ferme sa fenêtre.
  const [membersOf, setMembersOf] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const list = commissions.data ?? [];
  const membersCommission = list.find(({ id }) => id === membersOf) ?? null;
  const deleting = list.find(({ id }) => id === deletingId) ?? null;
  const holders = getRightsHolders(roles.data ?? [], list);
  // Échec du premier chargement seulement : un rechargement en échec garde
  // l'écran affiché (les cases notifient déjà leurs propres échecs).
  const failed = [roles, commissions].find((query) => query.isLoadingError);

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
        <h1 className="text-4xl lg:text-5xl">Commissions et droits</h1>
        <p className="max-w-3xl text-lg text-muted-foreground">
          Les droits d'un membre sont ceux de son rôle et ceux de ses
          commissions. L'admin a tous les droits, toujours.
        </p>
      </header>

      {roles.isPending || commissions.isPending ? (
        <p role="status" className="py-12 text-center text-muted-foreground">
          Chargement des commissions et des droits…
        </p>
      ) : failed ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 py-12 text-center"
        >
          <p className="text-destructive">
            {isForbiddenError(failed.error)
              ? 'Seul un admin peut régler les commissions et les droits.'
              : 'Impossible de charger les commissions et les droits.'}
          </p>
          {isForbiddenError(failed.error) ? null : (
            <Button
              variant="outline"
              className="h-12 rounded-xl px-5 text-base font-semibold"
              onClick={() => {
                if (roles.isError) {
                  void roles.refetch();
                }

                if (commissions.isError) {
                  void commissions.refetch();
                }
              }}
            >
              Réessayer
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-10">
          <section aria-labelledby={commissionsTitleId} className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <h2 id={commissionsTitleId} className="text-3xl">
                  Commissions
                </h2>
                <p className="text-muted-foreground">
                  {getCommissionsCountLabel(list.length)}
                </p>
              </div>
              <Button
                ref={addRef}
                className="h-11 shrink-0 gap-2 rounded-xl px-4 text-base font-semibold"
                onClick={(event) => {
                  returnFocus.remember(event.currentTarget);
                  setForm({ open: true });
                }}
              >
                <Plus aria-hidden className="size-5" />
                Nouvelle commission
              </Button>
            </div>
            {list.length === 0 ? (
              <p className="text-muted-foreground">
                Aucune commission pour le moment. Une commission donne ses
                droits à ses membres, en plus de ceux de leur rôle.
              </p>
            ) : (
              <ul className="grid gap-3 lg:grid-cols-2 2xl:grid-cols-3">
                {list.map((commission) => (
                  <CommissionCard
                    key={commission.id}
                    commission={commission}
                    onMembers={(opener) => {
                      returnFocus.remember(opener);
                      setMembersOf(commission.id);
                    }}
                    onRename={(opener) => {
                      returnFocus.remember(opener);
                      setForm({ open: true, commission });
                    }}
                    onDelete={(opener) => {
                      returnFocus.remember(opener);
                      setDeletingId(commission.id);
                    }}
                  />
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby={rightsTitleId} className="space-y-4">
            <div className="space-y-1">
              <h2 id={rightsTitleId} className="text-3xl">
                Droits
              </h2>
              <p className="max-w-3xl text-muted-foreground">
                Cochez les droits du bureau, du membre et de chaque commission :
                chaque case s'enregistre aussitôt.
              </p>
            </div>
            {isWeb ? (
              <RightsTable holders={holders} onToggle={toggle} />
            ) : (
              <RightsList holders={holders} onToggle={toggle} />
            )}
          </section>
        </div>
      )}

      <CommissionFormDialog
        open={form.open}
        onOpenChange={(open) => {
          if (!open) {
            setForm((current) => ({ ...current, open: false }));
          }
        }}
        commission={form.commission}
        onCloseAutoFocus={returnFocus.onCloseAutoFocus}
      />
      <CommissionMembersDialog
        commission={membersCommission}
        onClose={() => setMembersOf(null)}
        onCloseAutoFocus={returnFocus.onCloseAutoFocus}
      />
      <DeleteCommissionDialog
        commission={deleting}
        onClose={() => setDeletingId(null)}
        onCloseAutoFocus={returnFocus.onCloseAutoFocus}
      />
    </>
  );
}
