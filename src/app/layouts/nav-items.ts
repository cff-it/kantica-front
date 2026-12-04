import {
  BookOpen,
  CalendarDays,
  Trophy,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react';

import { paths } from '@/lib/paths';
import type { Right } from '@/types';

export type NavItem = {
  to: string;
  label: string;
  // Libellé court de la barre d'onglets mobile, trop étroite pour `label`
  // (cinq onglets sur 390 px). Absent : `label`.
  shortLabel?: string;
  icon: LucideIcon;
  // Absent : l'onglet est visible par tous. Sinon, l'un de ces droits
  // (KAN-114) l'affiche.
  rights?: Right[];
  // `false` : absent de la barre latérale du grand écran (le profil s'ouvre
  // depuis la carte de l'utilisateur, en bas de la barre).
  sidebar?: false;
};

// Onglets de la barre de navigation, dans l'ordre de la maquette
// 06-Administration-et-navigation/04-Navigation-par-role.
export const NAV_ITEMS: NavItem[] = [
  { to: paths.songs, label: 'Répertoire', icon: BookOpen },
  { to: paths.masses, label: 'Messes', icon: CalendarDays },
  // « Présences et Classements » : classements pour tous, saisie des présences
  // avec le droit « saisir les présences » (KAN-12, KAN-114). Les sous-écrans des présences sont sous
  // `/rankings`, l'onglet reste donc actif dessus.
  {
    to: paths.rankings,
    label: 'Présences et Classements',
    shortLabel: 'Classements',
    icon: Trophy,
  },
  {
    to: paths.members,
    label: 'Membres',
    icon: Users,
    rights: ['manage_members'],
  },
  { to: paths.profile, label: 'Profil', icon: UserRound, sidebar: false },
];
