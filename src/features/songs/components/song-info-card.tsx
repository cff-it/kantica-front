import { useId } from 'react';

import { FormField } from '@/components/common/form-field';
import { useCurrentUser } from '@/features/auth';
import { hasRight } from '@/lib/rights';

import { useSongForm } from '../hooks/use-song-form';
import type { Song } from '../types';
import { SongAliasesField } from './song-aliases-field';
import { SongCategoriesField } from './song-categories-field';
import { SongLibrettiField } from './song-libretti-field';
import { SongLinksField } from './song-links-field';
import { SongMassSettingField } from './song-mass-setting-field';
import { SongScoresField } from './song-scores-field';

// Champs Titre, Auteur et Cote (maquette 03-Repertoire-et-voix, « Édition
// cantique »). Deux mises en page, une seule bascule (`lg`) :
// - mobile : champs à plat, Auteur et Cote sur une même ligne ;
// - web : carte « Informations » à gauche des strophes, champs empilés.
// Sous le titre, les noms usuels (KAN-98, `SongAliasesField`). Puis les
// catégories (KAN-95, `SongCategoriesField`), rangées par famille, et
// la page du chant dans chaque livret (KAN-96, `SongLibrettiField`) et sa messe
// chantée (KAN-99, `SongMassSettingField`). Enfin les liens (KAN-100,
// `SongLinksField`, enregistrés avec le chant) et les partitions
// (`SongScoresField`, envoyées aussitôt ; pour un chant déjà enregistré), avec
// le droit « déposer des partitions » (KAN-114).
type SongInfoCardProps = {
  // Chant modifié ; absent pour un nouveau chant.
  song?: Song;
};

export function SongInfoCard({ song }: SongInfoCardProps) {
  const titleId = useId();
  const { data: user } = useCurrentUser();
  const {
    register,
    formState: { errors },
  } = useSongForm();

  return (
    <section
      aria-labelledby={titleId}
      className="lg:rounded-2xl lg:border lg:bg-card lg:p-6"
    >
      <h2
        id={titleId}
        className="sr-only font-sans text-xs font-bold tracking-wider text-muted-foreground uppercase lg:not-sr-only lg:mb-4"
      >
        Informations
      </h2>
      <div className="flex flex-col gap-4 lg:gap-5">
        <FormField
          label="Titre"
          required
          autoComplete="off"
          error={errors.title?.message}
          {...register('title')}
        />
        <SongAliasesField />
        <div className="flex gap-3 lg:flex-col lg:gap-5">
          <div className="min-w-0 flex-1 lg:flex-none">
            <FormField
              label="Auteur"
              autoComplete="off"
              error={errors.author?.message}
              {...register('author')}
            />
          </div>
          <div className="w-28 shrink-0 lg:w-auto">
            <FormField
              label="Cote"
              autoComplete="off"
              error={errors.reference?.message}
              {...register('reference')}
            />
          </div>
        </div>
        <SongCategoriesField />
        <SongLibrettiField />
        <SongMassSettingField />
        <SongLinksField />
        {hasRight(user, 'upload_scores') ? (
          <SongScoresField songId={song?.id} scores={song?.scores ?? []} />
        ) : null}
      </div>
    </section>
  );
}
