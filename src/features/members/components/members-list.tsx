import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';

import { InitialsAvatar } from '@/components/common/initials-avatar';
import { VoiceBadge } from '@/components/common/voice-badge';
import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';
import { getMemberPath } from '@/lib/paths';
import { formatPhone, splitPhones } from '@/lib/phone';
import { cn } from '@/lib/utils';

import type { MemberListItem } from '../types';
import { MemberName } from './member-name';

// Valeur affichée dans le tableau quand une information n'est pas renseignée
// (coordonnée, ou pupitre : il est facultatif depuis le 5 décembre 2026).
const EMPTY_VALUE = '-';

// Téléphone d'un membre : un numéro par ligne (il peut en avoir plusieurs),
// « - » quand il n'en a pas.
function PhoneLines({ phone }: { phone: string | null }) {
  const phones = splitPhones(phone);

  if (phones.length === 0) {
    return <>{EMPTY_VALUE}</>;
  }

  return (
    <>
      {phones.map((item, index) => (
        <span key={`${index}-${item}`} className="block">
          {formatPhone(item)}
        </span>
      ))}
    </>
  );
}

// Badge d'un compte en attente : jamais coupé, même quand la colonne Statut
// est serrée par les autres.
function PendingBadge() {
  return (
    <span className="inline-flex shrink-0 items-center rounded-lg bg-warning px-3 py-1 text-sm font-semibold whitespace-nowrap text-warning-foreground">
      En attente
    </span>
  );
}

// Pupitre (badge) et type de voix (KAN-116, à côté, s'il est renseigné). Dans
// le tableau, les deux restent sur une ligne (`nowrap`) : la colonne s'élargit
// au lieu de renvoyer le type sous les badges les plus longs seulement.
function VoiceCell({
  member,
  nowrap = false,
}: {
  member: MemberListItem;
  nowrap?: boolean;
}) {
  return (
    <span
      className={cn(
        'flex items-center gap-x-2 gap-y-1',
        nowrap ? 'whitespace-nowrap' : 'flex-wrap',
      )}
    >
      <VoiceBadge voice={member.voice_group} />
      {member.voice ? (
        <span className="whitespace-nowrap text-muted-foreground">
          {member.voice}
        </span>
      ) : null}
    </span>
  );
}

// Chevron de fin de ligne (maquettes mobile et web) : décoratif, le lien porte
// le nom accessible.
function RowChevron({ className }: { className?: string }) {
  return (
    <ChevronRight
      aria-hidden
      className={cn('size-5 shrink-0 text-muted-foreground', className)}
    />
  );
}

// Mise en page mobile (sous `lg`) : lignes empilées, sans coordonnées. Toute
// la ligne est un lien vers la fiche du membre. Sous le nom, le pupitre et le
// badge « En attente », chacun s'il y a lieu : un membre sans pupitre et
// actif n'a que son nom, sans rangée vide.
function MembersRows({ members }: MembersListProps) {
  return (
    <ul className="divide-y">
      {members.map((member) => {
        const pending = member.status === 'pending';

        return (
          <li key={member.id}>
            <Link
              to={getMemberPath(member.uuid)}
              className="flex items-center gap-4 rounded-lg py-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <InitialsAvatar person={member} />
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="text-base">
                  <MemberName member={member} />
                </p>
                {member.voice_group || pending ? (
                  <div className="flex flex-wrap items-center gap-2">
                    {member.voice_group ? <VoiceCell member={member} /> : null}
                    {pending ? <PendingBadge /> : null}
                  </div>
                ) : null}
              </div>
              <RowChevron />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

// Mise en page web (dès `lg`, maquette web 05-Liste-membres) : colonnes Nom,
// Pupitre (et type de voix), Téléphone, Email et Statut, puis le chevron.
// Pupitre, Téléphone et Email ne se coupent jamais : quand la largeur manque
// (autour de 1024 px), le tableau défile dans sa carte. Le lien est sur le nom
// et couvre toute la ligne (`after:absolute after:inset-0`, la ligne est
// `relative`).
function MembersTable({ members }: MembersListProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border bg-card">
      <table className="w-full text-left text-base">
        <thead>
          <tr className="border-b text-xs font-bold tracking-wider text-muted-foreground uppercase">
            <th scope="col" className="px-5 py-4">
              Nom
            </th>
            <th scope="col" className="px-5 py-4">
              Pupitre
            </th>
            <th scope="col" className="px-5 py-4">
              Téléphone
            </th>
            <th scope="col" className="px-5 py-4">
              Email
            </th>
            <th scope="col" className="px-5 py-4">
              Statut
            </th>
            <th scope="col" className="w-14 px-5 py-4">
              <span className="sr-only">Fiche</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {members.map((member) => (
            <tr
              key={member.id}
              className="relative transition-colors hover:bg-muted/50 has-focus-visible:bg-muted/50"
            >
              <td className="px-5 py-3">
                <div className="flex items-center gap-4">
                  <InitialsAvatar person={member} className="size-9 text-xs" />
                  <Link
                    to={getMemberPath(member.uuid)}
                    className="outline-none after:absolute after:inset-0"
                  >
                    <MemberName member={member} />
                  </Link>
                </div>
              </td>
              <td className="px-5 py-3">
                {member.voice_group ? (
                  <VoiceCell member={member} nowrap />
                ) : (
                  EMPTY_VALUE
                )}
              </td>
              <td className="px-5 py-3 whitespace-nowrap">
                <PhoneLines phone={member.phone ?? null} />
              </td>
              <td className="px-5 py-3 whitespace-nowrap">
                {member.contact_mail ?? EMPTY_VALUE}
              </td>
              <td className="px-5 py-3">
                {member.status === 'pending' ? (
                  <PendingBadge />
                ) : (
                  <span className="text-muted-foreground">Actif</span>
                )}
              </td>
              <td className="px-5 py-3">
                <RowChevron className="ml-auto" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type MembersListProps = {
  members: MemberListItem[];
};

// Liste des membres : une seule des deux mises en page est montée, selon la
// bascule `lg` du layout (barre latérale ou barre d'onglets).
export function MembersList({ members }: MembersListProps) {
  const isWeb = useMediaQuery(LG_MEDIA_QUERY);

  return isWeb ? (
    <MembersTable members={members} />
  ) : (
    <MembersRows members={members} />
  );
}
