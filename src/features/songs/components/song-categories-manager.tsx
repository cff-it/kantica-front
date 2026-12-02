import { ChevronLeft, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { isForbiddenError } from '@/lib/api-errors';
import { paths } from '@/lib/paths';

import {
  FAMILY_TITLES,
  getCategoriesCountLabel,
  getCategorySongsLabel,
  groupByFamily,
  isEditableFamily,
} from '../categories';
import { useSongCategories } from '../hooks/use-song-categories';
import type { EditableSongCategoryFamily, SongCategory } from '../types';
import { CategoryDot } from './category-dot';
import { CategoryFormDialog } from './category-form-dialog';
import { DeleteCategoryDialog } from './delete-category-dialog';

// Fenêtre d'une catégorie : un ajout dans une famille, ou la modification
// d'une catégorie. À la fermeture, seul `open` change : le titre et les champs
// restent ceux de la catégorie pendant l'animation de sortie (revue de la PR).
type FormState = {
  open: boolean;
  family: EditableSongCategoryFamily;
  category?: SongCategory;
};

const ADD_LABELS: Record<EditableSongCategoryFamily, string> = {
  ordinary: 'Ajouter une catégorie à l\'ordinaire de la liturgie',
  theme: 'Ajouter un thème',
};

// Écran « Catégories » de l'admin (KAN-95, ancien « Thèmes liturgiques » de
// KAN-23, aucune maquette : en-tête de « Gestion des rôles », lignes du
// répertoire). Trois familles : les temps liturgiques (liste fixe, en lecture
// seule), l'ordinaire de la liturgie et les thèmes (ajout, modification,
// suppression avec confirmation). Chaque catégorie dit combien de chants la
// portent.
export function SongCategoriesManager() {
  const categories = useSongCategories();
  const [form, setForm] = useState<FormState>({
    open: false,
    family: 'theme',
  });
  const [deleting, setDeleting] = useState<SongCategory | null>(null);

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
        <div className="min-w-0 space-y-1">
          <h1 className="text-4xl">Catégories</h1>
          {categories.data ? (
            <p className="text-muted-foreground">
              {getCategoriesCountLabel(categories.data.length)}
            </p>
          ) : null}
        </div>
      </header>

      {categories.isPending ? (
        <p role="status" className="py-12 text-center text-muted-foreground">
          Chargement des catégories…
        </p>
      ) : categories.isError ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 py-12 text-center"
        >
          <p className="text-destructive">
            {isForbiddenError(categories.error)
              ? 'Votre compte n\'a pas accès aux catégories.'
              : 'Impossible de charger les catégories.'}
          </p>
          {isForbiddenError(categories.error) ? null : (
            <Button
              variant="outline"
              className="h-12 rounded-xl px-5 text-base font-semibold"
              onClick={() => void categories.refetch()}
            >
              Réessayer
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-10">
          {groupByFamily(categories.data).map(({ family, categories: items }) => {
            const titleId = `famille-${family}`;
            const editable = isEditableFamily(family);

            return (
              <section key={family} aria-labelledby={titleId} className="space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <h2 id={titleId} className="text-2xl">
                    {FAMILY_TITLES[family]}
                  </h2>
                  {editable ? (
                    <Button
                      variant="outline"
                      aria-label={ADD_LABELS[family]}
                      className="h-11 shrink-0 gap-2 rounded-xl px-4 text-base font-semibold"
                      onClick={() => setForm({ open: true, family })}
                    >
                      <Plus aria-hidden className="size-5" />
                      Ajouter
                    </Button>
                  ) : null}
                </div>
                {editable ? null : (
                  <p className="text-muted-foreground">
                    Liste fixe : les temps de l'année liturgique, ceux que
                    l'application calcule pour chaque messe.
                  </p>
                )}
                {items.length === 0 ? (
                  <p className="py-4 text-muted-foreground">
                    Aucune catégorie pour le moment.
                  </p>
                ) : (
                  // Lignes d'un bord à l'autre de l'écran sous `lg` (comme le
                  // répertoire), carte dès `lg`.
                  <ul className="-mx-4 divide-y lg:mx-0 lg:rounded-2xl lg:border lg:bg-card">
                    {items.map((category) => (
                      <li
                        key={category.id}
                        className="flex min-h-14 items-center gap-3 px-4 py-1.5 lg:px-5"
                      >
                        <CategoryDot color={category.color} className="size-3.5" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-lg font-semibold wrap-anywhere">
                            {category.name}
                          </span>
                          <span className="block text-muted-foreground">
                            {getCategorySongsLabel(category.songs_count ?? 0)}
                          </span>
                        </span>
                        {isEditableFamily(category.family) ? (
                          <span className="-mr-2 flex shrink-0">
                            <Button
                              variant="ghost"
                              className="h-11 gap-2 px-3 text-base font-semibold text-link hover:text-link"
                              onClick={() =>
                                setForm({
                                  open: true,
                                  family: category.family as EditableSongCategoryFamily,
                                  category,
                                })
                              }
                            >
                              <Pencil aria-hidden className="size-5 lg:hidden" />
                              <span className="max-lg:sr-only">Modifier</span>
                              <span className="sr-only"> la catégorie {category.name}</span>
                            </Button>
                            <Button
                              variant="ghost"
                              className="h-11 gap-2 px-3 text-base font-semibold text-muted-foreground hover:text-destructive"
                              onClick={() => setDeleting(category)}
                            >
                              <Trash2 aria-hidden className="size-5 lg:hidden" />
                              <span className="max-lg:sr-only">Supprimer</span>
                              <span className="sr-only"> la catégorie {category.name}</span>
                            </Button>
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}

      <CategoryFormDialog
        open={form.open}
        onOpenChange={(open) => {
          if (!open) {
            setForm((current) => ({ ...current, open: false }));
          }
        }}
        category={form.category}
        defaultFamily={form.family}
      />
      <DeleteCategoryDialog
        category={deleting}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
