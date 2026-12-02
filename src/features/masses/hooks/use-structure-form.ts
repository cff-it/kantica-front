import { useFormContext } from 'react-hook-form';

import type { MassStructureFormInput } from '../schemas';

// Formulaire de la structure des messes (KAN-107), lu par les cartes de ses
// éléments sous son `FormProvider`.
export function useStructureForm() {
  return useFormContext<MassStructureFormInput>();
}
