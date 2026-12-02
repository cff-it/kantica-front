import { useEffect, useId } from 'react';
import { useController } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import { useLibretti } from '../hooks/use-libretti';
import { useSongForm } from '../hooks/use-song-form';
import { isValidLibrettoPage } from '../schemas';
import { CategoryDot } from './category-dot';

// Bloc « Livrets et pages » du formulaire d'un chant (KAN-96) : une ligne par
// livret, sa couleur, son nom et la page du chant ; vide, le chant n'est pas
// dans ce livret. Plusieurs chants peuvent partager une page. Les livrets se
// créent dans l'écran « Livrets » (pas d'écran de saisie en série, décision du
// cadrage).
//
// La valeur du formulaire ne garde que les livrets où le chant a une page
// (`libretti`, dans l'ordre de saisie) : une page effacée retire sa ligne. Les
// erreurs se lisent donc par rang dans cette liste, comme celles du back
// (`libretti.0.page`). Livrets indisponibles (chargement, erreur) : les pages
// déjà saisies restent et repartent avec l'enregistrement.
export function SongLibrettiField() {
  const {
    control,
    formState: { errors },
  } = useSongForm();
  const { field } = useController({ control, name: 'libretti' });
  const libretti = useLibretti();
  const baseId = useId();
  const entries = field.value;
  const { onChange } = field;

  // Livret supprimé (par un autre admin) pendant que le formulaire est ouvert :
  // sa page n'a plus de ligne pour être vue ou effacée, et chaque
  // enregistrement serait refusé (422 sur `libretti.N.libretto_id`). Dès que
  // la liste rechargée ne le contient plus, sa page est retirée du formulaire
  // (revue de la PR). Un effet, et non un ajustement pendant le rendu : la
  // valeur appartient à React Hook Form, pas à ce composant.
  useEffect(() => {
    if (!libretti.data) {
      return;
    }

    const known = new Set(libretti.data.map(({ id }) => id));
    const kept = entries.filter(({ libretto_id }) => known.has(libretto_id));

    if (kept.length !== entries.length) {
      onChange(kept);
    }
  }, [libretti.data, entries, onChange]);
  // Première page refusée : React Hook Form y pose le focus quand
  // « Enregistrer » est refusé (sa référence est celle du champ `libretti`),
  // sinon le bouton semblerait ne rien faire, le message étant hors écran.
  const invalidLibrettoId = entries.find(
    ({ page }) => !isValidLibrettoPage(page),
  )?.libretto_id;

  const setPage = (librettoId: number, page: string) => {
    const index = entries.findIndex(
      (entry) => entry.libretto_id === librettoId,
    );

    if (page.trim() === '') {
      field.onChange(entries.filter((_, entryIndex) => entryIndex !== index));

      return;
    }

    field.onChange(
      index === -1
        ? [...entries, { libretto_id: librettoId, page }]
        : entries.map((entry, entryIndex) =>
            entryIndex === index ? { ...entry, page } : entry,
          ),
    );
  };

  return (
    <fieldset className="min-w-0 space-y-3">
      <legend className="mb-2 text-base font-semibold">
        Livrets et pages
        <span className="font-normal text-muted-foreground"> (facultatif)</span>
      </legend>

      {libretti.isPending ? (
        <p role="status" className="text-muted-foreground">
          Chargement des livrets…
        </p>
      ) : libretti.isError ? (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p className="text-destructive">Impossible de charger les livrets.</p>
          <Button
            type="button"
            variant="outline"
            className="h-11 rounded-xl px-4 text-base font-semibold"
            onClick={() => void libretti.refetch()}
          >
            Réessayer
          </Button>
        </div>
      ) : libretti.data.length === 0 ? (
        <p className="text-muted-foreground">
          Aucun livret : ils s'ajoutent dans l'écran « Livrets » du répertoire.
        </p>
      ) : (
        <ul className="space-y-2">
          {libretti.data.map((libretto) => {
            const index = entries.findIndex(
              (entry) => entry.libretto_id === libretto.id,
            );
            const inputId = `${baseId}-${libretto.id}`;
            const errorId = `${inputId}-error`;
            const error =
              index === -1 ? undefined : errors.libretti?.[index]?.page?.message;

            return (
              <li key={libretto.id}>
                <div className="flex items-center gap-3">
                  <CategoryDot color={libretto.color} className="size-3.5" />
                  {/* Le nom accessible commence par le nom visible (commande
                      vocale), suivi de « page » pour les lecteurs d'écran. */}
                  <label
                    htmlFor={inputId}
                    className="min-w-0 flex-1 text-base wrap-anywhere"
                  >
                    {libretto.name}
                    <span className="sr-only">, page (facultatif)</span>
                  </label>
                  <span aria-hidden className="text-muted-foreground">
                    p.
                  </span>
                  <Input
                    id={inputId}
                    ref={
                      libretto.id === invalidLibrettoId ? field.ref : undefined
                    }
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={4}
                    value={index === -1 ? '' : entries[index].page}
                    onChange={(event) =>
                      setPage(libretto.id, event.target.value)
                    }
                    onBlur={field.onBlur}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? errorId : undefined}
                    className="h-11 w-20 shrink-0 rounded-xl px-3 text-center text-base tabular-nums md:text-base"
                  />
                </div>
                {error ? (
                  <p
                    id={errorId}
                    role="alert"
                    className="mt-1 text-right text-sm text-destructive"
                  >
                    {error}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </fieldset>
  );
}
