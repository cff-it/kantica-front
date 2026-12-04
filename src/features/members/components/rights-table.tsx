import { Check } from 'lucide-react';

import { RIGHT_OPTIONS } from '@/lib/rights';
import { cn } from '@/lib/utils';
import type { Right } from '@/types';

import type { RightsHolderEntry } from '../rights';
import type { RightsHolder } from '../types';

type RightsTableProps = {
  holders: RightsHolderEntry[];
  onToggle: (holder: RightsHolder, right: Right, granted: boolean) => void;
};

// Tableau des droits dès `lg` (KAN-114, aucune maquette) : une ligne par
// droit, une colonne par titulaire. L'admin a tous les droits, toujours : sa
// colonne n'a que des coches. Chaque case s'enregistre aussitôt. Avec beaucoup
// de commissions, le tableau défile dans sa carte (`relative` : les textes
// `sr-only` ne font pas défiler la page).
export function RightsTable({ holders, onToggle }: RightsTableProps) {
  return (
    <div className="relative overflow-x-auto rounded-2xl border bg-card">
      <table className="w-full text-left">
        <caption className="sr-only">
          Droits de l'admin, du bureau, du membre et de chaque commission
        </caption>
        <thead>
          <tr className="border-b text-xs font-bold tracking-wider text-muted-foreground uppercase">
            <th scope="col" className="min-w-72 px-5 py-3">
              Droit
            </th>
            <th scope="col" className="px-3 py-3 text-center">
              Admin
            </th>
            {holders.map((entry) => (
              <th
                key={entry.key}
                scope="col"
                className="max-w-40 min-w-24 px-3 py-3 text-center wrap-anywhere"
              >
                {entry.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {RIGHT_OPTIONS.map((option) => (
            <tr key={option.right}>
              <th scope="row" className="px-5 py-3 font-normal">
                <span className="block text-base font-semibold">
                  {option.label}
                </span>
                <span className="block text-sm text-muted-foreground">
                  {option.description}
                </span>
              </th>
              <td className="px-3 py-3 text-center">
                <Check
                  role="img"
                  aria-label="Toujours"
                  className="mx-auto size-5 text-muted-foreground"
                />
              </td>
              {holders.map((entry) => {
                const checked = entry.rights.includes(option.right);

                return (
                  <td key={entry.key} className="px-3 py-1.5 text-center">
                    <label
                      className={cn(
                        'mx-auto flex size-11 cursor-pointer items-center justify-center rounded-lg',
                        'has-focus-visible:ring-3 has-focus-visible:ring-ring/50',
                      )}
                    >
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={checked}
                        aria-label={`${entry.label} : ${option.label}`}
                        onChange={(event) =>
                          onToggle(
                            entry.holder,
                            option.right,
                            event.target.checked,
                          )
                        }
                      />
                      <span
                        aria-hidden
                        className={cn(
                          'flex size-7 items-center justify-center rounded-lg border-2',
                          checked
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-muted-foreground/40 bg-background',
                        )}
                      >
                        {checked ? (
                          <Check className="size-5" strokeWidth={3} />
                        ) : null}
                      </span>
                    </label>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
