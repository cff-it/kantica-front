import type { SongLibretto } from './types';

// Page d'un livret : un entier de 1 à 9999 (règle du back, décision du
// cadrage).
export const LIBRETTO_PAGE_MAX = 9999;

// « Aucun chant », « 1 chant », « 7 chants » : chants qui ont une page dans un
// livret (écran « Livrets », confirmation de la suppression).
export function getLibrettoSongsLabel(count: number): string {
  if (count === 0) {
    return 'Aucun chant';
  }

  return `${count} chant${count > 1 ? 's' : ''}`;
}

// Sous-titre de l'écran « Livrets » : « 2 livrets ».
export function getLibrettiCountLabel(count: number): string {
  return `${count} livret${count > 1 ? 's' : ''}`;
}

// Page montrée par le répertoire (décision du cadrage) : celle du livret
// choisi au-dessus de la liste, sinon celle du premier livret du chant (les
// livrets arrivent dans leur ordre de création). `null` sans page à montrer.
export function getShownPage(
  libretti: SongLibretto[] | undefined,
  librettoId?: number,
): SongLibretto | null {
  if (!libretti || libretti.length === 0) {
    return null;
  }

  if (librettoId === undefined) {
    return libretti[0];
  }

  return libretti.find(({ id }) => id === librettoId) ?? null;
}

// « Livret bleu · p. 41 ».
export function getLibrettoPageLabel(libretto: SongLibretto): string {
  return `${libretto.name} · p. ${libretto.page}`;
}
