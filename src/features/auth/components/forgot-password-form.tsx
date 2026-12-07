import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { FormField } from '@/components/common/form-field';
import { isTooManyRequestsError } from '@/lib/api-errors';
import { applyServerErrors } from '@/lib/form-errors';

import { useForgotPassword } from '../hooks/use-forgot-password';
import { forgotPasswordSchema, type ForgotPasswordInput } from '../schemas';

const TOO_MANY_REQUESTS_MESSAGE =
  'Trop de demandes en peu de temps : réessayez dans une minute.';

type ForgotPasswordFormProps = {
  // Adresse déjà saisie sur l'écran de connexion, ou avant « Saisir une autre
  // adresse ».
  defaultMail: string;
  // Retour par « Saisir une autre adresse » : le champ prend le focus, le
  // bouton qui l'avait ne s'affiche plus.
  autoFocus?: boolean;
  onSent: (mail: string) => void;
};

// Demande du lien (KAN-85). Le back répond de même que l'adresse ait un compte
// ou non : seule une adresse mal formée est refusée (422, sous le champ).
export function ForgotPasswordForm({
  defaultMail,
  autoFocus = false,
  onSent,
}: ForgotPasswordFormProps) {
  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { mail: defaultMail },
  });
  const forgotPassword = useForgotPassword();
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((values) =>
    forgotPassword.mutate(values, {
      onSuccess: () => onSent(values.mail),
      onError: (error) => {
        if (isTooManyRequestsError(error)) {
          form.setError('root.server', {
            type: 'server',
            message: TOO_MANY_REQUESTS_MESSAGE,
          });
        } else if (!applyServerErrors(error, form.setError)) {
          toast.error('Envoi impossible. Réessayez dans un instant.');
        }
      },
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-1 flex-col gap-6">
      <FormField
        label="Adresse email"
        type="email"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="prenom.nom@exemple.com"
        autoFocus={autoFocus}
        error={errors.mail?.message}
        {...form.register('mail')}
      />
      {errors.root?.server ? (
        <p role="alert" className="text-destructive">
          {errors.root.server.message}
        </p>
      ) : null}
      <div className="mt-auto pt-6 lg:mt-0">
        <ActionButton type="submit" loading={forgotPassword.isPending}>
          Envoyer le lien
        </ActionButton>
      </div>
    </form>
  );
}
