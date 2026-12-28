import {
  createBrowserRouter,
  Navigate,
  type RouteObject,
} from 'react-router';

import {
  AttendanceHistoryPage,
  AttendanceRankingsPage,
  EventAttendancesPage,
} from '@/features/attendance';
import {
  EditProfilePage,
  ForgotPasswordPage,
  LinkedAccountsPage,
  LoginPage,
  PendingAccountPage,
  ProfileFormPage,
  RegisterPage,
  ResetPasswordPage,
  SocialCallbackPage,
} from '@/features/auth';
import { DocumentPage, DocumentsListPage } from '@/features/documents';
import {
  EventDuesPage,
  EventPage,
  EventSubscriptionsPage,
  EventsListPage,
  EventsSettingsPage,
  MyDuesPage,
} from '@/features/events';
import {
  ImportMembersLayout,
  ImportMembersPage,
  ImportReportPage,
  ImportReviewPage,
  MemberCreatePage,
  MemberDetailPage,
  MemberEditPage,
  CommissionsPage,
  ExternalsPage,
  VoiceTypesPage,
  MembersListPage,
  RolesPage,
} from '@/features/members';
import {
  LegacyMassLinkPage,
  MassEditPage,
  MassesListPage,
  MassLyricsPage,
  MassPage,
  MassProgramRedirectPage,
  MassesConfigPage,
} from '@/features/masses';
import { PreferencesPage, ProfilePage } from '@/features/profile';
import {
  LibrettiPage,
  MassSettingsPage,
  SongCategoriesPage,
  SongCreatePage,
  SongDetailPage,
  SongEditPage,
  SongScoresPage,
  SongsListPage,
} from '@/features/songs';
import { EVENTS_TO_RECORD_PATH, paths } from '@/lib/paths';

import {
  RequireAuth,
  RequireGuest,
  RequirePending,
  RequireRight,
  RequireRole,
} from './guards';
import { AppLayout } from './layouts/app-layout';
import { AuthLayout } from './layouts/auth-layout';
import { PublicLayout } from './layouts/public-layout';
import { ReadingLayout } from './layouts/reading-layout';
import { RootLayout } from './layouts/root-layout';
import { lazyRoute } from './lazy-route';

// `handle.title` : titre de la page dans l'onglet, lu par `useRouteTitle` dans
// les layouts (« Titre - Chorale Francophone de Faravohitra »).
const routes: RouteObject[] = [
  {
    // Anciens liens de partage d'un programme (KAN-11), déjà envoyés : ils
    // mènent à la nouvelle adresse de la messe (KAN-105), sans connexion.
    element: <PublicLayout />,
    children: [
      {
        path: paths.publicMass,
        element: <LegacyMassLinkPage />,
        handle: { title: 'Programme' },
      },
      {
        path: paths.publicMassLyrics,
        element: <LegacyMassLinkPage />,
        handle: { title: 'Paroles' },
      },
    ],
  },
  {
    // Programme d'une messe en lecture et paroles de ses chants (KAN-105), avec
    // ou sans connexion : dans l'application pour un compte actif, dans la mise
    // en page publique sinon (aucun guard). C'est aussi le lien partagé.
    element: <ReadingLayout />,
    children: [
      {
        path: paths.mass,
        element: <MassPage />,
        handle: { title: 'Programme' },
      },
      {
        path: paths.massLyrics,
        element: <MassLyricsPage />,
        handle: { title: 'Paroles' },
      },
    ],
  },
  {
    element: <RequireGuest />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            path: paths.login,
            element: <LoginPage />,
            handle: { title: 'Connexion' },
          },
          {
            path: paths.register,
            element: <RegisterPage />,
            handle: { title: 'Inscription' },
          },
        ],
      },
    ],
  },
  {
    // Mot de passe oublié (KAN-85) : demande du lien, puis « Nouveau mot de
    // passe », ouvert par le lien du mail. Sans guard, pour servir aussi sur un
    // appareil où quelqu'un est connecté (lien ouvert là, « Demander un nouveau
    // lien ») ; le mot de passe enregistré, `useResetPassword` y ferme la
    // session.
    element: <AuthLayout />,
    children: [
      {
        path: paths.forgotPassword,
        element: <ForgotPasswordPage />,
        handle: { title: 'Mot de passe oublié' },
      },
      {
        path: paths.resetPassword,
        element: <ResetPasswordPage />,
        handle: { title: 'Nouveau mot de passe' },
      },
      {
        // Retour de Google ou de Facebook (KAN-2), après une connexion comme
        // après la liaison d'un compte. Sans guard : la session s'ouvre sur
        // cet écran, qui choisit lui-même l'écran d'arrivée (`RequireGuest`
        // l'enverrait à l'accueil avant), et une liaison y revient connectée.
        path: paths.socialCallback,
        element: <SocialCallbackPage />,
        handle: { title: 'Connexion' },
      },
    ],
  },
  {
    // Parcours d'un compte « en attente » : fiche de recensement (étape 2),
    // puis écran d'attente de validation.
    element: <RequirePending />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            path: paths.registerProfile,
            element: <ProfileFormPage />,
            handle: { title: 'Fiche de choriste' },
          },
        ],
      },
    ],
  },
  {
    element: <RequirePending requireProfile />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            path: paths.pendingAccount,
            element: <PendingAccountPage />,
            handle: { title: 'Compte en attente' },
          },
        ],
      },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <Navigate to={paths.home} replace /> },
          {
            // Répertoire (KAN-18) : tous les rôles, page d'accueil.
            path: paths.songs,
            element: <SongsListPage />,
            handle: { title: 'Répertoire' },
          },
          {
            // Ajout et modification d'un chant (KAN-13, KAN-4) : droit « gérer
            // le répertoire » (KAN-114 ; avant, l'admin). L'ajout est ouvert
            // par « + Ajouter » du répertoire, la modification par le crayon de
            // la fiche (KAN-25). `new` passe avant `paths.song` (`:id`).
            element: <RequireRight rights={['manage_songs']} />,
            children: [
              {
                path: paths.songNew,
                element: <SongCreatePage />,
                handle: { title: 'Ajouter un chant' },
              },
              {
                path: paths.songEdit,
                element: <SongEditPage />,
                handle: { title: 'Modifier le chant' },
              },
              {
                // Catégories de chants (KAN-95) : ouvertes par « Catégories »
                // du répertoire.
                path: paths.songCategories,
                element: <SongCategoriesPage />,
                handle: { title: 'Catégories' },
              },
              {
                // Livrets (KAN-96) : ouverts par « Livrets » du répertoire.
                path: paths.libretti,
                element: <LibrettiPage />,
                handle: { title: 'Livrets' },
              },
              {
                // Messes chantées (KAN-99) : ouvertes par « Messes chantées »
                // du répertoire.
                path: paths.massSettings,
                element: <MassSettingsPage />,
                handle: { title: 'Messes chantées' },
              },
              {
                // Ancien écran « Thèmes liturgiques » (KAN-23) : les liens et
                // favoris déjà enregistrés mènent aux catégories.
                path: paths.songThemes,
                element: <Navigate to={paths.songCategories} replace />,
              },
            ],
          },
          {
            // Partitions d'un chant (KAN-114) : droit « déposer des
            // partitions », pour qui ne gère pas le répertoire (le formulaire
            // du chant a les mêmes). Ouvertes par « Partitions » de la fiche.
            element: <RequireRight rights={['upload_scores']} />,
            children: [
              {
                path: paths.songScores,
                element: <SongScoresPage />,
                handle: { title: 'Partitions du chant' },
              },
            ],
          },
          {
            // Fiche d'un cantique (KAN-25) : tous les rôles, ouverte depuis une
            // ligne du répertoire.
            path: paths.song,
            element: <SongDetailPage />,
            handle: { title: 'Fiche du chant' },
          },
          {
            // Messes (KAN-21) : tous les rôles les listent ; la création suit
            // le droit « modifier les messes » (KAN-114).
            path: paths.masses,
            element: <MassesListPage />,
            handle: { title: 'Messes' },
          },
          {
            // Modification d'une messe (KAN-105) : composition (KAN-7, KAN-17)
            // et aperçu du programme avec son PPTX (KAN-5, KAN-19), avec le
            // droit « modifier les messes » (KAN-114 ; avant, tous les rôles) ;
            // ses diapositives (KAN-124), avec le même droit.
            element: <RequireRight rights={['edit_masses']} />,
            children: [
              {
                path: paths.massEdit,
                element: <MassEditPage />,
                handle: { title: 'Modifier la messe' },
              },
              {
                // Diapositives enregistrées (KAN-124) et leur éditeur : chargés
                // à part, à la première visite (`lazyRoute`).
                path: paths.massSlides,
                lazy: lazyRoute(
                  async () =>
                    (await import('@/features/masses/lazy')).MassSlidesPage,
                ),
                handle: { title: 'Diapositives' },
              },
            ],
          },
          {
            // Ancienne adresse du programme (KAN-5) : renvoie à l'aperçu de la
            // modification.
            path: paths.massProgram,
            element: <MassProgramRedirectPage />,
          },
          {
            // « Réglages des messes » (KAN-107) : la structure des messes et
            // l'heure habituelle, droit « régler les messes » (KAN-114 ; avant,
            // l'admin et le bureau).
            element: <RequireRight rights={['configure_masses']} />,
            children: [
              {
                path: paths.massesConfig,
                element: <MassesConfigPage />,
                handle: { title: 'Réglages des messes' },
              },
            ],
          },
          {
            // « Documentation » : tous les rôles ; les brouillons et la gestion
            // avec le droit « gérer la documentation ».
            path: paths.documents,
            element: <DocumentsListPage />,
            handle: { title: 'Documentation' },
          },
          {
            path: paths.document,
            element: <DocumentPage />,
            handle: { title: 'Document' },
          },
          {
            // Éditeur d'un document : chargé à part, à la première visite.
            element: <RequireRight rights={['manage_documents']} />,
            children: [
              {
                path: paths.documentEdit,
                lazy: lazyRoute(
                  async () =>
                    (await import('@/features/documents/lazy')).DocumentEditPage,
                ),
                handle: { title: 'Modifier le document' },
              },
            ],
          },
          {
            // « Répétitions et événements » (KAN-118) : tous les rôles ; l'onglet
            // « À saisir » avec le droit « saisir les présences ».
            path: paths.events,
            element: <EventsListPage />,
            handle: { title: 'Répétitions et événements' },
          },
          {
            // Classements (KAN-3, KAN-26), sous-page des événements depuis
            // KAN-118, tous les rôles. Segment fixe : avant `paths.event`.
            path: paths.eventRankings,
            element: <AttendanceRankingsPage />,
            handle: { title: 'Classements' },
          },
          {
            // « Réglages des événements » (KAN-117) : types et lieux, droit
            // « gérer les événements ».
            element: <RequireRight rights={['manage_events']} />,
            children: [
              {
                path: paths.eventsSettings,
                element: <EventsSettingsPage />,
                handle: { title: 'Réglages des événements' },
              },
            ],
          },
          {
            // Fiche d'un événement (KAN-118), tous les rôles.
            path: paths.event,
            element: <EventPage />,
            handle: { title: 'Événement' },
          },
          {
            // Liste des inscrits (KAN-119) : sans garde de droit, le
            // responsable d'un événement peut être un simple membre ; le back
            // refuse les autres (403), l'écran le dit.
            path: paths.eventSubscriptions,
            element: <EventSubscriptionsPage />,
            handle: { title: 'Inscrits' },
          },
          {
            // Tableau des cotisations d'un événement (KAN-120) : droit
            // « suivre les cotisations », ouvert depuis la fiche.
            element: <RequireRight rights={['track_dues']} />,
            children: [
              {
                path: paths.eventDues,
                element: <EventDuesPage />,
                handle: { title: 'Cotisations' },
              },
            ],
          },
          {
            // Anciennes adresses de « Présences et Classements » (KAN-12,
            // KAN-3) : les classements, et l'onglet « À saisir » pour l'écran
            // « Présences » et la saisie d'un événement par son numéro.
            path: paths.legacyRankings,
            element: <Navigate to={paths.eventRankings} replace />,
          },
          {
            path: paths.legacyAttendances,
            element: <Navigate to={EVENTS_TO_RECORD_PATH} replace />,
          },
          {
            path: paths.legacyEventAttendances,
            element: <Navigate to={EVENTS_TO_RECORD_PATH} replace />,
          },
          {
            // Membres : droit « gérer les membres » (KAN-114 ; avant, le bureau
            // et l'admin).
            element: <RequireRight rights={['manage_members']} />,
            children: [
              {
                path: paths.members,
                element: <MembersListPage />,
                handle: { title: 'Membres' },
              },
              {
                // « Externes » (KAN-115) : ceux qui gèrent les membres gèrent
                // aussi les externes. Avant `paths.member` (`:uuid`).
                path: paths.memberExternals,
                element: <ExternalsPage />,
                handle: { title: 'Externes' },
              },
              {
                // « Gestion des rôles » (KAN-8), « Commissions et droits »
                // (KAN-114) et « Types de voix » (KAN-116) : admin seulement,
                // ouverts depuis la liste des membres. Avant `paths.member`
                // (`:uuid`).
                element: <RequireRole roles={['admin']} />,
                children: [
                  {
                    path: paths.memberRoles,
                    element: <RolesPage />,
                    handle: { title: 'Gestion des rôles' },
                  },
                  {
                    path: paths.memberCommissions,
                    element: <CommissionsPage />,
                    handle: { title: 'Commissions et droits' },
                  },
                  {
                    path: paths.memberVoiceTypes,
                    element: <VoiceTypesPage />,
                    handle: { title: 'Types de voix' },
                  },
                ],
              },
              {
                // Import Excel : ce layout sans chemin garde le fichier choisi
                // entre le choix et la vérification. Le rapport est hors du
                // layout : en y arrivant, l'état du parcours est oublié.
                element: <ImportMembersLayout />,
                children: [
                  {
                    path: paths.membersImport,
                    element: <ImportMembersPage />,
                    handle: { title: 'Importer des membres' },
                  },
                  {
                    path: paths.membersImportReview,
                    element: <ImportReviewPage />,
                    handle: { title: 'Vérification' },
                  },
                ],
              },
              {
                path: paths.membersImportReport,
                element: <ImportReportPage />,
                handle: { title: "Rapport d'import" },
              },
              {
                path: paths.memberNew,
                element: <MemberCreatePage />,
                handle: { title: 'Ajouter un membre' },
              },
              {
                path: paths.member,
                element: <MemberDetailPage />,
                handle: { title: 'Fiche membre' },
              },
              {
                path: paths.memberEdit,
                element: <MemberEditPage />,
                handle: { title: 'Modifier la fiche' },
              },
            ],
          },
          {
            // Saisie des présences d'un événement (KAN-12) : droit « saisir les
            // présences » (KAN-114), ouverte depuis la fiche de l'événement ou
            // l'onglet « À saisir » (KAN-118).
            element: <RequireRight rights={['record_attendances']} />,
            children: [
              {
                path: paths.eventAttendances,
                element: <EventAttendancesPage />,
                handle: { title: 'Saisie des présences' },
              },
            ],
          },
          {
            // « Mon profil » (maquettes 06-Profil) : identité, présence,
            // événements et cotisations, réglages et déconnexion.
            path: paths.profile,
            element: <ProfilePage />,
            handle: { title: 'Mon profil' },
          },
          {
            // « Mon historique de présence » (KAN-22), tous les rôles.
            path: paths.attendanceHistory,
            element: <AttendanceHistoryPage />,
            handle: { title: 'Mon historique de présence' },
          },
          {
            // « Mes cotisations » (KAN-120), ouvert depuis le Profil, tous les
            // rôles : le compte connecté seulement.
            path: paths.myDues,
            element: <MyDuesPage />,
            handle: { title: 'Mes cotisations' },
          },
          {
            // « Préférences » (KAN-103), ouvert depuis le Profil, tous les
            // rôles : liste du répertoire, thème, taille du texte.
            path: paths.preferences,
            element: <PreferencesPage />,
            handle: { title: 'Préférences' },
          },
          {
            // « Comptes liés » (KAN-2), ouvert depuis le Profil, tous les
            // rôles : comptes Google et Facebook du compte connecté.
            path: paths.linkedAccounts,
            element: <LinkedAccountsPage />,
            handle: { title: 'Comptes liés' },
          },
          {
            // « Modifier ma fiche » d'un compte actif, ouvert depuis le Profil
            // (KAN-103, reliquat de KAN-59).
            path: paths.profileEdit,
            element: <EditProfilePage />,
            handle: { title: 'Fiche de choriste' },
          },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
];

// Toutes les routes sous `RootLayout` : un nouvel écran s'ouvre en haut de la
// page, le retour arrière retrouve la position quittée.
export const router = createBrowserRouter([
  { element: <RootLayout />, children: routes },
]);
