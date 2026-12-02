import { isSongKind } from './elements';
import type {
  MassStructureElementFormInput,
  MassStructureFormInput,
} from './schemas';
import type { MassStructureElement, MassStructureElementInput } from './types';

// Structure des messes (KAN-107, « Réglages des messes ») : valeurs du
// formulaire et corps du `PUT`. Fonctions pures, sans état React.

export function toStructureFormValues(
  elements: MassStructureElement[],
): MassStructureFormInput {
  return {
    elements: elements.map((element) => ({
      element_id: element.id,
      label: element.label,
      kind: element.kind,
      category_id: element.category ? String(element.category.id) : '',
      sunday_only: element.sunday_only,
      allows_song: element.allows_song,
      allows_text: element.allows_text,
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
// texte), et la catégorie n'est envoyée que pour un élément qui accepte un
// chant.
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
      allows_text: !isSongKind(element.kind) || element.allows_text,
    };
  });
}
