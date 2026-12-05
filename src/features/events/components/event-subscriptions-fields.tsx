import { useWatch, type UseFormReturn } from 'react-hook-form';

import { FormField } from '@/components/common/form-field';
import { formatAriary, parseAriary } from '@/lib/ariary';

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

// Cotisation par personne (KAN-120), facultative : un montant en ariary, que
// l'inscrit paie pour lui et pour chacun de ses invités. L'aide redit le
// montant lu, chiffres groupés (« 10 000 Ar par personne »), pour vérifier la
// saisie.
function DuesAmountField({ form }: { form: UseFormReturn<EventFormInput> }) {
  const value = useWatch({ control: form.control, name: 'dues_amount' });
  const amount = parseAriary(value);
  const { errors } = form.formState;

  return (
    <FormField
      label="Cotisation par personne"
      optional
      inputMode="numeric"
      autoComplete="off"
      maxLength={20}
      error={errors.dues_amount?.message}
      trailing={
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-base text-muted-foreground"
        >
          Ar
        </span>
      }
      hint={
        <p className="text-sm text-muted-foreground">
          {amount !== null && amount > 0
            ? `${formatAriary(amount)} par personne : l'inscrit la paie pour lui et pour chacun de ses invités.`
            : "Montant en ariary, que l'inscrit paie pour lui et pour chacun de ses invités. Vide : pas de cotisation."}
        </p>
      }
      {...form.register('dues_amount', {
        onChange: () => form.clearErrors('root.dues'),
      })}
    />
  );
}

type EventSubscriptionsFieldsProps = {
  form: UseFormReturn<EventFormInput>;
  idPrefix: string;
  // Inscrits de l'événement modifié : fermer les inscriptions les garde.
  subscriptionsCount: number;
};

// Réglage des inscriptions d'un événement (KAN-119) : « Prendre des
// inscriptions », puis l'ouverture (vide : tout de suite), la clôture (vide :
// au début de l'événement) et la cotisation par personne (KAN-120). Proposé
// d'après le type à la création (pas pour une répétition). Décoché, les dates
// et la cotisation sont masquées et ne partent pas (la cotisation est
// retirée) ; les inscrits déjà là restent, une phrase le dit. Le back refuse
// de retirer une cotisation qui a des paiements : son erreur s'affiche sous la
// case quand le champ est masqué (`root.dues`).
export function EventSubscriptionsFields({
  form,
  idPrefix,
  subscriptionsCount,
}: EventSubscriptionsFieldsProps) {
  const enabled = useWatch({
    control: form.control,
    name: 'subscriptions_enabled',
  });
  const duesAmount = useWatch({ control: form.control, name: 'dues_amount' });
  const duesError = form.formState.errors.root?.dues;
  const hintId = `${idPrefix}-subscriptions-hint`;
  const duesNoticeId = `${idPrefix}-dues-notice`;
  const duesErrorId = `${idPrefix}-dues-error`;
  const duesRemoved = !enabled && duesAmount.trim() !== '';

  return (
    <fieldset className="min-w-0 space-y-4">
      <legend className="mb-2 text-base font-semibold">Inscriptions</legend>
      <div className="space-y-1">
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-base">
          <input
            type="checkbox"
            aria-describedby={
              [
                hintId,
                duesRemoved ? duesNoticeId : null,
                duesError ? duesErrorId : null,
              ]
                .filter(Boolean)
                .join(' ')
            }
            aria-invalid={duesError ? true : undefined}
            className="size-5 shrink-0 accent-primary"
            {...form.register('subscriptions_enabled', {
              onChange: () => {
                form.clearErrors('root.subscriptionsOpen');
                form.clearErrors('root.subscriptionsClose');
                form.clearErrors('root.dues');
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
        {duesRemoved ? (
          <p id={duesNoticeId} className="text-sm text-muted-foreground">
            La cotisation par personne est retirée avec les inscriptions.
          </p>
        ) : null}
        {duesError ? (
          <p id={duesErrorId} role="alert" className="text-sm text-destructive">
            {duesError.message}
          </p>
        ) : null}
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
          <DuesAmountField form={form} />
        </>
      ) : null}
    </fieldset>
  );
}
