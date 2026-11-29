import { ActionButton } from '@/components/common/action-button';

type AttendanceSubmitBarProps = {
  saving: boolean;
};

// Bouton « Enregistrer les présences » fixe, sous `lg` seulement (dès `lg`, il
// est dans l'en-tête). Posé au-dessus de la barre d'onglets de `AppLayout`, dont
// la hauteur est la variable `--tabbar-height` de `index.css` (comme
// `SongSubmitBar` et `ImportActionBar`). Le formulaire garde `pb-24` pour que la
// barre ne cache pas la fin de la liste.
export function AttendanceSubmitBar({ saving }: AttendanceSubmitBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-(--tabbar-height) z-30 border-t bg-background px-4 py-3 lg:hidden">
      <div className="mx-auto max-w-5xl">
        <ActionButton type="submit" loading={saving}>
          Enregistrer les présences
        </ActionButton>
      </div>
    </div>
  );
}
