import { SegmentedControl } from '@/components/common/segmented-control';

import type { EventsTab } from '../types';

type EventsTabOption = { value: EventsTab; label: string };

const PERIOD_TABS: readonly EventsTabOption[] = [
  { value: 'upcoming', label: 'À venir' },
  { value: 'past', label: 'Passés' },
];

const ALL_TABS: readonly EventsTabOption[] = [
  ...PERIOD_TABS,
  { value: 'to-record', label: 'À saisir' },
];

type EventsTabsProps = {
  value: EventsTab;
  // Droit « saisir les présences » : ajoute « À saisir », qui remplace l'écran
  // « Présences » de KAN-12.
  canRecord: boolean;
  onChange: (value: EventsTab) => void;
};

// Onglets de « Répétitions et événements » (KAN-118) : segments qui se
// partagent la largeur sous `lg`, à la largeur de leur libellé dès `lg`.
export function EventsTabs({ value, canRecord, onChange }: EventsTabsProps) {
  return (
    <SegmentedControl
      name="events-tab"
      legend="Événements à afficher"
      options={canRecord ? ALL_TABS : PERIOD_TABS}
      value={value}
      onChange={onChange}
      className="lg:w-fit"
      itemClassName="lg:flex-none lg:px-4"
    />
  );
}
