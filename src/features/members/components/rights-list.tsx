import { Check } from 'lucide-react';

import { RIGHT_OPTIONS } from '@/lib/rights';
import { cn } from '@/lib/utils';
import type { Right } from '@/types';

import type { RightsHolderEntry } from '../rights';
import type { RightsHolder } from '../types';

type RightsListProps = {
  holders: RightsHolderEntry[];
  onToggle: (holder: RightsHolder, right: Right, granted: boolean) => void;
};

// Droits sous `lg` (KAN-114, aucune maquette) : une carte par droit, comme une
// ligne du tableau du grand écran, et une pastille à cocher par titulaire
// (Bureau, Membre, puis chaque commission ; elles passent à la ligne). Chaque
// pastille s'enregistre aussitôt. L'admin n'y figure pas : l'écran rappelle
// qu'il a tous les droits.
export function RightsList({ holders, onToggle }: RightsListProps) {
  return (
    <ul className="space-y-3">
      {RIGHT_OPTIONS.map((option) => (
        <li key={option.right} className="rounded-2xl border bg-card p-4">
          <fieldset className="min-w-0">
            <legend className="text-lg font-semibold">{option.label}</legend>
            <p className="text-sm text-muted-foreground">
              {option.description}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {holders.map((entry) => (
                <label
                  key={entry.key}
                  className={cn(
                    'group/chip flex min-h-11 max-w-full cursor-pointer items-center gap-2 rounded-full',
                    'border bg-background px-4 text-base font-semibold transition-colors',
                    'hover:bg-muted',
                    'has-checked:border-primary has-checked:bg-primary',
                    'has-checked:text-primary-foreground has-checked:hover:bg-primary/90',
                    'has-focus-visible:ring-3 has-focus-visible:ring-ring/50',
                  )}
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={entry.rights.includes(option.right)}
                    onChange={(event) =>
                      onToggle(entry.holder, option.right, event.target.checked)
                    }
                  />
                  <Check
                    aria-hidden
                    className="hidden size-4 shrink-0 group-has-[:checked]/chip:block"
                  />
                  <span className="min-w-0 wrap-anywhere">{entry.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </li>
      ))}
    </ul>
  );
}
