import {
  createBrowserRouter,
  Navigate,
  type RouteObject,
} from 'react-router';

import {
  AttendanceHistoryPage,
  AttendanceOverviewPage,
  AttendanceRankingsPage,
  EventAttendancesPage,
} from '@/features/attendance';
import {
  EditProfilePage,
  ForgotPasswordPage,
  LoginPage,
  PendingAccountPage,
  ProfileFormPage,
  RegisterPage,
} from '@/features/auth';
import {
  ImportMembersLayout,
  ImportMembersPage,
  ImportReportPage,
  ImportReviewPage,
  MemberCreatePage,
  MemberDetailPage,
  MemberEditPage,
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
  SongsListPage,
} from '@/features/songs';
import { paths } from '@/lib/paths';

import {
  RequireAuth,
  RequireGuest,
  RequirePending,
  RequireRole,
} from './guards';
import { AppLayout } from './layouts/app-layout';
import { AuthLayout } from './layouts/auth-layout';
import { PublicLayout } from './layouts/public-layout';
import { ReadingLayout } from './layouts/reading-layout';
import { RootLayout } from './layouts/root-layout';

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
            path: paths.forgotPassword,
            element: <ForgotPasswordPage />,
            handle: { title: 'Mot de passe oublié' },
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
            // Ajout et modification d'un cantique (KAN-13, KAN-4) : réservés à
            // l'admin. L'ajout est ouvert par « + Ajouter » du répertoire, la
            // modification par le crayon de la fiche (KAN-25). `new` passe
            // avant `paths.song` (`:id`).
            element: <RequireRole roles={['admin']} />,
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
            // Fiche d'un cantique (KAN-25) : tous les rôles, ouverte depuis une
            // ligne du répertoire.
            path: paths.song,
            element: <SongDetailPage />,
            handle: { title: 'Fiche du chant' },
          },
          {
            // Messes (KAN-21) : tous les rôles listent et créent les messes.
            path: paths.masses,
            element: <MassesListPage />,
            handle: { title: 'Messes' },
          },
          {
            // Modification d'une messe (KAN-105) : composition (KAN-7, KAN-17)
            // et aperçu du programme avec son PPTX (KAN-5, KAN-19), pour tous
            // les rôles.
            path: paths.massEdit,
            element: <MassEditPage />,
            handle: { title: 'Modifier la messe' },
          },
          {
            // Ancienne adresse du programme (KAN-5) : renvoie à l'aperçu de la
            // modification.
            path: paths.massProgram,
            element: <MassProgramRedirectPage />,
          },
          {
            // « Réglages des messes » (KAN-107) : la structure des messes,
            // réservée à l'admin et à la secrétaire.
            element: <RequireRole roles={['admin', 'secretaire']} />,
            children: [
              {
                path: paths.massesConfig,
                element: <MassesConfigPage />,
                handle: { title: 'Réglages des messes' },
              },
            ],
          },
          {
            // « Présences et Classements » : tous les rôles ; l'entrée vers la
            // saisie des présences n'est montrée qu'à la secrétaire et à l'admin.
            path: paths.rankings,
            element: <AttendanceRankingsPage />,
            handle: { title: 'Présences et Classements' },
          },
          {
            element: <RequireRole roles={['admin', 'secretaire']} />,
            children: [
              {
                path: paths.members,
                element: <MembersListPage />,
                handle: { title: 'Membres' },
              },
              {
                // « Gestion des rôles » (KAN-8) : admin seulement, ouverte
                // depuis la liste des membres. Avant `paths.member` (`:id`).
                element: <RequireRole roles={['admin']} />,
                children: [
                  {
                    path: paths.memberRoles,
                    element: <RolesPage />,
                    handle: { title: 'Gestion des rôles' },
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
            // Présences (KAN-12) : secrétaire et admin. « Présences » (choix de
            // l'événement, création) s'ouvre depuis « Présences et Classements »
            // et mène à la saisie d'un événement.
            element: <RequireRole roles={['admin', 'secretaire']} />,
            children: [
              {
                path: paths.attendances,
                element: <AttendanceOverviewPage />,
                handle: { title: 'Présences' },
              },
              {
                path: paths.eventAttendances,
                element: <EventAttendancesPage />,
                handle: { title: 'Saisie des présences' },
              },
            ],
          },
          {
            // « Mon profil » (maquettes 06-Profil) : identité, réglages et
            // déconnexion ; présence, événements et paiements « Bientôt ».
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
            // « Préférences » (KAN-103), ouvert depuis le Profil, tous les
            // rôles : liste du répertoire, thème, taille du texte.
            path: paths.preferences,
            element: <PreferencesPage />,
            handle: { title: 'Préférences' },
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
