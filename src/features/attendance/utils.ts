import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';
import { getValidationMessage } from '@/lib/form-errors';
import { VOICES, type VoiceOption } from '@/lib/voices';

import type { AttendanceMember } from './types';

// Identifiant d'événement de l'adresse : entier positif, comme la route du back
// (chiffres seulement). Sinon `undefined` : l'écran « introuvable » s'affiche
// sans appel au back.
export function parseEventId(value: string | undefined): number | undefined {
  if (!value || !/^[0-9]+$/.test(value)) {
    return undefined;
  }

  const id = Number(value);

  return Number.isSafeInteger(id) && id > 0 ? id : undefined;
}

const dayFormatter = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

// « Samedi 24 octobre », à l'heure de l'appareil.
export function formatEventDay(value: string): string {
  const text = dayFormatter.format(new Date(value));

  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Identifiants des membres déjà présents : valeur de départ de la saisie.
export function getPresentIds(members: AttendanceMember[]): number[] {
  return members.filter((member) => member.present).map((member) => member.id);
}

export function countPresent(
  members: AttendanceMember[],
  present: ReadonlySet<number>,
): number {
  return members.filter((member) => present.has(member.id)).length;
}

export type VoiceGroup = {
  key: string;
  // Null : membres sans voix connue (compte sans fiche).
  voice: VoiceOption | null;
  members: AttendanceMember[];
};

// Cartes par voix du web, dans l'ordre des maquettes (S, A, T, B) ; une voix
// sans membre n'a pas de carte. Les membres sans voix connue vont dans une
// dernière carte, pour qu'aucun ne disparaisse de la saisie.
export function groupMembersByVoice(members: AttendanceMember[]): VoiceGroup[] {
  const known = new Set<string>(VOICES.map((voice) => voice.value));
  const groups: VoiceGroup[] = VOICES.map((voice) => ({
    key: voice.value,
    voice,
    members: members.filter((member) => member.voice_group === voice.value),
  }));

  groups.push({
    key: 'none',
    voice: null,
    members: members.filter((member) => !known.has(member.voice_group ?? '')),
  });

  return groups.filter((group) => group.members.length > 0);
}

// Message du toast d'un enregistrement refusé. Une 422 donne la raison du back
// (un nouvel essai échouerait pareil) ; réseau et 5xx : « Réessayez ».
export function getAttendanceErrorMessage(error: unknown): string {
  const validationMessage = getValidationMessage(error, 'present_member_ids');

  if (validationMessage) {
    return validationMessage;
  }

  if (isNotFoundError(error)) {
    return 'Cet événement n\'existe plus.';
  }

  if (isForbiddenError(error)) {
    return 'Vous n\'avez pas le droit de saisir les présences.';
  }

  return 'Impossible d\'enregistrer les présences. Réessayez.';
}
