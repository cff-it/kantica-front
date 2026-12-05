import { useFormContext } from 'react-hook-form';

import type { EventTypesFormInput } from '../schemas';

// Formulaire des types d'événements (KAN-117), lu par la carte de chaque type
// sous son `FormProvider`.
export function useEventTypesForm() {
  return useFormContext<EventTypesFormInput>();
}
