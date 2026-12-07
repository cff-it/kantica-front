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
  // Heure (« 10:30 ») ou null, et « Messe dominicale » (KAN-106).
  time: string | null;
  is_sunday_mass: boolean;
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

// Corps du POST (MassRequest) : date, nom et cycle obligatoires ; heure et
// « Messe dominicale » facultatives (KAN-106). Sans `time`, le back prend
// l'heure habituelle de la chorale (création) ou celle de la source
// (duplication) ; `null` : sans heure.
export type MassInput = {
  date: string;
  liturgical_name: string;
  prayer_cycle: LiturgicalCycle;
  time?: string | null;
  is_sunday_mass?: boolean;
};

// Calendriers liturgiques de l'AELF (KAN-109).
export type AelfZone =
  | 'afrique'
  | 'belgique'
  | 'canada'
  | 'france'
  | 'luxembourg'
  | 'monaco'
  | 'romain'
  | 'suisse';

// Réglages de la chorale (`ChoirSettingsResource`, KAN-106) : l'heure
// habituelle des messes (« 10:00 »), ou null tant qu'elle n'est pas réglée ; le
// calendrier des lectures du jour (KAN-109, `afrique` par défaut).
export type ChoirSettings = {
  mass_time: string | null;
  aelf_zone: AelfZone;
};

// Issue de la récupération des lectures du jour à la création ou à la
// duplication (`meta.readings`, KAN-109) : copiées ; l'AELF n'a pas répondu ;
// aucune lecture ce jour-là ; aucun élément qui en reçoive.
export type MassReadingsStatus =
  | 'fetched'
  | 'unavailable'
  | 'missing'
  | 'not_needed'
  // La date de la messe a changé pendant l'appel à l'AELF : rien n'est écrit
  // (une modification arrivée entre-temps ; jamais à la création en pratique).
  | 'outdated';

// Messe créée ou copie, avec l'issue de ses lectures du jour.
export type CreatedMass = {
  mass: Mass;
  readings: MassReadingsStatus;
};

// Jour liturgique selon l'AELF (`LiturgicalDayResource`, KAN-109) : la date des
// lectures et le nom proposé pour la messe, ou null.
export type LiturgicalDay = {
  date: string;
  name: string | null;
};

// Corps du PATCH : seules les clés envoyées changent.
export type ChoirSettingsInput = Partial<ChoirSettings>;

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

// Type d'un élément de la messe (enum MassElementKind du back, KAN-107) : un
// chant reçoit un chant du répertoire ; les autres portent un texte.
export type MassElementKind =
  | 'chant'
  | 'lecture'
  | 'priere'
  | 'annonce'
  | 'antienne'
  | 'autre';

// Calqué sur MassPartResource (composition, KAN-7 et KAN-17 ; élément de la
// messe depuis KAN-107) : sa place, son libellé copié de la structure (« Chant
// d'entrée », « 1re lecture »), son type, la catégorie de l'ordinaire d'un
// chant, ce qu'il accepte (un chant, un texte) et son texte ; puis son chant
// (`SongResource`, avec ses strophes dans l'ordre du répertoire et ses
// catégories ; null sans chant), l'ordre de chant et son résumé (« R · C1 · R ·
// C2 », null sans chant).
// Lecture du jour que reçoit un élément (enum MassReading du back, KAN-109),
// récupérée de l'AELF.
export type MassReadingCode =
  | 'lecture_1'
  | 'psaume'
  | 'lecture_2'
  | 'acclamation'
  | 'evangile';

export type MassPart = {
  id: number;
  position: number;
  label: string;
  kind: MassElementKind;
  category_id: number | null;
  allows_song: boolean;
  allows_text: boolean;
  text: string | null;
  // « Projeter » (KAN-112) : une annonce, une prière ou une antienne a ses
  // diapositives dans le PPTX.
  projected: boolean;
  // Lecture du jour (KAN-109) : laquelle l'élément reçoit, sa référence (« Is
  // 40, 1-5.9-11 ») et son titre (le refrain pour le psaume) ; le texte va
  // dans `text`.
  reading: MassReadingCode | null;
  reference: string | null;
  title: string | null;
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

// Élément ajouté à une messe (`AddMassPartRequest`, KAN-107) : repris de la
// structure ou nouveau, toujours copié dans la messe ; il prend la dernière
// place.
export type AddMassPartInput = {
  label: string;
  kind: MassElementKind;
  category_id: number | null;
  allows_song: boolean;
  allows_text: boolean;
  // Lecture du jour de l'élément de la structure repris (KAN-109).
  reading?: MassReadingCode | null;
};

// Libellé et texte d'un élément (`UpdateMassPartRequest`, KAN-107) : l'un ou
// l'autre ou les deux ; un texte vide le retire.
export type UpdateMassPartInput = {
  label?: string;
  text?: string | null;
  // « Projeter » (KAN-112), pour une annonce, une prière ou une antienne.
  projected?: boolean;
};

export type UpdateMassPartVariables = {
  partId: number;
  input: UpdateMassPartInput;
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
// Pourquoi un élément n'a pas de diapositive (enum ProgramSkipReason du back,
// KAN-112).
export type ProgramSkipReason =
  | 'no_song'
  | 'no_section'
  | 'reading'
  | 'not_projected'
  | 'no_text'
  | 'no_refrain'
  | 'not_projectable';

// Élément du programme (KAN-5 ; tous les éléments depuis KAN-112) : son type,
// « Projeter », son chant, le nombre de diapositives et, sans diapositive, la
// raison.
export type MassProgramPart = {
  id: number;
  number: number;
  name: string;
  kind: MassElementKind;
  projected: boolean;
  song: {
    id: number;
    title: string;
  } | null;
  summary: string | null;
  slides_count: number;
  skip_reason: ProgramSkipReason | null;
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
  time: string | null;
  is_sunday_mass: boolean;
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
  // Type de l'élément (déroulé complet, KAN-111).
  kind?: MassElementKind;
  // Le chant projeté, ou null ; son auteur et ses paroles cochées dans l'ordre
  // de chant (KAN-111).
  title: string | null;
  author?: string | null;
  sections?: PublicLyricsSection[];
  // Lecture du jour (KAN-109) : référence et titre (le refrain pour le
  // psaume).
  reference: string | null;
  reading_title: string | null;
  // Texte : d'une annonce ou d'une prière dans le programme public (KAN-111) ;
  // pour un membre connecté, de tout élément qui en porte (lectures comprises).
  text?: string | null;
};

export type PublicMass = {
  date: string;
  // Heure (KAN-106), « 10:30 » ou null.
  time: string | null;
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

// Élément de la structure des messes de la chorale (`MassStructureElementResource`,
// KAN-107) : une nouvelle messe en recopie les éléments. Un chant accepte
// toujours un chant (`allows_song`), un autre élément toujours un texte
// (`allows_text`) ; la catégorie de l'ordinaire guide les suggestions de chants.
export type MassStructureElement = {
  id: number;
  label: string;
  kind: MassElementKind;
  category: {
    id: number;
    name: string;
  } | null;
  sunday_only: boolean;
  allows_song: boolean;
  allows_text: boolean;
  // Lecture du jour reçue de l'AELF (KAN-109), une fois au plus dans la
  // structure.
  reading: MassReadingCode | null;
};

// Corps du `PUT /api/mass-structure` : la liste complète, dans l'ordre ; un
// élément sans `id` est créé, un élément absent est retiré de la structure.
export type MassStructureElementInput = {
  id: number | null;
  label: string;
  kind: MassElementKind;
  category_id: number | null;
  sunday_only: boolean;
  allows_song: boolean;
  allows_text: boolean;
  reading: MassReadingCode | null;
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

// Diapositives enregistrées d'une messe (KAN-124), calquées sur
// `MassSlideResource` : générées d'après le programme à la première ouverture
// de leur écran, puis mises à jour d'après la messe par le back.
// `generated` : d'après le programme ; `added` : ajoutée à la main.
export type MassSlideOrigin = 'generated' | 'added';

// Diapositive retouchée qui attend la personne : la messe a changé ce qu'elle
// montre (`outdated`, « À mettre à jour »), ou sa source a quitté la messe
// (`removed`, « Retirée de la messe »).
export type MassSlideStatus = 'outdated' | 'removed';

// Les deux polices de la charte, par leur nom.
export type SlideFont = 'Cormorant Garamond' | 'Source Sans 3';

export type SlideTextAlign = 'left' | 'center' | 'right';

// Zone de texte d'une diapositive : position et taille en pixels d'une
// diapositive de 1280 × 720, taille de police et espacement en points, un seul
// style pour toute la zone ; `text` sépare les lignes par « \n ».
export type SlideTextObject = {
  id: string;
  type: 'text';
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  font: SlideFont;
  size: number;
  bold: boolean;
  italic: boolean;
  color: string;
  align: SlideTextAlign;
  uppercase: boolean;
  letter_spacing: number;
  line_height: number;
};

// Image posée sur une diapositive (KAN-127) : `image` est l'UUID d'une image
// envoyée pour la messe (`MassSlideImage`), montrée entière dans son cadre,
// centrée, comme dans le PPTX.
export type SlideImageObject = {
  id: string;
  type: 'image';
  x: number;
  y: number;
  width: number;
  height: number;
  image: string;
};

// Les deux formes de l'éditeur (KAN-127).
export type SlideShapeKind = 'rectangle' | 'ellipse';

// Forme d'une diapositive (KAN-127) : remplie de sa couleur, sans contour.
export type SlideShapeObject = {
  id: string;
  type: 'shape';
  x: number;
  y: number;
  width: number;
  height: number;
  shape: SlideShapeKind;
  color: string;
};

// Objets d'une diapositive : zones de texte, images et formes (KAN-127).
export type SlideObject = SlideTextObject | SlideImageObject | SlideShapeObject;

// Image envoyée pour les diapositives d'une messe (KAN-127,
// `MassSlideImageResource`) : taille affichée en pixels (orientation d'un JPEG
// appliquée), poids en octets.
export type MassSlideImage = {
  uuid: string;
  mime: 'image/png' | 'image/jpeg';
  width: number;
  height: number;
  size: number;
};

export type MassSlide = {
  uuid: string;
  origin: MassSlideOrigin;
  // Élément de la messe d'une diapositive générée ; `null` pour une diapositive
  // ajoutée, ou dont l'élément a été retiré de la messe.
  part_id: number | null;
  retouched: boolean;
  status: MassSlideStatus | null;
  // Dans l'ordre d'empilement : le premier dessous.
  objects: SlideObject[];
};

// Réponse à une diapositive « À mettre à jour » ou « Retirée de la messe » :
// « Mettre à jour » (`refresh`), « Garder mes retouches » ou « Garder »
// (`keep`), « Supprimer » (`delete`).
export type MassSlideAction = 'refresh' | 'keep' | 'delete';
