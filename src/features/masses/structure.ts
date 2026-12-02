import { isSongKind } from './elements';
import type {
  MassStructureElementFormInput,
  MassStructureFormInput,
} from './schemas';
import type { MassStructureElement, MassStructureElementInput } from './types';

// Structure des messes (KAN-107, « Réglages des messes ») : valeurs du
// formulaire et corps du `PUT`. Fonctions pures, sans état React.

// Valeurs du formulaire tirées de la structure enregistrée. `categories` :
// celles que le menu propose (l'ordinaire de la liturgie). Une
// catégorie qui n'y est plus (reclassée dans une autre famille entre-temps)
// n'est pas reprise : le menu afficherait « Aucune » et l'enregistrement la
// renverrait au back, qui la refuserait (revue de la PR).
export function toStructureFormValues(
  elements: MassStructureElement[],
  categories: { id: number }[],
): MassStructureFormInput {
  const known = new Set(categories.map((category) => category.id));

  return {
    elements: elements.map((element) => ({
      element_id: element.id,
      label: element.label,
      kind: element.kind,
      category_id:
        element.category && known.has(element.category.id)
          ? String(element.category.id)
          : '',
      sunday_only: element.sunday_only,
      allows_song: element.allows_song,
      allows_text: element.allows_text,
      reading: element.reading ?? '',
    })),
  };
}

// Nouvel élément, à compléter : un chant, sans libellé.
export function createEmptyElement(): MassStructureElementFormInput {
  return {
    element_id: null,
    label: '',
    kind: 'chant',
    category_id: '',
    sunday_only: false,
    allows_song: true,
    allows_text: false,
    reading: '',
  };
}

// L'élément accepte un chant : un chant toujours, un autre élément s'il est
// coché « Avec un chant » (psaume, prière universelle).
export function acceptsSong(
  element: Pick<MassStructureElementFormInput, 'kind' | 'allows_song'>,
): boolean {
  return isSongKind(element.kind) || element.allows_song;
}

// Corps du `PUT` : ce qu'un élément accepte est ramené à son type, comme le
// back (un chant accepte toujours un chant, un autre élément toujours un
// texte, et un élément qui reçoit une lecture du jour son texte, KAN-109), et
// la catégorie n'est envoyée que pour un élément qui accepte un chant.
export function toStructureInput(
  values: MassStructureFormInput,
): MassStructureElementInput[] {
  return values.elements.map((element) => {
    const song = acceptsSong(element);

    return {
      id: element.element_id,
      label: element.label.trim(),
      kind: element.kind,
      category_id: song && element.category_id !== '' ? Number(element.category_id) : null,
      sunday_only: element.sunday_only,
      allows_song: song,
      allows_text:
        !isSongKind(element.kind) || element.allows_text || element.reading !== '',
      reading: element.reading === '' ? null : element.reading,
    };
  });
}
