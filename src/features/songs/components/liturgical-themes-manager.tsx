import { ChevronLeft, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { isForbiddenError } from '@/lib/api-errors';
import { paths } from '@/lib/paths';

import { useLiturgicalThemes } from '../hooks/use-liturgical-themes';
import type { LiturgicalTheme } from '../types';
import { getThemesCountLabel } from '../utils';
import { ThemeDot } from './theme-dot';
import { ThemeFormDialog } from './theme-form-dialog';

// Fenêtre ouverte : un ajout (`theme` absent) ou la modification d'un thème.
type DialogState = { open: false } | { open: true; theme?: LiturgicalTheme };

// Écran « Thèmes liturgiques » de l'admin (KAN-23, aucune maquette : il reprend
// l'en-tête de « Gestion des rôles » et les lignes du répertoire). Liste des
// thèmes avec leur couleur, ajout et modification dans une même fenêtre. Pas de
// suppression (choix du cadrage) : un thème peut être rattaché à des cantiques.
export function LiturgicalThemesManager() {
  const themes = useLiturgicalThemes();
  const [dialog, setDialog] = useState<DialogState>({ open: false });

  return (
    // Dès `lg`, l'écran garde la largeur de la liste : le bouton « Ajouter »
    // reste au-dessus de sa colonne au lieu de partir au bord de la fenêtre.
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
            <h1 className="text-4xl">Thèmes liturgiques</h1>
            {themes.data ? (
              <p className="text-muted-foreground">
                {getThemesCountLabel(themes.data.length)}
              </p>
            ) : null}
          </div>
          <Button
            className="h-11 shrink-0 gap-2 rounded-xl px-5 text-base font-semibold"
            onClick={() => setDialog({ open: true })}
          >
            <Plus aria-hidden className="size-5" />
            <span>
              Ajouter<span className="max-lg:sr-only"> un thème</span>
            </span>
          </Button>
        </div>
      </header>

      {themes.isPending ? (
        <p role="status" className="py-12 text-center text-muted-foreground">
          Chargement des thèmes…
        </p>
      ) : themes.isError ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 py-12 text-center"
        >
          <p className="text-destructive">
            {isForbiddenError(themes.error)
              ? 'Votre compte n\'a pas accès aux thèmes liturgiques.'
              : 'Impossible de charger les thèmes.'}
          </p>
          {isForbiddenError(themes.error) ? null : (
            <Button
              variant="outline"
              className="h-12 rounded-xl px-5 text-base font-semibold"
              onClick={() => void themes.refetch()}
            >
              Réessayer
            </Button>
          )}
        </div>
      ) : themes.data.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">
          Aucun thème pour le moment.
        </p>
      ) : (
        // Lignes d'un bord à l'autre de l'écran sous `lg` (comme le répertoire),
        // carte dès `lg`.
        <ul className="-mx-4 divide-y lg:mx-0 lg:rounded-2xl lg:border lg:bg-card">
          {themes.data.map((theme) => (
            <li
              key={theme.id}
              className="flex min-h-14 items-center gap-3 px-4 py-1.5 lg:px-5"
            >
              <ThemeDot color={theme.color} className="size-3.5" />
              <span className="min-w-0 flex-1 text-lg font-semibold wrap-anywhere">
                {theme.name}
              </span>
              <Button
                variant="ghost"
                className="-mr-2 h-11 shrink-0 px-2 text-base font-semibold text-link hover:text-link"
                onClick={() => setDialog({ open: true, theme })}
              >
                Modifier
                <span className="sr-only"> le thème {theme.name}</span>
              </Button>
            </li>
          ))}
        </ul>
      )}

      <ThemeFormDialog
        open={dialog.open}
        onOpenChange={(open) => {
          if (!open) {
            setDialog({ open: false });
          }
        }}
        theme={dialog.open ? dialog.theme : undefined}
      />
    </div>
  );
}
