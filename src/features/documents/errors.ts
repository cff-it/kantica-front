import { isAxiosError } from 'axios';

import {
  isForbiddenError,
  isNotFoundError,
  isPayloadTooLargeError,
  isTooManyRequestsError,
} from '@/lib/api-errors';
import { getValidationMessage } from '@/lib/form-errors';

// PDF sans texte (scanné) : rien à reprendre dans l'éditeur.
export class NoTextInPdfError extends Error {}

// 409 : quelqu'un d'autre a modifié le document entre-temps.
export function isConflictError(error: unknown): boolean {
  return isAxiosError(error) && error.response?.status === 409;
}

// Message d'un échec sur un document : la raison du back quand il en donne une,
// sinon `fallback`.
export function getDocumentErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (error instanceof NoTextInPdfError) {
    return 'Aucun texte trouvé dans ce PDF : c\'est sans doute un scan. Il reste consultable tel quel.';
  }

  if (isForbiddenError(error)) {
    return 'Vous n\'avez pas le droit de gérer la documentation.';
  }

  if (isNotFoundError(error)) {
    return 'Ce document n\'existe plus.';
  }

  if (isPayloadTooLargeError(error)) {
    return 'Le PDF ne peut pas dépasser 10 Mo.';
  }

  if (isTooManyRequestsError(error)) {
    return 'Trop de téléchargements à la suite. Attendez une minute.';
  }

  if (isConflictError(error)) {
    return 'Ce document vient d\'être modifié par quelqu\'un d\'autre. Rouvrez-le pour voir sa dernière version.';
  }

  return getValidationMessage(error, 'document') ?? fallback;
}
