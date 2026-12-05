import { useWatch, type UseFormReturn } from 'react-hook-form';

import { FormField } from '@/components/common/form-field';

import { NATIVE_PICKER_CLASS } from '../form-styles';
import type { EventFormInput } from '../schemas';
import { formatSubscriptionsCount, getRowErrorProps } from '../utils';

type SubscriptionDateRowProps = {
  form: UseFormReturn<EventFormInput>;
  legend: string;
  hint: string;
  dateName: 'open_date' | 'close_date';
  timeName: 'open_time' | 'close_time';
  // Erreur du back sur la rangée (`subscriptions_open_at` ou
  // `subscriptions_close_at`), posée par le formulaire.
  rootName: 'subscriptionsOpen' | 'subscriptionsClose';
  idPrefix: string;
};

// Une rangée date et heure (ouverture ou clôture), facultative : vide, le back
// prend sa valeur par défaut, que l'aide rappelle.
function SubscriptionDateRow({
  form,
  legend,
  hint,
  dateName,
  timeName,
  rootName,
  idPrefix,
}: SubscriptionDateRowProps) {
  const { errors } = form.formState;
  const rootError = errors.root?.[rootName];
  const errorId = `${idPrefix}-${rootName}-error`;
  const hintId = `${idPrefix}-${rootName}-hint`;
  const clearRowError = () => form.clearErrors(`root.${rootName}`);

  return (
    <fieldset className="min-w-0 space-y-2" aria-describedby={hintId}>
      <legend className="mb-2 text-base font-semibold">
        {legend}
        <span className="font-normal text-muted-foreground">
          {' (facultatif)'}
        </span>
      </legend>
      <div className="grid grid-cols-5 gap-4">
        <div className="col-span-3 min-w-0">
          <FormField
            label="Date"
            type="date"
            className={NATIVE_PICKER_CLASS}
            error={errors[dateName]?.message}
            {...getRowErrorProps(errorId, rootError)}
            {...form.register(dateName, { onChange: clearRowError })}
          />
        </div>
        <div className="col-span-2 min-w-0">
          <FormField
            label="Heure"
            type="time"
            className={NATIVE_PICKER_CLASS}
            error={errors[timeName]?.message}
            {...getRowErrorProps(errorId, rootError)}
            {...form.register(timeName, { onChange: clearRowError })}
          />
        </div>
      </div>
      <p id={hintId} className="text-sm text-muted-foreground">
        {hint}
      </p>
      {rootError ? (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {rootError.message}
        </p>
      ) : null}
    </fieldset>
  );
}

type EventSubscriptionsFieldsProps = {
  form: UseFormReturn<EventFormInput>;
  idPrefix: string;
  // Inscrits de l'événement modifié : fermer les inscriptions les garde.
  subscriptionsCount: number;
};

// Réglage des inscriptions d'un événement (KAN-119) : « Prendre des
// inscriptions », puis l'ouverture (vide : tout de suite) et la clôture (vide :
// au début de l'événement). Proposé d'après le type à la création (pas pour
// une répétition). Décoché, les dates sont masquées et ne partent pas ; les
// inscrits déjà là restent, une phrase le dit.
export function EventSubscriptionsFields({
  form,
  idPrefix,
  subscriptionsCount,
}: EventSubscriptionsFieldsProps) {
  const enabled = useWatch({
    control: form.control,
    name: 'subscriptions_enabled',
  });
  const hintId = `${idPrefix}-subscriptions-hint`;

  return (
    <fieldset className="min-w-0 space-y-4">
      <legend className="mb-2 text-base font-semibold">Inscriptions</legend>
      <div className="space-y-1">
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-base">
          <input
            type="checkbox"
            aria-describedby={hintId}
            className="size-5 shrink-0 accent-primary"
            {...form.register('subscriptions_enabled', {
              onChange: () => {
                form.clearErrors('root.subscriptionsOpen');
                form.clearErrors('root.subscriptionsClose');
              },
            })}
          />
          Prendre des inscriptions
        </label>
        <p id={hintId} className="text-sm text-muted-foreground">
          {enabled
            ? "Les membres s'inscrivent eux-mêmes depuis la fiche de l'événement, avec leurs invités."
            : subscriptionsCount > 1
              ? `${formatSubscriptionsCount(subscriptionsCount)} : leurs inscriptions restent enregistrées et reviennent si vous rouvrez les inscriptions.`
              : subscriptionsCount === 1
                ? '1 inscrit : son inscription reste enregistrée et revient si vous rouvrez les inscriptions.'
                : "Personne ne pourra s'inscrire à l'événement."}
        </p>
      </div>
      {enabled ? (
        <>
          <SubscriptionDateRow
            form={form}
            legend="Ouverture"
            hint="Vide : les inscriptions ouvrent tout de suite."
            dateName="open_date"
            timeName="open_time"
            rootName="subscriptionsOpen"
            idPrefix={idPrefix}
          />
          <SubscriptionDateRow
            form={form}
            legend="Clôture"
            hint="Vide : au début de l'événement. Elles ferment au plus tard à ce moment."
            dateName="close_date"
            timeName="close_time"
            rootName="subscriptionsClose"
            idPrefix={idPrefix}
          />
        </>
      ) : null}
    </fieldset>
  );
}
