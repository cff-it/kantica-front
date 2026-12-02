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

// Statut du programme d'une messe (enum MassStatus du back, KAN-110) :
// brouillon, prêt, ou terminé, calculé par le back (un programme prêt l'est le
// lendemain de la messe).
export type MassStatus = 'draft' | 'ready' | 'done';

// Statuts qu'on choisit : « Terminé » se constate.
export type SettableMassStatus = Exclude<MassStatus, 'done'>;

// Calqué sur MassResource (`GET` et `POST /api/masses`, KAN-21). `date` est un
// jour sans heure (« 2026-11-29 »). Les parties et les rôles (relations
// conditionnelles) ne servent pas encore : la composition est KAN-7.
export type Mass = {
  id: number;
  // Adresse de la messe (KAN-105) : `/masses/{uuid}` côté front comme côté API.
  uuid: string;
  date: string;
  liturgical_name: string | null;
  prayer_cycle: LiturgicalCycle | null;
  liturgical_season: LiturgicalSeason;
  notes: string | null;
  // Statut du programme (KAN-110) ; il remplace « partagé ou non » (KAN-11).
  status: MassStatus;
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

// Duplication (KAN-24) : la messe source va dans l'adresse (son UUID), les
// champs de la copie dans le corps (mêmes règles que la création).
export type DuplicateMassVariables = {
  sourceUuid: string;
  input: MassInput;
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

// Animateur d'une messe (KAN-26) : un membre qui tient le rôle de messe
// « Animation » (`animators` de `MassResource`).
export type MassAnimator = {
  id: number;
  // Prénoms rejoints ; null sans prénom.
  first_name: string | null;
  last_name: string | null;
};

// Messe composée (`GET /api/masses/{id}`, réponse des routes de composition).
// `animators` (KAN-26, triés par nom) n'est renvoyé que par la composition :
// absent des réponses de la création et de la duplication.
export type MassComposition = Mass & {
  parts: MassPart[];
  animators?: MassAnimator[];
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

// Partie du programme d'une messe (`MassProgramResource`, KAN-5) : son rang
// dans l'ordre liturgique, son nom, son cantique (titre seul) et le résumé de
// l'ordre de chant. `slides_count` vaut 0 pour une partie ignorée par le PPTX
// (sans cantique, ou sans section cochée).
export type MassProgramPart = {
  id: number;
  number: number;
  name: string;
  song: {
    id: number;
    title: string;
  } | null;
  summary: string | null;
  slides_count: number;
};

// Diapositive du PPTX (KAN-19), calculée par le back : surtitre (« Entrée ·
// Refrain », mis en capitales à l'affichage), lignes des paroles (`''` pour une
// ligne vide) et taille des paroles en points (50 pt jusqu'à 4 lignes, puis de
// plus en plus petite jusqu'à 8 lignes).
export type MassProgramSlide = {
  part_id: number;
  label: string;
  lines: string[];
  font_size: number;
};

// Programme d'une messe (`GET /api/masses/{uuid}/program`, KAN-5) : les
// parties, puis les diapositives dans l'ordre de projection, les mêmes que le
// PPTX.
export type MassProgram = {
  id: number;
  // Adresse de la messe, qui est aussi le lien du programme (KAN-105).
  uuid: string;
  date: string;
  liturgical_name: string | null;
  prayer_cycle: LiturgicalCycle | null;
  liturgical_season: LiturgicalSeason;
  // Statut du programme (KAN-110).
  status: MassStatus;
  parts: MassProgramPart[];
  slides: MassProgramSlide[];
};

// Réponse du changement de statut (`MassStatusResource`, KAN-110) : le statut
// affiché.
export type MassStatusChange = {
  id: number;
  uuid: string;
  status: MassStatus;
};

// Ce que le partage d'un programme lit (KAN-110, KAN-105) : la composition et
// le programme le portent tous deux.
export type ShareableProgram = Pick<
  MassProgram,
  'uuid' | 'status' | 'liturgical_name'
>;

// Programme lu sans connexion (`PublicMassResource`, KAN-11, par l'UUID de la
// messe depuis KAN-105) : rien d'autre que ce que la maquette 06-Programme-
// public affiche ; les parties chantées seulement.
export type PublicMassPart = {
  id: number;
  name: string;
  title: string;
};

export type PublicMass = {
  date: string;
  liturgical_name: string | null;
  prayer_cycle: LiturgicalCycle | null;
  liturgical_season: LiturgicalSeason;
  parts: PublicMassPart[];
};

// Paroles d'un chant du programme public (`PublicMassLyricsResource`) : les
// strophes chantées dans l'ordre de la messe (un refrain répété revient), avec
// le libellé affiché au-dessus de chacune (KAN-97).
export type PublicLyricsSection = {
  // Libellé affiché (« Couplet 2 », « Refrain », « Pont »), calculé par le back
  // (`SectionLabels`), jamais nul.
  label: string;
  type: 'couplet' | 'refrain' | 'autre' | null;
  number: number | null;
  text: string;
};

export type PublicMassLyrics = {
  part: {
    id: number;
    name: string;
  };
  song: {
    title: string;
    author: string | null;
  };
  sections: PublicLyricsSection[];
};

// Ancien lien de partage (KAN-11) : l'UUID de sa messe (`PublicMassLinkResource`,
// KAN-105).
export type PublicMassLink = {
  uuid: string;
};

// PPTX téléchargé (KAN-19) : le fichier et le nom proposé par le back
// (`2026-11-29-1er-dimanche-de-l-avent.pptx`).
export type MassPptxFile = {
  blob: Blob;
  filename: string;
};
