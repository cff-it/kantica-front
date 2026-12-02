import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

import type { SongListColumn } from '@/features/profile';
import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';
import { getSongPath } from '@/lib/paths';
import { cn } from '@/lib/utils';

import { getLibrettoPageLabel, getShownPage } from '../libretti';
import type { SongLibretto, SongListItem } from '../types';
import { formatLastSung } from '../utils';
import { CategoryBadges } from './category-badges';
import { CategoryDot } from './category-dot';
import { SongMatchDetails } from './song-match-details';
import { SongQuickButtons } from './song-quick-buttons';

// Valeur affichée quand une information n'est pas renseignée.
const EMPTY_VALUE = '-';

type SongsListProps = {
  songs: SongListItem[];
  // Informations choisies dans « Préférences » (KAN-103), en plus du titre, de
  // la page et des boutons rapides, toujours affichés.
  columns: readonly SongListColumn[];
  // Livret choisi au-dessus de la liste (KAN-96) : la page montrée est celle
  // de ce livret, sinon celle du premier livret du chant.
  librettoId?: number;
};

// Page d'un chant en mobile, à droite du titre (KAN-96) : « ● p. 41 », la
// pastille à la couleur du livret ; un lecteur d'écran entend « Livret bleu,
// page 41 ».
function RowPage({ libretto }: { libretto: SongLibretto }) {
  return (
    <span className="flex shrink-0 items-center gap-1.5 text-muted-foreground tabular-nums">
      <CategoryDot color={libretto.color} />
      <span aria-hidden>p. {libretto.page}</span>
      <span className="sr-only">{`${libretto.name}, page ${libretto.page}`}</span>
    </span>
  );
}

// Chevron de fin de ligne (maquettes mobile et web) : décoratif, le lien porte
// le nom accessible (le titre du chant).
function RowChevron({ className }: { className?: string }) {
  return (
    <ChevronRight
      aria-hidden
      className={cn('size-5 shrink-0 text-muted-foreground', className)}
    />
  );
}

// Ligne sous le titre, en mobile : les informations choisies, dans l'ordre des
// colonnes du tableau (KAN-103) : « John Francis Wade · ● Noël · ● Entrée ·
// Messe des anges · Cote 041 · Chanté le 29 nov. 2026 » (maquette mobile
// 01-Repertoire pour l'auteur et les catégories). Chaque partie est omise si
// elle manque, la ligne entière si tout manque. Le « · » est posé dans la marge
// gauche de chaque partie, et la liste décalée d'autant sous un cadre qui
// rogne : en début de ligne (la première partie, ou celle qui passe à la ligne
// suivante), il est caché.
function SongRowDetails({
  song,
  columns,
}: {
  song: SongListItem;
  columns: readonly SongListColumn[];
}) {
  const shows = (column: SongListColumn) => columns.includes(column);
  const text = (value: string) => (
    <span className="min-w-0 truncate">{value}</span>
  );
  const parts: { key: string; content: ReactNode }[] = [];

  if (shows('author') && song.author) {
    parts.push({ key: 'author', content: text(song.author) });
  }

  if (shows('categories')) {
    for (const category of song.categories ?? []) {
      parts.push({
        key: `category-${category.id}`,
        content: (
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <CategoryDot color={category.color} />
            {text(category.name)}
          </span>
        ),
      });
    }
  }

  if (shows('mass_setting') && song.mass_setting) {
    parts.push({ key: 'mass-setting', content: text(song.mass_setting.name) });
  }

  if (shows('reference') && song.reference) {
    parts.push({ key: 'reference', content: text(`Cote ${song.reference}`) });
  }

  if (shows('last_sung') && song.last_sung_at) {
    parts.push({
      key: 'last-sung',
      content: text(`Chanté le ${formatLastSung(song.last_sung_at)}`),
    });
  }

  if (parts.length === 0) {
    return null;
  }

  return (
    <div className="min-w-0 overflow-hidden">
      <p className="-ml-5 flex flex-wrap items-center text-muted-foreground">
        {parts.map((part) => (
          <span
            key={part.key}
            className="relative inline-flex max-w-full min-w-0 items-center pl-5"
          >
            <span aria-hidden className="absolute left-0 w-5 text-center">
              ·
            </span>
            {part.content}
          </span>
        ))}
      </p>
    </div>
  );
}

// Mise en page mobile (sous `lg`, maquette mobile 01-Repertoire) : titre en
// Cormorant Garamond, informations choisies en dessous, page du livret à
// droite (KAN-96), puis les boutons « Écouter » et « Partition » (KAN-100). Le
// lien est sur le titre et couvre toute la ligne (`after:absolute
// after:inset-0`, la ligne est `relative`), sauf les boutons, posés au-dessus
// (`relative z-10`) : un lien ne peut pas en contenir un autre. Les séparateurs
// vont d'un bord à l'autre de l'écran.
function SongsRows({ songs, columns, librettoId }: SongsListProps) {
  return (
    <ul className="-mx-4 divide-y">
      {songs.map((song) => {
        const page = getShownPage(song.libretti, librettoId);

        return (
          <li
            key={song.id}
            className="relative flex items-center gap-3 px-4 py-2.5"
          >
            <div className="min-w-0 flex-1 space-y-0.5">
              <Link
                to={getSongPath(song.id)}
                className="block font-heading text-xl leading-tight font-semibold wrap-anywhere outline-none after:absolute after:inset-0 focus-visible:after:ring-3 focus-visible:after:ring-ring/50 focus-visible:after:ring-inset"
              >
                {song.title}
              </Link>
              <SongMatchDetails song={song} shown={columns} />
              <SongRowDetails song={song} columns={columns} />
            </div>
            {page ? <RowPage libretto={page} /> : null}
            <SongQuickButtons
              title={song.title}
              link={song.first_link}
              score={song.first_score}
              className="relative z-10 -mx-1.5"
            />
            <RowChevron />
          </li>
        );
      })}
    </ul>
  );
}

// Colonnes du tableau web que le compte choisit (KAN-103), dans l'ordre de
// « Préférences ». Une information absente s'affiche « - ».
const OPTIONAL_COLUMNS: readonly {
  column: SongListColumn;
  header: string;
  className?: string;
  cell: (song: SongListItem) => ReactNode;
}[] = [
  {
    column: 'author',
    header: 'Auteur',
    cell: (song) => song.author ?? EMPTY_VALUE,
  },
  {
    column: 'categories',
    header: 'Catégories',
    // Une pastille ne se coupe pas en deux : la colonne, plus étroite quand
    // d'autres sont choisies, s'élargit à la plus longue.
    cell: (song) =>
      song.categories && song.categories.length > 0 ? (
        <CategoryBadges
          categories={song.categories}
          className="[&>li]:whitespace-nowrap"
        />
      ) : (
        EMPTY_VALUE
      ),
  },
  {
    column: 'mass_setting',
    header: 'Messe chantée',
    cell: (song) => song.mass_setting?.name ?? EMPTY_VALUE,
  },
  {
    column: 'reference',
    header: 'Cote',
    className: 'tabular-nums',
    cell: (song) => song.reference ?? EMPTY_VALUE,
  },
  {
    column: 'last_sung',
    header: 'Dernière fois chanté',
    className: 'whitespace-nowrap tabular-nums',
    cell: (song) =>
      song.last_sung_at ? formatLastSung(song.last_sung_at) : EMPTY_VALUE,
  },
];

// Mise en page web (dès `lg`, maquette web 01-Repertoire) : Titre, les
// colonnes choisies dans « Préférences » (KAN-103 ; auteur et catégories par
// défaut, badges des catégories rangées par famille, KAN-95), Livret (« ● Livret
// bleu · p. 41 », KAN-96), les boutons « Écouter » et « Partition » (KAN-100),
// puis le chevron. Au-delà de deux colonnes choisies, le titre prend moins de
// place, jamais moins de 11 rem : quand tout ne tient pas (cinq colonnes vers
// 1024 px), le tableau défile dans sa carte, qui est `relative` pour garder
// aussi les textes `sr-only` des en-têtes (sans quoi la page entière
// défilerait). Le lien est sur le titre et couvre toute la ligne
// (`after:absolute after:inset-0`, la ligne est `relative`), sauf les boutons,
// posés au-dessus (`relative z-10`).
function SongsTable({ songs, columns, librettoId }: SongsListProps) {
  const shown = OPTIONAL_COLUMNS.filter(({ column }) =>
    columns.includes(column),
  );

  return (
    <div className="relative overflow-x-auto rounded-2xl border bg-card">
      <table className="w-full text-left text-base">
        <thead>
          <tr className="border-b text-xs font-bold tracking-wider text-muted-foreground uppercase">
            <th
              scope="col"
              className={cn('px-5 py-4', shown.length > 2 ? 'w-1/4' : 'w-2/5')}
            >
              Titre
            </th>
            {shown.map(({ column, header }) => (
              <th key={column} scope="col" className="px-5 py-4">
                {header}
              </th>
            ))}
            <th scope="col" className="px-5 py-4">
              Livret
            </th>
            <th scope="col" className="w-0 px-1 py-4">
              <span className="sr-only">Écouter et partition</span>
            </th>
            <th scope="col" className="w-14 px-5 py-4">
              <span className="sr-only">Fiche</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {songs.map((song) => {
            const page = getShownPage(song.libretti, librettoId);

            return (
              <tr
                key={song.id}
                className="relative transition-colors hover:bg-muted/50 has-focus-visible:bg-muted/50"
              >
                <td className="min-w-44 px-5 py-3">
                  <Link
                    to={getSongPath(song.id)}
                    className="font-heading text-xl font-semibold wrap-anywhere outline-none after:absolute after:inset-0 focus-visible:after:ring-3 focus-visible:after:ring-ring/50 focus-visible:after:ring-inset"
                  >
                    {song.title}
                  </Link>
                  <SongMatchDetails song={song} shown={columns} />
                </td>
                {shown.map(({ column, className, cell }) => (
                  <td key={column} className={cn('px-5 py-3', className)}>
                    {cell(song)}
                  </td>
                ))}
                <td className="px-5 py-3 text-muted-foreground tabular-nums">
                  {page ? (
                    <span className="inline-flex items-center gap-2 whitespace-nowrap">
                      <CategoryDot color={page.color} />
                      {getLibrettoPageLabel(page)}
                    </span>
                  ) : (
                    EMPTY_VALUE
                  )}
                </td>
                <td className="px-1 py-1">
                  <SongQuickButtons
                    title={song.title}
                    link={song.first_link}
                    score={song.first_score}
                    className="relative z-10"
                  />
                </td>
                <td className="px-5 py-3">
                  <RowChevron className="ml-auto" />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// Répertoire : une seule des deux mises en page est montée, selon la bascule
// `lg` du layout (barre latérale ou barre d'onglets).
export function SongsList({ songs, columns, librettoId }: SongsListProps) {
  const isWeb = useMediaQuery(LG_MEDIA_QUERY);

  return isWeb ? (
    <SongsTable songs={songs} columns={columns} librettoId={librettoId} />
  ) : (
    <SongsRows songs={songs} columns={columns} librettoId={librettoId} />
  );
}
