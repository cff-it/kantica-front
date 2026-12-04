import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { FormField } from '@/components/common/form-field';
import { PasswordField } from '@/components/common/password-field';
import { applyServerErrors } from '@/lib/form-errors';

import { useRegister } from '../hooks/use-register';
import { registerSchema, type RegisterInput } from '../schemas';
import { PasswordHint } from './password-hint';

// Étape 1 de l'inscription : email et mot de passe. Une fois le compte créé,
// l'utilisateur est connecté et les guards le renvoient vers l'étape 2.
export function RegisterForm() {
  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { mail: '', password: '', password_confirmation: '' },
  });
  const register = useRegister();
  const password = useWatch({ control: form.control, name: 'password' });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((values) =>
    register.mutate(values, {
      onError: (error) => {
        if (!applyServerErrors(error, form.setError)) {
          toast.error('Impossible de créer le compte. Réessayez dans un instant.');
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
        placeholder="prenom.nom@exemple.com"
        error={errors.mail?.message}
        {...form.register('mail')}
      />
      <PasswordField
        label="Mot de passe"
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
      <div className="mt-auto pt-6 lg:mt-0">
        <ActionButton type="submit" loading={register.isPending}>
          Continuer
        </ActionButton>
      </div>
    </form>
  );
}
