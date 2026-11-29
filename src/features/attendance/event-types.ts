import type { EventType } from './types';

export type EventTypeOption = {
  value: EventType;
  // « Répétition » : pastille du formulaire, colonne Type.
  label: string;
  // « Répétitions » : pastille de filtre.
  plural: string;
  // Carré de couleur de la maquette, en jetons du thème. Le jaune du concert
  // n'a pas de jeton : l'ambre du badge « en attente » s'en approche.
  dotClass: string;
};

export const EVENT_TYPES: EventTypeOption[] = [
  {
    value: 'repetition',
    label: 'Répétition',
    plural: 'Répétitions',
    dotClass: 'bg-primary',
  },
  {
    value: 'messe',
    label: 'Messe',
    plural: 'Messes',
    dotClass: 'bg-success',
  },
  {
    value: 'concert',
    label: 'Concert',
    plural: 'Concerts',
    dotClass: 'bg-warning-foreground',
  },
  {
    value: 'autre',
    label: 'Autre',
    plural: 'Autres',
    dotClass: 'bg-muted-foreground',
  },
];

// Pastilles de filtre de la maquette : « Autre » n'y figure pas, ces
// événements ne se voient que sous « Tous ».
export const FILTER_EVENT_TYPES = EVENT_TYPES.filter(
  (type) => type.value !== 'autre',
);

const OTHER_TYPE = EVENT_TYPES[EVENT_TYPES.length - 1];

export function findEventType(value: EventType): EventTypeOption {
  return EVENT_TYPES.find((type) => type.value === value) ?? OTHER_TYPE;
}

// Intitulé proposé par le formulaire « Nouvel événement » : le libellé du
// type, vide pour « Autre » (maquette).
export function getDefaultEventName(value: EventType): string {
  return value === 'autre' ? '' : findEventType(value).label;
}
