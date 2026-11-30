import type { Song } from '@/features/songs';
import type { Paginated } from '@/types';

// Valeurs de l'enum LiturgicalCycle du back : année A, B ou C des lectures du
// dimanche.
export type LiturgicalCycle = 'A' | 'B' | 'C';

// Valeurs de l'enum LiturgicalSeason du back : temps liturgique, calculé
// d'après la date par le back (jamais saisi).
export type LiturgicalSeason =
  | 'advent'
  | 'christmas'
  | 'lent'
  | 'easter'
  | 'ordinary';

// Onglets de la liste des messes (enum MassPeriod du back) : « À venir » et
// « Passées ».
export type MassPeriod = 'upcoming' | 'past';

// Calqué sur MassResource (`GET` et `POST /api/masses`, KAN-21). `date` est un
// jour sans heure (« 2026-11-29 »). Les parties et les rôles (relations
// conditionnelles) ne servent pas encore : la composition est KAN-7.
export type Mass = {
  id: number;
  date: string;
  liturgical_name: string | null;
  prayer_cycle: LiturgicalCycle | null;
  liturgical_season: LiturgicalSeason;
  notes: string | null;
  is_public: boolean;
  // Comptés par la liste seulement (`whenCounted`) : parties de la messe, et
  // celles qui ont un cantique (« 5 / 7 parties »).
  parts_count?: number;
  ready_parts_count?: number;
  created_at: string;
};

export type MassesPage = Paginated<Mass>;

// Paramètres acceptés par ListMassesRequest.
export type MassesQuery = {
  period: MassPeriod;
  page?: number;
};

// Corps du POST (MassRequest) : les trois champs sont obligatoires.
export type MassInput = {
  date: string;
  liturgical_name: string;
  prayer_cycle: LiturgicalCycle;
};

// Élément de l'ordre de chant (KAN-17) : une section du cantique, cochée
// (chantée) ou non. Une même section peut revenir plusieurs fois (refrain
// répété) : c'est le rang dans la liste qui distingue les éléments.
export type MassOrderItem = {
  section_id: number;
  selected: boolean;
};

// Calqué sur MassPartResource (composition, KAN-7 et KAN-17) : le type de la
// partie, son cantique (`SongResource`, avec ses sections dans l'ordre du
// répertoire et ses thèmes ; null pour une partie vide), l'ordre de chant et
// son résumé (« R · C1 · R · C2 », null pour une partie vide).
export type MassPart = {
  id: number;
  type?: {
    id: number;
    name: string;
  };
  song: Song | null;
  order: MassOrderItem[];
  summary: string | null;
};

// Messe composée (`GET /api/masses/{id}`, réponse des routes de composition).
export type MassComposition = Mass & {
  parts: MassPart[];
};

// Variables des mutations de composition : la partie va dans l'adresse.
export type AssignMassSongVariables = {
  partId: number;
  songId: number;
};

export type SetMassSectionOrderVariables = {
  partId: number;
  items: MassOrderItem[];
};
