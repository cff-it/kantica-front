// API publique de la feature « Répétitions et événements » (KAN-117, KAN-118).
export { EventTypeLabel } from './components/event-type-label';
export { eventKeys } from './keys';
// « 17 h 00 – 19 h 30 · Salle paroissiale » : en-tête de la saisie des
// présences (KAN-121).
export { formatEventHoursAndPlace } from './utils';
export { EventPage } from './pages/event-page';
export { EventSubscriptionsPage } from './pages/event-subscriptions-page';
export { EventsListPage } from './pages/events-list-page';
export { EventsSettingsPage } from './pages/events-settings-page';
export type { EventType } from './types';
