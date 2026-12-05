import { getFullName } from '@/lib/names';
import { cn } from '@/lib/utils';

import type { EventSubscription } from '../types';

type SubscriberNameProps = {
  member: Pick<EventSubscription['member'], 'first_name' | 'last_name' | 'nick_name'>;
  className?: string;
};

// Nom d'un inscrit, et son surnom entre parenthèses : liste des inscrits
// (KAN-119) et tableau des cotisations (KAN-120).
export function SubscriberName({ member, className }: SubscriberNameProps) {
  return (
    <p className={cn('text-lg font-semibold wrap-anywhere', className)}>
      {getFullName(member) || 'Nom non renseigné'}
      {member.nick_name ? (
        <span className="font-normal text-muted-foreground">
          {` (${member.nick_name})`}
        </span>
      ) : null}
    </p>
  );
}
