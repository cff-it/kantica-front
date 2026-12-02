import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { paths } from '@/lib/paths';

import { DisplaySection } from '../components/display-section';
import { SongListColumnsSection } from '../components/song-list-columns-section';
import { usePreferences } from '../hooks/use-preferences';
import { useToggleSongListColumn } from '../hooks/use-toggle-song-list-column';

// « Préférences » (`/profile/preferences`, KAN-103), ouvert depuis le Profil,
// pour tous les rôles : les informations de la liste du répertoire, puis le
// thème et la taille du texte des paroles. Chaque choix s'enregistre aussitôt
// sur le compte ; un échec ouvre une notification et la case revient à la
// valeur du compte.
export function PreferencesPage() {
  const preferences = usePreferences();
  const toggleColumn = useToggleSongListColumn();
  const data = preferences.data;

  return (
    <div className="space-y-6 px-1 lg:space-y-8 lg:px-0">
      <header>
        <div className="-mt-3 lg:-mt-3.5">
          {/* Nom accessible « Mon profil », le texte affiché dès `lg` (masqué
              visuellement sous `lg`, où seul le chevron s'affiche), comme
              l'historique de présence. */}
          <Link
            to={paths.profile}
            className="-ml-2 inline-flex h-11 items-center gap-1 rounded-lg px-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <ChevronLeft
              aria-hidden
              className="size-6 text-foreground lg:size-5 lg:text-link"
            />
            <span className="max-lg:sr-only">Mon profil</span>
          </Link>
        </div>
        <h1 className="mt-1 text-[32px] leading-tight lg:-mt-2 lg:text-4xl lg:leading-tight">
          Préférences
        </h1>
      </header>

      {data ? (
        <div className="grid gap-6 lg:grid-cols-2 lg:items-start lg:gap-8">
          <SongListColumnsSection
            columns={data.song_list_columns}
            onToggle={toggleColumn}
          />
          <DisplaySection />
        </div>
      ) : preferences.isError ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 py-12 text-center"
        >
          <p className="text-destructive">
            Impossible de charger vos préférences.
          </p>
          <Button
            variant="outline"
            className="h-12 rounded-xl px-5 text-base font-semibold"
            onClick={() => void preferences.refetch()}
          >
            Réessayer
          </Button>
        </div>
      ) : (
        <p role="status" className="py-12 text-center text-muted-foreground">
          Chargement des préférences…
        </p>
      )}
    </div>
  );
}
