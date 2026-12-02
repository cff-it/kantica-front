import { useQuery } from '@tanstack/react-query';

import { getSong } from '../api/get-song';
import { songKeys } from '../keys';

// Un cantique et ses sections : fiche du cantique (KAN-25) et formulaire
// « Modifier le cantique ».
//
// `networkMode: 'always'` : hors ligne, le mode par défaut met la requête en
// pause et l'écran resterait sur « Chargement du cantique… » ; ici elle échoue
// et l'erreur s'affiche avec « Réessayer » (comme `useSongs`).
//
// `refetchOnMount: 'always'` : le formulaire ne lit ses valeurs de départ
// qu'au montage, et le PUT est complet (`section_id` et `notes` repartent tels
// que lus). Un cache encore frais (`staleTime` de 30 s) ferait modifier des
// sections périmées : on recharge toujours à l'ouverture, `SongLoader`
// attendant ce rechargement avant d'afficher le formulaire. La fiche suit la
// même règle : elle montre les paroles telles qu'elles sont en base.
//
// `refetchOnWindowFocus: true` : les adresses signées des partitions (KAN-100)
// ne valent que 2 heures, 10 minutes pour l'admin d'une partition masquée. Au
// retour sur l'onglet, la fiche et le bloc « Partitions » du formulaire les
// rechargent (revue de la PR). Le formulaire ne relit pas ses valeurs.
export function useSong(id: number) {
  return useQuery({
    queryKey: songKeys.detail(id),
    queryFn: () => getSong(id),
    networkMode: 'always',
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });
}
