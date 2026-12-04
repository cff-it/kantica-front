import { Check } from 'lucide-react';

import { cn } from '@/lib/utils';

import { PASSWORD_MIN_LENGTH } from '../schemas';

// Indicateur de la maquette d'inscription, repris par « Nouveau mot de passe »
// (KAN-85) : vert avec une coche une fois la longueur atteinte, gris avant.
export function PasswordHint({ password }: { password: string }) {
  const satisfied = password.length >= PASSWORD_MIN_LENGTH;

  return (
    <p
      className={cn(
        'flex items-center gap-2 text-sm',
        satisfied ? 'text-success' : 'text-muted-foreground',
      )}
    >
      {satisfied ? <Check aria-hidden className="size-4" /> : null}
      Au moins {PASSWORD_MIN_LENGTH} caractères
    </p>
  );
}
