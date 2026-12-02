import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';

import { LG_MEDIA_QUERY, useMediaQuery } from '@/hooks/use-media-query';
import { getSongPath } from '@/lib/paths';
import { cn } from '@/lib/utils';

import { getLibrettoPageLabel, getShownPage } from '../libretti';
import { getMatchedAliasLabel } from '../utils';
import type { SongCategory, SongLibretto, SongListItem } from '../types';
import { CategoryBadges } from './category-badges';
import { CategoryDot } from './category-dot';
import { SongQuickButtons } from './song-quick-buttons';

// Valeur affichée quand l'auteur ou la page ne sont pas renseignés.
const EMPTY_VALUE = '-';

type SongsListProps = {
  songs: SongListItem[];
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

// Ligne sous le titre, en mobile : « John Francis Wade · ● Noël · ● Marial »
// (maquette mobile 01-Repertoire ; catégories de KAN-95, rangées par famille).
// Chaque partie est omise si elle manque, la ligne entière si tout manque.
function SongRowDetails({
  author,
  categories,
}: {
  author: string | null;
  categories: SongCategory[];
}) {
  if (!author && categories.length === 0) {
    return null;
  }

  return (
    <p className="flex min-w-0 flex-wrap items-center gap-x-2 text-muted-foreground">
      {author ? <span className="min-w-0 truncate">{author}</span> : null}
      {categories.map((category, index) => (
        <span key={category.id} className="inline-flex items-center gap-2">
          {author || index > 0 ? <span aria-hidden>·</span> : null}
          <span className="inline-flex items-center gap-1.5">
            <CategoryDot color={category.color} />
            {category.name}
          </span>
        </span>
      ))}
    </p>
  );
}

// Mise en page mobile (sous `lg`, maquette mobile 01-Repertoire) : titre en
// Cormorant Garamond, auteur et catégories en dessous, page du livret à droite
// (KAN-96), puis les boutons « Écouter » et « Partition » (KAN-100). Le lien
// est sur le titre et couvre toute la ligne (`after:absolute after:inset-0`, la
// ligne est `relative`), sauf les boutons, posés au-dessus (`relative z-10`) :
// un lien ne peut pas en contenir un autre. Les séparateurs vont d'un bord à
// l'autre de l'écran.
function SongsRows({ songs, librettoId }: SongsListProps) {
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
              {song.matched_alias ? (
                <p className="wrap-anywhere text-muted-foreground italic">
                  {getMatchedAliasLabel(song.matched_alias)}
                </p>
              ) : null}
              <SongRowDetails
                author={song.author}
                categories={song.categories ?? []}
              />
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

// Mise en page web (dès `lg`, maquette web 01-Repertoire) : colonnes Titre,
// Auteur, Catégories (badges, KAN-95 : plusieurs possibles, rangées par
// famille) et Livret (« ● Livret bleu · p. 41 », KAN-96 : à la place de la
// cote, qui reste sur la fiche), les boutons « Écouter » et « Partition »
// (KAN-100), puis le chevron. Le lien est sur le titre et couvre toute la
// ligne (`after:absolute after:inset-0`, la ligne est `relative`), sauf les
// boutons, posés au-dessus (`relative z-10`).
function SongsTable({ songs, librettoId }: SongsListProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border bg-card">
      <table className="w-full text-left text-base">
        <thead>
          <tr className="border-b text-xs font-bold tracking-wider text-muted-foreground uppercase">
            <th scope="col" className="w-2/5 px-5 py-4">
              Titre
            </th>
            <th scope="col" className="px-5 py-4">
              Auteur
            </th>
            <th scope="col" className="px-5 py-4">
              Catégories
            </th>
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
                <td className="px-5 py-3">
                  <Link
                    to={getSongPath(song.id)}
                    className="font-heading text-xl font-semibold wrap-anywhere outline-none after:absolute after:inset-0 focus-visible:after:ring-3 focus-visible:after:ring-ring/50 focus-visible:after:ring-inset"
                  >
                    {song.title}
                  </Link>
                  {song.matched_alias ? (
                    <span className="block wrap-anywhere text-muted-foreground italic">
                      {getMatchedAliasLabel(song.matched_alias)}
                    </span>
                  ) : null}
                </td>
                <td className="px-5 py-3">{song.author ?? EMPTY_VALUE}</td>
                <td className="px-5 py-3">
                  {song.categories && song.categories.length > 0 ? (
                    <CategoryBadges categories={song.categories} />
                  ) : (
                    EMPTY_VALUE
                  )}
                </td>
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
export function SongsList({ songs, librettoId }: SongsListProps) {
  const isWeb = useMediaQuery(LG_MEDIA_QUERY);

  return isWeb ? (
    <SongsTable songs={songs} librettoId={librettoId} />
  ) : (
    <SongsRows songs={songs} librettoId={librettoId} />
  );
}
