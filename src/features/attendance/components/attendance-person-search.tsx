import { Search, UserRound } from 'lucide-react';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

import { VoiceDot } from '@/components/common/voice-badge';
import { Input } from '@/components/ui/input';
import { getExternalTypeLabel, useExternals } from '@/features/members';
import { useDebounce } from '@/hooks/use-debounce';
import { LG_MEDIA_QUERY } from '@/hooks/use-media-query';
import { getFullName } from '@/lib/names';
import { cn } from '@/lib/utils';
import { findVoice } from '@/lib/voices';

import type { AttendanceMember, FoundExternal } from '../types';
import { filterMembers, formatResultsCount } from '../utils';

// Résultats montrés de chaque sorte : au-delà, la recherche se précise.
const MAX_RESULTS = 6;

type SearchOption =
  | { key: string; kind: 'member'; member: AttendanceMember }
  | { key: string; kind: 'external'; external: FoundExternal };

type AttendancePersonSearchProps = {
  // Nom accessible du champ et de la liste.
  label: string;
  placeholder: string;
  // Membres cherchés dans la liste de la saisie, sans requête ; absent : les
  // externes seulement (vue « Toute la chorale »).
  members?: AttendanceMember[];
  presentMemberIds?: ReadonlySet<number>;
  presentExternalIds: ReadonlySet<number>;
  disabled: boolean;
  // Coche la personne choisie (et l'ajoute au tableau) ; renvoie la phrase
  // annoncée.
  onPickMember?: (member: AttendanceMember) => string;
  onPickExternal: (external: FoundExternal) => string;
  className?: string;
};

// Recherche d'une personne à cocher présente (KAN-121), sur le motif
// « combobox » de l'ARIA : les membres de la saisie (filtrés ici, comme la
// recherche de la vue par pupitre) puis les externes (`GET /api/externals`,
// retardée). Le premier résultat est choisi d'office : Entrée le coche ; les
// flèches en choisissent un autre, Échap ferme la liste puis vide le champ. Le
// champ est dans le `<form>` de la saisie : Entrée n'y enregistre jamais les
// présences. Le focus reste dans le champ après un choix, pour la personne
// suivante ; une phrase annonce ce qui a été fait.
export function AttendancePersonSearch({
  label,
  placeholder,
  members,
  presentMemberIds,
  presentExternalIds,
  disabled,
  onPickMember,
  onPickExternal,
  className,
}: AttendancePersonSearchProps) {
  const listboxId = useId();
  const listboxRef = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  // `repeat` alterne une espace insécable en fin de phrase : deux annonces
  // identiques de suite sont relues.
  const [announcement, setAnnouncement] = useState({ text: '', repeat: false });
  const term = query.trim();
  const debounced = useDebounce(term, 300);
  const externals = useExternals(
    { search: debounced || undefined, page: 1 },
    { enabled: debounced !== '' },
  );

  const memberMatches =
    members && term !== '' ? filterMembers(members, term) : [];
  // Seulement la réponse à la saisie affichée : pendant la frappe, la liste
  // garderait sinon les externes de la recherche précédente
  // (`keepPreviousData`), qui ne correspondent plus.
  const externalMatches =
    term !== '' && debounced === term && !externals.isPlaceholderData
      ? (externals.data?.data ?? [])
      : [];
  const options: SearchOption[] = [
    ...memberMatches.slice(0, MAX_RESULTS).map((member) => ({
      key: `m${member.id}`,
      kind: 'member' as const,
      member,
    })),
    ...externalMatches.slice(0, MAX_RESULTS).map((external) => ({
      key: `e${external.id}`,
      kind: 'external' as const,
      external: {
        id: external.id,
        last_name: external.last_name,
        first_name: external.first_name,
        type: external.type,
      },
    })),
  ];
  const searching =
    term !== '' && (debounced !== term || externals.isFetching);
  const hasMore =
    memberMatches.length > MAX_RESULTS ||
    (externalMatches.length > 0 &&
      (externals.data?.meta.total ?? 0) > MAX_RESULTS);
  const expanded = open && term !== '';
  const activeIndex = Math.max(
    0,
    options.findIndex((option) => option.key === activeKey),
  );
  const active = expanded ? options[activeIndex] : undefined;
  const getOptionId = (option: SearchOption) => `${listboxId}-${option.key}`;
  const activeId = active ? getOptionId(active) : undefined;

  // L'option choisie au clavier reste visible dans la liste, qui défile seule
  // (`scrollIntoView` ferait aussi défiler la page).
  useEffect(() => {
    const list = listboxRef.current;
    const option = activeId ? document.getElementById(activeId) : null;

    if (!list || !option) {
      return;
    }

    const top = option.offsetTop - list.offsetTop;

    if (top < list.scrollTop) {
      list.scrollTop = top;
    } else if (top + option.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = top + option.offsetHeight - list.clientHeight;
    }
  }, [activeId]);

  const pick = (option: SearchOption) => {
    const text =
      option.kind === 'member'
        ? (onPickMember?.(option.member) ?? '')
        : onPickExternal(option.external);

    setAnnouncement((previous) => ({ text, repeat: !previous.repeat }));
    setQuery('');
    setActiveKey(null);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) {
      return;
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);

      if (options.length === 0) {
        return;
      }

      const step = event.key === 'ArrowDown' ? 1 : -1;
      const index = expanded
        ? (activeIndex + step + options.length) % options.length
        : 0;
      setActiveKey(options[index].key);

      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();

      if (active) {
        pick(active);
      } else if (searching) {
        // Les externes ne sont pas encore arrivés (retard de la recherche) :
        // le champ reste ouvert, la phrase dit d'attendre.
        setAnnouncement((previous) => ({
          text: 'Recherche en cours, réessayez dans un instant.',
          repeat: !previous.repeat,
        }));
      } else {
        // Rien à choisir : ferme seulement le clavier du mobile.
        event.currentTarget.blur();
      }

      return;
    }

    if (event.key === 'Escape') {
      if (expanded) {
        event.preventDefault();
        setOpen(false);
      } else if (query !== '') {
        event.preventDefault();
        setQuery('');
      }
    }
  };

  const nobody = members
    ? `Personne ne correspond à « ${term} ».`
    : `Aucun externe ne correspond à « ${term} ».`;
  const status = [
    externals.isError && externalMatches.length === 0
      ? 'Impossible de chercher parmi les externes.'
      : null,
    searching
      ? options.length > 0
        ? 'Recherche parmi les externes…'
        : 'Recherche…'
      : options.length === 0 && !externals.isError
        ? nobody
        : null,
    hasMore ? "D'autres personnes correspondent : précisez la recherche." : null,
  ].filter(Boolean);

  return (
    <div className={cn('lg:max-w-md', className)}>
      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="text"
          role="combobox"
          aria-label={label}
          aria-expanded={expanded}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeId}
          autoComplete="off"
          spellCheck={false}
          maxLength={100}
          placeholder={placeholder}
          value={query}
          disabled={disabled}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setActiveKey(null);
            // Une nouvelle recherche efface la phrase du choix précédent, qui
            // ne serait plus forcément vraie (« Tout décocher » depuis).
            setAnnouncement((previous) => ({ ...previous, text: '' }));
          }}
          onFocus={(event) => {
            setOpen(true);

            // Sous `lg`, le clavier du téléphone couvre le bas de l'écran : un
            // champ placé bas remonte en haut de la page pour laisser la place
            // à la liste. Déjà dans le premier quart de l'écran, il laisse
            // assez de place et ne bouge pas : pas de saut de page à chaque
            // retour dans le champ. `behavior: 'auto'` suit le CSS : aucun
            // défilement animé imposé (« réduire les animations » respecté).
            const field = event.currentTarget;
            if (
              !window.matchMedia(LG_MEDIA_QUERY).matches &&
              field.getBoundingClientRect().top > window.innerHeight / 4
            ) {
              field.scrollIntoView({ block: 'start', behavior: 'auto' });
            }
          }}
          // Après Échap, le champ garde le focus : un clic dedans rouvre la
          // liste, que `onFocus` ne rouvrirait pas.
          onClick={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          className="h-12 rounded-xl border-transparent bg-muted pl-12 text-base md:text-base lg:border-input lg:bg-background dark:bg-muted dark:lg:bg-card"
        />
        {/* Le champ garde le focus pendant un appui dans la liste (option,
            barre de défilement, phrase d'état) : la liste reste ouverte
            jusqu'au choix, et le clavier du mobile ne se ferme pas. */}
        <div
          hidden={!expanded}
          onMouseDown={(event) => event.preventDefault()}
          className="absolute inset-x-0 top-full z-35 mt-2 overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-lg"
        >
          <ul
            ref={listboxRef}
            id={listboxId}
            role="listbox"
            aria-label={label}
            aria-busy={searching || undefined}
            className="max-h-72 overflow-y-auto"
          >
            {options.map((option) => {
              const isActive = option === active;
              const optionId = getOptionId(option);

              return (
                <li
                  key={option.key}
                  id={optionId}
                  role="option"
                  aria-selected={isActive}
                  onClick={() => pick(option)}
                  className={cn(
                    'flex min-h-14 cursor-pointer items-center gap-3 px-4 py-2',
                    isActive && 'bg-muted',
                  )}
                >
                  {option.kind === 'member' ? (
                    <MemberOption
                      member={option.member}
                      present={presentMemberIds?.has(option.member.id) ?? false}
                    />
                  ) : (
                    <ExternalOption
                      external={option.external}
                      present={presentExternalIds.has(option.external.id)}
                    />
                  )}
                </li>
              );
            })}
          </ul>
          {status.length > 0 ? (
            <p
              className={cn(
                'px-4 py-3 text-base text-muted-foreground',
                options.length > 0 && 'border-t',
              )}
            >
              {status.join(' ')}
            </p>
          ) : null}
        </div>
      </div>
      <p role="status" className="sr-only">
        {expanded && !searching ? formatResultsCount(options.length) : ''}
      </p>
      {/* Zone toujours présente, vide jusqu'au premier choix : une zone
          ajoutée en même temps que son texte ne serait pas toujours lue. */}
      <div role="status">
        {announcement.text ? (
          <p className="mt-2 text-base text-muted-foreground">
            {`${announcement.text}${announcement.repeat ? '\u00a0' : ''}`}
          </p>
        ) : null}
      </div>
    </div>
  );
}

// Un membre proposé : pastille du pupitre, nom et surnom, puis « Membre ·
// Soprano · inscrit · présent ».
function MemberOption({
  member,
  present,
}: {
  member: AttendanceMember;
  present: boolean;
}) {
  const details = [
    'Membre',
    findVoice(member.voice_group)?.label,
    member.subscribed ? 'inscrit' : null,
    present ? 'présent' : null,
  ].filter(Boolean);

  return (
    <>
      <span aria-hidden className="flex size-8 shrink-0 items-center justify-center">
        <VoiceDot voice={member.voice_group} className="size-8" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-semibold wrap-anywhere">
          {getFullName(member) || 'Nom non renseigné'}
          {member.nick_name ? (
            <span className="font-normal text-muted-foreground">
              {` (${member.nick_name})`}
            </span>
          ) : null}
        </span>
        <span className="block text-base text-muted-foreground">
          {details.join(' · ')}
        </span>
      </span>
    </>
  );
}

// Un externe proposé : nom, puis « Externe · Musicien · présent ».
function ExternalOption({
  external,
  present,
}: {
  external: FoundExternal;
  present: boolean;
}) {
  const details = [
    'Externe',
    getExternalTypeLabel(external.type),
    present ? 'présent' : null,
  ].filter(Boolean);

  return (
    <>
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"
      >
        <UserRound className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-semibold wrap-anywhere">
          {getFullName(external)}
        </span>
        <span className="block text-base text-muted-foreground">
          {details.join(' · ')}
        </span>
      </span>
    </>
  );
}
