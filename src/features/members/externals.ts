import type { DefaultValues } from 'react-hook-form';

import type { ExternalType } from '@/types';

import type { ExternalFormInput } from './schemas';
import type { External, ExternalInput } from './types';

// Types d'un externe (KAN-115), dans l'ordre du back (`ExternalType`) : nom du
// type d'un externe (« Invité ») et libellé de son filtre dans la liste
// (« Invités »).
export const EXTERNAL_TYPE_OPTIONS: readonly {
  value: ExternalType;
  label: string;
  filterLabel: string;
}[] = [
  { value: 'family', label: 'Famille', filterLabel: 'Famille' },
  { value: 'guest', label: 'Invité', filterLabel: 'Invités' },
  { value: 'musician', label: 'Musicien', filterLabel: 'Musiciens' },
];

// Nom du type d'un externe ; un type inconnu de l'interface s'affiche tel quel.
export function getExternalTypeLabel(type: ExternalType): string {
  return (
    EXTERNAL_TYPE_OPTIONS.find((option) => option.value === type)?.label ??
    type
  );
}

// « Aucun externe », « 1 externe », « 6 externes ».
export function getExternalsCountLabel(count: number): string {
  if (count === 0) {
    return 'Aucun externe';
  }

  return count === 1 ? '1 externe' : `${count} externes`;
}

// Valeurs de départ de la fenêtre d'un externe : vides à l'ajout (type à
// choisir), celles de l'externe à la modification. Le téléphone est en E.164,
// comme l'enregistre le front.
export function getExternalDefaults(
  external?: External,
): DefaultValues<ExternalFormInput> {
  return {
    last_name: external?.last_name ?? '',
    first_name: external?.first_name ?? '',
    type: external?.type,
    member: external?.member ?? null,
    phone: external?.phone ?? '',
  };
}

// Corps de POST et PUT /externals : la fiche complète, un champ facultatif
// vide part à `null` (le back l'efface).
export function toExternalInput(values: ExternalFormInput): ExternalInput {
  return {
    last_name: values.last_name,
    first_name: values.first_name || null,
    type: values.type,
    member_id: values.member?.id ?? null,
    phone: values.phone || null,
  };
}
