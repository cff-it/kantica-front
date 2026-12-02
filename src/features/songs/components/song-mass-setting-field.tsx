import { useEffect, useId } from 'react';
import { useController } from 'react-hook-form';

import { FieldLabel } from '@/components/common/field-label';
import { Button } from '@/components/ui/button';

import { useMassSettings } from '../hooks/use-mass-settings';
import { useSongForm } from '../hooks/use-song-form';

// Champ « Messe chantée » du formulaire d'un chant (KAN-99) : une au plus
// (décision du cadrage), choisie dans une liste native (« Aucune » et les
// messes chantées par nom). Elles se créent dans l'écran « Messes chantées ».
// Une messe chantée supprimée par un autre admin pendant la saisie est retirée
// du formulaire dès que la liste rechargée ne la contient plus, comme la page
// d'un livret (KAN-96) : sinon chaque enregistrement serait refusé. Le retrait
// est dit sous le champ, jamais silencieux (revue de la PR) ; le formulaire
// devient « modifié », comme le chant en base (la suppression l'a déjà détaché).
export function SongMassSettingField() {
  const { control, formState } = useSongForm();
  const {
    field: { ref, name, onBlur, onChange, value },
  } = useController({ control, name: 'mass_setting_id' });
  const massSettings = useMassSettings();
  const id = useId();
  const noticeId = `${id}-notice`;
  // La messe chantée enregistrée du chant n'existe plus et le champ est vide :
  // le retrait est dit sous le champ (calculé pendant le rendu, sans état).
  const savedId = formState.defaultValues?.mass_setting_id ?? null;
  const removedNotice =
    savedId !== null &&
    value === null &&
    massSettings.data !== undefined &&
    !massSettings.data.some((massSetting) => massSetting.id === savedId);

  useEffect(() => {
    if (
      massSettings.data &&
      value !== null &&
      !massSettings.data.some((massSetting) => massSetting.id === value)
    ) {
      onChange(null);
    }
  }, [massSettings.data, value, onChange]);

  return (
    <div className="space-y-2">
      <FieldLabel htmlFor={id} optional>
        Messe chantée
      </FieldLabel>
      {massSettings.isError ? (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p className="text-destructive">
            Impossible de charger les messes chantées.
          </p>
          <Button
            type="button"
            variant="outline"
            className="h-11 rounded-xl px-4 text-base font-semibold"
            onClick={() => void massSettings.refetch()}
          >
            Réessayer
          </Button>
        </div>
      ) : (
        <select
          id={id}
          ref={ref}
          name={name}
          value={value ?? ''}
          disabled={massSettings.isPending}
          onChange={(event) => {
            onChange(
              event.target.value === '' ? null : Number(event.target.value),
            );
          }}
          aria-describedby={removedNotice ? noticeId : undefined}
          onBlur={onBlur}
          className="h-12 w-full cursor-pointer rounded-xl border border-input bg-transparent px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-wait dark:bg-input/30 dark:scheme-dark"
        >
          <option value="">
            {massSettings.isPending ? 'Chargement…' : 'Aucune'}
          </option>
          {(massSettings.data ?? []).map((massSetting) => (
            <option key={massSetting.id} value={massSetting.id}>
              {massSetting.composer
                ? `${massSetting.name} (${massSetting.composer})`
                : massSetting.name}
            </option>
          ))}
        </select>
      )}
      {removedNotice ? (
        <p id={noticeId} role="status" className="text-sm text-muted-foreground">
          La messe chantée de ce chant vient d'être supprimée : il n'en a plus.
        </p>
      ) : null}
    </div>
  );
}
