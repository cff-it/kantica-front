import {
  BookOpen,
  CalendarCheck,
  CalendarDays,
  FileText,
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
  // `false` : absent de la barre d'onglets mobile, déjà pleine avec cinq onglets
  // (la documentation s'y ouvre depuis le Profil).
  tabbar?: false;
};

// Onglets de la barre de navigation, dans l'ordre de la maquette
// 06-Administration-et-navigation/04-Navigation-par-role.
export const NAV_ITEMS: NavItem[] = [
  { to: paths.songs, label: 'Répertoire', icon: BookOpen },
  { to: paths.masses, label: 'Messes', icon: CalendarDays },
  // « Répétitions et événements » (KAN-118, à la place de « Présences et
  // Classements ») : liste et fiches pour tous, « À saisir » avec le droit
  // « saisir les présences ». Classements, réglages et saisie des présences
  // sont sous `/events` : l'onglet reste actif dessus.
  {
    to: paths.events,
    label: 'Répétitions et événements',
    shortLabel: 'Événements',
    icon: CalendarCheck,
  },
  {
    to: paths.documents,
    label: 'Documentation',
    icon: FileText,
    tabbar: false,
  },
  {
    to: paths.members,
    label: 'Membres',
    icon: Users,
    rights: ['manage_members'],
  },
  { to: paths.profile, label: 'Profil', icon: UserRound, sidebar: false },
];
