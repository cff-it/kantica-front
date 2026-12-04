import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';

type AuthBackLinkProps = {
  to: string;
  label: string;
  state?: unknown;
};

// Flèche de retour des écrans du mot de passe oublié (KAN-85), sur mobile
// seulement, comme celle de l'inscription (`StepHeader`) : sur grand écran, le
// lien du bas de l'écran suffit. `pr-12` laisse la place au bouton de thème.
export function AuthBackLink({ to, label, state }: AuthBackLinkProps) {
  return (
    <div className="flex min-h-11 items-center pr-12 lg:hidden">
      <Link
        to={to}
        state={state}
        aria-label={label}
        className="-ml-3 flex size-11 items-center justify-center rounded-full"
      >
        <ArrowLeft aria-hidden className="size-6" />
      </Link>
    </div>
  );
}
