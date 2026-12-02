import { isAxiosError } from 'axios';
import type {
  FieldPath,
  FieldValues,
  UseFormSetError,
} from 'react-hook-form';

type ValidationErrors = {
  // Message général de Laravel (en anglais quand il résume plusieurs erreurs).
  message: string | null;
  // Chaque champ en erreur avec son premier message, dans l'ordre de la réponse.
  fields: [string, string][];
};

// Erreurs d'une 422 de Laravel, lues sans faire confiance au corps : une 422
// venue d'ailleurs (proxy) n'a pas forcément ce format, et un champ sans message
// n'est pas retenu (il resterait en erreur sans texte). `null` pour toute autre
// erreur.
function readValidationErrors(error: unknown): ValidationErrors | null {
  if (!isAxiosError(error) || error.response?.status !== 422) {
    return null;
  }

  const data: unknown = error.response.data;
  const body: Record<string, unknown> =
    typeof data === 'object' && data !== null ? (data as Record<string, unknown>) : {};
  const errors: Record<string, unknown> =
    typeof body.errors === 'object' && body.errors !== null
      ? (body.errors as Record<string, unknown>)
      : {};
  const fields = Object.entries(errors).flatMap(
    ([field, messages]): [string, string][] => {
      const first = Array.isArray(messages)
        ? messages.find(
            (message): message is string =>
              typeof message === 'string' && message !== '',
          )
        : undefined;

      return first ? [[field, first]] : [];
    },
  );

  return {
    message: typeof body.message === 'string' ? body.message : null,
    fields,
  };
}

// Pose chaque erreur sous son champ ; le premier prend le focus : sur un long
// formulaire, l'erreur peut être hors de l'écran et le bouton d'envoi sembler
// ne rien faire. La page se cale sous la barre collée (`scroll-padding-top`).
// Un champ sans référence focalisable (liste de pastilles) ne bouge pas.
function setFieldErrors<TFieldValues extends FieldValues>(
  fields: [string, string][],
  setError: UseFormSetError<TFieldValues>,
): void {
  fields.forEach(([field, message], index) => {
    setError(
      field as FieldPath<TFieldValues>,
      { type: 'server', message },
      { shouldFocus: index === 0 },
    );
  });
}

// Mappe une erreur de validation 422 de Laravel sur les champs du formulaire.
// Renvoie `false` si l'erreur n'est pas une 422 (l'appelant la traite alors).
export function applyServerErrors<TFieldValues extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TFieldValues>,
): boolean {
  const validation = readValidationErrors(error);

  if (!validation) {
    return false;
  }

  setFieldErrors(validation.fields, setError);

  if (validation.fields.length === 0) {
    setError('root.server', {
      type: 'server',
      message: validation.message ?? undefined,
    });
  }

  return true;
}

// Variante pour un formulaire qui ne montre pas tous les champs que le back
// peut citer (KAN-107, structure des messes : un élément retiré entre-temps,
// `elements.N.id`, n'a pas de champ à l'écran). Seules les erreurs des champs
// montrés (`isShownField`) sont posées, la première avec le focus ; le premier
// message d'un autre champ est rendu pour une notification. `null` si l'erreur
// n'est pas une 422.
export function applyShownServerErrors<TFieldValues extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TFieldValues>,
  isShownField: (field: string) => boolean,
): { shownCount: number; hiddenMessage: string | null } | null {
  const validation = readValidationErrors(error);

  if (!validation) {
    return null;
  }

  const shown = validation.fields.filter(([field]) => isShownField(field));
  const hidden = validation.fields.find(([field]) => !isShownField(field));

  setFieldErrors(shown, setError);

  return { shownCount: shown.length, hiddenMessage: hidden?.[1] ?? null };
}

// Message d'une 422 de Laravel pour un champ (à défaut, le premier message de
// la réponse), `null` pour toute autre erreur : l'appelant affiche alors son
// propre message. Pour les actions sans formulaire RHF, où `applyServerErrors`
// n'a pas de champ où poser l'erreur : un nouvel essai échouerait de la même
// façon, il faut donc en donner la raison. Le `message` général de Laravel
// n'est pas repris : avec plusieurs erreurs, il finit en anglais (« (and 1 more
// error) »).
export function getValidationMessage(
  error: unknown,
  field: string,
): string | null {
  const validation = readValidationErrors(error);

  if (!validation) {
    return null;
  }

  return (
    validation.fields.find(([name]) => name === field)?.[1] ??
    validation.fields[0]?.[1] ??
    null
  );
}
