import { useId, type ComponentProps, type ReactNode } from 'react';
import { Controller, useWatch } from 'react-hook-form';

import { ChoiceChips } from '@/components/common/choice-chips';
import { DateField } from '@/components/common/date-field';
import { FormField } from '@/components/common/form-field';
import { FormTextarea } from '@/components/common/form-textarea';
import { PhoneListField } from '@/components/common/phone-list-field';
import { VoicePicker } from '@/components/common/voice-picker';

import { useRecordForm } from '../hooks/use-record-form';
import { MemberFormSection } from './member-form-section';
import { VoiceTypeSelect } from './voice-type-select';

// Cartes du formulaire « Modifier la fiche » (maquette
// 11-Modification-fiche-membre), dans l'ordre de la maquette mobile. Sur web,
// `MemberRecordFields` les range en deux colonnes. Chaque carte lit et écrit
// le formulaire du `FormProvider` le plus proche (`useRecordForm`) : les noms
// de champs suivent le corps du PUT. Elles servent aussi à « Ajouter un
// membre ».

const DATE_PLACEHOLDER = 'jj/mm/aaaa';

function Hint({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted-foreground">{children}</p>;
}

function PlaceHint() {
  return <Hint>Nom de l'Ecar, quartier ou ville</Hint>;
}

type RecordDateName =
  | 'birth_date'
  | 'adhesion_date'
  | 'engagement_date'
  | 'baptism.date'
  | 'first_communion.date'
  | 'confirmation.date'
  | 'marriage.date';

type RecordDateFieldProps = Omit<
  ComponentProps<typeof DateField>,
  'name' | 'value' | 'onChange' | 'onBlur' | 'error'
> & {
  name: RecordDateName;
};

// Champ de date de la fiche : saisie libre et sélecteur de date (`DateField`),
// relié au formulaire par un `Controller` pour que le choix du sélecteur mette
// à jour la valeur.
function RecordDateField({ name, ...props }: RecordDateFieldProps) {
  const { control } = useRecordForm();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <DateField
          {...props}
          name={field.name}
          ref={field.ref}
          value={field.value}
          onChange={field.onChange}
          onBlur={field.onBlur}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}

export function IdentitySection() {
  const {
    register,
    formState: { errors },
  } = useRecordForm();

  return (
    <MemberFormSection title="Identité">
      <div className="grid grid-cols-2 gap-4">
        <FormField
          label="Nom"
          required
          autoComplete="off"
          error={errors.last_name?.message}
          {...register('last_name')}
        />
        <FormField
          label="Prénom(s)"
          required
          autoComplete="off"
          error={errors.first_name?.message}
          {...register('first_name')}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <RecordDateField
          name="birth_date"
          label="Date de naissance"
          allowPartial={false}
          optional
          autoComplete="off"
          placeholder={DATE_PLACEHOLDER}
        />
        <FormField
          label="Lieu de naissance"
          optional
          autoComplete="off"
          error={errors.birth_place?.message}
          {...register('birth_place')}
        />
      </div>
    </MemberFormSection>
  );
}

type ContactSectionProps = {
  // Champ de l'email du compte, posé en tête de la carte : en lecture seule à
  // la modification (le back ne l'accepte pas), saisi à l'ajout d'un membre.
  emailField: ReactNode;
};

export function ContactSection({ emailField }: ContactSectionProps) {
  const {
    control,
    register,
    formState: { errors },
  } = useRecordForm();

  return (
    <MemberFormSection title="Coordonnées">
      {emailField}
      <Controller
        control={control}
        name="phone"
        render={({ field, fieldState }) => (
          <PhoneListField
            legend="Numéro(s) de téléphone"
            optional
            maxCount={2}
            name={field.name}
            ref={field.ref}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />
      <FormTextarea
        label="Adresse"
        optional
        autoComplete="off"
        error={errors.address?.message}
        {...register('address')}
      />
      <FormField
        label="Pseudo sur Facebook ou Messenger"
        optional
        autoComplete="off"
        placeholder="Ex. Hanta Rasoa"
        error={errors.social_pseudo?.message}
        {...register('social_pseudo')}
      />
    </MemberFormSection>
  );
}

// Carte Chorale : le pupitre, puis le type de voix dans ce pupitre (KAN-116),
// tous deux facultatifs. Le type est remis à zéro quand le pupitre change ou
// est retiré (un type n'appartient qu'à son pupitre, le back le refuserait).
export function ChoirSection() {
  const {
    control,
    register,
    setValue,
    formState: { defaultValues, errors },
  } = useRecordForm();
  const voiceGroup = useWatch({ control, name: 'voice_group' });

  return (
    <MemberFormSection title="Chorale">
      <Controller
        control={control}
        name="voice_group"
        render={({ field, fieldState }) => (
          <VoicePicker
            name={field.name}
            value={field.value ?? undefined}
            onChange={(voice) => {
              if (voice !== field.value) {
                setValue('voice', null, { shouldDirty: true });
              }

              field.onChange(voice);
            }}
            onClear={() => {
              setValue('voice', null, { shouldDirty: true });
              field.onChange(null);
            }}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            optional
            compact
          />
        )}
      />
      <Controller
        control={control}
        name="voice"
        render={({ field, fieldState }) => (
          <VoiceTypeSelect
            name={field.name}
            ref={field.ref}
            voiceGroup={voiceGroup ?? undefined}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            savedVoiceGroup={defaultValues?.voice_group}
            savedValue={defaultValues?.voice}
          />
        )}
      />
      <RecordDateField
        name="adhesion_date"
        label="Date d'adhésion à la chorale"
        optional
        autoComplete="off"
        placeholder={DATE_PLACEHOLDER}
      />
      <div className="grid grid-cols-2 gap-4">
        <RecordDateField
          name="engagement_date"
          label="Date d'engagement"
          optional
          autoComplete="off"
          placeholder={DATE_PLACEHOLDER}
        />
        <FormField
          label="Lieu de l'engagement"
          optional
          autoComplete="off"
          error={errors.engagement_place?.message}
          {...register('engagement_place')}
        />
      </div>
    </MemberFormSection>
  );
}

type SacramentName = 'baptism' | 'first_communion' | 'confirmation';

type SacramentFieldsProps = {
  name: SacramentName;
  title: string;
};

// Un sacrement : titre en police de titre, date et lieu facultatifs. Le groupe
// est nommé par son titre, car les trois blocs ont les mêmes libellés.
function SacramentFields({ name, title }: SacramentFieldsProps) {
  const titleId = useId();
  const {
    register,
    formState: { errors },
  } = useRecordForm();
  const sacramentErrors = errors[name];

  return (
    <div
      role="group"
      aria-labelledby={titleId}
      className="space-y-4 border-t pt-5"
    >
      <h3 id={titleId} className="text-xl">
        {title}
      </h3>
      <div className="grid grid-cols-2 gap-4">
        <RecordDateField
          name={`${name}.date`}
          label="Date"
          pickerLabel={title}
          optional
          autoComplete="off"
          placeholder={DATE_PLACEHOLDER}
        />
        <FormField
          label="Lieu"
          optional
          autoComplete="off"
          hint={<PlaceHint />}
          error={sacramentErrors?.place?.message}
          {...register(`${name}.place`)}
        />
      </div>
    </div>
  );
}

export function ParishSection() {
  const {
    register,
    formState: { errors },
  } = useRecordForm();

  return (
    <MemberFormSection title="Paroisse et sacrements">
      <Hint>
        Pour les dates, l'année seule suffit si vous ne connaissez pas la date
        exacte.
      </Hint>
      <FormField
        label="N° Matricule et Quartier (dans l'Ecar Faravohitra)"
        optional
        autoComplete="off"
        hint={<Hint>À laisser vide si vous résidez à l'étranger.</Hint>}
        error={errors.region_registration_number?.message}
        {...register('region_registration_number')}
      />
      <SacramentFields name="baptism" title="Baptême" />
      <SacramentFields name="first_communion" title="Première Communion" />
      <SacramentFields name="confirmation" title="Confirmation" />
    </MemberFormSection>
  );
}

export function MarriageSection() {
  const {
    register,
    formState: { errors },
  } = useRecordForm();
  const marriageErrors = errors.marriage;

  return (
    <MemberFormSection title="Mariage" note="facultatif">
      <FormTextarea
        label="Marié(e) à…"
        optional
        autoComplete="off"
        placeholder="Nom du conjoint, et s'il est membre de la CFF"
        error={marriageErrors?.spouse?.message}
        {...register('marriage.spouse')}
      />
      <div className="grid grid-cols-2 gap-4">
        <RecordDateField
          name="marriage.date"
          label="Date du mariage"
          optional
          autoComplete="off"
          placeholder={DATE_PLACEHOLDER}
        />
        <FormField
          label="Lieu du mariage"
          optional
          autoComplete="off"
          hint={<PlaceHint />}
          error={marriageErrors?.place?.message}
          {...register('marriage.place')}
        />
      </div>
    </MemberFormSection>
  );
}

type EmergencySectionProps = {
  // Liens proposés : ceux de la maquette, plus ceux déjà dans la fiche.
  relationshipOptions: string[];
};

export function EmergencySection({
  relationshipOptions,
}: EmergencySectionProps) {
  const {
    control,
    register,
    formState: { errors },
  } = useRecordForm();
  const contactErrors = errors.emergency_contact;

  return (
    <MemberFormSection title="Contact en cas d'urgence">
      <Controller
        control={control}
        name="emergency_contact.relationships"
        render={({ field, fieldState }) => (
          <ChoiceChips
            name={field.name}
            legend="À contacter en cas d'urgence"
            optional
            options={relationshipOptions}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            hint="Plusieurs choix possibles"
            error={fieldState.error?.message}
          />
        )}
      />
      <FormTextarea
        label="Nom de la (ou des) personne(s) à contacter"
        optional
        autoComplete="off"
        error={contactErrors?.name?.message}
        {...register('emergency_contact.name')}
      />
      <Controller
        control={control}
        name="emergency_contact.phone"
        render={({ field, fieldState }) => (
          <PhoneListField
            legend="Numéro(s) de téléphone à contacter"
            optional
            name={field.name}
            ref={field.ref}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />
    </MemberFormSection>
  );
}
