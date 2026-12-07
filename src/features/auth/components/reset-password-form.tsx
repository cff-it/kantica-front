import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { PasswordField } from '@/components/common/password-field';
import { isTooManyRequestsError } from '@/lib/api-errors';
import { applyShownServerErrors } from '@/lib/form-errors';

import { useResetPassword } from '../hooks/use-reset-password';
import { resetPasswordSchema, type ResetPasswordInput } from '../schemas';
import { PasswordHint } from './password-hint';

const TOO_MANY_ATTEMPTS_MESSAGE =
  "Trop d'essais en peu de temps : réessayez dans une minute.";
const FAILURE_MESSAGE = 'Enregistrement impossible. Réessayez dans un instant.';

function isPasswordField(field: string): boolean {
  return field === 'password' || field === 'password_confirmation';
}

type ResetPasswordFormProps = {
  // Adresse et jeton du lien du mail.
  mail: string;
  token: string;
  onDone: (message: string) => void;
  // Lien refusé par le back (jeton faux, expiré ou déjà servi, adresse sans
  // compte : même message), avec son message.
  onInvalidLink: (message: string) => void;
};

// Nouveau mot de passe (KAN-85) : mêmes règles qu'à l'inscription. Un mot de
// passe refusé par le back (422 sur `password`) s'affiche sous le champ et le
// lien reste valable ; une erreur sur `token` ou `mail` veut dire que le lien
// ne sert plus.
export function ResetPasswordForm({
  mail,
  token,
  onDone,
  onInvalidLink,
}: ResetPasswordFormProps) {
  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', password_confirmation: '' },
  });
  const resetPassword = useResetPassword();
  const password = useWatch({ control: form.control, name: 'password' });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((values) =>
    resetPassword.mutate(
      { ...values, mail, token },
      {
        onSuccess: ({ message }) => onDone(message),
        onError: (error) => {
          if (isTooManyRequestsError(error)) {
            form.setError('root.server', {
              type: 'server',
              message: TOO_MANY_ATTEMPTS_MESSAGE,
            });

            return;
          }

          const result = applyShownServerErrors(
            error,
            form.setError,
            isPasswordField,
          );

          if (!result) {
            toast.error(FAILURE_MESSAGE);
          } else if (result.hiddenMessage) {
            onInvalidLink(result.hiddenMessage);
          } else if (result.shownCount === 0) {
            form.setError('root.server', {
              type: 'server',
              message: FAILURE_MESSAGE,
            });
          }
        },
      },
    ),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-1 flex-col gap-6">
      {/* Adresse du compte, invisible : le gestionnaire de mots de passe du
          navigateur range le nouveau mot de passe sous ce compte. */}
      <input
        type="text"
        name="username"
        autoComplete="username"
        value={mail}
        readOnly
        hidden
      />
      <PasswordField
        label="Nouveau mot de passe"
        autoComplete="new-password"
        error={errors.password?.message}
        hint={<PasswordHint password={password} />}
        {...form.register('password')}
      />
      <PasswordField
        label="Confirmer le mot de passe"
        autoComplete="new-password"
        placeholder="Retapez le mot de passe"
        error={errors.password_confirmation?.message}
        {...form.register('password_confirmation')}
      />
      {errors.root?.server ? (
        <p role="alert" className="text-destructive">
          {errors.root.server.message}
        </p>
      ) : null}
      <div className="mt-auto pt-6 lg:mt-0">
        <ActionButton type="submit" loading={resetPassword.isPending}>
          Enregistrer le mot de passe
        </ActionButton>
      </div>
    </form>
  );
}
