import type { User } from '@/types';

// Chemins des écrans, partagés entre le routeur, les guards et les features.
// Les chemins sont en anglais, comme les noms de features.
export const paths = {
  login: '/login',
  // Mot de passe oublié (KAN-85) : demande du lien, puis écran « Nouveau mot
  // de passe », ouvert par le lien du mail (`?token=…&mail=…`, adresse écrite
  // par le back : `ResetPasswordNotification`).
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  // Retour de Google ou de Facebook après une connexion ou une liaison (KAN-2) :
  // adresse déclarée chez chaque fournisseur, écrite par le back
  // (`{KANTICA_FRONT_URL}/auth/{provider}/callback`, `SocialProviders::redirectUri`).
  socialCallback: '/auth/:provider/callback',
  register: '/register',
  registerProfile: '/register/profile',
  pendingAccount: '/pending-account',
  songs: '/songs',
  // Ajout d'un chant (KAN-13 ; droit « gérer le répertoire », KAN-114) : le
  // segment fixe `new` l'emporte sur `:id` de `song`.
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
  // Modification d'un chant (droit « gérer le répertoire »), ouverte par le
  // crayon de la fiche.
  songEdit: '/songs/:id/edit',
  // Partitions d'un chant (KAN-114), pour qui peut déposer des partitions sans
  // gérer le répertoire : ouvertes par « Partitions » de la fiche.
  songScores: '/songs/:id/scores',
  masses: '/masses',
  // « Réglages des messes » (KAN-107 ; droit « régler les messes », KAN-114) :
  // la structure des messes. Le segment fixe `settings` l'emporte sur `:uuid` de `mass`.
  massesConfig: '/masses/settings',
  // Programme d'une messe en lecture (KAN-105), avec ou sans connexion : ouvert
  // par une ligne de la liste des messes, c'est aussi le lien partagé. `:uuid`
  // est l'UUID de la messe (son numéro ne sert plus dans aucune adresse).
  mass: '/masses/:uuid',
  // Modification d'une messe (KAN-105) : composition (KAN-7, KAN-17) et aperçu
  // du programme avec son PPTX (KAN-5, KAN-19), ouverte par « Modifier ».
  massEdit: '/masses/:uuid/edit',
  // Diapositives enregistrées d'une messe (KAN-124, lot 9), ouvertes par
  // « Diapositives » de la modification : l'éditeur sur grand écran (KAN-125 à
  // KAN-127), la consultation sur mobile.
  massSlides: '/masses/:uuid/slides',
  // Paroles d'un chant du programme (KAN-11), avec ou sans connexion.
  massLyrics: '/masses/:uuid/parts/:partId',
  // Ancienne adresse de l'aperçu du programme (KAN-5) : renvoie à l'aperçu de
  // la modification.
  massProgram: '/masses/:uuid/program',
  // Anciens liens de partage (KAN-11, jeton de 32 caractères), déjà envoyés :
  // ils renvoient à la nouvelle adresse de la messe (KAN-105).
  publicMass: '/public/masses/:token',
  publicMassLyrics: '/public/masses/:token/parts/:partId',
  // « Répétitions et événements » (KAN-118) : onglet « À venir », « Passés » et,
  // avec le droit « saisir les présences », « À saisir » (`?period=to-record`).
  events: '/events',
  // Classements (KAN-3, KAN-26), sous-page des événements depuis KAN-118 : le
  // segment fixe `rankings` l'emporte sur `:uuid` de `event`.
  eventRankings: '/events/rankings',
  // « Réglages des événements » (KAN-117, droit « gérer les événements ») :
  // types d'événements et lieux.
  eventsSettings: '/events/settings',
  // Fiche d'un événement (KAN-118), pour tous les rôles. `:uuid` est l'UUID de
  // l'événement (KAN-117).
  event: '/events/:uuid',
  // Saisie des présences d'un événement (KAN-12 ; droit « saisir les
  // présences », KAN-114), ouverte depuis sa fiche ou l'onglet « À saisir ».
  eventAttendances: '/events/:uuid/attendances',
  // Liste des inscrits d'un événement (KAN-119) : son responsable et le droit
  // « gérer les événements » (le back refuse les autres).
  eventSubscriptions: '/events/:uuid/subscriptions',
  // Tableau des cotisations d'un événement (KAN-120) : droit « suivre les
  // cotisations ».
  eventDues: '/events/:uuid/dues',
  // Anciennes adresses de « Présences et Classements » (KAN-12, KAN-3), avant
  // KAN-118 : elles mènent aux classements et à l'onglet « À saisir ».
  legacyRankings: '/rankings',
  legacyAttendances: '/rankings/attendances',
  legacyEventAttendances: '/rankings/attendances/:id',
  // « Documentation » : les documents que tous les membres doivent connaître, par
  // catégorie.
  documents: '/documents',
  // Page d'un document, par son UUID.
  document: '/documents/:uuid',
  // Éditeur du texte d'un document : droit « gérer la documentation ».
  documentEdit: '/documents/:uuid/edit',
  members: '/members',
  // Import Excel : le segment fixe `import` l'emporte sur `:uuid` de `member`.
  membersImport: '/members/import',
  membersImportReview: '/members/import/review',
  membersImportReport: '/members/import/:id',
  // Ajout d'un membre : le segment fixe `new` l'emporte sur `:uuid` de `member`.
  memberNew: '/members/new',
  // « Gestion des rôles » (admin) : le segment fixe `roles` l'emporte sur
  // `:uuid`.
  memberRoles: '/members/roles',
  // « Commissions et droits » (KAN-114, admin) : le segment fixe `commissions`
  // l'emporte sur `:uuid`.
  memberCommissions: '/members/commissions',
  // « Types de voix » de chaque pupitre (KAN-116, admin) : le segment fixe
  // `voice-types` l'emporte sur `:uuid`.
  memberVoiceTypes: '/members/voice-types',
  // « Externes » (KAN-115, droit « gérer les membres ») : le segment fixe
  // `externals` l'emporte sur `:uuid`.
  memberExternals: '/members/externals',
  // `:uuid` est l'UUID du membre (KAN-113) : son numéro ne sert plus dans
  // aucune adresse.
  member: '/members/:uuid',
  memberEdit: '/members/:uuid/edit',
  profile: '/profile',
  // « Modifier ma fiche » d'un compte actif (voir `RequireAuth` dans le routeur).
  profileEdit: '/profile/edit',
  // « Mon historique de présence » (KAN-22), ouvert depuis le Profil : sous
  // `profile`, pour que l'onglet Profil reste actif.
  attendanceHistory: '/profile/attendances',
  // « Préférences » (KAN-103), ouvert depuis le Profil : liste du répertoire,
  // thème, taille du texte des paroles.
  preferences: '/profile/preferences',
  // « Mes cotisations » (KAN-120), ouvert depuis le Profil : cotisations des
  // événements du compte connecté.
  myDues: '/profile/dues',
  // « Comptes liés » (KAN-2), ouvert depuis le Profil : comptes Google et
  // Facebook du compte connecté. Le mail « compte lié » du back y mène
  // (`SocialAccountLinkedNotification`) : l'adresse ne change pas sans lui.
  linkedAccounts: '/profile/linked-accounts',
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

// Chemin des partitions d'un chant (`paths.songScores` est le motif).
export function getSongScoresPath(id: number): string {
  return `${getSongPath(id)}/scores`;
}

// Chemin du programme d'une messe en lecture (`paths.mass` est le motif) :
// c'est aussi le lien partagé (KAN-105).
export function getMassPath(uuid: string): string {
  return `${paths.masses}/${uuid}`;
}

// Vue de la modification d'une messe : la composition, ou l'aperçu du
// programme (`?view=preview`).
export type MassEditView = 'composition' | 'preview';

// Chemin de la modification d'une messe (`paths.massEdit` est le motif).
export function getMassEditPath(
  uuid: string,
  view: MassEditView = 'composition',
): string {
  const path = `${getMassPath(uuid)}/edit`;

  return view === 'preview' ? `${path}?view=preview` : path;
}

// Chemin des diapositives d'une messe (`paths.massSlides` est le motif).
export function getMassSlidesPath(uuid: string): string {
  return `${getMassPath(uuid)}/slides`;
}

// Chemin des paroles d'un chant du programme (`paths.massLyrics` est le motif).
export function getMassLyricsPath(uuid: string, partId: number): string {
  return `${getMassPath(uuid)}/parts/${partId}`;
}

// Chemin de la fiche d'un membre (`paths.member` est le motif de la route).
export function getMemberPath(uuid: string): string {
  return `${paths.members}/${uuid}`;
}

// Chemin du rapport d'un import (`paths.membersImportReport` est le motif).
export function getMembersImportReportPath(id: number): string {
  return `${paths.membersImport}/${id}`;
}

// Chemin de « Modifier la fiche » d'un membre (`paths.memberEdit` est le motif).
export function getMemberEditPath(uuid: string): string {
  return `${getMemberPath(uuid)}/edit`;
}

// Chemin de la fiche d'un événement (`paths.event` est le motif de la route).
export function getEventPath(uuid: string): string {
  return `${paths.events}/${uuid}`;
}

// Chemin de la saisie des présences d'un événement (`paths.eventAttendances`
// est le motif de la route).
export function getEventAttendancesPath(uuid: string): string {
  return `${getEventPath(uuid)}/attendances`;
}

// Chemin de la liste des inscrits d'un événement (`paths.eventSubscriptions`
// est le motif de la route).
export function getEventSubscriptionsPath(uuid: string): string {
  return `${getEventPath(uuid)}/subscriptions`;
}

// Chemin du tableau des cotisations d'un événement (`paths.eventDues` est le
// motif de la route).
export function getEventDuesPath(uuid: string): string {
  return `${getEventPath(uuid)}/dues`;
}

// Chemin d'un document (`paths.document` est le motif de la route).
export function getDocumentPath(uuid: string): string {
  return `${paths.documents}/${uuid}`;
}

// Chemin de l'éditeur d'un document (`paths.documentEdit` est le motif).
export function getDocumentEditPath(uuid: string): string {
  return `${getDocumentPath(uuid)}/edit`;
}

// Onglet « À saisir » de la liste des événements (KAN-118), qui remplace
// l'écran « Présences » de KAN-12.
export const EVENTS_TO_RECORD_PATH = `${paths.events}?period=to-record`;

// Destination d'un compte « en attente » : tant que sa fiche n'est pas
// enregistrée, l'étape 2 de l'inscription ; ensuite l'écran d'attente.
export function getPendingPath(user: User): string {
  return user.profile?.completed ? paths.pendingAccount : paths.registerProfile;
}
