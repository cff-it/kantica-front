import { Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';
import { getFullName } from '@/lib/names';
import { getMemberPath } from '@/lib/paths';
import { formatPhone } from '@/lib/phone';

import { getExternalTypeLabel } from '../externals';
import type { External } from '../types';

// Chaque bouton passe l'élément cliqué : la page lui rend le focus à la
// fermeture de sa fenêtre (`useReturnFocus`).
type ExternalsListProps = {
  externals: External[];
  onEdit: (external: External, opener: HTMLElement) => void;
  onDelete: (external: External, opener: HTMLElement) => void;
};

type ExternalActionsProps = {
  external: External;
  onEdit: ExternalsListProps['onEdit'];
  onDelete: ExternalsListProps['onDelete'];
  // Sous `lg`, les boutons ne montrent que leur icône (leur nom reste lu par
  // les lecteurs d'écran).
  compact?: boolean;
};

// « Modifier » et « Supprimer » d'un externe, nommés avec son nom pour les
// lecteurs d'écran (« Modifier Élie Zafy »).
function ExternalActions({
  external,
  onEdit,
  onDelete,
  compact,
}: ExternalActionsProps) {
  const name = getFullName(external);
  const labelClass = compact ? 'sr-only' : undefined;

  return (
    <div className="flex shrink-0 justify-end gap-1">
      <Button
        variant="ghost"
        className="h-11 min-w-11 gap-2 rounded-xl px-3 text-base font-semibold text-link hover:text-link"
        onClick={(event) => onEdit(external, event.currentTarget)}
      >
        <Pencil aria-hidden className="size-5" />
        <span className={labelClass}>Modifier</span>
        <span className="sr-only">{` ${name}`}</span>
      </Button>
      <Button
        variant="ghost"
        className="h-11 min-w-11 gap-2 rounded-xl px-3 text-base font-semibold text-muted-foreground hover:text-destructive"
        onClick={(event) => onDelete(external, event.currentTarget)}
      >
        <Trash2 aria-hidden className="size-5" />
        <span className={labelClass}>Supprimer</span>
        <span className="sr-only">{` ${name}`}</span>
      </Button>
    </div>
  );
}

// Lien vers la fiche du membre de rattachement, de 44 px de haut.
function AttachedMemberLink({ external }: { external: External }) {
  if (!external.member) {
    return null;
  }

  return (
    <Link
      to={getMemberPath(external.member.uuid)}
      className="inline-flex min-h-11 items-center rounded-lg font-semibold text-link wrap-anywhere outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      {getFullName(external.member)}
    </Link>
  );
}

// Mise en page mobile (sous `lg`) : une ligne par externe, son nom, son type,
// le membre auquel il est rattaché (lien vers sa fiche) et son téléphone.
function ExternalsRows({ externals, onEdit, onDelete }: ExternalsListProps) {
  return (
    <ul className="-mx-4 divide-y border-y">
      {externals.map((external) => (
        <li key={external.id} className="flex items-start gap-2 px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="text-lg font-semibold wrap-anywhere">
              {getFullName(external)}
            </p>
            <p className="text-muted-foreground">
              {getExternalTypeLabel(external.type)}
              {external.phone ? ` · ${formatPhone(external.phone)}` : null}
            </p>
            {external.member ? (
              <p className="flex flex-wrap items-center gap-x-1 text-muted-foreground">
                Rattaché à <AttachedMemberLink external={external} />
              </p>
            ) : null}
          </div>
          <ExternalActions
            external={external}
            onEdit={onEdit}
            onDelete={onDelete}
            compact
          />
        </li>
      ))}
    </ul>
  );
}

// Mise en page web (dès `lg`) : colonnes Nom, Type, Rattaché à, Téléphone, et
// les boutons de chaque externe.
function ExternalsTable({ externals, onEdit, onDelete }: ExternalsListProps) {
  return (
    <div className="relative overflow-x-auto rounded-2xl border bg-card">
      <table className="w-full text-left text-base">
        <thead>
          <tr className="border-b text-xs font-bold tracking-wider text-muted-foreground uppercase">
            <th scope="col" className="px-5 py-4">
              Nom
            </th>
            <th scope="col" className="px-5 py-4">
              Type
            </th>
            <th scope="col" className="px-5 py-4">
              Rattaché à
            </th>
            <th scope="col" className="px-5 py-4">
              Téléphone
            </th>
            <th scope="col" className="px-5 py-4">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {externals.map((external) => (
            <tr key={external.id}>
              <td className="px-5 py-2 font-semibold wrap-anywhere">
                {getFullName(external)}
              </td>
              <td className="px-5 py-2 whitespace-nowrap">
                {getExternalTypeLabel(external.type)}
              </td>
              <td className="px-5 py-2">
                {external.member ? (
                  <AttachedMemberLink external={external} />
                ) : (
                  '-'
                )}
              </td>
              <td className="px-5 py-2 whitespace-nowrap">
                {external.phone ? formatPhone(external.phone) : '-'}
              </td>
              <td className="px-5 py-2">
                <ExternalActions
                  external={external}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Deux mises en page, une seule montée à la fois (comme la liste des membres).
export function ExternalsList(props: ExternalsListProps) {
  const isDesktop = useMediaQuery(LG_MEDIA_QUERY);

  return isDesktop ? (
    <ExternalsTable {...props} />
  ) : (
    <ExternalsRows {...props} />
  );
}
