import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { getChoirSettings, updateChoirSettings } from '../api/choir-settings';
import { massKeys } from '../keys';

// Réglages de la chorale (KAN-106) : l'heure habituelle, proposée par
// « Nouvelle messe ». Lus aussi par la liste des messes, pour que la fenêtre
// s'ouvre avec l'heure déjà connue. Avec `fresh`, relus à chaque ouverture de
// l'écran (« Réglages des messes » : le formulaire ne lit sa valeur qu'au
// montage).
export function useChoirSettings({ fresh = false }: { fresh?: boolean } = {}) {
  return useQuery({
    queryKey: massKeys.choirSettings(),
    queryFn: getChoirSettings,
    networkMode: 'always',
    refetchOnMount: fresh ? 'always' : true,
  });
}

// Heure habituelle des messes et calendrier des lectures (KAN-109) (« Réglages
// des messes », admin et secrétaire).
// La réponse remplace le cache : « Nouvelle messe » propose aussitôt la
// nouvelle heure. Les erreurs 422 sont posées sous le champ par l'écran ; les
// autres ouvrent un toast.
export function useUpdateChoirSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateChoirSettings,
    networkMode: 'always',
    onSuccess: (settings, input) => {
      queryClient.setQueryData(massKeys.choirSettings(), settings);

      if (input.aelf_zone !== undefined) {
        // Le nom proposé par l'AELF dépend du calendrier : celui des dates déjà
        // lues (gardé 24 h) est oublié (revue de la PR).
        queryClient.removeQueries({
          queryKey: [...massKeys.all, 'liturgical-day'],
        });
        toast.success('Calendrier des lectures enregistré.');

        return;
      }

      toast.success(
        settings.mass_time === null
          ? 'Heure habituelle retirée.'
          : 'Heure habituelle enregistrée.',
      );
    },
  });
}
