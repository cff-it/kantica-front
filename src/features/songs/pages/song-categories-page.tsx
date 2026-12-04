import { SongCategoriesManager } from '../components/song-categories-manager';

// « Catégories » (KAN-95, droit « gérer le répertoire ») : ouvert par le
// bouton « Catégories » du répertoire. L'ancienne adresse de l'écran des thèmes y renvoie.
export function SongCategoriesPage() {
  return <SongCategoriesManager />;
}
