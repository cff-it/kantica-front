import type { AttendanceView } from '../types';
import { usePreferences } from './use-preferences';
import { useUpdatePreferences } from './use-update-preferences';

// Vue de la saisie des présences choisie par le compte (KAN-121), gardée d'un
// événement à l'autre et d'un appareil à l'autre. `view` vaut undefined tant
// que les préférences se chargent (l'écran attend, plutôt que de changer de vue
// sous les yeux), null sans choix enregistré ou si elles n'ont pas pu être
// lues : dès le premier essai en échec, sans attendre les suivants, pour qu'un
// réglage d'affichage ne retarde jamais la saisie. Une réponse sans la clé
// (back d'avant KAN-121, déploiement décalé) compte aussi comme « sans choix ».
// `saveView` enregistre un nouveau choix (mise à jour optimiste, échec signalé
// par `useUpdatePreferences`).
export function useAttendanceView(): {
  view: AttendanceView | null | undefined;
  saveView: (view: AttendanceView) => void;
} {
  const { data, isError, failureCount } = usePreferences();
  const { mutate } = useUpdatePreferences();

  return {
    view: data
      ? (data.attendance_view ?? null)
      : isError || failureCount > 0
        ? null
        : undefined,
    saveView: (view) => mutate({ attendance_view: view }),
  };
}
