import { useId } from 'react';

import { FormField } from '@/components/common/form-field';

import { useSongForm } from '../hooks/use-song-form';
import { SongAliasesField } from './song-aliases-field';
import { SongCategoriesField } from './song-categories-field';
import { SongLibrettiField } from './song-libretti-field';
import { SongMassSettingField } from './song-mass-setting-field';

// Champs Titre, Auteur et Cote (maquette 03-Repertoire-et-voix, « Édition
// cantique »). Deux mises en page, une seule bascule (`lg`) :
// - mobile : champs à plat, Auteur et Cote sur une même ligne ;
// - web : carte « Informations » à gauche des strophes, champs empilés.
// Sous le titre, les noms usuels (KAN-98, `SongAliasesField`). Puis les
// catégories (KAN-95, `SongCategoriesField`), rangées par famille, et
// la page du chant dans chaque livret (KAN-96, `SongLibrettiField`) et sa messe
// chantée (KAN-99, `SongMassSettingField`).
export function SongInfoCard() {
  const titleId = useId();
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
      </div>
    </section>
  );
}
