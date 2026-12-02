import { ChevronLeft, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { isForbiddenError } from '@/lib/api-errors';
import { paths } from '@/lib/paths';

import { useLibretti } from '../hooks/use-libretti';
import { getLibrettiCountLabel, getLibrettoSongsLabel } from '../libretti';
import type { Libretto } from '../types';
import { CategoryDot } from './category-dot';
import { DeleteLibrettoDialog } from './delete-libretto-dialog';
import { LibrettoFormDialog } from './libretto-form-dialog';

// Fenêtre d'un livret : un ajout, ou la modification d'un livret. À la
// fermeture, seul `open` change : le titre et les champs restent ceux du
// livret pendant l'animation de sortie.
type FormState = {
  open: boolean;
  libretto?: Libretto;
};

// Écran « Livrets » de l'admin (KAN-96, aucune maquette : sur le modèle de
// l'écran « Catégories »). Les livrets dans l'ordre de leur création (le
// premier est celui dont le répertoire montre la page quand aucun livret n'est
// choisi), chacun avec sa couleur, son nombre de chants, « Modifier » et
// « Supprimer » (avec confirmation : les chants perdent leur page dans ce
// livret, sans quitter le répertoire).
export function LibrettiManager() {
  const libretti = useLibretti();
  const [form, setForm] = useState<FormState>({ open: false });
  const [deleting, setDeleting] = useState<Libretto | null>(null);
  // Livret à supprimer, lu dans la liste rechargée à l'ouverture de la
  // confirmation : elle annonce le nombre de chants à jour (revue de la PR).
  const deletingNow = deleting
    ? (libretti.data?.find(({ id }) => id === deleting.id) ?? deleting)
    : null;

  return (
    // Dès `lg`, l'écran garde la largeur de la liste.
    <div className="lg:max-w-2xl">
      <header className="space-y-2 pb-6">
        <Link
          to={paths.songs}
          aria-label="Retour au répertoire"
          className="-ml-2 inline-flex h-11 items-center gap-1 rounded-lg px-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ChevronLeft
            aria-hidden
            className="size-6 text-foreground lg:size-5 lg:text-link"
          />
          <span className="hidden lg:inline">Répertoire</span>
        </Link>
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <h1 className="text-4xl">Livrets</h1>
            {libretti.data ? (
              <p className="text-muted-foreground">
                {getLibrettiCountLabel(libretti.data.length)}
              </p>
            ) : null}
          </div>
          <Button
            variant="outline"
            aria-label="Ajouter un livret"
            className="h-11 shrink-0 gap-2 rounded-xl px-4 text-base font-semibold"
            onClick={() => setForm({ open: true })}
          >
            <Plus aria-hidden className="size-5" />
            Ajouter
          </Button>
        </div>
      </header>

      {libretti.isPending ? (
        <p role="status" className="py-12 text-center text-muted-foreground">
          Chargement des livrets…
        </p>
      ) : libretti.isError ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 py-12 text-center"
        >
          <p className="text-destructive">
            {isForbiddenError(libretti.error)
              ? 'Votre compte n\'a pas accès aux livrets.'
              : 'Impossible de charger les livrets.'}
          </p>
          {isForbiddenError(libretti.error) ? null : (
            <Button
              variant="outline"
              className="h-12 rounded-xl px-5 text-base font-semibold"
              onClick={() => void libretti.refetch()}
            >
              Réessayer
            </Button>
          )}
        </div>
      ) : libretti.data.length === 0 ? (
        <p className="py-4 text-muted-foreground">
          Aucun livret pour le moment. Ajoutez-en un pour donner la page de
          chaque chant.
        </p>
      ) : (
        // Lignes d'un bord à l'autre de l'écran sous `lg` (comme le
        // répertoire), carte dès `lg`.
        <ul className="-mx-4 divide-y lg:mx-0 lg:rounded-2xl lg:border lg:bg-card">
          {libretti.data.map((libretto) => (
            <li
              key={libretto.id}
              className="flex min-h-14 items-center gap-3 px-4 py-1.5 lg:px-5"
            >
              <CategoryDot color={libretto.color} className="size-3.5" />
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-semibold wrap-anywhere">
                  {libretto.name}
                </span>
                <span className="block text-muted-foreground">
                  {getLibrettoSongsLabel(libretto.songs_count ?? 0)}
                </span>
              </span>
              <span className="-mr-2 flex shrink-0">
                <Button
                  variant="ghost"
                  className="h-11 gap-2 px-3 text-base font-semibold text-link hover:text-link"
                  onClick={() => setForm({ open: true, libretto })}
                >
                  <Pencil aria-hidden className="size-5 lg:hidden" />
                  <span className="max-lg:sr-only">Modifier</span>
                  <span className="sr-only"> le livret {libretto.name}</span>
                </Button>
                <Button
                  variant="ghost"
                  className="h-11 gap-2 px-3 text-base font-semibold text-muted-foreground hover:text-destructive"
                  onClick={() => {
                    setDeleting(libretto);
                    void libretti.refetch();
                  }}
                >
                  <Trash2 aria-hidden className="size-5 lg:hidden" />
                  <span className="max-lg:sr-only">Supprimer</span>
                  <span className="sr-only"> le livret {libretto.name}</span>
                </Button>
              </span>
            </li>
          ))}
        </ul>
      )}

      <LibrettoFormDialog
        open={form.open}
        onOpenChange={(open) => {
          if (!open) {
            setForm((current) => ({ ...current, open: false }));
          }
        }}
        libretto={form.libretto}
      />
      <DeleteLibrettoDialog
        libretto={deletingNow}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
