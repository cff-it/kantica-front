import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { Link } from 'react-router';

import { ActionButton } from '@/components/common/action-button';
import { FormField } from '@/components/common/form-field';
import { PasswordField } from '@/components/common/password-field';
import { applyShownServerErrors } from '@/lib/form-errors';
import { paths } from '@/lib/paths';

import { loginSchema, type LoginInput } from '../schemas';
import { getSocialErrorCode } from '../social';

function isCredentialField(field: string): boolean {
  return field === 'mail' || field === 'password';
}

type SocialLinkFormProps = {
  // Adresse du compte Google ou Facebook quand un compte Kantica la porte ;
  // vide quand la personne a un compte sous une autre adresse.
  defaultMail: string;
  pending: boolean;
  // `showFieldErrors` pose sous les champs les erreurs de saisie d'un refus
  // (adresse ou mot de passe faux : 422 sur `password`) et dit s'il en a
  // posé ; un autre refus revient à l'écran, qui le montre.
  onSubmit: (
    values: LoginInput,
    showFieldErrors: (error: unknown) => boolean,
  ) => void;
};

// Liaison d'un compte Google ou Facebook à un compte Kantica existant, par
// l'adresse et le mot de passe de ce compte (KAN-2) : les mêmes champs et les
// mêmes règles qu'à la connexion. Le back compte les mots de passe faux :
// au cinquième, la demande est détruite et la connexion se recommence ; au
// dixième pour une même adresse, d'une demande à l'autre, elle attend un
// quart d'heure (429 `SOCIAL_TOO_MANY_ATTEMPTS`, que l'écran montre).
export function SocialLinkForm({
  defaultMail,
  pending,
  onSubmit,
}: SocialLinkFormProps) {
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { mail: defaultMail, password: '' },
  });
  const mail = useWatch({ control: form.control, name: 'mail' });
  const { errors } = form.formState;

  const showFieldErrors = (error: unknown): boolean => {
    // Un refus propre à la connexion par fournisseur (`{message, code}`) ne
    // vise aucun champ.
    if (getSocialErrorCode(error) !== null) {
      return false;
    }

    const result = applyShownServerErrors(
      error,
      form.setError,
      isCredentialField,
    );

    return result !== null && result.shownCount > 0;
  };

  const submit = form.handleSubmit((values) =>
    onSubmit(values, showFieldErrors),
  );

  return (
    <form onSubmit={submit} noValidate className="flex flex-1 flex-col gap-6">
      <FormField
        label="Adresse email"
        type="email"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="prenom.nom@exemple.com"
        error={errors.mail?.message}
        {...form.register('mail')}
      />
      <div className="space-y-1">
        <PasswordField
          label="Mot de passe"
          autoComplete="current-password"
          error={errors.password?.message}
          {...form.register('password')}
        />
        <div className="flex justify-end">
          <Link
            to={paths.forgotPassword}
            state={{ mail: mail.trim() }}
            className="inline-flex min-h-11 items-center font-semibold text-link"
          >
            Mot de passe oublié ?
          </Link>
        </div>
      </div>
      <div className="mt-auto pt-6 lg:mt-0">
        <ActionButton type="submit" loading={pending}>
          Lier et me connecter
        </ActionButton>
      </div>
    </form>
  );
}
