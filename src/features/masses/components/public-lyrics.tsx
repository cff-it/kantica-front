import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router';

import { SongLyrics, type SongSection } from '@/features/songs';
import { getMassPath } from '@/lib/paths';

import type { PublicLyricsSection, PublicMassLyrics } from '../types';
import { PublicBrand } from './public-mass-header';

// Les sections de la messe au format de la fiche du cantique (`SongLyrics`) :
// un rang propre à chaque élément, une même section pouvant revenir (refrain
// répété) ; une section sans type se lit comme un couplet.
function toSongSections(sections: PublicLyricsSection[]): SongSection[] {
  return sections.map((section, index) => ({
    id: index,
    uuid: '',
    type: section.type ?? 'couplet',
    label: null,
    number: section.number,
    display_number: section.number,
    display_label: section.label,
    text: section.text,
    position: index,
  }));
}

type PublicLyricsProps = {
  // UUID de la messe (KAN-105) : retour au programme.
  uuid: string;
  lyrics: PublicMassLyrics;
  // Marque de la chorale en tête : pour la page publique ; un membre connecté
  // lit les paroles dans l'application, qui la montre déjà.
  brand?: boolean;
};

// Paroles d'un chant du programme (KAN-11, lien « Paroles ») : pas de maquette
// dédiée ; l'affichage est celui de la fiche du chant (`SongLyrics`), avec les
// strophes chantées dans l'ordre de la messe.
export function PublicLyrics({ uuid, lyrics, brand = true }: PublicLyricsProps) {
  return (
    <article>
      {brand ? <PublicBrand /> : null}
      <Link
        to={getMassPath(uuid)}
        className={
          brand
            ? '-ml-2 mt-6 inline-flex h-11 items-center gap-1 rounded-lg px-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:mt-9'
            : '-mt-3 -ml-2 inline-flex h-11 items-center gap-1 rounded-lg px-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:-mt-3.5'
        }
      >
        <ChevronLeft aria-hidden className="size-5" />
        Programme
      </Link>
      <header className="mt-2">
        <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
          {lyrics.part.name}
        </p>
        <h1 className="mt-1 text-[34px] leading-tight wrap-anywhere lining-nums lg:text-4xl">
          {lyrics.song.title}
        </h1>
        {lyrics.song.author ? (
          <p className="mt-1 text-base text-muted-foreground">{lyrics.song.author}</p>
        ) : null}
      </header>
      <SongLyrics sections={toSongSections(lyrics.sections)} step={0} />
    </article>
  );
}
