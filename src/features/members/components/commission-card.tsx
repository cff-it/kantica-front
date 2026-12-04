import { Pencil, Trash2, Users } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { getFullName } from '@/lib/names';

import { getRightsLabel } from '../rights';
import type { Commission } from '../types';
import { getMembersCountLabel } from '../utils';

// Chaque bouton passe l'élément cliqué : la page lui rend le focus à la
// fermeture de sa fenêtre (`useReturnFocus`).
type CommissionCardProps = {
  commission: Commission;
  onMembers: (opener: HTMLElement) => void;
  onRename: (opener: HTMLElement) => void;
  onDelete: (opener: HTMLElement) => void;
};

// Une commission (KAN-114) : son nom, ses membres, ses droits (réglés dans le
// tableau des droits), et « Membres », « Renommer », « Supprimer ».
export function CommissionCard({
  commission,
  onMembers,
  onRename,
  onDelete,
}: CommissionCardProps) {
  const { name, members, rights } = commission;

  return (
    <li className="flex flex-col gap-3 rounded-2xl border bg-card p-4 lg:p-5">
      <div className="min-w-0">
        <h3 className="text-2xl wrap-anywhere">{name}</h3>
        <p className="text-muted-foreground">
          {getMembersCountLabel(members.length)}
        </p>
      </div>
      {members.length > 0 ? (
        <p className="wrap-anywhere">
          {members.map((member) => getFullName(member)).join(', ')}
        </p>
      ) : null}
      <p className="wrap-anywhere">
        <span className="font-semibold">Droits : </span>
        <span className="text-muted-foreground">
          {rights.length > 0 ? getRightsLabel(rights) : 'aucun'}
        </span>
      </p>
      <div className="mt-auto flex flex-wrap gap-2">
        <Button
          variant="outline"
          className="h-11 gap-2 rounded-xl px-4 text-base font-semibold text-link hover:text-link"
          onClick={(event) => onMembers(event.currentTarget)}
        >
          <Users aria-hidden className="size-5" />
          Membres
          <span className="sr-only">{` de « ${name} »`}</span>
        </Button>
        <Button
          variant="ghost"
          className="h-11 gap-2 rounded-xl px-3 text-base font-semibold text-link hover:text-link"
          onClick={(event) => onRename(event.currentTarget)}
        >
          <Pencil aria-hidden className="size-5" />
          Renommer
          <span className="sr-only">{` « ${name} »`}</span>
        </Button>
        <Button
          variant="ghost"
          className="h-11 gap-2 rounded-xl px-3 text-base font-semibold text-muted-foreground hover:text-destructive"
          onClick={(event) => onDelete(event.currentTarget)}
        >
          <Trash2 aria-hidden className="size-5" />
          Supprimer
          <span className="sr-only">{` « ${name} »`}</span>
        </Button>
      </div>
    </li>
  );
}
