export const documentKeys = {
  all: ['documents'] as const,
  lists: () => [...documentKeys.all, 'list'] as const,
  list: () => [...documentKeys.lists(), 'all'] as const,
  // Documents d'un événement (bloc « Documents » de sa fiche).
  ofEvent: (eventUuid: string) =>
    [...documentKeys.lists(), 'event', eventUuid] as const,
  detail: (uuid: string) => [...documentKeys.all, 'detail', uuid] as const,
  categories: () => [...documentKeys.all, 'categories'] as const,
  // Événements proposés dans le formulaire d'un document.
  eventChoices: () => [...documentKeys.all, 'event-choices'] as const,
};
