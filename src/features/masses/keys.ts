import type { MassesQuery } from './types';

// Une messe est désignée par son UUID (KAN-105), comme dans ses adresses.
export const massKeys = {
  all: ['masses'] as const,
  lists: () => [...massKeys.all, 'list'] as const,
  list: (params: MassesQuery) => [...massKeys.lists(), params] as const,
  // Messe composée (KAN-7).
  detail: (uuid: string) => [...massKeys.all, 'detail', uuid] as const,
  // Mutations de la composition d'une messe (KAN-7, KAN-17 : cantique choisi,
  // retiré, ordre de chant) : `isMutating` dit si une réponse plus récente est
  // attendue (voir `composition-mutation.ts`).
  composition: (uuid: string) =>
    [...massKeys.all, 'composition', uuid] as const,
  // Changement de statut du programme (KAN-110) : les boutons de l'écran
  // (mobile et web) partagent l'état de l'envoi.
  status: (uuid: string) => [...massKeys.all, 'status', uuid] as const,
  // Programme d'une messe (KAN-5) : parties et diapositives du PPTX.
  program: (uuid: string) => [...massKeys.all, 'program', uuid] as const,
  // Diapositives enregistrées d'une messe (KAN-124).
  slides: (uuid: string) => [...massKeys.all, 'slides', uuid] as const,
  // Actions sur les diapositives (KAN-124 : mettre à jour, garder,
  // réinitialiser) : les boutons de l'écran partagent l'état de l'envoi.
  slideActions: (uuid: string) =>
    [...massKeys.all, 'slide-actions', uuid] as const,
  // Enregistrements automatiques de l'éditeur des diapositives (KAN-125) : à
  // part des actions, que les boutons attendent, pour ne pas les faire tourner
  // à chaque pause de la frappe ; même file d'envoi (`getSlidesScope`).
  slideSaves: (uuid: string) =>
    [...massKeys.all, 'slide-saves', uuid] as const,
  // Changements de la liste des diapositives (KAN-126 : ajout, déplacement,
  // suppression, retour), même file d'envoi.
  slideChanges: (uuid: string) =>
    [...massKeys.all, 'slide-changes', uuid] as const,
  // Fichier d'une image des diapositives (KAN-127), gardé en adresse `blob:`.
  // Hors de `massKeys.all` : le contenu d'une image ne change jamais, et
  // l'invalidation de toutes les messes (statut du programme) le ferait
  // télécharger de nouveau.
  slideImage: (uuid: string, imageUuid: string) =>
    ['mass-slide-images', uuid, imageUuid] as const,
  // Programme lu sans connexion (KAN-11), par l'UUID de la messe (KAN-105).
  publicProgram: (uuid: string) => [...massKeys.all, 'public', uuid] as const,
  publicLyrics: (uuid: string, partId: number) =>
    [...massKeys.publicProgram(uuid), 'parts', partId] as const,
  // Structure des messes de la chorale (KAN-107).
  structure: () => [...massKeys.all, 'structure'] as const,
  // Réglages de la chorale (KAN-106) : heure habituelle des messes.
  choirSettings: () => [...massKeys.all, 'choir-settings'] as const,
  // Nom du jour selon l'AELF (KAN-109).
  liturgicalDay: (date: string, isSundayMass: boolean) =>
    [...massKeys.all, 'liturgical-day', date, isSundayMass] as const,
  // Ancien lien de partage (KAN-11) : l'UUID de sa messe.
  legacyLink: (token: string) => [...massKeys.all, 'legacy', token] as const,
};
