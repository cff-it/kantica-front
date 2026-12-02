import { ChevronLeft, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { isForbiddenError } from '@/lib/api-errors';
import { getSongPath, paths } from '@/lib/paths';

import { useMassSettings } from '../hooks/use-mass-settings';
import {
  getMassSettingSongsLabel,
  getMassSettingsCountLabel,
} from '../mass-settings';
import type { MassSetting } from '../types';
import { DeleteMassSettingDialog } from './delete-mass-setting-dialog';
import { MassSettingFormDialog } from './mass-setting-form-dialog';

// Fenêtre d'une messe chantée : un ajout, ou la modification d'une messe
// chantée. À la fermeture, seul `open` change.
type FormState = {
  open: boolean;
  massSetting?: MassSetting;
};

// Écran « Messes chantées » de l'admin (KAN-99, aucune maquette : sur le
// modèle de « Livrets »). Les messes chantées par nom, chacune avec son
// compositeur et ses chants (liens vers leur fiche), « Modifier » et
// « Supprimer » (avec confirmation : ses chants restent au répertoire, sans
// messe chantée). Un chant s'y rattache depuis son formulaire.
export function MassSettingsManager() {
  const massSettings = useMassSettings();
  const [form, setForm] = useState<FormState>({ open: false });
  const [deleting, setDeleting] = useState<MassSetting | null>(null);
  // Messe chantée à supprimer, lue dans la liste rechargée à l'ouverture de la
  // confirmation : elle annonce le nombre de chants à jour.
  const deletingNow = deleting
    ? (massSettings.data?.find(({ id }) => id === deleting.id) ?? deleting)
    : null;

  return (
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
            <h1 className="text-4xl">Messes chantées</h1>
            {massSettings.data ? (
              <p className="text-muted-foreground">
                {getMassSettingsCountLabel(massSettings.data.length)}
              </p>
            ) : null}
          </div>
          <Button
            variant="outline"
            aria-label="Ajouter une messe chantée"
            className="h-11 shrink-0 gap-2 rounded-xl px-4 text-base font-semibold"
            onClick={() => setForm({ open: true })}
          >
            <Plus aria-hidden className="size-5" />
            Ajouter
          </Button>
        </div>
      </header>

      {massSettings.isPending ? (
        <p role="status" className="py-12 text-center text-muted-foreground">
          Chargement des messes chantées…
        </p>
      ) : massSettings.isError ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 py-12 text-center"
        >
          <p className="text-destructive">
            {isForbiddenError(massSettings.error)
              ? 'Votre compte n\'a pas accès aux messes chantées.'
              : 'Impossible de charger les messes chantées.'}
          </p>
          {isForbiddenError(massSettings.error) ? null : (
            <Button
              variant="outline"
              className="h-12 rounded-xl px-5 text-base font-semibold"
              onClick={() => void massSettings.refetch()}
            >
              Réessayer
            </Button>
          )}
        </div>
      ) : massSettings.data.length === 0 ? (
        <p className="py-4 text-muted-foreground">
          Aucune messe chantée pour le moment.
        </p>
      ) : (
        <ul className="-mx-4 divide-y lg:mx-0 lg:rounded-2xl lg:border lg:bg-card">
          {massSettings.data.map((massSetting) => (
            <li key={massSetting.id} className="space-y-2 px-4 py-3 lg:px-5">
              <div className="flex items-start gap-3">
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-semibold wrap-anywhere">
                    {massSetting.name}
                  </span>
                  <span className="block text-muted-foreground wrap-anywhere">
                    {[
                      massSetting.composer,
                      getMassSettingSongsLabel(massSetting.songs_count ?? 0),
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </span>
                <span className="-mr-2 flex shrink-0">
                  <Button
                    variant="ghost"
                    className="h-11 gap-2 px-3 text-base font-semibold text-link hover:text-link"
                    onClick={() => setForm({ open: true, massSetting })}
                  >
                    <Pencil aria-hidden className="size-5 lg:hidden" />
                    <span className="max-lg:sr-only">Modifier</span>
                    <span className="sr-only">
                      {' '}
                      la messe chantée {massSetting.name}
                    </span>
                  </Button>
                  <Button
                    variant="ghost"
                    className="h-11 gap-2 px-3 text-base font-semibold text-muted-foreground hover:text-destructive"
                    onClick={() => {
                      setDeleting(massSetting);
                      void massSettings.refetch();
                    }}
                  >
                    <Trash2 aria-hidden className="size-5 lg:hidden" />
                    <span className="max-lg:sr-only">Supprimer</span>
                    <span className="sr-only">
                      {' '}
                      la messe chantée {massSetting.name}
                    </span>
                  </Button>
                </span>
              </div>
              {massSetting.songs && massSetting.songs.length > 0 ? (
                <ul
                  aria-label={`Chants de « ${massSetting.name} »`}
                  className="flex flex-wrap gap-x-4 gap-y-1"
                >
                  {massSetting.songs.map((song) => (
                    <li key={song.id}>
                      <Link
                        to={getSongPath(song.id)}
                        className="inline-flex min-h-11 items-center rounded-md text-base font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                      >
                        {song.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      <MassSettingFormDialog
        open={form.open}
        onOpenChange={(open) => {
          if (!open) {
            setForm((current) => ({ ...current, open: false }));
          }
        }}
        massSetting={form.massSetting}
      />
      <DeleteMassSettingDialog
        massSetting={deletingNow}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
