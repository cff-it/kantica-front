import {
  useQuery,
  type Query,
  type QueryClient,
} from '@tanstack/react-query';

import { getMassSlideImage } from '../api/mass-slide-images';
import { massKeys } from '../keys';

// Images des diapositives (KAN-127) : le fichier, lu avec le jeton, est gardé
// dans le cache en adresse `blob:` (`URL.createObjectURL`), que les dessins
// d'une même image partagent (diapositive, miniature, projection). Une adresse
// `blob:` retient son fichier jusqu'à `URL.revokeObjectURL` : elle est rendue
// quand sa requête quitte le cache (plus aucun dessin depuis `gcTime`), ou si
// une autre la remplace. Une adresse en cache n'est jamais remplacée (revue de
// la PR) : une image affichée ne perd pas la sienne.

const SLIDE_IMAGE_PREFIX = massKeys.slideImage('', '')[0];

const trackedClients = new WeakSet<QueryClient>();

function isSlideImageQuery(query: Query): boolean {
  return query.queryKey[0] === SLIDE_IMAGE_PREFIX;
}

// Abonnement au cache, une fois par client : appelé avant toute adresse créée
// (lecture d'une image, image envoyée posée dans le cache).
function trackSlideImageUrls(client: QueryClient) {
  if (trackedClients.has(client)) {
    return;
  }

  trackedClients.add(client);

  // Adresse connue de chaque requête, par son empreinte.
  const urls = new Map<string, string>();

  client.getQueryCache().subscribe((event) => {
    if (!isSlideImageQuery(event.query)) {
      return;
    }

    const hash = event.query.queryHash;
    const previous = urls.get(hash);

    if (event.type === 'removed') {
      if (previous) {
        URL.revokeObjectURL(previous);
      }

      urls.delete(hash);
      return;
    }

    const current: unknown = event.query.state.data;

    if (typeof current === 'string' && current !== previous) {
      if (previous) {
        URL.revokeObjectURL(previous);
      }

      urls.set(hash, current);
    }
  });
}

// Adresse `blob:` d'une image de la messe. Son contenu ne change jamais pour
// un UUID donné : jamais relue tant qu'elle est en cache (`staleTime`). Une
// image retirée (404) ne se relit pas.
export function useSlideImageUrl(massUuid: string, imageUuid: string) {
  return useQuery({
    queryKey: massKeys.slideImage(massUuid, imageUuid),
    queryFn: async ({ client, queryKey, signal }) => {
      trackSlideImageUrls(client);

      // Requête relancée (cache invalidé en entier, par exemple) : le fichier
      // d'un UUID ne change pas, l'adresse déjà là reste, sans nouvelle lecture.
      const known = client.getQueryData<string>(queryKey);

      if (known) {
        return known;
      }

      const blob = await getMassSlideImage(massUuid, imageUuid, signal);

      return URL.createObjectURL(blob);
    },
    staleTime: Infinity,
  });
}

// Image qu'on vient d'envoyer : le fichier choisi est déjà là, le même que le
// back a rangé. Posé dans le cache, il s'affiche sans être téléchargé ; déjà
// en cache, rien ne change.
export function primeSlideImage(
  client: QueryClient,
  massUuid: string,
  imageUuid: string,
  file: Blob,
) {
  const key = massKeys.slideImage(massUuid, imageUuid);

  if (client.getQueryData(key) !== undefined) {
    return;
  }

  trackSlideImageUrls(client);
  client.setQueryData(key, URL.createObjectURL(file));
}
