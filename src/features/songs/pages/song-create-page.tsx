import { SongForm } from '../components/song-form';

// « Nouveau chant » (KAN-13, KAN-4) : le formulaire d'un chant, champs vides.
// Le droit « gérer le répertoire » est contrôlé par `RequireRight` dans le
// routeur (KAN-114) ; la vraie barrière reste la Policy du back (403).
export function SongCreatePage() {
  return <SongForm />;
}
