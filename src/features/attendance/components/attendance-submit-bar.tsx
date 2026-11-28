import { ActionButton } from '@/components/common/action-button';

type AttendanceSubmitBarProps = {
  saving: boolean;
};

// Bouton « Enregistrer les présences » fixe, sous `lg` seulement (dès `lg`, il
// est dans l'en-tête). Posé au-dessus de la barre d'onglets, comme
// `ImportActionBar` de `members` : la hauteur de la barre d'onglets est
// recopiée ici (3,5 rem, bordure de 1 px, zone du geste d'accueil), faute de
// variable commune sur cette branche. Le formulaire garde `pb-24` pour que la
// barre ne cache pas la fin de la liste.
export function AttendanceSubmitBar({ saving }: AttendanceSubmitBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-[calc(3.5rem+1px+env(safe-area-inset-bottom))] z-30 border-t bg-background px-4 py-3 lg:hidden">
      <div className="mx-auto max-w-5xl">
        <ActionButton type="submit" loading={saving}>
          Enregistrer les présences
        </ActionButton>
      </div>
    </div>
  );
}
