import { Link } from 'react-router';

import { getSongPath } from '@/lib/paths';

import type { MassSetting } from '../types';

type SongMassSettingProps = {
  // Chant de la fiche, retiré des autres chants du groupe.
  songId: number;
  massSetting: MassSetting;
};

// Bloc « Messe chantée » de la fiche d'un chant (KAN-99) : son nom, son
// compositeur et les autres chants du groupe, chacun ouvrant sa fiche.
export function SongMassSetting({ songId, massSetting }: SongMassSettingProps) {
  const others = (massSetting.songs ?? []).filter(({ id }) => id !== songId);

  return (
    <section
      aria-label="Messe chantée"
      className="mx-auto mt-5 max-w-180 rounded-2xl border bg-card px-5 py-4 lg:mt-6 lg:px-7"
    >
      <p className="text-[13px] leading-5 font-bold tracking-widest text-muted-foreground uppercase">
        Messe chantée
      </p>
      <p className="mt-1 text-lg font-semibold wrap-anywhere">
        {massSetting.name}
        {massSetting.composer ? (
          <span className="font-normal text-muted-foreground">
            {` · ${massSetting.composer}`}
          </span>
        ) : null}
      </p>
      {others.length > 0 ? (
        <ul
          aria-label="Autres chants de cette messe chantée"
          className="mt-1 flex flex-wrap gap-x-4"
        >
          {others.map((song) => (
            <li key={song.id}>
              <Link
                to={getSongPath(song.id)}
                className="inline-flex min-h-11 items-center rounded-md text-base font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {song.title}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
