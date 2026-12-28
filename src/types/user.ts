// Calqués sur UserResource et MemberProfileResource (kantica-back).
// Les champs restent en snake_case, comme renvoyés par l'API.

// Valeurs de l'enum RoleName du back.
export type Role = 'admin' | 'bureau' | 'membre';

// Valeurs de l'enum PermissionName du back (KAN-114), dans son ordre : les neuf
// droits d'accès. Un compte a ceux de son rôle et ceux de ses commissions ;
// l'admin les a tous.
export type Right =
  | 'manage_songs'
  | 'upload_scores'
  | 'edit_masses'
  | 'configure_masses'
  | 'manage_members'
  | 'manage_events'
  | 'record_attendances'
  | 'track_dues'
  | 'manage_documents';

// Commission d'un compte (KAN-114) : fiche d'un membre.
export type UserCommission = {
  id: number;
  name: string;
};

// Valeurs de l'enum ExternalType du back (KAN-115) : famille d'un membre,
// invité, musicien.
export type ExternalType = 'family' | 'guest' | 'musician';

// Externe rattaché à un membre (KAN-115), sans compte : fiche d'un membre.
export type UserExternal = {
  id: number;
  last_name: string;
  first_name: string | null;
  type: ExternalType;
  // Numéro en E.164 ; null sans numéro.
  phone: string | null;
};

// Valeurs de l'enum UserStatus du back.
export type UserStatus = 'pending' | 'active';

export type Firstname = {
  first_name: string;
  order: number;
  default: boolean;
};

// Sacrement (baptême, première communion, confirmation) : date et lieu. Les
// dates de la fiche sont écrites `1998-03-12`, `1998-05` ou `2008` selon ce
// qui est connu (jour, mois ou année seulement).
export type MemberSacrament = {
  date: string | null;
  place: string | null;
};

export type MemberMarriage = {
  spouse: string | null;
  date: string | null;
  place: string | null;
};

// Un seul bloc de contact en cas d'urgence ; `relationships` : Parents,
// Famille, Tuteur/Tutrice, Ami(e) proche...
export type MemberEmergencyContact = {
  relationships: string[];
  name: string | null;
  phone: string | null;
};

// MemberProfileResource : fiche de recensement. La fiche complète (à partir de
// `birth_date`) n'est renvoyée que par `GET` et `PUT /api/members/{id}` ;
// ailleurs (`GET /api/me`...), seule la fiche courte est présente.
export type MemberProfile = {
  last_name: string;
  first_name: string | null;
  // Pupitre (« S », « A », « T », « B ») et type de voix dans ce pupitre
  // (KAN-116 : « Léger », « Baryton »… ; ancienne voix précise « A2 »), null
  // s'ils ne sont pas renseignés.
  voice_group: string | null;
  voice: string | null;
  phone: string | null;
  // Email du compte, null pour un membre ajouté sans adresse par le bureau.
  contact_mail: string | null;
  completed: boolean;
  birth_date?: string | null;
  birth_place?: string | null;
  address?: string | null;
  social_pseudo?: string | null;
  region_registration_number?: string | null;
  picture_url?: string | null;
  adhesion_date?: string | null;
  engagement_date?: string | null;
  engagement_place?: string | null;
  baptism?: MemberSacrament;
  first_communion?: MemberSacrament;
  confirmation?: MemberSacrament;
  marriage?: MemberMarriage;
  emergency_contact?: MemberEmergencyContact;
};

// UserResource. Les relations ne sont présentes que si le back les a
// chargées (`whenLoaded`) : c'est le cas pour `GET /api/me`, qui ajoute
// `rights` (CurrentUserResource). La fiche d'un membre ajoute `commissions` et
// `externals`.
export type User = {
  id: number;
  // Désigne le compte dans les adresses (`/members/:uuid`, KAN-113) ; `id`
  // reste celui des corps de requête (animateurs, présences).
  uuid: string;
  // Identifiant de connexion ; null pour un membre ajouté sans adresse par le
  // bureau (compte sans connexion).
  mail: string | null;
  last_name: string;
  nick_name: string | null;
  status: UserStatus;
  email_verified: boolean;
  firstnames?: Firstname[];
  roles?: Role[];
  // Droits du compte (KAN-114), dans l'ordre de PermissionName : seulement dans
  // `GET /api/me`. Tous pour l'admin, aucun pour un compte sans rôle.
  rights?: Right[];
  // Compte d'un choriste (KAN-117) : seulement dans `GET /api/me`, faux pour le
  // compte administrateur originel (compte technique de la chorale). Seul un
  // choriste devient responsable d'un événement qu'il crée.
  choir_member?: boolean;
  // Commissions du compte, par nom (KAN-114) : fiche d'un membre.
  commissions?: UserCommission[];
  // Externes rattachés au membre, par nom puis prénom (KAN-115) : fiche d'un
  // membre.
  externals?: UserExternal[];
  profile?: MemberProfile;
  created_at: string;
};
