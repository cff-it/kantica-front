import type {
  ExternalType,
  Paginated,
  Right,
  Role,
  UserExternal,
  UserStatus,
  Voice,
} from '@/types';

// MemberListItemResource : une ligne de la liste des membres. `phone` et
// `contact_mail` suivent le format de la fiche : `phone` vaut null sans fiche
// saisie ou sans numéro, `contact_mail` est l'email du compte (null pour un
// membre ajouté sans adresse). Ces coordonnées ne
// sont envoyées qu'avec le droit « gérer les membres » (KAN-114) : la liste
// sert aussi à choisir les animateurs d'une messe (« régler les messes »).
export type MemberListItem = {
  id: number;
  uuid: string;
  last_name: string;
  first_name: string | null;
  // Pupitre (« S »…) et type de voix dans ce pupitre (KAN-116), null sans fiche
  // ou sans type.
  voice_group: string | null;
  voice: string | null;
  phone?: string | null;
  contact_mail?: string | null;
  status: UserStatus;
};

// Membre coché dans un choix de membres (`MembersPicker`) : animateur d'une
// messe (KAN-26, nom null possible) ou membre d'une commission (KAN-114).
export type PickedMember = {
  id: number;
  first_name: string | null;
  last_name: string | null;
};

// Membre d'une commission (CommissionResource) : au format des animateurs
// d'une messe, avec l'UUID de sa fiche.
export type CommissionMember = {
  id: number;
  uuid: string;
  // Prénoms rejoints ; null sans prénom.
  first_name: string | null;
  last_name: string;
};

// CommissionResource (KAN-114) : nom, droits dans l'ordre du back, membres
// triés comme la liste des membres.
export type Commission = {
  id: number;
  name: string;
  rights: Right[];
  members: CommissionMember[];
};

// Corps de POST et PUT /commissions (CommissionRequest).
export type CommissionInput = {
  name: string;
};

// RoleRightsResource (KAN-114) : droits d'un rôle. `editable` est faux pour
// l'admin, qui a tous les droits, toujours.
export type RoleRights = {
  name: Role;
  rights: Right[];
  editable: boolean;
};

// Qui reçoit des droits dans « Commissions et droits » : le Bureau, le Membre
// (`PUT /roles/{role}/rights`) ou une commission
// (`PUT /commissions/{id}/rights`).
export type RightsHolder =
  | { kind: 'role'; role: Exclude<Role, 'admin'> }
  | { kind: 'commission'; id: number };

// Variables de `useSetRights` : la liste complète des droits du titulaire.
export type SetRightsVariables = {
  holder: RightsHolder;
  rights: Right[];
};

// VoiceTypeResource (KAN-116) : un type de voix d'un pupitre et le nombre de
// fiches qui le portent.
export type VoiceType = {
  id: number;
  name: string;
  members_count: number;
};

// VoiceGroupTypesResource (KAN-116) : un pupitre et ses types de voix, dans
// l'ordre de la liste (types de départ, puis ajouts de l'admin).
export type VoiceGroupTypes = {
  voice_group: Voice;
  types: VoiceType[];
};

// Corps de POST /voice-types (CreateVoiceTypeRequest) : le pupitre et le nom.
// Le renommage (`PUT /voice-types/{id}`) n'envoie que le nom.
export type VoiceTypeInput = {
  voice_group: Voice;
  name: string;
};

// Variables de `useSaveVoiceType` : ajout (sans `id`) ou renommage (avec `id`).
export type SaveVoiceTypeVariables = {
  id?: number;
  input: VoiceTypeInput;
};

// Effectif par pupitre (MemberListResultDTO::$voiceCounts).
export type VoiceCount = {
  voice_group: string;
  name: string;
  count: number;
};

// Clés ajoutées à `meta` par MemberController::index.
export type MembersMeta = {
  registered_count: number;
  voice_counts: VoiceCount[];
};

export type MembersPage = Paginated<MemberListItem, MembersMeta>;

// Paramètres acceptés par ListMembersRequest.
export type MembersQuery = {
  search?: string;
  voice?: Voice;
  page?: number;
};

// ExternalResource (KAN-115) : un externe (famille d'un membre, invité,
// musicien), sans compte, et son membre de rattachement, au format des membres
// d'une commission (avec l'UUID de sa fiche), ou null. Depuis KAN-119, la liste
// est ouverte à tout membre (choix des invités) : `phone` et `member` n'y
// figurent que pour qui gère les membres.
export type External = Omit<UserExternal, 'phone'> & {
  phone?: string | null;
  member?: CommissionMember | null;
};

// Externe choisi dans `ExternalChooser` (invité d'une inscription, KAN-119) :
// ce que l'écran qui l'a demandé affiche.
export type ChosenExternal = Pick<
  External,
  'id' | 'last_name' | 'first_name' | 'type'
>;

// Nombre d'externes de chaque type (`meta.type_counts`), dans l'ordre Famille,
// Invité, Musicien, sans tenir compte de la recherche ni du filtre.
export type ExternalTypeCount = {
  type: ExternalType;
  count: number;
};

// Clés ajoutées à `meta` par ExternalController::index : `externals_count`
// compte tous les externes, `meta.total` suit la recherche et le filtre.
export type ExternalsMeta = {
  externals_count: number;
  type_counts: ExternalTypeCount[];
};

export type ExternalsPage = Paginated<External, ExternalsMeta>;

// Paramètres acceptés par ListExternalsRequest.
export type ExternalsQuery = {
  search?: string;
  type?: ExternalType;
  page?: number;
};

// Corps de POST et PUT /externals (ExternalRequest) : la fiche complète, un
// champ facultatif à `null` est effacé. `member_id` est l'identifiant du
// compte du membre de rattachement.
export type ExternalInput = {
  last_name: string;
  first_name: string | null;
  type: ExternalType;
  member_id: number | null;
  phone: string | null;
};

// Variables de `useSaveExternal` : ajout (sans `id`) ou modification (avec
// `id`).
export type SaveExternalVariables = {
  id?: number;
  input: ExternalInput;
};

// Sacrement du corps de PUT : date (jj/mm/aaaa, mm/aaaa ou aaaa) et lieu,
// `null` quand ils ne sont pas renseignés.
export type UpdateMemberSacrament = {
  date: string | null;
  place: string | null;
};

// Corps de PUT /members/{id} (UpdateMemberProfileRequest). Le PUT est complet :
// un champ facultatif envoyé à `null` est effacé. Seuls le nom et le prénom
// sont obligatoires (correction du 5 décembre 2026). `voice_group` est le
// pupitre, `voice` le type de voix dans ce pupitre (KAN-116), `null` sans
// pupitre ou sans type.
export type UpdateMemberInput = {
  last_name: string;
  first_name: string;
  voice_group: Voice | null;
  voice: string | null;
  phone: string | null;
  birth_date: string | null;
  birth_place: string | null;
  address: string | null;
  social_pseudo: string | null;
  region_registration_number: string | null;
  adhesion_date: string | null;
  engagement_date: string | null;
  engagement_place: string | null;
  baptism: UpdateMemberSacrament;
  first_communion: UpdateMemberSacrament;
  confirmation: UpdateMemberSacrament;
  marriage: {
    spouse: string | null;
    date: string | null;
    place: string | null;
  };
  emergency_contact: {
    relationships: string[];
    name: string | null;
    phone: string | null;
  };
};

// Variables de `useAssignMemberVoice` : le pupitre (S, A, T, B) et, s'il est
// choisi, le type de voix (KAN-116 : son nom, ou `null` pour le retirer).
// Sans `type`, le back garde le type tant que le pupitre ne change pas.
export type AssignMemberVoiceVariables = {
  uuid: string;
  voice: Voice;
  type?: string | null;
};

// Variables de `useUpdateMember`.
export type UpdateMemberVariables = {
  uuid: string;
  input: UpdateMemberInput;
};

// Corps de POST /members (CreateMemberRequest) : la même fiche complète que le
// PUT, plus l'email du compte. L'email est l'identifiant de connexion : il se
// saisit ici, une seule fois, et ne change plus ensuite. Il est facultatif
// (correction du 5 décembre 2026) : `null`, le compte n'a ni connexion ni
// invitation. Le mot de passe, le statut et les rôles ne se choisissent pas :
// le back génère le mot de passe, crée le compte actif (rôle membre) et envoie
// l'invitation par mail quand il y a une adresse.
export type CreateMemberInput = UpdateMemberInput & {
  mail: string | null;
};

// Formats proposés par l'écran d'export. Le back accepte aussi `xlsx`, absent
// des maquettes.
export type ExportFormat = 'pdf' | 'csv';

// Paramètres acceptés par ExportMembersRequest. Sans `voice`, tous les
// pupitres.
export type ExportMembersQuery = {
  format: ExportFormat;
  voice?: Voice;
};

// Fichier renvoyé par `GET /members/export` ou par le téléchargement du modèle
// d'import (réponse binaire, pas de JSON).
export type ExportedFile = {
  blob: Blob;
  filename: string;
};

// ── Import Excel des membres (back : `/users/import`) ─────────────────────

// UserImportStatus : `pending` et `running` sont des imports en tâche de fond.
export type ImportStatus = 'pending' | 'running' | 'completed' | 'failed';

// UserImportIssueDTO : ligne du fichier qui ne sera pas (ou n'a pas été)
// importée. `line` est le numéro de ligne dans Excel (l'en-tête est la ligne 1),
// `name` le « NOM Prénom » lu sur la ligne.
export type ImportIssue = {
  line: number;
  name: string | null;
  message: string;
};

// UserImportRowDTO::toReviewArray : ligne valide, prête ou importée. `voice`
// est le pupitre (S, A, T ou B).
export type ImportRow = {
  line: number;
  last_name: string;
  first_name: string;
  voice: string;
  mail: string;
};

// Chiffres d'un import (UsersImportReportDTO) ; c'est aussi le `summary` de
// l'historique.
export type ImportSummary = {
  total: number;
  created: number;
  skipped_count: number;
  error_count: number;
  warning_count: number;
};

// UsersImportPreviewResource : aperçu avant import, rien n'est écrit.
export type ImportPreview = {
  total: number;
  ready_count: number;
  skipped_count: number;
  error_count: number;
  warning_count: number;
  ready: ImportRow[];
  skipped: ImportIssue[];
  errors: ImportIssue[];
  warnings: ImportIssue[];
  ignored_columns: string[];
};

// Rapport final (UsersImportReportDTO::toArray). `imported` manque aux
// rapports enregistrés avant son ajout au back : la liste est alors masquée.
export type ImportReport = ImportSummary & {
  skipped: ImportIssue[];
  errors: ImportIssue[];
  warnings: ImportIssue[];
  ignored_columns: string[];
  imported?: ImportRow[];
};

// `processed` et `total` comptent des étapes (un compte, une photo), pas des
// lignes du fichier.
export type ImportProgress = {
  processed: number;
  total: number;
  percent: number;
};

// Qui a lancé l'import.
export type ImportAuthor = {
  id: number;
  last_name: string;
  first_name: string | null;
};

// UserImportResource : détail d'un import. `file_name` est null pour les
// imports lancés avant son ajout au back ; `report` et `finished_at` restent
// null tant que l'import n'est pas terminé ; `error` n'est posé que si le
// statut est `failed`.
export type MemberImport = {
  id: number;
  status: ImportStatus;
  file_name: string | null;
  user: ImportAuthor;
  created_at: string;
  finished_at: string | null;
  progress: ImportProgress;
  report: ImportReport | null;
  error: string | null;
};

// UserImportListItemResource : une ligne de l'historique, sans le rapport
// complet. `summary` est null tant que l'import n'est pas terminé (ou s'il a
// échoué avant d'écrire son rapport).
export type MemberImportListItem = Omit<MemberImport, 'report'> & {
  summary: ImportSummary | null;
};

export type MemberImportsPage = Paginated<MemberImportListItem>;

// ── Gestion des rôles (KAN-63) ──────────────────────────────────────────

// UserRoleResource (kantica-back, KAN-35) : une ligne de « Gestion des rôles ».
// `role` est null pour un ancien compte sans rôle.
export type UserRoleItem = {
  id: number;
  uuid: string;
  // Null pour un membre ajouté sans adresse par le bureau.
  mail: string | null;
  last_name: string;
  first_name: string | null;
  status: UserStatus;
  role: Role | null;
};

// Nombre de comptes par rôle, hors recherche (« 1 admin · 3 au bureau · 5
// membres »).
export type RoleCounts = Record<Role, number>;

export type UsersQuery = {
  search?: string;
  page?: number;
};

export type UsersPage = Paginated<UserRoleItem, { role_counts: RoleCounts }>;

export type AssignUserRoleVariables = {
  uuid: string;
  role: Role;
};
