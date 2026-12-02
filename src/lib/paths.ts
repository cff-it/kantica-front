import type { User } from '@/types';

// Chemins des écrans, partagés entre le routeur, les guards et les features.
// Les chemins sont en anglais, comme les noms de features.
export const paths = {
  login: '/login',
  forgotPassword: '/forgot-password',
  register: '/register',
  registerProfile: '/register/profile',
  pendingAccount: '/pending-account',
  songs: '/songs',
  // Ajout d'un chant (KAN-13, admin) : le segment fixe `new` l'emporte sur
  // `:id` de `song`.
  songNew: '/songs/new',
  // Catégories (KAN-95, admin), ouvertes par « Catégories » du répertoire : le
  // segment fixe `categories` l'emporte sur `:id` de `song`.
  songCategories: '/songs/categories',
  // Livrets (KAN-96, admin), ouverts par « Livrets » du répertoire.
  libretti: '/songs/libretti',
  // Messes chantées (KAN-99, admin), ouvertes par « Messes chantées » du
  // répertoire.
  massSettings: '/songs/mass-settings',
  // Ancienne adresse de l'écran des thèmes (KAN-23) : renvoie aux catégories.
  songThemes: '/songs/themes',
  // Fiche d'un chant (KAN-25), ouverte depuis une ligne du répertoire.
  song: '/songs/:id',
  // Modification d'un chant (admin), ouverte par le crayon de la fiche.
  songEdit: '/songs/:id/edit',
  masses: '/masses',
  // Composition d'une messe (KAN-7, KAN-17) : ouverte par « Créer et
  // composer », « Composer » et les cartes de la liste des messes (KAN-21).
  mass: '/masses/:id',
  // Programme d'une messe (KAN-5) et son PPTX (KAN-19) : ouvert par
  // « Prévisualiser le programme » de la composition.
  massProgram: '/masses/:id/program',
  // Programme public d'une messe (KAN-11), sans connexion : le lien de partage
  // (jeton de 32 caractères), puis les paroles d'un cantique.
  publicMass: '/public/masses/:token',
  publicMassLyrics: '/public/masses/:token/parts/:partId',
  rankings: '/rankings',
  members: '/members',
  // Import Excel : le segment fixe `import` l'emporte sur `:id` de `member`.
  membersImport: '/members/import',
  membersImportReview: '/members/import/review',
  membersImportReport: '/members/import/:id',
  // Ajout d'un membre : le segment fixe `new` l'emporte sur `:id` de `member`.
  memberNew: '/members/new',
  // « Gestion des rôles » (admin) : le segment fixe `roles` l'emporte sur `:id`.
  memberRoles: '/members/roles',
  member: '/members/:id',
  memberEdit: '/members/:id/edit',
  profile: '/profile',
  // « Modifier ma fiche » d'un compte actif (voir `RequireAuth` dans le routeur).
  profileEdit: '/profile/edit',
  // « Mon historique de présence » (KAN-22), ouvert depuis le Profil : sous
  // `profile`, pour que l'onglet Profil reste actif.
  attendanceHistory: '/profile/attendances',
  // « Préférences » (KAN-103), ouvert depuis le Profil : liste du répertoire,
  // thème, taille du texte des paroles.
  preferences: '/profile/preferences',
  // Choix de l'événement dont on saisit les présences, et création d'un
  // événement (KAN-12, secrétaire et admin) : ouvert depuis « Présences et
  // Classements ». Sous `rankings`, pour que l'onglet reste actif.
  attendances: '/rankings/attendances',
  // Saisie des présences d'un événement (KAN-12, secrétaire et admin).
  eventAttendances: '/rankings/attendances/:id',
  // Premier onglet de la navigation, page d'accueil après connexion.
  home: '/songs',
} as const;

// Chemin de la fiche d'un cantique (`paths.song` est le motif de la route).
export function getSongPath(id: number): string {
  return `${paths.songs}/${id}`;
}

// Chemin de « Modifier le cantique » (`paths.songEdit` est le motif).
export function getSongEditPath(id: number): string {
  return `${getSongPath(id)}/edit`;
}

// Chemin de la composition d'une messe (`paths.mass` est le motif de la route).
export function getMassPath(id: number): string {
  return `${paths.masses}/${id}`;
}

// Chemin du programme d'une messe (`paths.massProgram` est le motif).
export function getMassProgramPath(id: number): string {
  return `${getMassPath(id)}/program`;
}

// Chemin du programme public d'une messe (`paths.publicMass` est le motif) :
// c'est le lien de partage. Le jeton est encodé : un lien trafiqué (« / »,
// « ? ») ne change jamais la route (revue de la PR).
export function getPublicMassPath(token: string): string {
  return `/public/masses/${encodeURIComponent(token)}`;
}

// Chemin des paroles d'un cantique du programme public.
export function getPublicMassLyricsPath(token: string, partId: number): string {
  return `${getPublicMassPath(token)}/parts/${partId}`;
}

// Chemin de la fiche d'un membre (`paths.member` est le motif de la route).
export function getMemberPath(id: number): string {
  return `${paths.members}/${id}`;
}

// Chemin du rapport d'un import (`paths.membersImportReport` est le motif).
export function getMembersImportReportPath(id: number): string {
  return `${paths.membersImport}/${id}`;
}

// Chemin de « Modifier la fiche » d'un membre (`paths.memberEdit` est le motif).
export function getMemberEditPath(id: number): string {
  return `${getMemberPath(id)}/edit`;
}

// Chemin de la saisie des présences d'un événement (`paths.eventAttendances`
// est le motif de la route).
export function getEventAttendancesPath(id: number): string {
  return `${paths.attendances}/${id}`;
}

// Destination d'un compte « en attente » : tant que sa fiche n'est pas
// enregistrée, l'étape 2 de l'inscription ; ensuite l'écran d'attente.
export function getPendingPath(user: User): string {
  return user.profile?.completed ? paths.pendingAccount : paths.registerProfile;
}
