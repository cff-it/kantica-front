# CLAUDE.md : Kantica Front-end

> Chorale Francophone de Faravohitra (CFF) : guide d'architecture du front React pour Claude Code

---

## Stack technique

- **Build** : Vite
- **Framework** : React + TypeScript (mode `strict`)
- **Routing** : React Router
- **Données serveur** : TanStack Query + Axios
- **Formulaires** : React Hook Form + Zod
- **UI** : Tailwind CSS v4 + shadcn/ui (thèmes clair et sombre)
- **Thème** : next-themes (classe `dark` sur `<html>`)
- **Polices** : Cormorant Garamond (titres) et Source Sans 3 (interface), via Fontsource
- **Icônes** : lucide-react
- **Glisser-déposer** : dnd-kit (`@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`), enveloppé dans
  `components/common/sortable-list.tsx` (KAN-93, voir « Listes triables ») : aucun écran ne l'importe directement
- **Éditeur de documents** : TipTap (`@tiptap/*`), et pdf.js (`pdfjs-dist`) pour lire le texte d'un PDF ; seulement dans
  `features/documents`, chargés à la demande (voir « Documentation »)
- **Notifications** : sonner, enveloppé dans `components/common/toaster.tsx`
- **Conteneurs** : Docker, nginx non-root en production (voir la section Docker)
- **API** : back-end Laravel `kantica-back`, authentification Laravel Sanctum par jeton Bearer (le back
  servira aussi une future app mobile : pas de session ni de cookies)

---

## Architecture des dossiers

```
src/
├── app/                      # Démarrage de l'appli : rien de métier
│   ├── providers.tsx         # QueryClient, ThemeProvider, Router, Toaster, handler 401 ; page rechargée quand la
│   │                         # session change hors du document (autre onglet, KAN-2)
│   ├── router.tsx            # Table des routes uniquement
│   ├── guards.tsx            # RequireAuth, RequirePending, RequireGuest, RequireRole, RequireRight (KAN-114)
│   ├── lazy-route.ts         # lazyRoute() : écran chargé à part, rechargement après une mise en ligne (KAN-124)
│   └── layouts/
│       ├── root-layout.tsx   # Racine de toutes les routes : défilement entre les écrans (`useScrollPositions`)
│       ├── auth-layout.tsx   # Écrans publics et parcours « en attente » : panneau de marque (grand écran)
│       ├── public-layout.tsx # Pages ouvertes par un lien public, sans connexion (programme d'une messe, KAN-11)
│       ├── app-layout.tsx    # Écrans connectés : barre d'onglets (sous `lg`) ou barre latérale (dès `lg`)
│       ├── app-sidebar.tsx   # Barre latérale web : marque, entrées selon les droits, carte de l'utilisateur
│       └── nav-items.ts      # Entrées de navigation et droits qui les affichent (KAN-114)
│
├── features/                 # ⭐ Cœur : 1 dossier = 1 domaine métier
│   ├── auth/
│   │   ├── api/              # Fonctions Axios pures et typées
│   │   ├── hooks/            # Hooks TanStack Query (useQuery / useMutation)
│   │   ├── components/       # Composants propres à la feature
│   │   ├── pages/            # Pages routées
│   │   ├── keys.ts           # Clés de cache (authKeys ; socialAccountKeys, KAN-2)
│   │   ├── schemas.ts        # Schémas Zod
│   │   ├── types.ts          # Types de la feature
│   │   ├── social.ts         # Google et Facebook (KAN-2) : noms des fournisseurs, refus `SOCIAL_…` du back
│   │   ├── social-request.ts # Demande en cours chez un fournisseur (KAN-2) : `state` gardé dans le navigateur,
│   │   │                     # départ contrôlé, lecture du retour, chemin de retour sûr
│   │   ├── session.ts        # openSession() : session ouverte au retour d'un fournisseur (KAN-2)
│   │   └── index.ts          # API publique de la feature
│   ├── members/              # Lot 1 : liste, fiche, export, import Excel ; « Gestion des rôles » (KAN-63) ;
│   │                         # « Commissions et droits » (KAN-114) ; « Types de voix » (KAN-116) ; « Externes »
│   │                         # (KAN-115) ; choix de membres (`MembersPicker`, exporté pour les animateurs d'une messe)
│   ├── profile/              # « Mon profil » (identité, réglages, déconnexion) ; « Préférences » et préférences du
│   │                         # compte (KAN-103) : informations de la liste du répertoire, thème, taille du texte
│   ├── songs/                # Répertoire : liste et recherche (KAN-18), formulaire d'un chant et strophes (KAN-4),
│   │                         # fiche du chant (KAN-25), catégories de chants (KAN-95, anciens thèmes de KAN-23), livrets
│   │                         # et pages (KAN-96), noms usuels (KAN-98), messes chantées (KAN-99), liens et partitions
│   │                         # (KAN-100), recherche dans tout le chant (KAN-101), filtres dans une fenêtre
│   │                         # (KAN-102), choix d'un chant
│   │                         # (`SongPickerDialog`, exporté pour la composition des messes, KAN-7)
│   ├── masses/               # Messes : liste et création (KAN-21 ; heure et messe dominicale, KAN-106), lecture du
│   │                         # programme avec ou sans connexion (KAN-105, KAN-11), modification : composition (KAN-7,
│   │                         # KAN-17), aperçu et PPTX (KAN-5, KAN-19), statut (KAN-110) ; duplication (KAN-24) ;
│   │                         # « Réglages des messes » : heure habituelle (KAN-106) et structure (KAN-107) ;
│   │                         # diapositives enregistrées (KAN-124, écran chargé à part par `lazy.ts`) ; « Projeter » et
│   │                         # « Télécharger le PPTX » (KAN-128) ; éditeur de texte des diapositives (KAN-125) ;
│   │                         # ordre, ajout et suppression des diapositives (KAN-126) ; objets des diapositives :
│   │                         # déplacer, redimensionner, repères, ordre, images et formes (KAN-127)
│   ├── events/               # « Répétitions et événements » (KAN-117, KAN-118) : liste (« À venir », « Passés »,
│   │                         # « À saisir »), fiche, création, modification, annulation, suppression ; « Réglages des
│   │                         # événements » (types, lieux) ; `EventTypeLabel` exporté (historique de présence) ;
│   │                         # inscriptions et liste des inscrits (KAN-119) ; cotisations : bloc de la fiche, tableau
│   │                         # d'un événement et « Mes cotisations » (KAN-120) ; historique des modifications de la
│   │                         # fiche (KAN-123)
│   ├── documents/            # « Documentation » : liste par catégorie, lecture, PDF importés, publication, catégories ;
│   │                         # éditeur chargé à part par `lazy.ts` ; `EventDocumentsCard` (fiche d'un événement)
│   └── attendance/           # Saisie des présences d'un événement (KAN-12, par UUID depuis KAN-118) ; Top 7 de la
│                             # présence aux répétitions (KAN-3, KAN-122), Top 3 de l'animation (KAN-26), affiches à
│                             # partager (KAN-16) ; historique de présence du membre (KAN-22)
│
├── components/
│   ├── ui/                   # Composants shadcn générés par le CLI
│   └── common/               # Composants partagés : PageHeader, RoleGuard, RightGuard (KAN-114), ComingSoon, Toaster,
│                             # FormField, PasswordField (FormField + œil afficher/masquer, à utiliser pour tout
│                             # mot de passe), ActionButton (enveloppes de shadcn), AuthPanel, AuthHeading,
│                             # BrandMark, Watermark, ThemeToggle, VoiceBadge, VoicePicker (choix du pupitre :
│                             # `layout` « form » ou « sheet »), SheetDialogContent (modale : feuille en bas
│                             # sur mobile, fenêtre centrée dès `md`), FieldLabel (libellé avec astérisque ou
│                             # « (facultatif) »), FormTextarea, ChoiceChips (choix multiple en pastilles),
│                             # DateField (champ de date en lecture seule qui ouvre le sélecteur), DatePickerDialog (sélecteur
│                             # à précision : année, mois ou jour), PhoneField (téléphone : drapeau, pays et numéro
│                             # national, valeur en E.164), PhoneListField (plusieurs numéros, un par ligne),
│                             # InitialsAvatar (pastille d'initiales), ListPagination (pages précédente et
│                             # suivante des listes), SearchField (recherche des listes : membres, rôles,
│                             # répertoire ; `inDialog` dans une fenêtre), FilterChip (pastille d'un filtre à
│                             # choix unique : pupitres des membres, types des externes), RoleBadge (badge du rôle), ThemeSwitch (interrupteur
│                             # « Mode sombre » du Profil), SegmentedControl (choix unique en segments :
│                             # Couplet / Refrain, onglets des messes), UnsavedChangesDialog (confirmation avant de quitter un
│                             # formulaire modifié, avec `useUnsavedChangesGuard` ; prop `open` quand l'écran choisit
│                             # l'ouverture, KAN-125), SortableList (liste triable : poignée de
│                             # glisser-déposer, flèches, annonces, KAN-93), TextSizeButtons (« A− » et « A+ » de la
│                             # taille des paroles : fiche d'un chant et « Préférences », KAN-103), LoadMoreTrigger
│                             # (page suivante d'une liste au défilement : historique de présence, KAN-22, et
│                             # historique des modifications d'un événement, KAN-123)
│
├── lib/
│   ├── api-client.ts         # Instance Axios unique (jeton Bearer, intercepteur 401)
│   ├── api-errors.ts         # isNotFoundError(), isForbiddenError() : 404 et 403 de l'API (membres, répertoire) ;
│   │                         # isPayloadTooLargeError() : 413 d'un nginx (partitions, KAN-100) ;
│   │                         # isTooManyRequestsError() : 429 (mot de passe oublié, KAN-85 ; images, KAN-127)
│   ├── auth-token.ts         # Jeton Bearer : lecture, écriture, effacement (localStorage) ; abonnement à un jeton
│   │                         # changé hors du document (`subscribeToAuthTokenChanges`, KAN-2)
│   ├── download-file.ts      # downloadBlob() et nom de fichier de Content-Disposition (exports, PPTX) ;
│   │                         # readBlobErrorBody() : corps JSON d'une erreur lue en Blob (422 du PPTX)
│   ├── clipboard.ts          # copyText() : copie dans le presse-papiers, avec repli
│   ├── query-client.ts       # Configuration TanStack Query
│   ├── form-errors.ts        # Mapping des erreurs 422 Laravel vers React Hook Form ; getValidationMessage()
│                             # (message d'une 422 pour une action sans formulaire)
│   ├── page-title.ts         # APP_NAME et format du titre de l'onglet
│   ├── paths.ts              # Chemins des écrans et destination d'un compte « en attente »
│   ├── uuid.ts               # parseUuid() : UUID lu dans une adresse (messes, KAN-105 ; membres, KAN-113 ;
│   │                         # événements, KAN-117)
│   ├── choir-time.ts         # Heure de la chorale (`Indian/Antananarivo`) : jour, date et heure d'un événement, champs
│   │                         # de date et d'heure (KAN-118 ; tiré de `features/attendance`)
│   ├── ariary.ts             # Montants en ariary : formatAriary() (« 10 000 Ar », espaces insécables) et parseAriary()
│   │                         # (saisie « 10 000 ») ; cotisations des événements (KAN-120)
│   ├── roles.ts              # hasAnyRole(), getHighestRole(), getRoleLabel(), ROLE_OPTIONS (libellés et
│                             # couleurs des badges) : guards, navigation, carte de l'utilisateur, rôles
│   ├── rights.ts             # hasRight(), hasAnyRight(), RIGHT_OPTIONS (libellés des neuf droits), toggleRight() :
│                             # guards, navigation et actions selon les droits du compte (KAN-114)
│   ├── names.ts              # getFullName(), getInitials() : prénom, nom et avatars
│   ├── voices.ts             # Les 4 pupitres (S, A, T, B) : libellés et classes de couleur
│   ├── dates.ts              # Dates de la fiche : lecture de la saisie (jj/mm/aaaa, mm/aaaa, aaaa) et écriture du choix du sélecteur
│   ├── phone.ts              # Téléphones : liste des pays et drapeaux, saisie vers E.164, validation, affichage international
│   ├── phone-schema.ts       # phonesSchema() : règle Zod d'un ou plusieurs numéros (auth) ; optionalPhonesSchema() : même
│   │                         # règle, champ vide accepté (members)
│   ├── file-size.ts          # getFileSizeLabel() : « 1,2 Mo », « 340 Ko » (partitions, documents)
│   ├── sortable.ts           # Listes triables : moveItem(), annonces en français, consignes du clavier (KAN-93)
│   ├── lyrics-size.ts        # Cran de la taille des paroles : gardé dans le navigateur, abonnements (KAN-25, KAN-103)
│   ├── fullscreen.ts         # Plein écran de la page : demande, sortie, état (projection des diapositives, KAN-128)
│   └── utils.ts              # cn(), formatage de dates et d'heures (formatShortDate, formatTime)
│
├── assets/brand/             # Logo et filigranes (PNG transparents, voir Points d'attention)
├── hooks/                    # Hooks génériques sans métier (useDebounce, useMediaQuery, useRouteTitle,
│                             # usePageInRange : retour à la dernière page d'une liste qui a rétréci,
│                             # useUnsavedChangesGuard : bloque la navigation d'un formulaire modifié,
│                             # useSortableList : déplacement, annonce et focus des listes triables, KAN-93 ;
│                             # useLyricsSize : « A− » et « A+ » de la taille des paroles, KAN-25 et KAN-103 ;
│                             # useScrollPositions : page en haut à chaque nouvel écran, position retrouvée au
│                             # retour arrière, voir « Défilement entre les écrans » ; useReturnFocus : focus rendu
│                             # au bouton qui a ouvert une fenêtre sans `DialogTrigger`, KAN-114 ;
│                             # useFirstNewRowFocus : focus sur la première ligne chargée après « Afficher …
│                             # précédents » au clavier, KAN-22 et KAN-123)
└── types/                    # Types partagés : User, Role, Right, Voice, Paginated<T>
```

Les sous-dossiers d'une feature (`components/`, `types.ts`...) sont créés au besoin : une feature ne
contient que ce qu'elle utilise. Seul `index.ts` est obligatoire.

---

## Règles fondamentales

### 1. La page ne fait qu'assembler

Une page compose des composants et appelle des hooks. Aucun appel Axios direct, aucune logique métier.

```tsx
// ✅ Correct
export function MembersListPage() {
  const { data, isLoading } = useMembers();

  return (
    <>
      <PageHeader title="Membres" />
      <MembersTable members={data?.data ?? []} loading={isLoading} />
    </>
  );
}

// ❌ Interdit : appel API et logique dans la page
export function MembersListPage() {
  const [members, setMembers] = useState([]);
  useEffect(() => {
    axios.get('/api/members').then((r) => setMembers(r.data.filter(...)));
  }, []);
}
```

### 2. Le flux d'une donnée est toujours le même

`api/` → `hooks/` → `components/` ou `pages/`

```ts
// features/members/api/get-members.ts
export async function getMembers(params: MembersQuery): Promise<MembersPage> {
  const { data } = await apiClient.get<MembersPage>('/members', { params });
  return data;
}

// features/members/hooks/use-members.ts
export function useMembers(params: MembersQuery = {}) {
  return useQuery({
    queryKey: memberKeys.list(params),
    queryFn: () => getMembers(params),
  });
}
```

- Une fonction de `api/` est pure : elle reçoit des paramètres typés, renvoie une `Promise` typée, sans état React.
- Un composant n'importe **jamais** `apiClient` directement.
- Les clés de cache sont centralisées dans un objet `xxxKeys` par feature, dans `keys.ts` :

```ts
export const memberKeys = {
  all: ['members'] as const,
  list: (params: MembersQuery) => [...memberKeys.all, 'list', params] as const,
  detail: (id: number) => [...memberKeys.all, 'detail', id] as const,
};
```

### 3. Les frontières entre features sont respectées

Une feature n'importe que l'`index.ts` public d'une autre feature, jamais ses fichiers internes.

```ts
// ✅ Correct
import { SongPicker } from '@/features/songs';

// ❌ Interdit : import d'un fichier interne d'une autre feature
import { SongPicker } from '@/features/songs/components/song-picker';
```

Si un élément devient utile à plusieurs features, il remonte dans `components/common/`, `hooks/` ou `types/`.

### 4. Les types suivent les Resources Laravel

Une `UserResource` côté back correspond à un type `User` côté front, avec les mêmes noms de champs. Les champs restent en **snake_case**, comme renvoyés par l'API : aucune conversion automatique.

```ts
// ✅ Correct : calqué sur UserResource (voir src/types/user.ts)
export type User = {
  id: number;
  mail: string;
  last_name: string;
  nick_name: string | null;
  status: UserStatus;
  roles?: Role[];
};

// ❌ Interdit : champs inventés ou renommés
export type User = {
  id: number;
  fullName: string; // n'existe pas dans la Resource
  email: string; // la Resource expose `mail`
};
```

- Les relations d'une Resource (`roles`, `firstnames`, `profile`) sont conditionnelles côté back
  (`whenLoaded`) : elles sont optionnelles dans le type, sauf pour `GET /api/me` qui les charge toutes.
- Les réponses sont enveloppées dans `{ data: ... }` (comportement par défaut de Laravel) ; les listes
  paginées suivent `Paginated<T>` (`data`, `links`, `meta`).

Aucun champ hors MCD et hors Resources ne doit être inventé.

### 5. Les formulaires passent par Zod + React Hook Form

```tsx
// features/auth/schemas.ts
// Le back attend le champ `mail` (LoginRequest), pas `email`.
export const loginSchema = z.object({
  mail: z.email('Adresse email invalide'),
  password: z.string().min(1, 'Mot de passe requis'),
});
export type LoginInput = z.infer<typeof loginSchema>;

// features/auth/components/login-form.tsx
const form = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });
const login = useLogin();

const onSubmit = form.handleSubmit((values) =>
  login.mutate(values, {
    onError: (error) => applyServerErrors(error, form.setError),
  }),
);
```

Zod est en version 4 : on écrit `z.email()` et non `z.string().email()` (déprécié).

Les erreurs de validation 422 de Laravel sont mappées sur les champs **uniquement** via `lib/form-errors.ts`.
Sans champ concerné, le message est posé sur `form.formState.errors.root.server`. Un formulaire qui ne montre pas tous
les champs que le back peut citer prend `applyShownServerErrors` (champs montrés posés, message d'un autre champ rendu
pour une notification ; structure des messes, KAN-107).

### 6. Les droits sont gérés à deux niveaux

Depuis KAN-114, un écran ou une action dépend d'un **droit** (`Right`, les neuf droits de `rights` de `GET /api/me`), et
non plus du rôle : voir « Commissions et droits (KAN-114, lot 7) ».

- **Routeur** : `RequireRight` (`app/guards.tsx`) bloque l'accès aux pages sans l'un des droits donnés ; `RequireRole`
  ne garde plus que les écrans de l'admin seul (« Gestion des rôles », « Commissions et droits »).
- **Interface** : `<RightGuard>` masque les actions qu'aucun droit du compte n'ouvre ; dans un composant qui a déjà le
  compte, `hasRight(user, …)` (`lib/rights.ts`). `<RoleGuard roles={['admin']}>` reste pour les actions de l'admin seul
  (« Changer » le rôle d'un membre).

```tsx
<RightGuard rights={['manage_songs']}>
  <AddSongLink />
</RightGuard>
```

Le front ne fait que de l'ergonomie : la vraie barrière reste les Policies Laravel côté back.

Rôles : `admin`, `bureau` (ancien `secretaire`, renommé par KAN-113) et `membre`. Le rôle `externe` est hors v1.

---

## Authentification Sanctum (jeton Bearer)

Décision du 16 novembre 2026 : le front suit le mode jeton déjà en place côté `kantica-back`, parce que le
même back servira plus tard une app mobile. Pas de session, pas de cookies, pas de CSRF.

- `POST /api/auth/login` renvoie `{ token }` ; `POST /api/register` renvoie `{ token, user }` (compte créé
  `pending`, connecté d'office). Les hooks `useLogin` et `useRegister` rangent le jeton avec
  `setAuthToken()` (`lib/auth-token.ts`, `localStorage`, clé `kantica-token`, copie en mémoire si le
  stockage est indisponible), puis rechargent l'utilisateur courant. Les fonctions de `api/` restent pures :
  elles ne touchent pas au jeton.
- `lib/api-client.ts` ajoute `Authorization: Bearer <jeton>` à chaque requête. Les appels passent par
  `/api` sur **la même origine que le front** : proxy Vite en dev, nginx en production. Pas de CORS, pas
  d'URL d'API en dur.
- L'utilisateur courant est chargé via `useCurrentUser()` (TanStack Query, clé `['auth', 'me']`). Sans jeton,
  aucun appel n'est fait et `data` vaut `null` ; un 401 de `GET /api/me` donne aussi `null` : ce n'est pas
  une erreur.
- Intercepteur **401** : le jeton local est oublié (seulement s'il s'agit du jeton envoyé par la requête
  refusée), puis le handler de `app/providers.tsx` vide l'utilisateur du cache et redirige vers `/login`. Il
  ne fait rien si aucun utilisateur n'est en cache (cas du visiteur, géré par les guards).
- `useLogout` oublie le jeton même si l'appel échoue, met `me` à `null` (les guards redirigent vers `/login`)
  puis retire les autres requêtes du cache. Ne pas utiliser `queryClient.clear()` : il supprime la requête
  `me` et les guards restent liés à l'ancienne requête, sans redirection.
- Le jeton dans `localStorage` est lisible par un script injecté (XSS) : pas de contenu HTML non maîtrisé,
  pas de `dangerouslySetInnerHTML`.

### Comptes « en attente » (`status: 'pending'`)

Parcours : `/register` (étape 1, visiteurs) → `/register/profile` (étape 2) → `/pending-account`.
Les chemins sont dans `lib/paths.ts` et **toujours en anglais** (`/songs`, `/masses`, `/events`, `/members`,
`/profile`) : un nouvel écran ajoute sa clé dans `paths`, le routeur et la navigation l'utilisent, aucun
chemin n'est écrit en dur ailleurs.

- `RequireGuest` : un visiteur voit `/login` et `/register` ; un compte `pending` est renvoyé vers son
  parcours, un compte actif vers l'accueil. C'est ce guard, et non la page, qui envoie le nouvel inscrit
  vers l'étape 2 après `useRegister`. `/forgot-password` et `/reset-password` ne sont sous aucun guard (voir
  « Mot de passe oublié »), `/auth/:provider/callback` non plus (voir « Connexion par Google et par Facebook »).
- `RequirePending` : réservé aux comptes `pending` (un compte actif retourne à l'accueil). Avec
  `requireProfile`, une fiche non enregistrée (`profile.completed: false`) renvoie à l'étape 2.
- `RequireAuth` : réservé aux comptes actifs ; un compte `pending` est renvoyé vers `getPendingPath()`.
- `/register/profile` sert aussi de « Modifier ma fiche » (formulaire pré-rempli), depuis l'écran d'attente ;
  après l'enregistrement, retour sur `/pending-account` avec la fiche rechargée (`useUpdateOwnProfile`
  invalide `me` avant la navigation).
- L'email de contact est l'email du compte : le back ne l'accepte pas en saisie, il est en lecture seule.
- **Pupitre réservé après validation** (la « voix » d'avant KAN-116) : `canUpdateOwnVoice(user)`
  (`features/auth/utils.ts`) reprend `UserPolicy::updateOwnVoice` du back : pupitre libre si le compte est en attente,
  sans fiche ou admin, réservé sinon (le bureau passe par la fiche du membre). Pupitre réservé : `VoicePicker` est en
  lecture seule (`disabled`, avec l'aide « Votre pupitre ne peut être modifié que par le bureau ou un
  administrateur. »), `createProfileSchema(false)` ne l'exige plus et la requête **n'envoie pas `voice_group`**.
- **Type de voix (`voice`)** : le membre ne le saisit pas (KAN-116, voir « Pupitres et types de voix »). La requête ne
  l'envoie plus : le back l'ignorerait, et garde le type tant que le pupitre ne change pas. `getVoiceToKeep`, qui
  renvoyait l'ancienne voix précise (« A2 ») pour que le back ne l'efface pas, a été retiré.
- **« Modifier ma fiche » d'un compte validé** : route `/profile/edit` (`paths.profileEdit`, `EditProfilePage`),
  sous `RequireAuth` et `AppLayout` (barre d'onglets, « Profil » en surbrillance). Même formulaire, sans le suivi
  d'étapes, avec une flèche de retour. `ProfileForm` reçoit `returnTo` : l'écran d'origine est lu dans
  `location.state.from` (le lien d'entrée doit le poser : `<Link to={paths.profileEdit} state={{ from: ... }}>`),
  avec le Profil en repli (adresse saisie à la main). Lien d'entrée : « Modifier ma fiche » dans les Réglages du Profil
  (KAN-103, reliquat de KAN-59), qui pose `state={{ from: paths.profile }}`.

### Connexion (`/login`)

- `POST /api/auth/login` répond **401** (« Identifiants invalides. ») aussi bien pour un email inconnu que pour
  un mauvais mot de passe : le front affiche un message unique (`isInvalidCredentialsError` dans
  `features/auth/utils.ts`) et ne les distingue jamais. Une 422 est mappée sur les champs par
  `applyServerErrors` ; toute autre erreur (réseau coupé, 5xx) ouvre un toast.
- `loginSchema` nettoie l'email (`trim`) : les claviers mobiles ajoutent souvent une espace finale. Le mot de
  passe n'est jamais modifié.
- `useLogin` est en `networkMode: 'always'`. Par défaut, TanStack Query met une mutation en pause hors
  ligne : le bouton tournerait sans fin, sans requête ni message. À reprendre pour toute mutation de
  formulaire dont l'échec doit s'afficher tout de suite (`useRegister` ne l'a pas encore).
- « Mot de passe oublié ? » (maquette, sous le mot de passe) ouvre `/forgot-password` avec l'adresse déjà saisie,
  passée par l'état de la navigation (`state={{ mail }}`) ; l'écran de connexion reprend de même l'adresse reçue
  (`readStateMail(location.state)`), au retour du mot de passe oublié. Voir « Mot de passe oublié (KAN-85, lot 7) ».
- Sous le formulaire, « ou », puis « Continuer avec Google » et « Continuer avec Facebook » (`SocialLoginButtons`,
  hors maquette), quand le back les propose ; de même sous le formulaire de l'inscription. Voir « Connexion par Google
  et par Facebook (KAN-2) ».
- `/profile` : écran « Mon profil » (voir « Profil »), avec `LogoutButton` (« Se déconnecter »).
- Un compte actif dont l'email n'est pas vérifié reçoit un 403 `EMAIL_NOT_VERIFIED` sur les routes
  protégées ; ce cas n'est pas encore traité côté front.
- Le back impose au mot de passe 8 caractères, majuscule, minuscule, chiffre et symbole ; la maquette
  n'affiche que « Au moins 8 caractères ». Les erreurs 422 du back s'affichent sous le champ.

---

## Ce qui est interdit

| ❌ Interdit | ✅ Remplacer par |
|---|---|
| Appel Axios dans une page ou un composant | Fonction dans `api/` + hook dans `hooks/` |
| `useEffect` + `useState` pour charger des données serveur | `useQuery` |
| Redux / Zustand pour des données serveur | TanStack Query |
| Import d'un fichier interne d'une autre feature | `index.ts` public de la feature |
| Logique métier dans une page | Hook ou fonction de la feature |
| Modification manuelle de `components/ui/` | Composant dans `components/common/` qui enveloppe le composant shadcn |
| Type `any` | Type explicite ou `unknown` |
| Champ de type inventé hors Resources Laravel | Type calqué sur la Resource |
| Couleurs en dur (`#123456`, `bg-blue-500`) | Variables du thème (`bg-primary`, `text-muted-foreground`) |
| URL d'API en dur ou variable `VITE_API_URL` | Chemin relatif `/api` (proxy Vite et nginx) |
| Composants et non-composants dans le même fichier de composants | Fichiers séparés (règle Fast Refresh) |
| FSD complet, Clean Architecture | Architecture par features suffisante |

---

## Conventions de nommage

| Élément | Fichier | Export |
|---|---|---|
| Composant | `members-table.tsx` | `MembersTable` |
| Page | `members-list-page.tsx` | `MembersListPage` |
| Hook | `use-members.ts` | `useMembers` |
| Fonction API | `get-members.ts` | `getMembers` |
| Schéma Zod | `schemas.ts` | `loginSchema` + type `LoginInput` |
| Clés de cache | `keys.ts` | `memberKeys` |

- Fichiers en **kebab-case**, composants en **PascalCase**, hooks préfixés par `use`.
- Fonctions API : verbe + nom (`getMembers`, `createMember`, `updateMember`, `exportMembers`).
- Mutations : `useCreateMember`, `useUpdateMember`, `useExportMembers`.
- Imports via l'alias `@/`, jamais de chemins relatifs qui remontent de plus d'un niveau (`../../../../../..`).

---

## Style de code

- Indentation de 2 espaces, marge douce de 80 caractères.
- Point-virgule, guillemets simples et virgule finale, comme dans les exemples de ce fichier. Les fichiers
  de configuration générés par Vite (`vite.config.ts`, `eslint.config.js`) gardent le style du gabarit.
- Ordre des imports : paquets externes, ligne vide, alias `@/`, ligne vide, chemins relatifs de la feature
  (`../keys`).
- Un fichier de composants n'exporte que des composants (règle ESLint `react-refresh/only-export-components`) :
  c'est pourquoi les guards sont dans `app/guards.tsx` et non dans `app/router.tsx`.
- Avant chaque commit : `npm run lint` et `npm run build` doivent passer.

---

## Interface

- Responsive obligatoire : l'usage mobile est prioritaire pour les membres.
- Les maquettes web et mobile sont deux mises en page différentes (barre latérale ou barre d'onglets,
  tableau ou lignes empilées), pas une mise à l'échelle. Une seule bascule, `lg` (1024 px), pour tout
  l'écran : ne pas mélanger `md:` et `lg:` pour une même mise en page. Un écran se vérifie à 390 px
  (émulation d'appareil : le redimensionnement de fenêtre ne descend pas sous 500 px) et à 1440 px.
- Zones tactiles de 44 px minimum, texte courant de 16 px minimum. **Exception établie** : les aides et les messages d'erreur sous un
  champ sont en `text-sm` (14 px), comme dans `FormField` et tous les champs des formulaires ; les repères en capitales
  (« REFRAIN », en-têtes de colonnes) suivent les maquettes. Passer ces aides et erreurs en 16 px se ferait pour tous les
  formulaires à la fois (point soulevé par les revues de KAN-100).
- Thèmes clair et sombre via les variables CSS de shadcn, conformes à la charte graphique Kantica.
- Les écrans suivent les maquettes du projet (`Kantica-maquettes/`) : ne pas inventer d'écran ni de champ absent des maquettes et des specs.
- Le vocabulaire liturgique est celui du projet : livret, antienne, prière après la communion, cycle A/B/C.

### Thème et charte graphique

Source : `Kantica-maquettes/02-Mode-sombre-et-charte/03-Charte-graphique.png`. Les couleurs sont définies une
seule fois dans `src/index.css`, avec les noms de variables de shadcn : les composants ajoutés par la CLI
héritent de la charte sans retouche.

| Charte | Hex | Token | Usage |
|---|---|---|---|
| Bleu CFF | `#3A6FC9` | `primary` | Boutons, navigation |
| Bleu texte | `#2F5DAE` | `link` (`text-link`) | Liens, texte bleu |
| Rouge CFF | `#E8231A` | `brand-red`, `destructive` | Accent ponctuel |
| Gris CFF | `#C8C8C8` | `brand-gray` | Filigranes |
| Encre | `#1F2430` | `foreground` | Texte principal |
| Ardoise | `#5F6675` | `muted-foreground` | Texte secondaire |
| Blanc | `#FFFFFF` | `background` | Fond principal |
| Nuit | `#11141B` | `background` (sombre) | Fond sombre |
| Surface | `#1A1E27` | `card` (sombre) | Champs sombres |
| Bleu nuit | `#7FA6EA` | `primary` (sombre) | Principal sombre |

- Les tokens `secondary`, `accent`, `muted`, `border`, `input`, ainsi que le texte clair du mode sombre,
  sont des teintes dérivées : la charte ne les fournit pas.
- Thème géré par `next-themes` : préférence du système par défaut, choix mémorisé sous la clé `kantica-theme`, et suivi
  par le compte depuis KAN-103 (voir « Préférences »).
  `components/common/theme-toggle.tsx` bascule clair et sombre : en haut à droite de `AuthLayout`, et dans la
  languette de la barre latérale web. Sous `lg`, l'écran connecté n'a plus de bouton flottant : le réglage est
  l'interrupteur « Mode sombre » du Profil (`ThemeSwitch`, maquette 06-Profil). Exception, la fiche du cantique
  (KAN-25) : lune ou soleil dans sa barre mobile, et `ThemeToggle withLabel` (« Mode sombre » / « Mode clair », à
  contour) dans son en-tête web. Toujours le même réglage, celui de toute l'application.
- Titres (`h1` à `h3`) en Cormorant Garamond 600 (`font-heading`), interface en Source Sans 3 (`font-sans`).
  Les polices sont importées dans `src/main.tsx`.
- Badges de voix (Soprano, Alto, Ténor, Basse), `success` et `warning` : tokens codés dans `src/index.css`,
  valeurs du mode clair relevées sur les maquettes du lot 1, valeurs du mode sombre dérivées. Les classes
  de chaque voix sont dans `lib/voices.ts`, le rendu dans `components/common/voice-badge.tsx`.
- Badges de rôle (`role-admin`, `role-bureau`, `role-member` et leurs `-foreground`) : Admin bleu nuit plein
  `#1D3566`, Bureau (ancienne Secrétaire, `role-secretary` avant KAN-113) `#E4ECFA` / `#234A8F`, Membre `#F2F3F5` /
  `#3D4452`, relevés sur les maquettes 06 ;
  mode sombre dérivé. Classes dans `ROLE_OPTIONS` (`lib/roles.ts`), rendu dans `components/common/role-badge.tsx`.
- Tokens de l'import Excel (`success-soft`, `failure`, `excel`) : valeurs du mode clair relevées sur les maquettes
  `08` et `09` du lot 1, mode sombre dérivé. `failure` est le rouge foncé des imports en échec, distinct du rouge CFF
  (`destructive`) ; `excel` est le vert de la pastille XLSX. Les tuiles bleues et ambre réutilisent `secondary` et
  `warning`.
- Couleurs liturgiques de la charte (KAN-21) : tokens `liturgical-green` (Temps ordinaire, `#2e7d4f`), `liturgical-violet` (Avent,
  Carême, `#6b3fa0`) et `liturgical-gold` (Noël, Pâques, `#d9b648`), relevés sur la charte et sur les maquettes des messes ; mode
  sombre éclairci (`#3f9d66`, `#9068c8`, or inchangé). Ils colorent la pastille du temps liturgique d'une messe.
- Diapositive du PPTX (KAN-5, KAN-19) : tokens `slide` (fond bleu nuit `#172B52`), `slide-foreground` (paroles blanches) et
  `slide-label` (surtitre doré `#E7C766`), relevés sur l'aperçu de la maquette 04-Previsualisation-PPTX ; ce sont les couleurs
  du fichier, donc les mêmes en mode sombre (non redéfinis dans `.dark`). L'affiche des classements (KAN-16) les reprend :
  le canvas lit `--slide`, `--slide-foreground` et `--slide-label` au moment du dessin (`readSlideColors` de
  `features/attendance/poster.ts`) ; ses autres couleurs (pastilles or, argent, bronze, totaux, filets) sont des
  constantes relevées sur la maquette de l'affiche, **exception voulue** à la règle des tokens : elles décrivent une image
  exportée, pas l'interface. La couleur d'une catégorie de chants
  (KAN-95, ancien thème de KAN-23) est une **donnée** choisie par l'admin, ou la couleur liturgique fixe d'un temps
  (`#rrggbb` validé par le back), affichée en style en ligne par `CategoryDot` : aucun token possible, et la règle « pas de couleur en dur » vise les couleurs de l'interface, pas celles-ci. Il en va de même de la couleur d'un livret (KAN-96, sa couverture), et de la valeur
  de départ proposée par le sélecteur à l'ajout d'une catégorie ou d'un livret (`#3a6fc9`, le Bleu CFF) : une donnée au format
  `#rrggbb` qu'exige `<input type="color">`, pas un style (un token `oklch` ne s'y lirait pas).
- Tokens de la fiche du cantique (KAN-25) : `chorus` (fond du refrain, `#F1F5FC` / `#182033`), `chorus-foreground`
  (paroles du refrain, `#1D3566` / `#CFDDF8`), `chorus-label` (« REFRAIN », `#2F5DAE` / `#93B5F0`) et `verse-label`
  (libellé « COUPLET 2 » d'une strophe hors refrain, KAN-97, `#4A505C` / `#B9BECA` : la couleur du numéro de l'ancienne
  pastille d'un couplet, `verse-badge-foreground`, retirée avec son contour `verse-badge`). Les deux modes sont relevés sur
  les maquettes, identiques sur les maquettes sombres mobile et web.

### Navigation par rôle

Barre d'onglets en bas de l'écran (maquette `06-Administration-et-navigation/04-Navigation-par-role`).
La source de vérité est `app/layouts/nav-items.ts` : depuis KAN-114, un onglet dépend d'un droit (`rights`), et non
plus du rôle.

| Compte | Onglets |
|---|---|
| sans le droit « gérer les membres » (le Membre, au départ) | Répertoire, Messes, Événements, Profil |
| avec le droit « gérer les membres » (le Bureau au départ, l'admin toujours) | Répertoire, Messes, Événements, Membres, Profil |

**« Documentation »** n'est que dans la barre latérale (dès `lg`) : `tabbar: false` dans `nav-items.ts`. Un sixième onglet ne
tiendrait pas sur 390 px ; sous `lg`, elle s'ouvre depuis Profil, « Vie de la chorale ».

L'onglet « Événements » s'appelle **« Répétitions et événements »** (KAN-118, à la place de « Présences et
Classements » : titre de l'écran, onglet du navigateur, barre latérale web) ; classements, saisie des présences et
réglages sont sous `/events`, l'onglet reste actif dessus (voir « Répétitions et événements »). La barre d'onglets
mobile garde le libellé court « Événements » (`shortLabel` de `nav-items.ts`) : cinq onglets ne tiennent pas sur
390 px avec le nom complet. Le nom accessible de l'onglet reste le libellé complet (`aria-label` posé par `AppLayout`
quand `shortLabel` existe) : un lecteur d'écran annonce « Répétitions et événements ».

Paiements est rangé dans Profil (« Vie de la chorale ») : la ligne « Mes cotisations » depuis KAN-120, à la place du badge
« Bientôt » ; « Événements » y mène à la liste des événements depuis KAN-118. Les routes des lots ultérieurs affichent `<ComingSoon />` : ne pas y
inventer d'interface.

**Hauteur de la barre d'onglets** : une seule source, les variables `--tabbar-item-height` (3,5 rem, un onglet) et
`--tabbar-height` (onglet, bordure de 1 px et zone du geste d'accueil `env(safe-area-inset-bottom)`) de
`src/index.css`. `AppLayout` donne la première aux onglets ; les barres d'actions fixes sous `lg` (`SongSubmitBar`,
`ImportActionBar`) se posent au-dessus avec `bottom-(--tabbar-height)`. Ne pas recopier `3.5rem` dans un écran :
changer la barre sans la variable ferait passer le bouton dessous ou le ferait flotter, sans aucune erreur. Vérifié à
390 px : 0 px d'écart entre les barres et les onglets, et la variable changée en direct déplace les trois ensemble.
Non vérifié : une valeur réelle de `safe-area-inset-bottom` (l'émulation n'en pose pas, la formule est celle d'avant).

**Web (dès `lg`)** : la barre d'onglets cède la place à une barre latérale à gauche
(`app/layouts/app-sidebar.tsx`, maquettes `01-Lot1-Recensement/web`) : marque en haut, mêmes entrées sauf
Profil, carte de l'utilisateur en bas (initiales, nom, « Rôle · Voix ») qui ouvre `/profile`, bouton de
thème en languette flottante collée au bord gauche de l'écran, au-dessus de la carte (`ThemeHandle`) : seule la
flèche « > » est visible, le bouton apparaît au survol ou au focus clavier. Le contenu passe sur fond grisé (`bg-muted/50`). Sous `lg` (mobile et tablette), la
barre d'onglets est conservée. Écarts connus avec les maquettes : l'entrée « Accueil » (première des
maquettes web et mobile) est absente, faute d'écran ; la maquette mobile retire « Profil » des onglets (le
profil s'ouvre depuis l'avatar de l'accueil), ce qui est impossible tant que l'accueil n'existe pas.

### Titre de l'onglet

Format : « Page - Chorale Francophone de Faravohitra » (ex. « Inscription - Chorale Francophone de
Faravohitra »). Le titre de chaque écran est déclaré **dans la table des routes**, par `handle: { title }`
dans `app/router.tsx` ; `useRouteTitle()` (`hooks/use-route-title.ts`, appelé par `AuthLayout` et
`AppLayout`) lit la route active et met à jour `document.title`. Une page n'a donc rien à faire ; un nouvel
écran ajoute simplement son `handle.title`. Le nom de l'application est la constante `APP_NAME` de
`lib/page-title.ts` : y mettre `'CFF'` pour la forme courte. Le `<title>` de `index.html` (avant le
chargement du JS) est le nom seul.

### Défilement entre les écrans

Correction hors ticket (2 décembre 2026). L'application ne remettait jamais la page en haut en changeant d'écran : depuis
le bas du Profil sur un téléphone, « Modifier ma fiche » s'ouvrait au milieu du formulaire. Le retour arrière ne retrouvait
pas non plus la position quittée.

- **Règles** (`useScrollPositions` de `hooks/use-scroll-positions.ts`, monté une fois par `RootLayout`, la route racine de
  `app/router.tsx` qui enveloppe toutes les autres) :
  - un nouvel écran (lien, onglet, redirection, `navigate` vers un autre chemin) s'ouvre en haut de la page ;
  - le retour arrière ou avant retrouve la position où l'écran avait été quitté ; une entrée sans position notée s'ouvre en
    haut ;
  - une navigation qui ne change que les paramètres de l'adresse du même écran ne déplace pas la page : la liste change à
    sa place (recherche et filtres du répertoire, `useSongsFilters`). Toucher l'onglet de l'écran affiché (même chemin)
    entre dans ce cas : la page ne remonte pas, même si l'onglet efface la recherche et les filtres. Le geste d'iOS
    (onglet actif touché, haut de la page) n'est pas repris ;
  - un rechargement retrouve la position. Une page ouverte par une nouvelle navigation (adresse tapée, favori, lien
    partagé) s'ouvre en haut, même si la même adresse avait une position plus tôt dans l'onglet. Le hook lit le type de
    navigation du document (`performance.getEntriesByType('navigation')`).
- **Fonctionnement** :
  - une position par entrée de l'historique, sous la clé `location.key` (la première entrée chargée sans état porte la
    clé « default », complétée par l'adresse) ;
  - la position est notée à chaque défilement, et rangée dans `sessionStorage` (`kantica-scroll-positions`) dès que l'onglet
    passe en arrière-plan (`visibilitychange`), et quand la page se ferme ou se recharge (`pagehide`). Sur un téléphone, un
    onglet supprimé par le système ne reçoit pas toujours `pagehide` (revue de la PR). Une valeur relue qui n'est pas un
    nombre positif est ignorée ;
  - la table garde les 200 dernières entrées. Une entrée remplacée (frappe dans la recherche du répertoire, redirection)
    n'existe plus dans l'historique : sa position est oubliée (revue de la PR) ;
  - la clé change dans un effet de mise en page, pendant le rendu du nouvel écran. Le défilement ramené par une page plus
    courte, que le navigateur signale ensuite, est donc noté sous le nouvel écran, sans écraser la position de l'écran
    quitté ;
  - `history.scrollRestoration = 'manual'` : le navigateur ne rétablit plus rien lui-même.
- **Pourquoi pas `ScrollRestoration` de React Router** : il ne rétablit la position qu'une fois, juste après la navigation.
  Un écran qui recharge ses données à l'ouverture n'a pas encore sa hauteur à ce moment, comme la fiche d'un chant
  (`SongLoader`, `useSong` en `refetchOnMount: 'always'`). La page retombait alors à 0 : constaté avec une fiche quittée à
  350 px, rouverte en haut par « avancer ». Le hook rétablit, puis réessaie à chaque agrandissement de la page
  (`ResizeObserver` sur `body`). Il s'arrête dans quatre cas :
  - la position est atteinte ;
  - la personne fait un geste (molette, toucher, clavier, clic) ;
  - la page défile sans que le hook l'ait demandé (barre de défilement tirée à la souris, que les gestes écoutés ne
    signalent pas ; revue de la PR) ;
  - 10 s se sont écoulées, délai large pour un réseau mobile lent.

  Pendant cette attente, les défilements de l'écran ne sont pas notés : bornés par une page encore courte, ils
  remplaceraient la position visée, qui serait perdue si l'on repart avant la fin du chargement (revue de la PR).
- **Focus rendu sans défilement** : à la fermeture de la fenêtre « Filtrer », et après le retrait d'une pastille de filtre,
  le focus revient au bouton « Filtrer » ou à la pastille voisine avec `focus({ preventScroll: true })`.
  - Ces cibles sont en haut de la page, souvent dans sa marge haute de 96 px (`scroll-padding-top`, posée pour les barres
    collées des formulaires) : le navigateur faisait remonter la page à chaque fermeture. Constaté à 1440 px : 150 px
    ramenés à 0.
  - Elles sont voisines de ce qu'on vient de toucher, donc déjà à l'écran.
- **Pagination** : inchangée. `ListPagination` remonte en haut à chaque page (état local, sans navigation).
- **Vérifié contre le vrai back** (base de dev, compte admin, branche `fix/haut-de-page`), à 1440 px en clair et à 390 px
  en sombre :
  - depuis le bas du Profil (201 px), « Modifier ma fiche » s'ouvre à 0, et le retour retrouve 201 ;
  - répertoire défilé (250 et 300 px), puis un chant, puis retour : position retrouvée ; la fiche s'ouvre à 0 ;
  - fiche « Adoro te devote » défilée à 350 px, retour puis avancer : 350 (0 avec `ScrollRestoration`). Aller-retour fait
    pendant le chargement de la fiche (réponse retardée de 2,5 s dans la page) : 350 aussi ;
  - frappe dans la recherche, et filtre ajouté dans la fenêtre « Filtrer » une fois la fenêtre fermée et le focus rendu :
    la position ne bouge pas. Essai témoin sans protection : la frappe ramenait la page à 0. Trois frappes, puis un chant,
    puis retour : position retrouvée ;
  - « Suivant » de la pagination remonte en haut ;
  - formulaire d'un chant modifié : « Rester » garde la position et la saisie ; « Quitter sans enregistrer » ouvre l'écran
    suivant en haut, sans aucun PUT ;
  - rechargement : position retrouvée ; nouvelle navigation vers la même adresse : en haut ;
  - position visée hors d'atteinte (5000 px injectés avant un rechargement) : la page va au bas (580 px). Un défilement à
    100 px, qui ne vient pas du hook, arrête l'attente : la page agrandie ensuite de 3000 px reste à 100 ;
  - positions rangées au passage en arrière-plan : au rechargement, `visibilitychange` (déclenché après `pagehide`) range
    bien la table.

  **Non vérifié** :
  - un onglet supprimé par le système d'un vrai téléphone (positions rangées au passage en arrière-plan) ;
  - le programme public (même racine, aucune messe partagée dans la base de dev) ;
  - un vrai téléphone (geste « retour », clavier virtuel) ;
  - le retour arrière depuis un autre site ;
  - un lecteur d'écran réel.

  Dans le navigateur intégré, panneau masqué, aucune image n'est rendue : ni les défilements ni le `ResizeObserver` ne
  sont signalés. Les essais demandent le panneau affiché, ou une capture d'écran entre deux étapes.

### Composants shadcn

- `components/ui/` est généré par la CLI shadcn (style `radix-vega`) : `button`, `input`, `label` et `dialog` y sont.
  Ne pas les modifier à la main : les adapter par une enveloppe dans `components/common/` (`FormField`,
  `ActionButton` : hauteur tactile de 48 et 56 px, texte de 16 px).
- `components.json` a été écrit à la main : la commande `shadcn init` expire (le serveur met environ 15 s
  à répondre, la CLI abandonne à 10 s). Il n'y a donc pas eu d'init, `src/index.css` n'a pas été réécrit.
  Pour ajouter un composant : `npx shadcn@latest add <nom>`. Si la CLI expire, relancer (le réseau est
  intermittent), ou télécharger l'élément avec `curl` depuis
  `https://ui.shadcn.com/r/styles/radix-vega/<nom>.json` et passer le fichier local à `shadcn add`.
- Piège : un élément installé ainsi peut déclarer `cn` comme dépendance npm et importer `from "cn"`. Il faut
  alors désinstaller le paquet `cn` et rétablir `import { cn } from "@/lib/utils"`. Les paquets `radix-ui`
  nécessaires doivent être installés à part.
- `dialog` : `shadcn add dialog` propose d'écraser `button.tsx` (refuser) et ajoute le paquet `cn` (à
  désinstaller). Le JSON du registre est brut (alias `@/registry/...`, `IconPlaceholder`, `cn-font-heading`) :
  `dialog.tsx` a été posé à la main avec `@/lib/utils`, `@/components/ui/button`, `XIcon` de lucide et
  `font-heading`. Ses animations utilisent les variants `data-open` et `data-closed`, déclarés dans
  `src/index.css` (Radix pose `data-state`). La croix et le « Close » anglais de shadcn ne servent pas :
  `SheetDialogContent` pose sa propre croix (« Fermer »).
- Le composant shadcn `sonner` dépend de `next-themes`, déjà installé. `components/common/toaster.tsx`
  enveloppe `sonner` directement en attendant.

---

## Vocabulaire du répertoire

Ticket KAN-94 (lot 5), décision de l'utilisateur du 1er décembre 2026 : sur tous les écrans, **« chant »** et non
« cantique » (un Kyrie ou un psaume n'est pas un cantique), **« strophe »** et non « section », **« Paroles »** pour
l'ensemble des strophes (titre du bloc du formulaire), **« cote »** et non « référence » ou « Réf. » (code SECLI ou autre,
facultatif et unique). Les boutons du formulaire disent « Ajouter un couplet » et « Ajouter un refrain ».

- Le code garde ses noms (`Song`, `SongSection`, `reference`, `sections`) et l'API ses routes et ses champs : seuls les
  textes changent. Les messages du back (422) suivent le même vocabulaire (PR du back de KAN-94).
- Écrans touchés : répertoire (compteur « N chants », bouton « Ajouter un chant », colonne « Cote »), fiche (« Auteur ·
  Cote 041 », « Chant introuvable »), formulaire (« Nouveau chant », « Cote », « Paroles », « N strophes », « Enregistrer le
  chant », toasts « Chant ajouté. » et « Chant modifié. »), choix d'un chant, composition (« Choisir un chant », « Changer de
  chant », « Strophes à chanter, dans l'ordre », « Retirer ce chant »), programme (« Aucune strophe chantée : partie
  ignorée »), programme public, nouvelle messe et duplication. Titres des onglets : « Ajouter un chant », « Modifier le
  chant », « Fiche du chant ».
- Les sections plus anciennes de ce fichier gardent l'ancien vocabulaire quand elles décrivent l'historique ; les libellés
  cités ont été mis à jour.

## Liste des membres

- `GET /api/members?search=&voice=&page=` (20 par page, `PER_PAGE` du back ; au-delà de la page 100 000, le back
  répond 422). `useMembersFilters` porte la recherche (anti-rebond), le filtre de voix et la page. Chaque changement
  de recherche ou de voix ramène à la page 1, même quand il revient à des filtres déjà vus (« a » en page 3,
  effacée, puis « a » de nouveau ; voix S en page 2, puis A, puis S) : le hook garde les filtres pour lesquels la
  page a été choisie (clé `recherche|voix`) et remet la page à 1 pendant le rendu quand ils changent (motif React
  « ajuster un état quand une valeur change »), sans effet ni requête pour l'ancienne page. Dans ce rendu
  intermédiaire, la requête demande déjà la page 1. **Vérifié contre le vrai back** (branches
  `fix/listes-pagination`, 25 comptes temporaires ajoutés puis supprimés) à 1440 px en clair et 390 px en sombre :
  défaut reproduit avec l'ancien hook (page 2 rendue), puis page 1 dans les deux cas avec le nouveau.
- **Page devenue trop grande** : comme pour le répertoire, `usePageInRange` ramène la page à la dernière pendant le
  rendu de `MembersListPage`, et `MembersResults` affiche « Chargement des membres… » le temps qu'elle arrive
  (`isPageOutOfRange`), au lieu d'un faux « Aucun membre ». **Vérifié contre le vrai back** (25 comptes temporaires,
  supprimés en base pendant la lecture de la page 1, puis « Suivant ») à 1440 px en clair : retour en page 1.
- Deux mises en page, une seule montée à la fois (`useMediaQuery(LG_MEDIA_QUERY)` dans `MembersList`) :
  lignes empilées sous `lg`, tableau dès `lg` (Nom, Pupitre, « Voix » avant KAN-116, Téléphone, Email, Statut,
  maquette `web/05-Liste-membres`). Chaque ligne est un lien vers la fiche (`getMemberPath(uuid)` de `lib/paths.ts`,
  motif `paths.member`) avec son chevron de fin de ligne, décoratif ; en web le lien est sur le nom et
  couvre toute la ligne. La route `/members/:uuid` ouvre la fiche membre (voir « Fiche membre »).
- **Téléphone et Email** : `MemberListItemResource` renvoie `phone` (null sans fiche saisie) et `contact_mail`
  (l'email du compte, null pour un membre ajouté sans adresse), au format de la fiche (KAN-33 côté back). Le tableau web les lit sur la ligne,
  sans requête en plus ; les téléphones s'affichent au format international, un numéro par ligne (`formatPhone`), « - » sans numéro. Le front dépend de ce champ : un back sans
  KAN-33 laisserait la colonne Email vide.
- Autour de 1024 px, cinq colonnes ne tiennent pas à côté de la barre latérale : le tableau défile dans sa
  carte (Téléphone et Email ne se coupent jamais). Dès environ 1280 px, tout tient.
- Le contenu des écrans connectés (`AppLayout`) occupe toute la largeur à droite de la barre latérale,
  plafonnée à 1536 px (`lg:max-w-384`) pour ne pas s'étirer sur les très grands écrans.

## Fiche membre

Routes `/members/:uuid` (`paths.member`, `MemberDetailPage`) et `/members/:uuid/edit` (`paths.memberEdit`,
`MemberEditPage`), sous `RequireRole` (`admin`, `bureau`). Maquettes `01-Lot1-Recensement/{mobile,web}`. Le membre
est désigné par son UUID depuis KAN-113 (voir « Bureau et adresses des comptes »).

- **Une seule arborescence, deux mises en page** : `MemberDetail` rend les deux maquettes avec les classes `lg:`
  (pas de `useMediaQuery`). `MemberDetailHeader` contient deux `<header>` : mobile (flèche, « Fiche membre »,
  « Modifier », `lg:hidden`) et web (« Membres », nom en titre, bouton « Modifier », `hidden lg:block`). Le
  nom complet n'est donc le `h1` qu'une fois à l'écran : celui du web, ou celui sous l'avatar en mobile.
  L'en-tête mobile garde `pr-12` : `ThemeToggle` est en `absolute top-3 right-3` sous `lg` et recouvrirait
  « Modifier ».
- **Chargement** : `MemberLoader` (`uuid`, enfant en fonction) gère le chargement, la 404 (`isNotFoundError`,
  `MemberNotFound`) et les autres erreurs (alerte et « Réessayer »). Les deux pages passent `key={memberUuid}`
  pour repartir d'un état propre quand le membre change. Une adresse qui n'est pas un UUID (`parseUuid` de
  `lib/uuid.ts`, ancien numéro `/members/28` compris) affiche `MemberNotFound` sans appel au back.
- **Cache** : la fiche (`memberKeys.detail(uuid)`) et la liste sont sous `memberKeys.all` : une mutation les
  recharge donc toutes les deux (la liste est à jour au retour). Les deux mutations
  (`useValidateMember`, `useUpdateMember`) sont en `networkMode: 'always'` et renvoient la Promise
  d'invalidation de leur `onSuccess` : le bouton reste en chargement jusqu'au rechargement de la fiche.
  `useUpdateMember` invalide aussi `authKeys.me()` (un admin peut modifier sa propre fiche, la carte de la
  barre latérale lit `me`).
- **Validation d'un compte** : `PendingValidationBanner` (si `status === 'pending'`), `POST
  /api/members/{uuid}/validate`. La réponse est une `UserResource` **sans `profile` ni prénoms** : on invalide
  `memberKeys.all` au lieu de `setQueryData`, sinon la fiche perdrait ses coordonnées. Bouton « Valider »
  sous `lg`, « Valider le compte » dès `lg` (un seul bouton, `aria-label` fixe).
- **Attribution de la voix** (depuis KAN-116, feuille « Attribuer le pupitre » avec le type de voix : voir « Pupitres
  et types de voix » ; ce qui suit décrit KAN-15 / KAN-64) (`ChangeVoiceDialog`, lien « Changer », maquettes
  `03-Repertoire-et-voix/{mobile,web}/*-Attribution-voix`) : feuille en bas sur mobile, fenêtre centrée dès `md`
  (`SheetDialogContent`). Route dédiée `PUT /api/members/{uuid}/voice` avec `{ voice: 'S' | 'A' | 'T' | 'B' }`
  (KAN-34 côté back, `assignMemberVoice`, `useAssignMemberVoice`) : seule la voix est envoyée, la fiche n'a pas
  besoin d'être complète. Le lien apparaît dès que la fiche existe (`profile.completed`) ; sans fiche, le back
  répond 422 et le lien est masqué (« Modifier » la fait remplir). Le back garde la voix précise (`voice`, ex.
  « A2 ») tant que le groupe ne change pas et l'efface sinon. Même groupe : la feuille se ferme sans requête.
  Succès : toast « Voix modifiée. », `memberKeys.all` et `authKeys.me()` invalidés (fiche, liste, effectifs par
  voix, carte de la barre latérale). 422 (membre sans fiche, voix refusée) : toast avec la raison du back
  (`getValidationMessage` de `lib/form-errors.ts` : message du champ `voice`, sinon le premier message de la
  réponse, jamais le `message` général de Laravel qui peut finir en anglais), car un nouvel essai échouerait
  pareil ; 403 : toast dédié ; réseau et 5xx : « Impossible de modifier la voix. Réessayez. ».
  Le lien n'apparaît que si `hasMemberRecord(member)` (`utils.ts`) : `profile.completed` veut dire « fiche
  enregistrée » (`profile !== null` côté back), pas « fiche complète », c'est la règle exacte de la route.
  **Vérifié contre le vrai back** (branches `feature/kan-34-assign-voice` et `feature/kan-64-assign-voice`, compte
  admin) à 1440 px en clair et à 375 px en sombre : fiche incomplète (Alto vers Ténor puis Ténor vers Alto, voix
  précise A2 effacée, téléphone conservé en base), badge et effectifs de la liste à jour, lien masqué pour un
  membre sans fiche, vrai 422 (fiche supprimée en base pendant que la feuille était ouverte : toast avec la raison
  du back, puis base remise en état par le seeder). **Non vérifié** à l'écran : les toasts 403 et d'erreur réseau
  (le 403 est couvert côté back par les tests). Les membres de test (`kan15.*@scenarios.kantica.test`) ont été purgés par `MemberReferenceSeeder`.
- **Modifier la fiche** (`MemberProfileForm`, maquettes `01-Lot1-Recensement/{mobile,web}/11-Modification-fiche-membre`) :
  `PUT /api/members/{uuid}` est **complet** (`UpdateMemberProfileRequest`) : toute la fiche est envoyée à chaque
  enregistrement et un champ facultatif envoyé à `null` est effacé. Six cartes (`member-record-sections.tsx`,
  rangées par `MemberRecordFields`, partagé avec « Ajouter un membre » : Identité, Coordonnées, Chorale,
  Paroisse et sacrements, Mariage, Contact en cas d'urgence), sur deux colonnes
  dès `lg` (Identité, Coordonnées et Chorale à gauche, le reste à droite), empilées dans l'ordre de la maquette
  en dessous. Les champs obligatoires (nom et prénom seuls depuis le 5 décembre 2026, voir « Ajout d'un membre »)
  portent l'astérisque rouge, les facultatifs « (facultatif) » (`FieldLabel`).
  L'en-tête est dans le `<form>` (`MemberFormHeader` : « Annuler », titre, « Enregistrer » sous `lg` ; dès `lg`,
  fil avec le nom du membre, « Annuler » et « Enregistrer les modifications ») et porte **les seuls boutons** :
  pas de rangée de boutons en bas du formulaire. L'alerte d'erreur serveur est donc posée sous l'en-tête.
  Les barres sont **collées en haut** (`sticky top-0 z-20`, fond opaque, comme un en-tête figé de tableur) pour que
  « Enregistrer » reste atteignable sur toute la longueur. Un `sticky` est borné par son parent : les barres sont
  des enfants directs du `<form>` (le fil web est donc hors de la barre, avec `-mb-5` pour annuler le `gap-5`) et
  débordent du `px-4 py-6` (mobile) ou du `px-12` (web) de `AppLayout` par des marges négatives. `src/index.css`
  pose `scroll-padding-top: 6rem` sur `html` : le champ focalisé (premier champ en erreur après « Enregistrer »)
  se cale sous la barre au lieu de passer dessous.
- **Modifier la fiche, données** : `schemas.ts` (`memberRecordSchema`) a la forme du corps du PUT (blocs
  `baptism`, `first_communion`, `confirmation`, `marriage` et `emergency_contact` imbriqués), pour que
  `applyServerErrors` pose les erreurs 422 à clés pointées (`baptism.date`) sous le bon champ. `record.ts` porte
  les valeurs de départ (`getMemberRecordDefaults`) et le corps du PUT (`toUpdateMemberInput`). Les **dates**
  restent du texte : le back lit `jj/mm/aaaa`, `mm/aaaa`, `aaaa` ou « Septembre 2019 », refuse le futur et exige
  un jour complet pour la naissance ; toutes sont facultatives depuis le 5 décembre 2026 et le front ne les contrôle
  pas : l'erreur 422 s'affiche sous le champ.
  **Cliquer le champ de date** (`DateField` de `components/common/`, branché par `RecordDateField` de
  `member-record-sections.tsx`) ouvre `DatePickerDialog` (feuille en bas sur mobile, fenêtre centrée dès
  `md`) ; Entrée, Espace et la flèche du bas aussi (Entrée n'envoie donc pas le formulaire depuis ce champ).
  Le champ est en **lecture seule** (`readOnly`, `aria-haspopup="dialog"`, icône calendrier décorative) : on ne
  tape plus la date, le sélecteur écrit le champ. Le sélecteur a une **précision** à choisir : Année (liste des
  années), Mois (mois et année) ou Jour
  (calendrier du mois, lundi en premier, flèches de mois), et remplit le champ en `aaaa`, `mm/aaaa` ou
  `jj/mm/aaaa`. Un sélecteur natif `type="date"` n'a pas été retenu : il oblige à choisir un jour, alors que le
  back accepte `mm/aaaa` et `aaaa` (toutes les dates sauf la naissance). La naissance (`allowPartial={false}`)
  n'a pas de choix de précision : jour obligatoire. Bornes 1900 à aujourd'hui comme le back (jours, mois et
  années à venir désactivés). Le sélecteur s'ouvre sur la saisie du champ quand elle se lit (`parseDateInput` de
  `lib/dates.ts` : `12/03/1998`, `05/1998`, `2008`, « Septembre 2019 », « 15 août 2012 »). Une date **facultative** déjà saisie se vide depuis le sélecteur
  (bouton « Effacer la date », `onClear`) : le champ étant en lecture seule, c'est le seul moyen de la retirer.
  Pas de bibliothèque de calendrier ni de composant shadcn `calendar` : aucune dépendance ajoutée (listes
  déroulantes natives, `dark:scheme-dark` pour le thème sombre). Radix ne rend le focus qu'à un `DialogTrigger` :
  `DateField` passe `onCloseFocus` pour le rendre au champ.
  À l'ouverture, les dates de l'API (`1998-03-12`, `1998-05`, `2008`) sont converties en saisie
  (`toDisplayDate`). Un champ facultatif vide part en `null`. La clé `voice` porte le type de voix (KAN-116, `null`
  sans type) ; avant KAN-116, elle n'était jamais envoyée. Le
  matricule est facultatif (le back l'accepte vide : « à laisser vide si vous résidez à l'étranger »), malgré
  l'astérisque de la maquette. Le contact d'urgence se choisit en pastilles (`ChoiceChips`, aucun lien obligatoire
  depuis le 5 décembre 2026) :
  Parents, Famille, Tuteur/Tutrice, Ami(e) proche, plus les liens déjà dans la fiche (`getRelationshipOptions`).
  **Pas rendus** : l'email (lecture seule, celui du compte, le back ne l'accepte pas) et la photo (le back renvoie
  `picture_url` mais n'a pas de route de dépôt).
- **Téléphone** : tous les numéros passent par `lib/phone.ts` (bibliothèque `libphonenumber-js`, entrée
  `libphonenumber-js/min`) et sont envoyés **en E.164** (`+261341234567`), avec Madagascar par défaut
  (`DEFAULT_PHONE_COUNTRY`). `PhoneField` (`components/common/`) saisit **un** numéro : un sélecteur de pays (drapeau
  et indicatif, « 🇲🇬 +261 ») et le numéro national. La liste de pays est la liste native de l'appareil (tous les
  pays, avec Madagascar, France, La Réunion, Maurice et Comores en tête). Le drapeau est un **emoji** (`getFlag` :
  deux indicateurs régionaux Unicode, aucune dépendance) ; Windows n'a pas de police de drapeaux et affiche à la
  place les deux lettres du pays (« MG »). Un numéro international saisi ou collé (`+33 6 12 34 56 78`) change le
  pays tout seul ; le numéro national se met en forme à la sortie du champ. Le pays et le texte sont lus **une
  seule fois** à l'ouverture (état local) : la valeur ne change ensuite que par le champ.
- **Plusieurs numéros** : `PhoneListField` (`components/common/`) : une ligne par numéro (un `PhoneField` chacune),
  « Ajouter un numéro » et un bouton pour retirer une ligne dès qu'il y en a plusieurs. Il sert au **numéro du
  membre** (`phone` : carte Coordonnées du formulaire de la fiche et `ProfileForm` de `auth`) et au **contact
  d'urgence** (`emergency_contact.phone`, « Numéro(s) de téléphone à contacter »). La valeur du formulaire est la
  chaîne des numéros E.164 jointe par « / » (`+261341910929 / +33612345678`, `joinPhones`, lignes vides ignorées).
  Les limites suivent les colonnes du back, séparateurs compris : **30 caractères** pour `phone`
  (`user_profiles.phone`, `varchar(30)` : deux numéros malgaches, pas trois, donc `maxCount={2}`) et **50** pour le
  contact d'urgence (trois). `lib/phone-schema.ts` porte la règle des schémas Zod :
  `phonesSchema` (fiche du membre lui-même, `auth`) exige au moins un numéro, chacun valide pour son pays
  (`arePhonesValid`, « Numéro de téléphone invalide »), et une longueur maximale (« Trop de numéros ») ;
  `optionalPhonesSchema` (fiche saisie par le bureau, `members`, depuis le 5 décembre 2026) accepte un champ vide,
  avec les mêmes contrôles sinon. Pour accepter trois numéros dans `phone`, il faut une migration et la
  règle `max` côté back, puis `PROFILE_PHONES_MAX_LENGTH` et `maxCount` côté front.
- **Anciens numéros et affichage** : les numéros déjà enregistrés (« 034 12 345 67 », « 0345621358 », plusieurs
  séparés par « / », « ; » ou une virgule) sont relus en E.164 à l'ouverture des formulaires (`splitPhones`,
  Madagascar par défaut) ; un numéro illisible reste tel quel, à corriger. L'affichage passe par `formatPhone` et
  `formatPhones` (« +261 34 12 345 67 ») : un numéro par ligne dans le tableau de la liste et dans le contact
  d'urgence de la fiche, une ligne par numéro dans Contacts, une seule ligne (séparée par
  « / ») dans la carte récapitulative de `auth`.
- **Back et téléphone** : le front envoie toujours de l'E.164. Sur sa branche actuelle, le back garde `phone` (30
  caractères) et le numéro du contact d'urgence (50) comme textes libres, sans validation ; une règle E.164
  (`E164PhonesRule`, numéros joints par « / ») a existé dans une version de travail du back : le front est
  compatible avec les deux. Dépendance ajoutée : `libphonenumber-js` (reconstruire le conteneur de dev, voir
  « Docker »).
- **`VoicePicker`** est dans `components/common/` (il servait à `auth`, il sert maintenant à `members`).
  Prop `layout` : `form` (grille de la fiche de recensement) ou `sheet` (une colonne avec pastille radio sous
  `md`, grille 2 x 2 dès `md`, légende en `sr-only`). Prop `compact` : toujours 2 colonnes en `form`, pour la
  carte Chorale du formulaire en deux colonnes (quatre tuiles y débordent). Props `optional` (« (facultatif) » après
  la légende) et `onClear` (bouton « Retirer le pupitre » sous la grille, affiché quand un pupitre est choisi ; le
  focus passe ensuite au premier choix) : carte Chorale du formulaire de la fiche, depuis le 5 décembre 2026 (pupitre
  facultatif ; bouton non maquetté, sur le modèle de « Effacer la date »).
- **Contacts** : téléphone = `profile.phone`, email = `profile.contact_mail` ou, à défaut, l'email du compte.
  Un membre peut avoir plusieurs numéros (`splitPhones`) : une ligne « Téléphone 1 », « Téléphone 2 ». Une valeur
  absente s'affiche « - ».
  **Copie au clic, aucun lien `tel:` ni `mailto:`** : le clic ne doit jamais ouvrir l'appli de messagerie ni celle
  d'appel (Zoom, par exemple) ; ne pas réintroduire de lien. Cliquer (ou toucher) le téléphone ou l'email copie la
  valeur dans le presse-papiers et ouvre une notification (« Numéro copié », « Adresse email copiée »). Le numéro
  copié est l'E.164 sans espaces, l'email tel quel. Dans `ContactRow` (prop `copy`), la valeur est un vrai
  `<button>` (nom accessible « Copier le numéro +261 34 12 345 67 », « Copier l'adresse {email} ») dont la zone
  couvre toute la ligne (`after:absolute after:inset-0`, ligne `relative`, comme le lien du tableau de la liste) ;
  l'icône du contact (`Phone`, `Mail`, pastille de 44 px, `aria-hidden`, prop `icon`) reste à droite, décorative :
  ce n'est pas un lien, un clic dessus copie aussi. Anneau de focus à l'intérieur de la ligne. L'adresse et le pseudo ne se copient pas (ni icône ni bouton).
  `lib/clipboard.ts` (`copyText`) utilise `navigator.clipboard` et, à défaut (page servie en
  http hors localhost, ancien navigateur), un repli par sélection (`execCommand('copy')`) ; si tout échoue, une
  notification d'erreur s'affiche.
- **Fiche en lecture seule** : `MemberDetail` affiche les mêmes six cartes que le formulaire, dans le même
  ordre et sur deux colonnes dès `lg` (`DetailsCard`, `DetailRows` et `DetailRow` de `member-detail-row.tsx` ;
  `member-record-details.tsx` pour Chorale, Paroisse et sacrements, Mariage et Contact en cas d'urgence).
  Identité (avec la naissance) et Contacts (avec l'adresse et le pseudo) gardent leurs fichiers. Écart avec le
  formulaire : la voix et son lien « Changer » restent dans Identité (ticket KAN-60), pas dans Chorale. Une
  valeur absente s'affiche « - » ; les retours à la ligne de l'adresse et des noms de contacts sont conservés ;
  les dates s'affichent comme dans le formulaire (`toDisplayDate`).
- **Vérifié contre le vrai back** (base de dev, compte admin, membre 28) à 390 px et 1440 px, en clair et en
  sombre : lecture de la fiche complète, formulaire pré-rempli, validation côté client (aucune requête), 422
  réel à clés pointées (`birth_date`, `baptism.date`) sous les bons champs, corps du PUT (sans `voice`, `null`
  pour les champs facultatifs vides). **Non vérifié** : un enregistrement réussi (200), le changement de voix et
  l'affichage de valeurs réelles, car les 27 membres de la base de dev ont une fiche incomplète (seuls nom,
  prénom, voix, téléphone et email sont remplis) : « Changer » y est masqué pour tous, et un enregistrement
  écrirait dans cette base.

## Ajout d'un membre

Route `/members/new` (`paths.memberNew`, `MemberCreatePage`), sous `RequireRole` (`admin`, `bureau`) ; le
segment statique `new` passe avant `/members/:uuid`. Pas de maquette dédiée : c'est l'écran « Modifier la fiche »
(maquette 11) en mode création, champs vides. Entrée : bouton « Ajouter un membre » (`AddMemberLink`), seule
action pleine de l'en-tête de la liste : pleine largeur au-dessus d'« Importer » et « Exporter » sous `lg`, à
gauche des deux autres dès `lg` (emplacement non maquetté, choisi par défaut).

- **Back** : `POST /api/members` (`CreateMemberRequest`, 201, réponse au format de `GET /members/{uuid}`). Corps :
  `mail` et la fiche du PUT (mêmes champs, mêmes validations). Le compte est créé **actif et vérifié** (rôle
  membre) ; le mot de passe est généré (ni saisi ni renvoyé) et part dans un mail d'invitation (adresse et mot de
  passe, sans lien : la réinitialisation n'existe pas). `mail` est facultatif depuis le 5 décembre 2026 (sans
  adresse, ni invitation ni connexion : voir plus bas) ; donné, il est écrit en minuscules, unique sans tenir compte
  de la casse (422 sur `mail`) et ne change plus ensuite. 403 pour un autre rôle.
- **Composants partagés avec la modification** : `MemberRecordFields` (rappel « Champ obligatoire », alerte du
  serveur, six cartes) et `MemberFormHeader` (titre, fil de retour et libellés des boutons en props).
  `ContactSection` reçoit le champ email en `emailField` : lecture seule à la modification, saisi à l'ajout (avec
  l'indice « Le mot de passe de connexion est envoyé à cette adresse, qui ne pourra plus être modifiée. Sans
  adresse, le membre ne pourra pas se connecter, et aucune ne pourra être ajoutée ensuite. »).
  `createMemberSchema` est `memberRecordSchema` plus `mail` (`trim`, vide accepté, sinon email valide, 255 au
  plus) ; `getNewMemberDefaults()` donne la fiche vide (sans pupitre) et `toCreateMemberInput()` le corps du POST
  (`mail` à `null` sans adresse ; `voice`, le type de voix, depuis KAN-116).
- **Typage** : les deux formulaires (`MemberCreateForm`, `MemberProfileForm`) s'enveloppent dans un `FormProvider`
  et les cartes (`member-record-sections.tsx`, `MemberRecordFields`) lisent le formulaire par `useRecordForm()`
  (`hooks/use-record-form.ts`, un `useFormContext<MemberRecordInput>()`) : plus de prop `form`, plus de cast. Un
  `UseFormReturn` passé en prop est invariant (`watch`) et refuse un formulaire qui a un champ en plus, comme
  `mail` à l'ajout. Le type des valeurs est posé une seule fois dans le hook : React Hook Form ne vérifie pas que
  le provider le porte, c'est vrai parce que `createMemberSchema` étend `memberRecordSchema`. Les cartes ne
  lisent que des champs de la fiche ; un champ de compte se lit dans le formulaire parent (comme `mail`).
- **Après l'envoi** : toast « Membre ajouté. Une invitation va être envoyée à {mail}. » (le `mail` de la réponse,
  donc nettoyé et en minuscules ; « Membre ajouté. » sans adresse), puis fiche du nouveau membre. Le message ne dit pas « envoyée » : le back met
  `MemberInvitationMail` en file d'attente (`ShouldQueue`), le 201 arrive avant l'envoi et le front ne sait pas
  si le mail est parti. `useCreateMember` (`networkMode: 'always'`) invalide `memberKeys.all` :
  la liste et ses effectifs sont rechargés à son retour. Le membre est actif : pas de badge « En attente ».
- **Erreurs** : une 422 est posée sous les champs par `applyServerErrors`, qui donne le **focus au premier champ**
  de la réponse (`shouldFocus` sur le premier `setError` seulement ; la page se cale sous la barre collée grâce à
  `scroll-padding-top`). Sur un long formulaire, une erreur hors de l'écran laisserait croire que le bouton ne fait
  rien : le plus probable est l'email déjà utilisé (« Cette adresse email est déjà utilisée. »), en haut du
  formulaire, mais une date ou un téléphone refusés par le back sont dans le même cas. Cela vaut pour tous les
  formulaires qui passent par `applyServerErrors` (un champ sans référence focalisable, comme les pastilles, ne
  bouge pas). Un 403 ouvre le toast « Vous n'avez pas le droit d'ajouter un membre. » (`isForbiddenError`), toute
  autre erreur le toast « Impossible d'ajouter le membre. Réessayez. ».
- **Vérifié contre le vrai back** (branche `feature/kan-89-add-member`, base de dev, compte secrétaire) à 390 px
  et 1440 px : création réussie (201, compte actif, fiche complète, dates partielles, téléphones E.164, mail
  d'invitation journalisé, aucun job en échec), validation client (18 messages, aucune requête), email en
  doublon avec une autre casse (422 sous le champ, focus), modification du membre créé (PUT sans `mail`), liste
  (effectif et voix à jour, pas de badge), compte `membre` refusé (403 du back, redirection du front). Le membre
  de test `kan90.test@scenarios.kantica.test` est resté dans la base de dev (le seeder
  `MemberReferenceSeeder` purge ce domaine).
- **Revérifié après la revue de la PR** (`FormProvider`, focus du premier champ en erreur, toast 403) à 390 px :
  email en doublon et 422 sur la date de naissance (focus et message visibles sous la barre collée, formulaire
  conservé), 403 d'un compte `membre` (toast dédié, aucune alerte de champ), modification d'une fiche (pré-remplie,
  422 simulée avec le même focus, PUT 200 réussi). Le membre de test `kan90.nonmail@scenarios.kantica.test` est
  resté dans la base de dev (domaine purgé par le seeder).
- **Nom et prénom seuls obligatoires** (correction hors ticket du 5 décembre 2026, demandée par l'utilisateur ; back :
  section du même nom dans `kantica-back/CLAUDE.md`) : à l'ajout comme à la modification par le bureau (formulaire
  commun), seuls « Nom » et « Prénom(s) » portent l'astérisque ; tous les autres champs, l'email compris, ont
  « (facultatif) » (`FieldLabel`, et la prop `optional` de `PhoneListField`, `ChoiceChips` et `VoicePicker`). Le rappel
  « * Champ obligatoire » reste.
  - `memberRecordSchema` : `requiredText` pour le nom et le prénom seuls ; `optionalText` pour la naissance (date et
    lieu), l'adresse, l'adhésion et la date et le lieu des sacrements ; `optionalPhonesSchema` pour les deux
    téléphones ; liens du contact d'urgence sans minimum ; pupitre `null` permis (`voiceGroupSchema` nullable).
    `record.ts` envoie `null` pour tout champ vide (`orNull`), pupitre compris ; un sacrement ou un contact d'urgence
    sans aucune valeur est retiré par le back.
  - Types (`types.ts`, `types/user.ts`) : `mail` et `contact_mail` en `string | null`, champs facultatifs de
    `UpdateMemberInput` en `string | null`, `voice_group: Voice | null`.
  - Pupitre : « Retirer le pupitre » (`VoicePicker`, prop `onClear`) remet aussi le type de voix à « Non précisé ». Un
    membre sans pupitre a « - » dans la ligne « Pupitre » de sa fiche et dans la colonne Pupitre du tableau de la
    liste ; sa ligne mobile n'a que son nom (et « En attente » s'il y a lieu), sans rangée vide sous le nom ; le lien
    « Changer » de la fiche lui en donne un.
  - Email : un membre ajouté sans adresse a « - » dans Contacts, l'aide « Ce membre a été ajouté sans adresse email :
    il ne peut pas se connecter. » sous l'email en lecture seule du formulaire de modification, « - » dans la colonne
    Email de la liste, et « Sans adresse email » (en gris) dans le tableau comme dans les lignes mobiles de « Gestion
    des rôles » (`NO_MAIL_LABEL`, revue de la PR : un « - » seul se lit mal au lecteur d'écran).
  - La fiche du membre lui-même (`ProfileForm` de `auth` : inscription et « Modifier ma fiche ») garde ses règles
    (téléphone obligatoire, `phonesSchema`) ; seule adaptation, un email `null` y donne un champ vide.
- **Vérifié contre le vrai back** (branches `fix/ajout-membre-champs-facultatifs`, base de dev migrée ; jetons de test
  bureau et admin, supprimés ensuite avec les trois membres d'essai) :
  - 390 px en sombre : ajout avec nom et prénom seuls (201, fiche avec « - » partout), envoi à vide refusé sans
    requête ; modification : pupitre choisi puis « Retirer le pupitre » (type remis à zéro, focus sur le premier
    choix), enregistrement Ténor, Léger et un téléphone (200) ; liste ; « Gestion des rôles » (« Sans adresse
    email ») ;
  - 1440 px en clair : libellés du formulaire, email invalide refusé sans requête, ajout sans email (201), « Retirer le
    pupitre », nom et prénom effacés refusés sans PUT (focus sur le nom) ; « Gestion des rôles » (« - » dans la
    colonne Email) ;
  - 1440 px en sombre : formulaire de modification (aide de l'email absent, « (facultatif) », « Retirer le
    pupitre ») ; 390 px en clair : formulaire d'ajout ; 1440 px : liste (« - » dans les colonnes Pupitre, Téléphone et
    Email) ;
  - `npm run lint`, `npm run build`.

  **Non vérifié** : la préprod (après la fusion), un lecteur d'écran réel, un vrai téléphone. Aucun écran ne permet
  d'ajouter plus tard une adresse à un compte qui n'en a pas (le back n'a pas de route pour cela).

## Export de la liste des membres

- `GET /api/members/export?format=pdf|csv&voice=S|A|T|B` renvoie le fichier lui-même, pas du JSON :
  `exportMembers` (`features/members/api/`) lit la réponse en `Blob` et tire le nom de fichier de
  `Content-Disposition`. `useExportMembers` télécharge le fichier dans son `onSuccess` (`downloadBlob`,
  `lib/download-file.ts`), donc même si la feuille est fermée pendant la génération. Le back accepte aussi
  `xlsx` : hors maquette, non proposé.
- `ExportMembersDialog` (bouton « Exporter » et feuille « Exporter la liste ») reçoit `count` et `voice`.
  `getExportCount` lit l'effectif dans `meta.registered_count` ou `meta.voice_counts` de la liste. La page lui
  passe le filtre de voix actif ; la recherche n'est pas reprise (le back n'exporte que par voix).
- Écart connu : `registered_count` compte les comptes en attente, alors que l'export du back ne prend que
  les comptes `active`. Le rappel « N choristes » peut donc dépasser le nombre de lignes du fichier.
- Une erreur de l'export (réseau, 403, 500) ouvre un toast et laisse la feuille ouverte ; le corps de
  l'erreur est un `Blob`, il n'est pas lu. `useExportMembers` est en `networkMode: 'always'`, comme
  `useLogin`.

## Import de membres (Excel)

Routes `/members/import` (`paths.membersImport`, `ImportMembersPage`), `/members/import/review`
(`paths.membersImportReview`, `ImportReviewPage`) et `/members/import/:id` (`paths.membersImportReport`,
`ImportReportPage`, `getMembersImportReportPath(id)`), sous `RequireRole` (`admin`, `bureau`). Le segment
statique `import` passe avant `/members/:uuid`. Maquettes `01-Lot1-Recensement/{mobile,web}/08-Import-membres-Excel`
et `09-Import-membres-verification`. Entrée : bouton « Importer (Excel) » (`ImportMembersLink`) à côté de
« Exporter » dans l'en-tête de la liste.

- **Back** (`/api/users/import`) : `GET /template` (modèle xlsx), `POST /preview` (multipart `file`, lecture seule,
  renvoie l'aperçu), `POST /` (202, import asynchrone en file d'attente), `GET /?page=` (historique, 20 par page) et
  `GET /{id}` (suivi, puis rapport). 403 pour un autre rôle, et pour l'import d'un autre utilisateur (sauf admin).
  Le champ `file_name` vient d'une migration (`php artisan migrate` avant de tester) ; sans elle, l'historique
  affiche « Import sans nom ».
- **Le fichier traverse deux écrans** : `ImportMembersLayout` (route sans chemin) porte le formulaire RHF
  (`importFileSchema`, champ `file`) et l'aperçu ; les pages les lisent par `useImportFlow()` (contexte de l'`Outlet`),
  car un `File` ne passe pas par l'URL. La vérification sans fichier ni aperçu (rechargement de la page) renvoie à
  `/members/import`. Le rapport est **hors du layout** : l'état du parcours est oublié en y arrivant.
- **Validation** : `.xlsx` et 5 Mo au plus côté client (message sous la zone de dépôt, bouton « Vérifier le
  fichier » désactivé tant que le schéma refuse le fichier). Le 422 du back (extension, taille, fichier illisible,
  colonnes manquantes, plus de 500 lignes) est posé sur `file` par `applyServerErrors` ; toute autre erreur ouvre un
  toast. Les mutations sont en `networkMode: 'always'`.
- **Barre d'actions** (`ImportActionBar`) : fixe au-dessus de la barre d'onglets sous `lg` (les pages ajoutent
  `pb-24` ou `pb-36`), rangée alignée à droite dès `lg`. Ses boutons sont hors du `<form>` et le soumettent par
  l'attribut `form`.
- **Vérification** : tuiles (prêts, à corriger, et « déjà présents » seulement s'il y en a : la maquette n'en montre
  pas), lignes à corriger et lignes ignorées (`ImportIssuesSection`, cartes ou tableau), puis les quatre premiers
  choristes prêts (`IMPORT_ROWS_VISIBLE`) et « et N autres choristes ». « Importer N membres » lance l'import et
  remplace l'écran par le rapport (`navigate` avec `replace`).
- **Suivi** : le rapport interroge `GET /{id}` toutes les 2 s (`IMPORT_POLL_INTERVAL_MS`) tant que le statut est
  `pending` ou `running`, avec une barre de progression (`ImportProgressCard`, écran absent des maquettes). À la fin,
  `memberKeys.all` et `memberImportKeys.lists()` sont invalidés (la liste et l'historique se mettent à jour). Un
  import `failed` affiche le `error` du back tel quel : il rappelle déjà que les membres déjà créés sont conservés
  (une transaction par ligne), le front n'y ajoute rien.
- **Rapport** : même présentation que la vérification, sans le bouton « Importer ». `report.imported[]` (`line`,
  `last_name`, `first_name`, `voice`, `mail`) manque aux rapports enregistrés avant son ajout : la section « Membres
  importés » est alors masquée. Les `warnings` du back ne sont pas affichés (point ouvert, la maquette n'en a pas).
- **Historique** (`ImportHistory`) : tableau dès `lg`, cartes en dessous (`useMediaQuery`), du plus récent au plus
  ancien, avec chargement, erreur, état vide et pagination (`MembersPagination`). Il suit les imports en cours.
  Le statut vient de `getImportOutcome` (`imports.ts`) : En cours (`pending`, `running`), Échec (`failed`, ou terminé
  sans aucun membre créé et avec des erreurs), Partiel (terminé avec des erreurs), sinon Terminé. « Lignes » est
  `summary.total`.
- **Écarts avec les maquettes** : la carte du fichier choisi affiche sa taille (« 5 Ko ») et non « 42 lignes »
  (le nombre de lignes n'est connu qu'après l'aperçu) ; seul `.xlsx` est annoncé ; sous `lg`, la barre d'actions
  est posée au-dessus de la barre d'onglets, que la maquette n'a pas ; l'écran de progression et la tuile « déjà
  présents » sont ajoutés.
- **Vérifié** contre un faux back qui reprend la forme des Resources (390 px et 1440 px, clair et sombre) : choix du
  fichier, aperçu, 422, `.pdf` et 6 Mo refusés, import avec progression, rapport, historique (quatre statuts),
  403 et 404. **Non vérifié contre le vrai back** : un aperçu et un import réels d'un fichier Excel (aucun compte
  admin ou secrétaire connu dans la base de dev, migration `file_name` non jouée).

## Formulaire d'un cantique et sections

Routes `/songs/new` (`paths.songNew`, `SongCreatePage`) et `/songs/:id/edit` (`paths.songEdit`, `SongEditPage`), sous
`RequireRole` (`admin`). Maquettes `03-Repertoire-et-voix/{mobile/04,web/03}-Edition-cantique-admin`. Tickets KAN-4
(US-02, les sections ; il a absorbé KAN-67) et KAN-13 (US-01, l'ajout : le formulaire livré ici en couvre l'essentiel ;
les réponses du 29 novembre, référence unique et au moins une section, sont reprises ; il reste le thème, voir
« Écarts »).

- **Formulaire** (`SongForm`, une seule arborescence, bascule `lg`) : Titre (obligatoire), Auteur et Référence
  (`SongInfoCard`), puis `SongSectionsEditor`, enregistrés d'un seul appel (`POST /songs` ou `PUT /songs/{id}`,
  `SongInput`). Les champs et les cartes lisent le formulaire par `useSongForm()` (même principe que `useRecordForm`
  de `members`). Valeurs de départ : `getSongDefaults(song)` ; corps de l'envoi : `toSongInput(values, song.notes)`.
  Mobile : barre « Annuler » et titre, bouton « Enregistrer le chant » fixé au-dessus de la barre d'onglets
  (`SongSubmitBar`, le formulaire garde `pb-20`). Web : fil d'Ariane, titre, « Annuler » et « Enregistrer le chant »
  dans la barre collée en haut, carte « Informations » à gauche et sections à droite.
- **Après l'envoi** : ajout, toast « Chant ajouté. » puis répertoire (rechargé) ; modification, toast « Chant
  modifié. » puis la fiche `/songs/:id` (KAN-25). « Annuler » mène au même endroit. Lien d'entrée de la modification :
  le crayon de la fiche (« Modifier » en web), affiché pour l'admin (`can.update`, voir « Fiche d'un cantique »).
- **Back** (`SongRequest`) : `{title, author, reference, notes, sections: [{id?, type, number?, text}]}`. Titre 255
  caractères au plus, auteur 255, référence 50 ; auteur et référence vides partent en `null`. Le PUT est complet :
  `notes` (absentes de la maquette) repartent telles qu'enregistrées, sinon le back les efface. La liste des sections
  est complète et ordonnée : l'ordre envoyé est la position, une section sans `id` est créée, une section absente de
  la liste est supprimée. `text` est obligatoire.
- **Règles du 29 novembre (KAN-13)** : la **référence est unique** dans le répertoire (comparaison exacte après retrait
  des espaces : « 041 » et « 41 » sont deux références ; un cantique sans référence n'en réserve aucune), à l'ajout
  comme à la modification ; le doublon revient en 422 sur `reference` (« Cette référence est déjà utilisée par un autre
  cantique. »), posé sous le champ, que le front ne peut pas juger lui-même. Un cantique a **au moins une section** :
  obligatoire à l'ajout, et `sections: []` est refusé (422 sur `sections`) à la modification. Le schéma Zod reprend cette
  seconde règle (`songSectionsSchema`, `.min(1)`, même message que le back) : « Enregistrer » ne part pas sans section.
  **Écart à connaître** : un cantique enregistré avant cette règle et resté sans section ne s'enregistre plus sans en
  recevoir une, même pour corriger son titre (le formulaire envoie toujours la liste complète et le back refuse `[]` :
  même comportement des deux côtés, à confirmer côté produit).
  Auteur et référence restent facultatifs. Le front ne reprend pas les bornes de 100 sections et de 5000 caractères par
  texte : le 422 du back s'affiche.
- **Erreurs** : une 422 est posée sous les champs par `applyServerErrors` (le premier prend le focus). L'erreur de la
  **liste des sections** (liste vide côté client, 422 sur `sections` du back) s'affiche sous l'en-tête « Paroles »,
  au-dessus des cartes (`SongSectionsEditor`, `role="alert"`) : l'éditeur lit `errors.sections.root` (forme d'une
  erreur de tableau) puis `errors.sections`, pour couvrir l'erreur du schéma et celle de `setError('sections')`. Elle
  disparaît à l'ajout d'une section. Le message reçoit le focus (`tabIndex={-1}`) quand la liste
  est seule en erreur : React Hook Form n'a alors aucun champ à focaliser, et « Enregistrer » semblerait ne rien faire si
  le message est hors écran (longue liste). Il n'a alors pas de `role="alert"` : le lecteur d'écran le lit au focus, il ne
  l'annoncerait pas deux fois. Avec un autre champ en erreur, le focus reste à celui-ci et le message garde `role="alert"`. `sections` fait partie
  des champs affichés de `getHiddenValidationMessage`, sinon la même
  erreur ressortirait aussi en toast. Une 422 sur un champ que l'écran n'affiche pas (`sections.N.id` : section retirée
  par un autre admin entre-temps) part en toast (`getHiddenValidationMessage`, `utils.ts`) : sinon l'erreur resterait
  invisible et chaque essai échouerait pareil. 403 et autres erreurs : toast. `useCreateSong` et `useUpdateSong` sont en
  `networkMode: 'always'` et invalident `songKeys.all`.
- **Chargement à la modification** (revue de la PR) : `useSong` est en `networkMode: 'always'` (hors ligne, l'erreur et
  « Réessayer » s'affichent au lieu d'un « Chargement » sans fin) et en `refetchOnMount: 'always'`. Le formulaire ne
  lit ses valeurs de départ qu'au montage et le PUT est complet : un cache encore frais (`staleTime` de 30 s) ferait
  modifier des sections périmées (`section_id` et `notes` faux, 422 sur `sections.N.id`). `SongLoader` n'affiche donc
  le formulaire qu'une fois le cantique rechargé (état `isReady`, motif « ajuster un état pendant le rendu »), puis ne
  le démonte plus : un rechargement en arrière-plan ou son échec ne doit pas faire perdre la saisie. Un échec du
  rechargement à l'ouverture affiche l'erreur avec « Réessayer », pas le formulaire sur l'ancien cache. Un cantique
  **sans `sections`** dans la réponse (relation conditionnelle côté back, `whenLoaded`) n'ouvre pas non plus le
  formulaire : le PUT est complet, le lire comme une liste vide ferait effacer toutes les paroles par un simple
  changement de titre.
- **Saisie non enregistrée** (revue de la PR) : `useUnsavedChangesGuard(isDirty)` (`hooks/`, `useBlocker` de React
  Router, routeur de données) bloque tout changement de page tant que le formulaire est modifié : « Annuler », lien,
  onglet, geste « retour ». `UnsavedChangesDialog` (`components/common/`, feuille en bas sur mobile, fenêtre centrée
  dès `md`) demande « Quitter sans enregistrer ? » ; « Rester » (premier bouton, focus), Échap et la croix restent sur
  l'écran. Après un enregistrement réussi, `SongForm` navigue par `leaveWithoutConfirmation(() => navigate(...))` : le
  formulaire reste « modifié » tant qu'il n'est pas réinitialisé, la garde est donc levée le temps de l'appel (le
  routeur l'évalue de façon synchrone dans `navigate`) puis **aussitôt réarmée**, pour qu'un écran resté monté reste
  protégé. **Redirection 401** (gestionnaire de `providers.tsx`) avec un formulaire modifié : elle aboutit sur
  `/login`, sans feuille ni blocage (le formulaire se démonte quand `me` passe à `null`, ce qui retire la garde).
  **Fermeture et rechargement de l'onglet** : le même hook pose un écouteur `beforeunload` tant que le formulaire est
  modifié (retiré au démontage et quand la saisie revient à sa valeur de départ). Le navigateur demande alors
  confirmation avec son propre texte. Une navigation du routeur ne déclenche pas `beforeunload` : après un
  enregistrement, le formulaire se démonte et l'écouteur disparaît. **Limite sur mobile** : iOS Safari l'ignore et une
  page mise en veille puis supprimée par le système ne reçoit aucun événement, la saisie y reste fragile (il faudrait
  un brouillon enregistré dans le navigateur). À reprendre pour les autres longs formulaires (fiche membre, ajout d'un
  membre).
- **Écarts avec les maquettes** : catégories en pastilles à cocher rangées par famille, plusieurs possibles, au lieu de la
  liste déroulante à choix unique de la maquette (voir « Catégories de chants ») ; le titre de l'ajout est « Nouveau chant »
  (libellé du ticket).
- **Champ invisible** : `section_id` (et non `id`, réservé par `useFieldArray`) voyage avec la section sans être
  affiché. Sans lui, le PUT recréerait chaque section. Types, libellés et numéros affichés : voir « Strophes d'un chant
  (KAN-97) » (le type `pont` n'existe plus).
- **Champ « Numéro »** (revue de la PR) : le back garde `number` tel quel (Couplet 1, 2, 3), sans jamais le calculer ni
  le renuméroter. Un numéro caché deviendrait faux dès qu'on déplace une carte ou qu'on change son type : il est donc
  affiché, sous le texte de chaque carte, et l'admin le corrige. Facultatif ; entier de 1 à 999 comme le back, message
  « Numéro de 1 à 999. » sous le champ (`sectionNumberSchema`, `parseSectionNumber` de `sections.ts` : vide donne `null`,
  seuls les chiffres sont convertis ; `0x10`, `1e2`, `1,5` ou « abc » restent du texte et sont refusés au lieu d'être
  lus autrement ou effacés). Changer le type ou l'ordre ne touche pas
  au numéro. Écart avec les maquettes : elles n'ont pas ce champ.
- **Écarts des sections** : « Supprimer » (avec confirmation, `DeleteSectionDialog`) est sous le texte de
  chaque carte, car la maquette n'a pas de suppression et trois boutons de 44 px ne tiennent pas dans l'en-tête à
  390 px. Flèche haut désactivée sur la première carte, flèche bas sur la dernière. État vide (« Aucune strophe »).
  « + Couplet » et « + Refrain » aussi en mobile (la maquette mobile est coupée avant).
- **Accessibilité** : les cartes sont posées dans la liste triable commune (`SortableList`, KAN-93, voir « Listes
  triables »), avec la poignée de glisser-déposer depuis KAN-97 : le glissement, les flèches, leurs annonces (« « Couplet 2 »
  passe en position 2 sur 5. » : la carte est nommée par son titre calculé, pas par son rang, qui ne la désignerait plus après
  le déplacement) et le retour du focus sont ceux de la liste commune. Après une suppression, le focus passe au texte de la section voisine (carte retrouvée par son attribut
  `data-section-key`, propre au formulaire) ; un ajout focalise son texte. Le focus est rendu par un `useEffect` qui dépend de
  `fields` et ne vide sa demande qu'une fois l'élément trouvé : un rendu intermédiaire ne la consomme pas. Une région
  `role="status"` annonce chaque action ; deux annonces identiques de suite (« Section déplacée en position 3 sur 4 »
  pour deux cartes) sont relues, grâce à un espace insécable ajouté une annonce sur deux. `SegmentedControl`
  (`components/common/`) repose sur des radios natifs : les flèches du clavier changent de type ; ses segments font
  44 px de haut (`min-h-11`).
- **Vérifié contre le vrai back** (branche `feature/kan-38-sections-cantiques`, base de dev, compte admin) à 1440 px
  en clair et à 390 px en clair et en sombre : ajout (201, positions égales à l'ordre affiché), modification
  (identifiants conservés dans le nouvel ordre, section ajoutée créée, `number` et `notes` conservés), suppression avec
  confirmation (section retirée en base, focus sur la section voisine), validation côté client (aucune requête, focus
  sur le titre), cantique inconnu (« introuvable »), 422 sur `sections.N.id` (toast avec la raison du back, bouton
  réactivé), barre fixe qui ne cache pas la fin de la liste. Le type `pont` (retiré depuis par KAN-97) et le clavier avaient
  été vérifiés sur l'éditeur seul, avant le formulaire. **Non vérifié** à l'écran : le 403 d'un compte non admin sur
  `/songs/:id/edit` (même guard que `/songs/new`, vérifié pour un membre), le hors-ligne.
- **Revérifié après la revue de la PR** (champ « Numéro », focus, annonces, segments) à 390 px en clair et en sombre
  et à 1440 px : segments et champ de 44 px de haut, saisie « abc » refusée sous le champ (« Numéro de 1 à 999. », focus
  dessus, aucune requête) et conservée telle quelle quand la carte est déplacée, numéros qui suivent leur carte, deux
  annonces identiques de suite relues (espace insécable en fin de phrase), focus resté sur une flèche après chaque
  déplacement, POST 201 avec `number` en entier dans l'ordre affiché, numéros relus à l'ouverture en modification.
- **Revérifié après la deuxième revue** (chargement et saisie non enregistrée) à 390 px en clair : formulaire intact,
  aucune confirmation ; formulaire modifié, clic sur un onglet ou « Annuler » ouvre la feuille (focus sur « Rester »),
  « Rester » et Échap gardent l'écran et la saisie, « Quitter sans enregistrer » mène au répertoire ; enregistrement
  (ajout et modification) sans confirmation, auteur enregistré et sections conservées. Titre modifié par l'API entre
  deux ouvertures (moins de 30 s) : le formulaire affiche le nouveau, un `GET` part à chaque ouverture. Hors ligne :
  « Chargement » environ 3 s (deux nouveaux essais) puis « Impossible de charger le chant » avec « Réessayer », qui
  rouvre le formulaire une fois le réseau revenu. Réponse sans `sections` (champ retiré par un script dans la page) :
  erreur et « Réessayer », pas de formulaire. Enregistrement après la garde réarmée (modification) : sortie directe vers
  la fiche, sans feuille. 401 avec un formulaire modifié (jeton rendu invalide dans le navigateur puis
  « Enregistrer ») : arrivée sur `/login`, aucune feuille. `beforeunload` (troisième revue) vérifié à 1440 px : la
  boîte native s'ouvre au rechargement d'un formulaire modifié (annulée : la saisie reste ; acceptée : la page se
  recharge), rien sur un formulaire intact ou revenu à sa valeur de départ, aucune boîte après un enregistrement
  (arrivée sur `/songs`, écouteur retiré). **Non vérifié** : le geste « retour » du navigateur d'un
  téléphone (le routeur traite le même événement, `history.back()` n'a été essayé que sans saisie), et le réarmement
  d'une navigation sans effet (déduit du code, pas reproduit à l'écran). Le long libellé « Quitter sans enregistrer »
  tient sur une ligne jusqu'à 320 px (texte de 162 px dans un bouton de 272 px, 56 px de haut). Numéro de section :
  `0x10`, `1e2`, `1,5`, `-2`, `0` et `1000` refusés, `12` et `007` acceptés.
- **Vérifié contre le vrai back** (KAN-13, `develop` du back avec la PR 24, base de dev, compte admin) à 1440 px en
  sombre et à 390 px en clair : titre seul, sans section, message « Un chant doit avoir au moins une strophe. »
  sous l'en-tête des strophes (« Sections » à l'époque, « Paroles » depuis KAN-94) et aucune requête ; l'erreur disparaît à l'ajout d'une section ; référence `CFF-001`
  déjà prise : 422 réel sous « Cote » (focus, `aria-invalid`, pas de toast, formulaire conservé) ; enregistrement
  valide (201, toast, retour au répertoire) ; modification avec toutes les sections supprimées : refus côté client,
  aucun PUT ; vrai 422 du back sur `sections` (liste vide forcée dans le corps du PUT depuis la page) : le message du
  back s'affiche dans l'éditeur, sans toast en double. À 390 px, le message est à 333 px du haut, hors de la barre
  d'envoi, sans défilement horizontal. **La migration de l'index unique** (`add_unique_reference_to_songs_table`) **n'était
  pas jouée** sur la base de dev : la règle de validation suffit au doublon, l'index ne couvre que la course entre deux
  envois simultanés (non testée). **Non vérifié** à l'écran : le mode sombre en mobile, le mode clair en web, le 403.
  Le cantique de test a été supprimé de la base. **Revérifié après la revue de la PR** (focus du message de la liste) à
  390 px en clair : titre seul, focus sur le message ; liste de 8 sections, page défilée tout en bas (2211 px sur 3055),
  « Enregistrer » avec un vrai 422 du back sur `sections` : le message revient à l'écran, focalisé, sans toast ; titre et
  liste vides ensemble : le focus reste sur « Titre ». Rien n'a été écrit en base.

---

## Profil

Route `/profile` (`paths.profile`, `ProfilePage` de `features/profile`), maquettes
`06-Administration-et-navigation/{mobile,web}/03-Profil`.

- **Carte d'identité** (`ProfileIdentityCard`) : initiales, nom (fiche, sinon compte), badges de voix et de rôle ;
  dès `lg`, email et téléphones à droite (« email · +261 … »).
- **Sections** (`ProfileSection`, titre au-dessus de la carte sous `lg`, dans la carte dès `lg` ; trois colonnes
  dès `lg`) : Présence : « Mon historique de présence » ouvre l'historique (`ProfileLinkRow`, toute la ligne est le
  lien, chevron décoratif ; KAN-22, voir « Historique de présence ») ; Vie de la chorale : « Événements » (« Répétitions,
  messes, concerts », `ProfileLinkRow` vers la liste des événements, KAN-118) et « Mes cotisations » (« Cotisations des
  événements, reste à payer », `ProfileLinkRow` vers `/profile/dues`, KAN-120 : il remplace la ligne « Paiements » au
  badge « Bientôt », et `ProfileSoonRow` a disparu avec elle) et « Documentation » (vers `/documents`, seul accès sous
  `lg`). Réglages (KAN-103) : « Modifier ma
  fiche » (`/profile/edit`, retour au Profil) et « Préférences » (`/profile/preferences`), deux `ProfileLinkRow` avec
  une phrase sous le libellé, « Comptes liés » (« Connexion avec Google ou Facebook », `/profile/linked-accounts`,
  KAN-2 : affichée seulement quand le back propose un fournisseur ou que le compte en a un de lié,
  `useLinkedAccountsSummary`), puis « Mode sombre » (`ThemeSwitch`, `role="switch"`). **« Gestion des rôles » n'est pas dans le Profil** malgré la
  maquette : c'est une fonction d'admin, rangée dans Membres (décision du 26 novembre 2026). **« Saisir les
  présences » n'y est pas non plus** : c'est une fonction du droit « saisir les présences », rangée dans l'onglet
  « À saisir » de « Répétitions et événements » (décisions du 29 novembre et du 5 décembre 2026).
- **Se déconnecter** : en haut à droite dès `lg`, pleine largeur en bas sous `lg` (deux montages, un seul visible).
- Écarts avec les maquettes : pas de flèche de retour sur mobile (Profil est un onglet, faute d'écran Accueil) ;
  « Modifier ma fiche » et « Préférences » ajoutés aux Réglages (absents de la maquette, KAN-103) ; « Mes cotisations » à
  la place de « Paiements » (KAN-120) ; « Comptes liés » ajouté aux Réglages (KAN-2).

## Historique de présence

Route `/profile/attendances` (`paths.attendanceHistory`, `AttendanceHistoryPage` de `features/attendance`), pour tous les
rôles, ouverte par « Mon historique de présence » du Profil (l'onglet Profil reste actif). Maquettes
`04-Presence-et-classements/{mobile,web}/02-Historique-presence`, ticket KAN-22 (US-12).

- **Back** : `GET /api/me/attendances?page=` (type `AttendanceHistoryPage`, `Paginated` de `AttendanceHistoryItem` :
  `id`, `name`, `type`, `date_start`, `present`) : le compte connecté seulement, les événements dont les présences ont
  été saisies, du plus récent au plus ancien, **depuis la première présence du membre** (décision du cadrage du
  1er décembre 2026 : les événements d'avant ne comptent pas comme des absences). `meta.summary` (`present` sur `events`,
  les 10 derniers, tous types) et `meta.presences_since` (`since`, `total` : le même compte que le Top 7, donc les
  présences **aux répétitions** depuis KAN-122).
- **Données** : `useAttendanceHistory` (`useInfiniteQuery`, `attendanceKeys.history()`, 20 par page, `networkMode:
  'always'`) ; son `select` aplatit les pages en `items` (dédoublonnés par `uniqueById` de `utils.ts`, puis triés
  comme le back, date puis identifiant, par `sortHistoryByMostRecent`) et renvoie le `meta` de la première page : la
  page ne fait qu'afficher (revue de la PR). Une saisie des présences le marque périmé (`useRecordEventAttendances`) :
  l'historique n'étant jamais affiché pendant une saisie, aucune requête ne part, il est rechargé à sa prochaine
  ouverture (la secrétaire et l'admin se cochent aussi présents).
- **En-tête** : retour au Profil (chevron seul sous `lg`, « ‹ Mon profil » dès `lg` ; nom accessible « Mon profil »
  dans les deux cas, le texte étant masqué visuellement sous `lg` : une commande vocale le trouve, revue de la PR),
  titre « Mon historique de présence » (32 px sous `lg`, 36 px dès `lg`).
- **Résumé** (`AttendanceHistorySummary`) : carte « 8/10 présences sur les 10 derniers événements » (fond
  `attendance-summary`, chiffre en Cormorant bleu, `getHistorySummaryLabel` accorde le texte : « 2/3 … sur les 3 derniers
  événements », « … sur le dernier événement ») ; dès `lg`, une seconde carte « 149 répétitions depuis janvier 2023 »
  (« présences » sur la maquette web, « répétitions » depuis KAN-122 : le total ne compte plus que les répétitions). Sans
  événement dans l'historique, la carte du résumé n'est pas affichée.
- **Liste** (`AttendanceHistoryList`, une seule mise en page montée, `useMediaQuery`) : sous `lg`, groupée par mois
  (`groupHistoryByMonth`, « NOVEMBRE 2026 », à l'heure de la chorale ; un seul groupe par mois, son libellé sert de
  clé), une ligne par événement : jour abrégé
  et numéro (« SAM. 28 »), nom et type en dessous, badge ; dès `lg`, tableau Date (« sam. 28 nov. »,
  `formatHistoryDate`), Événement, Type, Statut (22 %, 38 %, 20 % ; 28,4 % et 45,8 % sur la maquette, sans le type),
  lignes de 51 px. Le type (`EventTypeLabel` de `features/events` depuis KAN-118 : carré de couleur et libellé, KAN-122) dit ce que le Top 7 compte : la
  liste garde tous les événements, le classement les répétitions seulement. Badge `AttendanceStatusBadge` :
  « Présent » (`attendance-present`) ou « Absent » (`attendance-absent`), 30 px de haut sous `lg`, 26 px dès `lg`.
- **Pages suivantes au défilement** (`LoadMoreTrigger`) : le bouton « Afficher les événements précédents » charge la
  page suivante dès qu'il approche de l'écran (IntersectionObserver, 200 px d'avance) et reste un vrai bouton pour le
  clavier ; il disparaît à la dernière page. Pendant le chargement, il est `aria-disabled` et non `disabled` (un bouton
  désactivé perd le focus du clavier) et ignore les appuis ; si la suite a été demandée pendant qu'il avait le focus, le
  focus passe ensuite à la première ligne chargée (`useFirstNewRowFocus`, lignes en `tabIndex={-1}` avec
  `data-history-row`) : la lecture continue là, et le focus ne retombe pas sur la page quand le bouton disparaît
  (revue de la PR). La demande ne vaut que pour ce chargement : à sa fin, réussie ou non, elle est retirée, pour qu'un
  rechargement ultérieur ne déplace pas le focus (revue de la PR). Erreur de la page suivante : message sous la liste, et l'observateur
  s'arrête (le bouton devient « Réessayer ») pour ne pas relancer la requête en boucle (revue de la PR). Rechargement en
  échec avec une liste en cache (après une saisie) : alerte « Impossible de mettre à jour l'historique. » avec
  « Réessayer », la liste reste affichée ; pas quand seule la page suivante a échoué (`isRefetchError` est vrai aussi
  dans ce cas, revue de la PR). Refus 403 : message sans « Réessayer ». Historique vide : « Aucune présence
  enregistrée pour l'instant. » Une saisie faite entre deux pages peut décaler la liste : les lignes sont dédoublonnées
  par identifiant puis triées, sinon deux événements saisis entre deux chargements mêlaient les mois (deux groupes
  « NOVEMBRE 2026 », reproduit avec une page 2 simulée, revue de la PR). Une invalidation recharge toutes les pages
  déjà lues, l'une après l'autre (comportement de `useInfiniteQuery`, voulu : la liste affichée reste cohérente).
- **Partagés depuis KAN-123** : `LoadMoreTrigger` est dans `components/common/`, avec son libellé en prop (`label`), et
  `useFirstNewRowFocus` dans `hooks/` : l'historique des modifications d'un événement s'en sert aussi.
- **Tokens** (relevés sur les maquettes, sombre dérivé) : `attendance-summary` (`#f1f5fc`), `attendance-present`
  (`#e4ecfa` / `#234a8f`), `attendance-absent` (`#f2f3f5` / `#5f6675`).
- **Mesures relevées sur les PNG** (canvas) : mobile, titre à 1 px, carte du résumé (20 à 370 px, 74 px de haut, à 12 px
  du titre, `-mt-3`), lignes de 61 px ; web, cartes de 352 × 110 px à 1 px, tableau à 2 px, en-têtes de 41 px, lignes de
  51 px, texte de l'événement et badge à 1 px de leur colonne.
- **Écarts avec les maquettes** : barre d'onglets gardée en mobile ; un nom d'événement long passe à la ligne (la ligne
  s'agrandit) ; la carte « depuis janvier 2023 » n'existe que dès `lg`, comme sur les maquettes.
- **Vérifié contre le vrai back** (branches `feature/kan-22-historique-presence`, base de dev, données de
  démonstration) à 390 et 1440 px, en clair et en sombre : lien du Profil (onglet Profil actif, titre de l'onglet),
  liste groupée par mois, tableau, résumé 5/10 et 15 présences pour l'admin, page suivante chargée au défilement (20 puis
  29 lignes, bouton retiré à la fin) ; compte membre (jeton de test supprimé ensuite) : son propre historique (4/10).
  **Non vérifié** à l'écran : l'historique vide et l'erreur de chargement (couverts par le code), un lecteur d'écran réel.

## Gestion des rôles

Route `/members/roles` (`paths.memberRoles`, `RolesPage` de `features/members`), sous `RequireRole` (`admin`) ; le
segment fixe `roles` passe avant `/members/:uuid`. Maquettes `06-Administration-et-navigation/{mobile,web}/01-Gestion-roles`.
Entrée : bouton « Gestion des rôles » (`MemberRolesLink`) dans l'en-tête de la liste des membres, à côté
d'« Exporter », **affiché pour l'admin seulement** (emplacement non maquetté : la maquette le met dans Profil >
Réglages). Retour : « Membres ». Le code est dans `features/members` (API `getUsers`, `assignUserRole`, clés
`userRoleKeys`) pour que la fiche membre s'en serve sans dépendance entre features.

- **Back** (KAN-35) : `GET /api/users?search=&page=` (admin, 20 par page, recherche par nom, prénom ou email
  sans accents ; `meta.role_counts` hors recherche ; le compte administrateur originel n'y figure pas) et
  `PUT /api/users/{uuid}/role` avec `{ role }` (un seul rôle ; 422 sur `role` pour le dernier admin et pour le
  compte originel). Types calqués sur `UserRoleResource` (`UserRoleItem`, `role` null pour un compte sans rôle).
- **Deux mises en page**, une seule montée (`useMediaQuery`) : tableau dès `lg` (Utilisateur, Email, Rôle ; le
  rôle se choisit dans la ligne, contrôle segmenté) ; lignes sous `lg` avec badge du rôle, un appui déplie
  « Rôle de {prénom} » et trois boutons (une ligne dépliée à la fois). `RolePicker` : groupe nommé, boutons
  `aria-pressed` ; tous les choix sont désactivés tant qu'un changement est en cours d'envoi. Badges de rôle et
  « Bientôt » en 16 px (`text-base`).
- **Compteur** « 1 admin · 3 au bureau · 10 membres » (`getRoleCountsLabel` ; « au bureau » ne prend pas de pluriel) et recherche « Nom ou email »
  retardée (`useUsersFilters`, même motif que `useMembersFilters` : page remise à 1 à chaque nouvelle recherche,
  même quand elle revient à une valeur déjà vue). Pagination `ListPagination` ; le back refuse une page au-delà de
  100 000 (422). Page devenue trop grande : `usePageInRange` ramène à la dernière page, et `UsersResults` affiche
  « Chargement des comptes… » pendant la correction ; vérifié contre le vrai back à 390 px en sombre (comptes
  supprimés pendant la lecture de la page 1, puis « Suivant » : retour en page 1).
- **Changement de rôle** (`useRoleChange`) : toast « {Nom} : Bureau. » ; erreurs par `getRoleErrorMessage`
  (`utils.ts`) : 422 avec la raison du back (`getValidationMessage`), 403 « Seul un admin peut changer les rôles. ».
  `useAssignUserRole` invalide la liste des rôles, `memberKeys.all` (ligne « Rôle » de la fiche) et `me` : un admin
  qui se retire le rôle perd l'accès (le guard le renvoie à l'accueil).
- **Ligne « Rôle » de la fiche membre** (carte Identité, sous la voix) : le rôle (`roles` de `GET /api/members/{uuid}`)
  est lu par le bureau et l'admin ; le lien « Changer » (`ChangeRoleDialog`, feuille « Attribuer le rôle » sur
  le modèle de la voix, `RolePicker` en trois boutons) n'est monté que pour l'admin (`RoleGuard`).
- **Vérifié contre le vrai back** (branches `feature/kan-35-manage-roles` et `feature/kan-63-manage-roles`, jeu
  `MemberReferenceSeeder`) à 1440 px en clair et 375 px en sombre : Profil (admin et compte technique),
  déconnexion web et mobile, liste et compteur, recherche sans accent, changement de rôle aller et retour (web et
  mobile), refus réel du dernier admin (rôle Admin retiré puis rendu au compte technique en base), interrupteur
  « Mode sombre ». Après le déplacement dans Membres : bouton visible pour l'admin (web et mobile), absent pour la
  secrétaire, `/members/roles` la renvoie à l'accueil ; fiche membre : « Rôle : Admin » sans « Changer » pour la
  secrétaire, changement aller et retour depuis la fiche pour l'admin ; plus de lien dans le Profil. Pagination
  vérifiée ensuite (branches `fix/listes-pagination`, 39 comptes dont 25 temporaires, 1440 px en clair et 390 px en
  sombre) : page 2 de « page », recherche effacée puis retapée, retour en page 1 (l'ancien hook rendait la page 2).
  **Non vérifié** à l'écran : le 403.

## Bureau et adresses des comptes (KAN-113, lot 7)

Décisions du cadrage du lot 7 (4 décembre 2026) : le rôle « Secrétaire » devient **« Bureau »** (présidente, secrétaire,
trésorier…), avec les mêmes droits et sans champ « fonction » ; un membre est désigné par son **UUID** dans les adresses,
comme une messe (KAN-105) : son numéro se devine en comptant.

- **Rôle** : `Role` vaut `admin`, `bureau` ou `membre` (`types/user.ts`, valeurs de `RoleName` du back). Toutes les gardes
  passent à `bureau` : `RequireRole` des membres (liste, fiche, ajout, import), des présences et des « Réglages des
  messes », entrée « Membres » de `nav-items.ts`, `RoleGuard` de la saisie des présences et du lien « Réglages », choix de
  l'animation d'une messe (`MassAnimators`). Libellés : badge « Bureau » (`ROLE_OPTIONS`, tokens `role-bureau`, les couleurs
  de l'ancienne Secrétaire), carte de la barre latérale « Bureau · Alto », compteur « 1 admin · 3 au bureau · 53 membres »,
  toast « {Nom} : Bureau. », écran d'attente et aide de la voix réservée (« le bureau ou un administrateur »). Les sections
  plus anciennes de ce fichier disent parfois « secrétaire » : c'est le rôle Bureau depuis KAN-113.
- **Adresses** : `paths.member` vaut `/members/:uuid` et `paths.memberEdit` `/members/:uuid/edit` (`getMemberPath(uuid)`,
  `getMemberEditPath(uuid)`). `parseUuid` (`lib/uuid.ts`, repris par `parseMassUuid` des messes) rend l'UUID en minuscules,
  ou `null` : une adresse qui n'est pas un UUID, ancien numéro (`/members/28`) compris, affiche « Membre introuvable » sans
  appel au back ; un UUID inconnu reçoit le 404 du back, même écran. `uuid` dans `User`, `MemberListItem` et `UserRoleItem` ;
  fonctions d'API (`getMember`, `updateMember`, `assignMemberVoice`, `validateMember`, `assignUserRole`), hooks,
  `memberKeys.detail(uuid)` et variables des mutations par UUID. Après l'ajout d'un membre, la fiche s'ouvre à son UUID.
- Restent des numéros (décision du cadrage) : `id` des comptes dans les corps de requête (animateurs d'une messe,
  présences) ; `/members/import/:id` est l'identifiant de l'import, pas d'un compte.
- **Déploiement** : PR du back puis PR du front, fusionnées l'une après l'autre. Entre les deux déploiements, le front
  d'avant KAN-113 ne connaît pas `bureau` (un compte du bureau n'y voit que les écrans d'un membre) et ses liens par numéro
  mènent à « Membre introuvable » : quelques minutes, réglées par un rechargement une fois le front déployé.
- **Vérifié contre le vrai back** (branches `feature/kan-113-bureau-uuid`, base de dev migrée ; comptes bureau et admin par
  jetons de test, supprimés ensuite) à 1440 px en clair et à 390 px en sombre :
  - bureau : liste des membres (liens par UUID, en web et en mobile), carte « Bureau · Alto », fiche par UUID, validation
    d'un compte en attente (`POST /api/members/{uuid}/validate` 200, « Compte validé. », compte remis en attente en base),
    voix changée puis rendue (`PUT /api/members/{uuid}/voice` 200 ; la voix précise B1, effacée par le changement de
    groupe, remise en base), « Modifier » (formulaire pré-rempli) puis « Annuler » (retour à la fiche par UUID),
    `/members/28` (« Membre introuvable », aucun appel), UUID inconnu (404 du back, même écran) ; pas de « Gestion des
    rôles », `/members/roles` renvoie au répertoire ; « Saisir les présences » et l'écran « Présences », « Réglages » et
    « Réglages des messes », « Choisir l'animation de la messe » ;
  - admin : « Gestion des rôles » (« 1 admin · 3 au bureau · 53 membres », rôle Bureau donné puis repris,
    `PUT /api/users/{uuid}/role` 200, toasts « Paul Aaa : Bureau. » et « Paul Aaa : Membre. », compteur suivi), badge
    « Bureau » en sombre, fiche « Rôle : Bureau » avec « Changer » et la feuille « Attribuer le rôle » (fermée sans rien
    changer) ;
  - `npm run lint`, `npm run build`.

  **Non vérifié** : la préprod (après la fusion), un ajout de membre et un import Excel réels après le passage aux UUID
  (seule l'adresse de la fiche ouverte après l'ajout change).

## Commissions et droits (KAN-114, lot 7)

Décisions du cadrage du lot 7 (4 décembre 2026) : **huit droits d'accès**, neuf depuis « Documentation » ; les droits d'un compte sont **ceux de son rôle
plus ceux de ses commissions** ; **l'admin les a tous, toujours**. Le front masque, le back refuse. Aucune maquette : écrans
faits d'après le besoin, sur le modèle de « Gestion des rôles » et de « Livrets ».

- **Back** : `GET /api/me` porte `rights` (noms des droits dans l'ordre de `PermissionName`, tous pour l'admin, `[]` sans
  rôle). Admin seul (403 sinon) : `GET /api/commissions` (`{id, name, rights, members}`), `POST`, `PUT` et
  `DELETE /api/commissions/{id}`, `PUT /api/commissions/{id}/members` (`member_ids`, liste complète),
  `PUT /api/commissions/{id}/rights` (`rights`, liste complète), `GET /api/roles` (`[{name, rights, editable}]`) et
  `PUT /api/roles/{role}/rights` (`bureau` ou `membre`). La fiche d'un membre porte `commissions` (`[{id, name}]`, par nom).
  La liste des membres n'envoie `phone` et `contact_mail` qu'avec « gérer les membres » : elle sert aussi au choix des
  animateurs (« régler les messes »), d'où ces champs optionnels dans `MemberListItem`.
- **Types** : `Right` (`types/user.ts`, valeurs de `PermissionName`), `rights?` et `commissions?` (`UserCommission`) dans
  `User` ; `Commission`, `CommissionMember`, `RoleRights`, `RightsHolder`, `SetRightsVariables` et `PickedMember` dans
  `features/members/types.ts` ; `can.manage_scores` dans `SongDetail`.
- **Ce que chaque droit ouvre** (libellés et phrases de `RIGHT_OPTIONS`, `lib/rights.ts`) :

  | Droit | À l'écran |
  |---|---|
  | Gérer le répertoire (`manage_songs`) | « + Ajouter », « Catégories », « Livrets » et « Messes chantées » du répertoire et leurs écrans ; crayon et « Modifier » de la fiche (`can.update`), formulaire d'un chant |
  | Déposer des partitions (`upload_scores`) | bloc « Partitions » du formulaire ; sans « gérer le répertoire », bouton « Partitions » de la fiche (`can.manage_scores`) vers « Partitions du chant » ; partitions masquées visibles |
  | Modifier les messes (`edit_masses`) | « Nouvelle messe », « Modifier » et « Dupliquer » de la liste, « Modifier » du programme, écran de modification (aperçu, PPTX, statut) |
  | Régler les messes (`configure_masses`) | « Réglages des messes » ; « Choisir » ou « Modifier » l'animation, sur le programme comme dans la modification |
  | Gérer les membres (`manage_members`) | onglet « Membres » et ses écrans (liste, fiche, ajout, import, export ; « Externes » depuis KAN-115) |
  | Gérer les événements (`manage_events`) | « Nouvel événement » et « Réglages » de « Répétitions et événements » (KAN-117, KAN-118) ; « Modifier », « Annuler l'événement » ou « Rétablir l'événement », « Supprimer » de la fiche ; « Réglages des événements » (types, lieux) ; « Voir les inscrits » de tout événement (KAN-119 ; le responsable voit ceux du sien) ; « Historique des modifications » de la fiche de tout événement (KAN-123 ; le responsable voit celui du sien) |
  | Saisir les présences (`record_attendances`) | onglet « À saisir » de la liste des événements, « Saisir les présences » ou « Corriger les présences » de la fiche (`can.record_attendances`), saisie d'un événement |
  | Suivre les cotisations (`track_dues`) | « Suivi des cotisations » du bloc « Cotisation » de la fiche, tableau des cotisations d'un événement (`/events/:uuid/dues`) : enregistrer et annuler les paiements (KAN-120) ; lignes des paiements dans l'historique des modifications d'un événement (KAN-123) |
  | Gérer la documentation (`manage_documents`) | « Catégories », « Importer un PDF » et « Nouveau document » de la documentation, bloc « Gérer le document », éditeur, brouillons ; « Ajouter un document » sur la fiche d'un événement. Donné à aucun rôle au départ |

  Restent à l'admin seul (`RequireRole`, `RoleGuard`) : « Gestion des rôles », « Commissions et droits » et « Changer » le
  rôle sur la fiche d'un membre.
- **Partitions du chant** (`/songs/:id/scores`, `paths.songScores`, `getSongScoresPath`, `SongScoresPage`, droit « déposer
  des partitions ») : titre du chant, retour à la fiche, et le bloc du formulaire (`SongScoresField` en `standalone` : titre
  de niveau 2, sans « (facultatif) » ni mention de « Enregistrer le chant »). La fiche montre le crayon à qui gère le
  répertoire (le formulaire a déjà les partitions), sinon « Partitions » (icône seule dans la barre mobile).
- **Écran « Commissions et droits »** (`/members/commissions`, `paths.memberCommissions`, `CommissionsPage`, admin ;
  bouton `MemberCommissionsLink` à côté de « Gestion des rôles » dans l'en-tête de la liste des membres) :
  - « Commissions » : une carte par commission (`CommissionCard` : nom, « 2 membres », leurs noms, droits, boutons
    « Membres », « Renommer », « Supprimer ») et « Nouvelle commission ». Fenêtres `CommissionFormDialog` (nom obligatoire,
    50 caractères au plus, `commissionSchema` ; l'unicité sans casse ni accents revient du back en 422 sous le champ),
    `CommissionMembersDialog` (`MembersPicker`) et `DeleteCommissionDialog` (« 2 membres perdront ses droits ; ceux de leur
    rôle restent. »). Pendant un envoi, une fenêtre ne se ferme pas. Notifications posées par les hooks.
  - « Droits » : dès `lg`, un tableau (`RightsTable`) d'une ligne par droit (libellé et phrase) et d'une colonne par
    titulaire : Admin (coches fixes), Bureau, Membre, puis chaque commission par nom ; il défile dans sa carte s'il y a
    beaucoup de commissions. Sous `lg`, une carte par droit avec une pastille à cocher par titulaire (`RightsList`, sans
    l'admin, que la phrase d'en-tête rappelle). Chaque case s'enregistre aussitôt (`useToggleRight`, `useSetRights`, même
    motif que les préférences de KAN-103) : mise à jour optimiste, envois l'un après l'autre (`scope`), liste complète
    calculée sur la dernière demandée, seul le dernier envoi en cours relit les droits du serveur, une seule notification
    d'échec à la fois.
  - Chargement ; échec du premier chargement : « Impossible de charger les commissions et les droits. » avec « Réessayer »,
    ou, pour un 403, « Seul un admin peut régler les commissions et les droits. » ; un rechargement en échec garde l'écran
    (`isLoadingError`).
  - Commissions et droits des rôles sous `rightsKeys` (`keys.ts`) ; une écriture sur les commissions recharge aussi les
    fiches des membres (`memberKeys.all`).
- **Fiche d'un membre** : ligne « Commissions » sous le rôle (noms joints, « - » sans commission).
- **`MembersPicker`** (`features/members`, exporté) : choix de membres dans une fenêtre, partagé par les animateurs d'une
  messe (KAN-26) et les membres d'une commission (il remplace le choix propre aux animateurs) : membres cochés en tête,
  recherche, cases à cocher, pagination, « Enregistrer » envoie la liste complète.
- **`useReturnFocus`** (`hooks/`) : Radix ne rend le focus qu'à un `DialogTrigger`, et une fenêtre ouverte par un état le
  laissait sur `body` à sa fermeture. Le hook retient le bouton cliqué (`remember(event.currentTarget)`, et non
  `document.activeElement`, que Safari ne pose pas au clic) et le rend par `onCloseAutoFocus`, sans défilement ; si ce
  bouton a disparu (commission supprimée), il rend le focus à l'élément de repli (« Nouvelle commission »). Il sert aux trois
  fenêtres des commissions et à celle des animateurs. **Pas encore repris** : les fenêtres de « Catégories », « Livrets »
  et « Messes chantées » perdent toujours le focus à leur fermeture (défaut antérieur à KAN-114).
- **Droits du compte connecté** : lus dans `me` (`useCurrentUser`, `staleTime` de 5 minutes). Un compte dont les droits
  changent les voit au prochain rechargement de `me` (au premier écran ouvert après 5 minutes, ou au rechargement de la
  page) ; d'ici là, le back décide, et l'écran affiche son refus.
- **Limites connues** (à reprendre avec le lot 8) :
  - sans « modifier les messes », aucun écran ne montre l'aperçu, le PPTX ni le statut d'une messe : le programme se lit ;
  - ~~« gérer les événements » sans « saisir les présences » ne donne aucun écran~~ : réglé par KAN-118 (« Nouvel
    événement » et les actions de la fiche sont dans « Répétitions et événements », ouvert à tous) ;
  - ~~« suivre les cotisations » n'a pas d'écran~~ : réglé par KAN-120 (tableau des cotisations d'un événement, ouvert
    depuis sa fiche).
- **Revue de la PR** : l'ancienne adresse d'un programme (`/masses/:uuid/program`, `MassProgramRedirectPage`) mène à
  l'aperçu de la modification avec « modifier les messes », sinon à la lecture du programme (la garde de la modification
  renverrait au répertoire) ; le partage d'un brouillon (info-bulle, description pour les lecteurs d'écran, notification)
  ne demande de le marquer comme prêt qu'à qui peut modifier les messes ; « Présences » sans événement ne renvoie à
  « Nouvel événement » qu'avec « gérer les événements » ; la clé des envois de droits est dans `keys.ts`
  (`rightsKeys.set()`).
- Les sections plus anciennes de ce fichier décrivent les accès par rôle (« admin », « bureau et admin », `RequireRole`,
  `RoleGuard`) : depuis KAN-114, chaque accès passe par le droit correspondant, et les droits de départ (Membre : modifier
  les messes ; Bureau : tout sauf le répertoire et les partitions) reproduisent ces accès : tant que l'admin ne change rien,
  chaque compte voit les mêmes écrans qu'avant.
- **Vérifié contre le vrai back** (branches `feature/kan-114-commissions-droits`, base de dev ; comptes admin, bureau et
  membre par jetons de test, supprimés ensuite ; commission d'essai supprimée et droits de départ rétablis) :
  - admin à 1440 px en sombre : commission ajoutée, nom en double refusé sous le champ (422), renommage, membres choisis,
    droits cochés et décochés (cases et notifications), focus rendu au bouton qui a ouvert chaque fenêtre ; à 390 px en
    sombre : cartes et pastilles des droits ; à 1440 px en clair : tableau, suppression confirmée (« Commission
    supprimée. », focus sur « Nouvelle commission », tableau revenu à trois colonnes) ;
  - membre à 390 px en sombre, avec « déposer des partitions » par la commission et le Membre privé un temps de « modifier
    les messes » : ni onglet « Membres » ni boutons du répertoire ; « Partitions » de la fiche et « Partitions du chant »
    (envoi réel d'un PDF, masquage, retrait) ; messes sans « Nouvelle messe », « Dupliquer » ni « Modifier » ;
    `/masses/:uuid/edit` et `/members/commissions` renvoient au répertoire. Avec « saisir les présences » par la
    commission : entrée « Saisir les présences », écran « Présences » sans « Nouvel événement », saisie d'un événement
    ouverte (rien enregistré) ;
  - bureau à 390 px en sombre : ni « Gestion des rôles » ni « Commissions et droits » ; fiche avec « Commissions » ;
    programme d'une messe avec « Animation : à choisir », « Choisir » et sa fenêtre (focus rendu), « Modifier » ;
    « Présences » avec « Nouvel événement » ;
  - après la revue, membre à 390 px en sombre : sans « modifier les messes », `/masses/:uuid/program` d'un brouillon ouvre
    sa lecture, et « Partager le programme » dit « Son lien se partagera une fois le programme marqué comme prêt. » (même
    texte dans l'info-bulle et la description) ; avec le droit, la même adresse ouvre l'aperçu de la modification ;
  - `npm run lint`, `npm run build`.

  **Non vérifié** : la préprod (après la fusion), un lecteur d'écran réel, un vrai téléphone.

## Pupitres et types de voix (KAN-116, lot 7)

Décisions du cadrage du lot 7 (4 décembre 2026) : à l'écran, **« pupitre »** remplace « voix » pour S, A, T, B ; la fiche
d'un membre peut porter, dans son pupitre, un **type de voix**, choisi dans une liste propre à chaque pupitre, que l'admin
complète et corrige. Listes de départ (posées par le back) : Soprano et Ténor, Léger, Lyrique, Dramatique ; Alto,
Mezzo-soprano, Alto, Contralto ; Basse, Baryton, Basse chantante, Basse profonde ; les anciennes voix précises (S1, A2…)
qu'une fiche porte restent des types. Le type est saisi par qui gère les membres, jamais par le membre lui-même. Aucune
maquette : écran des listes fait d'après le besoin, sur le modèle de « Commissions et droits ».

- **Back** :
  - `GET /api/voice-types` (droit « gérer les membres ») : les quatre pupitres dans l'ordre S, A, T, B,
    `{voice_group, types: [{id, name, members_count}]}`, les types dans l'ordre de la liste ;
  - `POST /api/voice-types` (`{voice_group, name}`), `PUT /api/voice-types/{id}` (`{name}`) et
    `DELETE /api/voice-types/{id}` : admin seul (403 sinon) ; nom de 50 caractères au plus, unique dans son pupitre sans
    casse ni accents (422 « Ce type de voix existe déjà dans ce pupitre. ») ;
  - `PUT /api/members/{uuid}/voice` reçoit `type` (nom du type, `null` pour le retirer ; sans la clé, le type reste si le
    pupitre ne change pas) ; `PUT /api/members/{uuid}` et `POST /api/members` portent le type dans `voice` ;
    `PUT /api/me/profile` l'ignore ;
  - réponses inchangées : `voice_group` (pupitre) et `voice` (type, ou `null`) dans la fiche et la liste.
- **Code** : les noms restent (`Voice`, `voice_group`, `voice`, `VoicePicker`, `VoiceBadge`, `lib/voices.ts`), seuls les
  textes changent, comme pour le vocabulaire du répertoire (KAN-94). Types `VoiceType`, `VoiceGroupTypes`,
  `VoiceTypeInput`, `SaveVoiceTypeVariables` (`features/members/types.ts`) ; API `get-voice-types.ts`,
  `create-voice-type.ts`, `update-voice-type.ts`, `delete-voice-type.ts` ; hooks `useVoiceTypes`
  (`memberKeys.voiceTypes()`, sous `memberKeys.all` : une écriture sur une fiche recharge les effectifs),
  `useSaveVoiceType` et `useDeleteVoiceType` (ils invalident `memberKeys.all` : fiches et liste suivent un renommage ou
  une suppression).
- **Écran « Types de voix »** (`/members/voice-types`, `paths.memberVoiceTypes`, `VoiceTypesPage`, `RequireRole` admin ;
  bouton `MemberVoiceTypesLink` après « Commissions et droits » dans l'en-tête de la liste des membres) :
  - une carte par pupitre, sur deux colonnes dès `lg` (`VoiceGroupTypesCard` : pastille, nom, « 5 types » ; chaque type
    avec « 6 membres », « Renommer » et « Supprimer », icône seule sous `sm` ; puis « Ajouter un type ») ;
  - fenêtre `VoiceTypeFormDialog` (« Nouveau type de voix » ou « Renommer le type de voix », nom seul,
    `voiceTypeSchema`) : le doublon revient du back en 422 sous le champ ; 404 et 403 en notification, fenêtre fermée ;
  - fenêtre `DeleteVoiceTypeDialog` (« Supprimer « Léger » ? Pupitre Soprano. 2 membres le perdront ; leur pupitre
    reste. ») ;
  - pendant un envoi, une fenêtre ne se ferme pas ; le focus revient au bouton qui l'a ouverte (`useReturnFocus`), ou,
    après une suppression, à « Ajouter un type » de la carte ;
  - chargement ; échec avec « Réessayer », ou, pour un 403, « Vous n'avez pas le droit de voir les types de voix. ».
- **Fiche d'un membre** : carte Identité, ligne « Pupitre » (avec « Changer ») puis ligne « Type de voix » (« - » sans
  type). La feuille « Attribuer le pupitre » (`ChangeVoiceDialog`) ajoute « Type de voix (facultatif) »
  (`VoiceTypeSelect`) : « Non précisé » puis les types du pupitre choisi ; changer de pupitre remet le type à « Non
  précisé ». Envoi `{ voice, type }` ; rien de changé : fermeture sans requête. Notifications « Pupitre modifié. » ou
  « Type de voix modifié. ».
- **Formulaire de la fiche** (modification et ajout) : carte Chorale, « Type de voix (facultatif) » sous le pupitre
  (`Controller` de `voice`), remis à « Non précisé » quand le pupitre change (`useWatch` du pupitre) ; `voice` part
  toujours dans le corps, `null` sans type.
- **`VoiceTypeSelect`** (`features/members/components/`) : liste native ; sans pupitre, « Choisissez d'abord le
  pupitre » (désactivée) ; pendant le chargement, « Chargement… » ; échec : message et « Réessayer ». Un type que la
  liste rechargée ne contient plus (retiré par l'admin pendant la saisie) est retiré du choix, avec la phrase « Le type de
  voix « X » vient d'être retiré de la liste : choisissez-en un autre ou laissez « Non précisé ». » : sinon le back
  refuserait l'enregistrement (422).
- **Liste des membres** : colonne « Pupitre » du tableau et lignes mobiles : badge, puis le type en gris (16 px). Dans le
  tableau, badge et type restent sur une ligne (la colonne s'élargit) ; filtre « Filtrer par pupitre » pour les lecteurs
  d'écran.
- **« Modifier ma fiche »** (`ProfileForm` de `auth`) : n'envoie plus `voice` (voir « Comptes « en attente » ») ; aide
  du pupitre réservé : « Votre pupitre ne peut être modifié que par le bureau ou un administrateur. ».
- **Textes renommés** : légende « Pupitre » de `VoicePicker`, « Choisissez le pupitre » (schémas), saisie des présences
  (« Pupitre non renseigné »), import (« Pupitre (S, A, T ou B) », colonne « Pupitre »), export (« pupitre Ténor »,
  « tous les pupitres »), droits (« pupitres »). `getMembersCountLabel` (« 2 membres ») passe de `rights.ts` à `utils.ts`
  des membres : commissions et types de voix s'en servent.
- **Hors ticket**, relevé pendant la vérification :
  - carte Contacts d'une fiche : la valeur se coupe n'importe où (`wrap-anywhere` au lieu de `break-words`). Un email de
    40 caractères élargissait toute la fiche à 390 px (14 px de défilement horizontal), défaut antérieur à KAN-116 ;
  - liste des membres : le badge « En attente » ne se coupe plus sur deux lignes, et les boutons de l'en-tête passent à la
    ligne dès `sm` (les six de l'admin débordaient de 47 px dans la marge à 1440 px).
- **Vérifié contre le vrai back** (branches `feature/kan-116-pupitres-types-de-voix`, base de dev migrée ; comptes admin
  et bureau par jetons de test, supprimés ensuite ; type d'essai supprimé, types d'origine rendus aux deux fiches
  touchées) :
  - admin à 1440 px en sombre :
    - liste : bouton « Types de voix », colonne « Pupitre » avec les types ;
    - « Types de voix » : « lyrique » refusé sous le champ (422, focus), ajout (« Type de voix ajouté. », focus rendu),
      renommage, suppression d'un type porté par deux fiches (« 2 membres le perdront ; leur pupitre reste. », focus sur
      « Ajouter un type ») ;
    - fiche : « Pupitre » et « Type de voix » ; feuille « Attribuer le pupitre » (type changé, `PUT …/voice` 200, « Type
      de voix modifié. » ; Alto choisi : type remis à « Non précisé » et types d'Alto proposés) ;
    - formulaire : type remis à zéro au changement de pupitre, PUT 200 avec `voice` ; type supprimé dans un autre onglet
      pendant la saisie : choix vidé et phrase affichée, enregistrement réussi avec un autre type ;
    - « Modifier ma fiche » : PUT sans `voice` ;
  - admin à 390 px en sombre : « Types de voix » (boutons à icône de 46 × 44 px, feuille du bas, focus rendu), fiche et
    feuille « Attribuer le pupitre » ;
  - bureau à 390 px en clair : liste sans « Types de voix », types dans les lignes ; `/members/voice-types` renvoie au
    répertoire ; feuille « Attribuer le pupitre » avec les types ; « Modifier ma fiche » : pupitre en lecture seule avec
    la nouvelle aide. À 1440 px en clair : en-tête et tableau ;
  - « Types de voix » à 1440 px en clair (thème changé dans la page seulement) ;
  - `npm run lint`, `npm run build`.

  **Non vérifié** : la préprod (après la fusion), un ajout de membre réel avec un type, l'export et l'import (textes du
  back, vérifiés côté back), un lecteur d'écran réel, un vrai téléphone.

## Externes (KAN-115, lot 7)

Décisions du cadrage du lot 7 (4 décembre 2026) : un **externe** est une personne de l'entourage de la chorale qui n'en est
pas membre (famille d'un membre, invité, musicien), **sans compte, ni mot de passe, ni pupitre**. Nom et type (Famille,
Invité, Musicien) obligatoires ; prénom, membre de rattachement et téléphone facultatifs ; pas d'adresse mail. Gérés par qui
gère les membres ; listés dans l'onglet Membres et sur la fiche du membre de rattachement ; choisis dans les inscriptions et
les présences au lot 8. Aucune maquette : écran fait d'après le besoin, sur le modèle de la liste des membres et de « Types
de voix ».

- **Back** (droit « gérer les membres » pour les quatre routes, 403 sinon) :
  - `GET /api/externals?search=&type=&page=` : 20 par page, par nom puis prénom (sans casse ni accents) ; recherche de tous
    les mots dans le nom et le prénom ; filtre `type` (`family`, `guest`, `musician`) ; `meta.externals_count` (tous les
    externes) et `meta.type_counts` (`[{type, count}]`, sans tenir compte de la recherche ni du filtre) ;
  - `POST /api/externals` (201), `PUT /api/externals/{id}` (fiche complète : un champ facultatif vide est effacé) et
    `DELETE /api/externals/{id}` (204). Corps : `last_name`, `first_name`, `type`, `member_id` (identifiant du compte, comme
    les membres d'une commission), `phone`. Un membre de rattachement qui ne fait pas (ou plus) partie de la chorale donne
    une 422 sur `member_id` ;
  - la fiche d'un membre (`GET /api/members/{uuid}`) porte `externals` (`[{id, last_name, first_name, type, phone}]`, par
    nom).
- **Code** :
  - types `ExternalType` et `UserExternal` (`types/user.ts`, `externals?` dans `User`), `External`, `ExternalsPage`,
    `ExternalsQuery`, `ExternalInput` et `SaveExternalVariables` (`features/members/types.ts`) ;
  - API `get-externals.ts`, `create-external.ts`, `update-external.ts` et `delete-external.ts` ;
  - hooks `useExternals` (`memberKeys.externals(params)`, sous `memberKeys.all`), `useExternalsFilters` (même motif que
    `useMembersFilters` : page remise à 1 pendant le rendu à chaque changement de recherche ou de type), `useSaveExternal`
    et `useDeleteExternal` (ils invalident `memberKeys.all` : la liste et la fiche du membre de rattachement suivent) ;
  - `externals.ts` (libellés des types, compteur, valeurs de départ et corps de l'envoi) et `externalSchema` (`schemas.ts`).
- **Entrée** : bouton « Externes » (`MemberExternalsLink`) après « Exporter » dans l'en-tête de la liste des membres, pour
  tous ceux qui voient cette liste (pleine largeur sous `sm`).
- **Écran « Externes »** (`/members/externals`, `paths.memberExternals`, `ExternalsPage`, sous `RequireRight` « gérer les
  membres ») :
  - retour « Membres », titre, compteur (« 5 externes », `getExternalsCountLabel`), « Ajouter un externe » et une phrase
    d'explication ;
  - recherche « Rechercher un nom » et pastilles « Tous · Famille · 2 · Invités · 2 · Musiciens · 1 » (`ExternalTypeFilter`,
    avec `FilterChip`, remontée dans `components/common/` depuis le filtre de pupitre de la liste des membres) ;
  - deux mises en page, une seule montée (`useMediaQuery`) : lignes sous `lg` (nom, « Type · téléphone », « Rattaché à »
    avec un lien vers la fiche du membre, boutons à icône seule), tableau dès `lg` (Nom, Type, Rattaché à, Téléphone,
    « Modifier » et « Supprimer ») ;
  - pagination `ListPagination`, page ramenée à la dernière (`usePageInRange`) ; chargement ; liste vide (message différent
    pendant une recherche ou un filtre) ; erreur avec « Réessayer », ou, pour un 403, « Vous n'avez pas le droit de voir les
    externes. ».
- **Fenêtre « Nouvel externe » ou « Modifier l'externe »** (`ExternalFormDialog`, `SheetDialogContent`) :
  - Nom, Prénom (facultatif), Type (`SegmentedControl`), Membre de rattachement (facultatif, `ExternalMemberField` :
    « Choisir un membre », puis le nom avec « Changer » et « Retirer ») et Téléphone (facultatif, `PhoneField`, E.164) ;
  - le membre se choisit **dans la même fenêtre**, à la place du formulaire (`MemberChooser`, exporté depuis KAN-117 pour le responsable d'un événement : liste des membres,
    recherche, pagination, membre actuel coché ; toucher un membre le choisit). « Retour » ou Échap ramènent au formulaire
    sans rien changer, et le focus revient au bouton du membre. Le formulaire est masqué, et non démonté, pendant le choix :
    la saisie reste. Le focus va à la recherche dès `lg`, au groupe lui-même sur un téléphone (le clavier couvrirait la
    liste) ;
  - 422 posées sous les champs (`member_id` sous le membre de rattachement) ; 404 (« Cet externe n'existe plus. ») et 403 en
    notification, fenêtre fermée ; pendant l'envoi, la fenêtre ne se ferme pas ; notifications « Externe ajouté. » et
    « Externe modifié. ».
- **Suppression** (`DeleteExternalDialog`) : « Supprimer Nirina Rabe ? Il quittera la liste des externes et la fiche de Feno
  Andriamihaja. » (sans membre : « Il quittera la liste des externes. »), puis « Externe supprimé. ».
- **Focus** : rendu au bouton qui a ouvert chaque fenêtre (`useReturnFocus`), ou à « Ajouter un externe » après une
  suppression.
- **Fiche d'un membre** : carte « Externes rattachés » (`MemberExternalsCard`) après la carte Chorale : nom, type et
  téléphone de chacun, ou « Aucun externe rattaché. ». Sans `externals` dans la réponse, la carte n'est pas affichée. Les
  externes se gèrent dans « Externes ».
- **Hors ticket** : `SearchField` prend `inDialog` (champ bordé, comme les champs des formulaires) dans les trois fenêtres
  qui ont une recherche : choix du membre de rattachement, `MembersPicker` (membres d'une commission, animateurs d'une
  messe) et choix d'un chant. En sombre, le fond gris des pages (`muted`) a la couleur des fenêtres (`popover`) : sous `lg`,
  le champ y était invisible (constaté à 390 px).
- **Navigateur intégré** : panneau masqué, une fenêtre fermée reste à l'écran, `data-state="closed"`, jusqu'à la prochaine
  image rendue (Radix attend la fin de l'animation de sortie, qui n'est pas signalée sans rendu). Ce n'est pas un défaut de
  l'écran : panneau affiché, un seul Échap la ferme. Vérifier les fermetures panneau affiché, ou avec une capture d'écran
  entre deux étapes.
- **Vérifié contre le vrai back** (branches `feature/kan-115-externes`, base de dev migrée ; comptes admin et bureau par
  jetons de test, supprimés ensuite ; externes d'essai supprimés) :
  - admin à 1440 px en sombre : ajout (validation côté client sans requête, « Externe ajouté. »), choix du membre (recherche
    sans accent, membre actuel marqué, Échap et « Retour » ramènent au formulaire, puis un Échap ferme la fenêtre), vrai 422
    sur `member_id` (corps modifié dans la page : message sous le membre de rattachement), « Retirer », modification,
    suppression avec et sans membre, recherche sans accent, filtre par type, carte de la fiche, focus rendu ; le clair à
    1440 px n'a été vu qu'en partie (thème changé dans la page) ;
  - admin à 390 px en sombre : lignes sans défilement horizontal (boutons de 46 × 44 px), feuille du formulaire qui défile,
    choix du membre (focus sur le groupe, liste qui défile dans la feuille), Échap depuis le choix puis depuis le formulaire
    (focus rendu à « Ajouter un externe »), suppression avec membre (texte, Échap, focus rendu), fiche avec « Externes
    rattachés » et fiche avec « Aucun externe rattaché. » ;
  - admin à 390 px en clair : liste, feuille de modification, choix du membre (membre actuel coché), fiche du membre ;
  - bureau à 390 px en clair : liste des membres avec « Externes » et sans les boutons de l'admin, écran « Externes », ajout
    puis suppression d'un externe d'essai (notifications, focus rendu) ;
  - recherche bordée à 390 px en sombre dans le choix du membre, « Animation de la messe » et « Choisir un chant » ;
  - `npm run lint`, `npm run build`.

  **Non vérifié** : la préprod (après la fusion), le 403 à l'écran (couvert par les tests du back), un lecteur d'écran réel,
  un vrai téléphone (clavier virtuel), le choix des externes dans les inscriptions et les présences (lot 8).

## Mot de passe oublié (KAN-85, lot 7)

Décisions du cadrage du lot 7 (4 décembre 2026) : lien par mail valable 60 minutes, même réponse que l'adresse ait un compte
ou non, nouveau mot de passe avec les règles de l'inscription, compte en attente autorisé. Aucune maquette des deux écrans :
faits d'après le besoin et la charte (titres en Cormorant Garamond, Bleu CFF, zones tactiles de 44 px, filigrane, mode
sombre), sur le modèle de la connexion et de l'écran d'attente. Seul le lien « Mot de passe oublié ? » est maquetté.

- **Back** (section « Mot de passe oublié » de `kantica-back/CLAUDE.md`) :
  - `POST /api/password/forgot` (`{ mail }`, 5 appels par minute) : 200 et `message`, que l'adresse ait un compte ou non ;
    422 pour une adresse mal formée ; 429 au-delà de la limite ;
  - `POST /api/password/reset` (`{ mail, token, password, password_confirmation }`, 10 appels par minute) : 200 et
    `message` (« Votre mot de passe a été modifié. Vous pouvez vous connecter. »), toutes les sessions du compte fermées ;
    422 sur `password` (règles de l'inscription : le lien reste valable) ou sur `token` (« Ce lien de réinitialisation
    n'est plus valable : demandez-en un nouveau. » : jeton faux, expiré ou déjà servi, adresse sans compte) ;
  - le mail mène à `{KANTICA_FRONT_URL}/reset-password?token=…&mail=…` (`ResetPasswordNotification`).
- **Code** : `paths.forgotPassword` et `paths.resetPassword` ; `forgotPasswordSchema` (adresse nettoyée comme à la
  connexion) et `resetPasswordSchema`, qui partage avec `registerSchema` les champs du mot de passe (`newPasswordFields`)
  et le contrôle de la confirmation ; API `forgot-password.ts` et `reset-password.ts` ; hooks `useForgotPassword` et
  `useResetPassword` (`networkMode: 'always'`) ; `readStateMail` (`features/auth/utils.ts`) et `isTooManyRequestsError`
  (`features/auth/utils.ts`, puis `lib/api-errors.ts` depuis KAN-127) ;
  composants `ForgotPasswordForm`, `ResetPasswordForm`, `PasswordHint` (indicateur « Au moins 8 caractères », sorti de
  l'inscription), `AuthBackLink` (flèche de retour, mobile seulement) et `AuthMessage` (pastille, titre qui prend le focus,
  texte, actions ; mise en page de l'écran d'attente).
- **Routes sans guard** (`AuthLayout`, hors `RequireGuest`) : le lien du mail peut s'ouvrir sur un appareil où quelqu'un
  est connecté, et « Demander un nouveau lien » doit y mener au formulaire, pas à l'accueil.
- **Adresse transmise** par l'état de la navigation (`state={{ mail }}`), jamais dans l'adresse de la page (elle finirait
  dans l'historique) : connexion → « Mot de passe oublié ? » → confirmation → « Retour à la connexion », et « Nouveau mot de
  passe » → connexion. Chaque écran la reprend avec `readStateMail(location.state)`.
- **`/forgot-password`** (« Mot de passe oublié ») : flèche de retour (mobile), titre, phrase d'explication, champ
  « Adresse email », « Envoyer le lien », puis « Vous vous en souvenez ? Se connecter ». 422 sous le champ ; 429 :
  « Trop de demandes en peu de temps : réessayez dans une minute. » ; autre erreur : toast « Envoi impossible. Réessayez dans
  un instant. ». Une fois envoyé, à la place du formulaire : « Vérifiez vos mails » (icône `MailCheck`), « Si un compte
  existe pour <adresse>, un lien pour choisir un nouveau mot de passe vient d'y être envoyé. », conseil sur les courriers
  indésirables, « Retour à la connexion » et « Saisir une autre adresse » (formulaire rempli, focus sur le champ).
- **`/reset-password?token=…&mail=…`** (« Nouveau mot de passe ») : « Choisissez le nouveau mot de passe du compte
  <adresse>. », « Nouveau mot de passe » (avec `PasswordHint`), « Confirmer le mot de passe », « Enregistrer le mot de
  passe », lien « Retour à la connexion ». Un champ `username` caché porte l'adresse, pour que le gestionnaire de mots de
  passe du navigateur range le nouveau sous ce compte. Erreurs : 422 sur `password` sous les champs
  (`applyShownServerErrors`) ; 422 sur `token` ou `mail` : écran « Lien non valable » ; 429 : « Trop d'essais en peu de
  temps : réessayez dans une minute. » ; autre erreur : toast « Enregistrement impossible. Réessayez dans un instant. ».
- **Lien non valable** (icône `Link2Off`) : lien sans jeton ou sans adresse (« Il manque une partie du lien : ouvrez-le tel
  qu'il figure dans le mail, ou demandez-en un nouveau. ») ou refusé par le back (son message), puis « Un lien ne sert
  qu'une fois, pendant une durée limitée. », « Demander un nouveau lien » et « Retour à la connexion ».
- **Après l'enregistrement** : `useResetPassword` ferme aussi la session ouverte sur l'appareil, même celle d'un autre
  compte (`POST /auth/logout` si un jeton est rangé, puis jeton oublié, `me` à `null` et autres requêtes retirées, comme
  `useLogout`) ; toast du message du back et retour à `/login` (`replace`), adresse remplie.
- **Vérifié contre le vrai back** (back `develop` à `cf8781f`, KAN-85 fusionné ; compte d'essai et ses jetons supprimés
  ensuite) :
  - 390 px en sombre : demande et confirmation, formulaire du nouveau mot de passe ;
  - 390 px en clair : formulaire du nouveau mot de passe, mot de passe refusé par le back (422 sous le champ), lien
    incomplet, 429 ;
  - lien refusé par le back (jeton faux, adresse sans compte ; panneau de 472 px en sombre) : « Lien non valable » avec le
    message du back, focus sur le titre, puis « Demander un nouveau lien » avec l'adresse remplie ;
  - 1440 px en clair : demande, nouveau mot de passe ; 1440 px en sombre : nouveau mot de passe, confirmation, lien
    incomplet ;
  - enregistrement réussi : retour à `/login` avec l'adresse remplie et le toast du back, sans jeton ;
  - appareil où le compte est connecté : enregistrement réussi, session fermée (jetons et jeton du lien supprimés côté
    back) ; enregistrement refusé, session gardée ;
  - adresse transmise de la connexion au formulaire de demande, et focus rendu au champ après « Saisir une autre adresse » ;
  - `npm run lint`, `npm run build`.

  **Non vérifié** : la préprod (après la fusion ; le back y a `KANTICA_FRONT_URL` depuis le 5 décembre 2026, mais aucun
  envoi de mail n'y est configuré : les mails partent dans ses journaux), un vrai mail ouvert depuis une messagerie, un
  vrai téléphone (clavier virtuel), un lecteur d'écran réel, l'enregistrement par un gestionnaire de mots de passe, le
  hors-ligne (`networkMode: 'always'`).

Depuis KAN-2, un nouveau mot de passe délie aussi les comptes Google et Facebook du compte : la réponse du back le dit
alors, et le toast l'affiche tel quel (rien à changer dans cet écran).

## Connexion par Google et par Facebook (KAN-2)

Décisions du cadrage (6 décembre 2026, validé par l'utilisateur) : se connecter et s'inscrire aussi par **Google** et par
**Facebook**, et **lier** un compte Google ou Facebook à un compte Kantica existant ; **jamais de fusion silencieuse** (une
confirmation à l'écran, avec le mot de passe du compte quand le fournisseur ne fait pas foi pour son adresse) ; un compte
créé par un fournisseur suit le parcours d'une inscription (fiche à remplir, validation par le bureau) ; un compte garde au
moins un moyen de connexion. Aucune maquette : écrans faits d'après le besoin et la charte, sur le modèle de la connexion,
du mot de passe oublié et des « Préférences ». Section du même nom dans `kantica-back/CLAUDE.md` pour les règles du back.

- **Mécanisme** : redirection de toute la page, sans SDK ni script de Google ou de Facebook (aucun code tiers dans
  l'application). Le bouton demande au back l'adresse du fournisseur et le `state` de la demande, la page part chez le
  fournisseur, qui renvoie le navigateur sur `/auth/:provider/callback?code=…&state=…` (adresse déclarée chez chaque
  fournisseur, écrite par le back d'après `KANTICA_FRONT_URL`). L'écran de retour envoie le code et le `state` au back. Aucun
  secret, aucune clé et aucun jeton du fournisseur ne passent par le front ; il n'a pas de variable d'environnement de plus.
- **Le `state` est contrôlé par le front** (`features/auth/social-request.ts`) : l'API, sans session, ne sait pas quel
  navigateur a fait la demande. Avant de quitter la page, la demande est gardée dans `localStorage` (clé
  `kantica-social-request` : `state`, fournisseur, intention `login` ou `link`, écran où revenir, dix minutes comme côté
  back ; `localStorage` et non `sessionStorage` : sur un téléphone, le retour peut s'ouvrir dans un autre onglet). L'écran
  de retour n'envoie le code que si le `state` revenu est celui gardé, pour le même fournisseur (`readSocialReturn`) : un
  lien forgé avec le code de quelqu'un d'autre ne fait entrer personne dans un compte qui n'est pas le sien, et n'efface pas
  la demande en cours. **Ne jamais retirer ce contrôle.** Autres garde-fous du même fichier :
  - `leaveForProvider` ne quitte la page que vers `https://accounts.google.com` ou `https://www.facebook.com`, quelle que
    soit l'adresse rendue par l'API, et seulement si la demande a pu être écrite (stockage bloqué : toast « Votre
    navigateur bloque le stockage local (navigation privée ?) : la connexion avec Google ne peut pas se faire ici. ») ;
  - `toSafeReturnPath` : l'écran où revenir, relu depuis le stockage puis donné au routeur, est un chemin de ce site et rien
    d'autre (`//hôte`, `/\hôte`, espaces et caractères de contrôle refusés) ;
  - le code et le `state` sont retirés de l'adresse dès l'arrivée (`navigate(pathname, { replace: true })`), et envoyés une
    seule fois (`handledRef`, même quand React rejoue les effets).
- **Back** (routes sans connexion, puis du compte connecté) :
  - `GET /api/auth/providers` : `{ data: ["google", "facebook"] }`, les fournisseurs dont le back a les clés ;
  - `POST /api/auth/{provider}/redirect` (`{ rerequest? }`) : `{ url, state }` ;
  - `POST /api/auth/{provider}/callback` (`{ code, state }`) : `{ status: "authenticated", token }` quand l'identité est déjà
    liée ; sinon `{ status: "confirmation_required", ticket, provider, identity: { email, name }, account_exists,
    link_without_password, can_register }`, et rien n'est créé ni lié ;
  - `POST /api/auth/social/register` (`{ ticket }`) : 201 `{ token, user }`, compte en attente sans mot de passe ;
  - `POST /api/auth/social/link` (`{ ticket, mail?, password? }`) : `{ token }` ;
  - `GET /api/me/social-accounts` : `[{ provider, available, linked, email, name, linked_at, can_unlink }]` ;
    `POST /api/me/social-accounts/{provider}/redirect` et `…/callback`, `DELETE /api/me/social-accounts/{provider}` : la
    liste à jour ;
  - refus : corps `{ message, code }`, code en `SOCIAL_…`, message en français qui nomme le fournisseur.
- **Code** (`features/auth`) : types `SocialProvider`, `SocialIntent`, `SocialRedirect`, `SocialLoginResult`,
  `SocialLoginConfirmation`, `SocialAccount` ; clés `authKeys.socialProviders()` (les mêmes pour tous) et
  `socialAccountKeys` (hors de `authKeys` : propres à un compte, retirées du cache à la déconnexion) ; neuf fonctions
  d'API (`start-social-login`, `complete-social-login`, `register-with-social-account`, `link-social-account`,
  `get-social-providers`, `get-social-accounts`, `start-social-link`, `complete-social-link`, `unlink-social-account`) ;
  hooks `useSocialProviders` (cinq minutes de fraîcheur), `useStartSocialRequest`, `useSocialReturn` (toute la logique
  de l'écran de retour : lecture du retour, envoi unique du code, session déjà ouverte), `useCompleteSocialLogin`,
  `useRegisterWithSocialAccount`, `useLinkSocialAccount`, `useSocialAccounts`, `useLinkedAccountsSummary`,
  `useCompleteSocialLink`, `useUnlinkSocialAccount` (mutations en `networkMode: 'always'`) ; composants
  `SocialLoginButtons`, `SocialProviderIcon` (logos en SVG dans le code, couleurs des marques), `SocialIdentityCard`,
  `SocialConfirmation`, `SocialLinkForm`, `SocialReturnMessage`, `SocialAccountRow`, `UnlinkSocialAccountDialog` ; pages
  `SocialCallbackPage` et `LinkedAccountsPage` ; `paths.socialCallback` et `paths.linkedAccounts`. `AuthHeading`
  (`components/common`) gagne `focusOnMount` (le titre prend le focus quand un écran en remplace un autre sans changer de
  page) et accepte plusieurs paragraphes en description.
- **Refus du back** (`features/auth/social.ts`) : `getSocialErrorCode` et `getSocialFailureMessage` ne lisent que les corps
  `{ message, code }` dont le code commence par `SOCIAL_` ; leur message s'affiche tel quel. Un 429 sans ce corps (limite
  d'appels d'une route) donne « Trop d'essais en peu de temps : réessayez dans une minute. » ; toute autre erreur, le
  message de repli de l'écran. **Un nouveau refus `SOCIAL_…` du back s'affiche donc sans changer le front** ; seuls
  quatre codes changent l'écran : `SOCIAL_TICKET_INVALID` (la demande ne vaut plus), `SOCIAL_EMAIL_TAKEN` (un compte
  porte maintenant l'adresse : l'écran propose de le lier), `SOCIAL_PASSWORD_REQUIRED` (il ne reste que la liaison par
  mot de passe) et, au départ, `SOCIAL_PROVIDER_DISABLED` (le fournisseur n'est plus proposé : la liste des boutons
  est relue). Voir « Confirmation » et « Boutons ».
- **Ouverture de la session** (`openSession`, `features/auth/session.ts`), au retour d'une connexion, après la création du
  compte et après une liaison par l'écran de confirmation : l'écran de retour n'est sous aucun guard, une session peut déjà
  être ouverte sur l'appareil, même celle d'un autre compte. Elle est close côté back (`POST /auth/logout`, un jeton
  n'expire pas de lui-même ; un échec de cette fermeture n'empêche pas d'ouvrir la session, comme `useLogout` : voir
  « Limites connues »), le nouveau jeton est rangé, les données de l'ancien compte quittent le cache, et `me` est
  **lu** avant la fin de la mutation : le guard de l'écran suivant lit le bon compte, sans écran de chargement ni
  seconde lecture. La lecture passe par `fetchQuery` (`staleTime: 0`, `retry: false`), et non par
  `invalidateQueries` : l'écran de retour s'ouvre par un chargement de page et aucun de ses composants ne lit `me`,
  la requête n'existe donc pas encore, et une invalidation ne recharge que des requêtes existantes (relecture du
  10 décembre 2026 : la navigation partait avant `me`). Une lecture de `me` encore en cours, qui porterait l'ancien
  jeton, est d'abord abandonnée (`cancelQueries`) : `fetchQuery` la reprendrait telle quelle.
- **Boutons** (`SocialLoginButtons`, sous le formulaire de `/login` et de `/register`) : séparateur « ou », puis un bouton
  par fournisseur proposé, dans l'ordre du back (« Continuer avec Google », « Continuer avec Facebook », logo à gauche,
  56 px de haut). Le même bouton connecte un compte déjà lié ou mène à la création du compte. Sans fournisseur proposé, ou
  tant que la liste n'est pas lue, rien n'est affiché, pas même le séparateur : **sans clés côté back, les deux écrans sont
  ceux d'avant KAN-2**. Pendant le départ, les boutons attendent (celui qui a été touché tourne) ; si la personne revient
  par la flèche du navigateur, la page rendue telle quelle redevient utilisable (`pageshow` avec `persisted`,
  `useStartSocialRequest`). Ils redeviennent aussi utilisables quand l'onglet revient au premier plan
  (`visibilitychange` : sur un téléphone, le fournisseur peut s'ouvrir dans son application, et la page reste
  derrière), et dix secondes après le départ s'il n'a pas eu lieu (`LEAVE_DELAY_MS`) : sans cela, ils tournaient sans
  fin. Un fournisseur retiré côté back depuis la lecture de la liste (404 `SOCIAL_PROVIDER_DISABLED` au départ) :
  toast avec le message du back, et la liste est relue, le bouton disparaît. L'écran demandé avant la connexion
  (`location.state.from`, posé par `RequireAuth`) suit la demande : la personne y arrive après le retour.
- **Écran de retour** (`/auth/:provider/callback`, `SocialCallbackPage`, `AuthLayout`, **sans guard** : il sert au visiteur
  comme au compte connecté, et choisit lui-même l'écran d'arrivée ; titre de l'onglet « Connexion », même pour une
  liaison ; la page ne fait qu'assembler, sa logique est dans `useSocialReturn`) :
  - attente (« Connexion avec Google… », « Liaison de votre compte Facebook… », `role="status"`) ;
  - identité déjà liée : session ouverte, puis l'écran demandé ou l'accueil (`paths.home`, comme après la création du
    compte, une liaison et « Continuer » : aucun chemin écrit en dur, revue de la PR) ; les guards envoient un compte en
    attente vers sa fiche ou son écran d'attente ;
  - retour d'une liaison : « Comptes liés », avec le toast « Compte Facebook lié. » ;
  - messages plein écran (`SocialReturnMessage`, mise en page de l'écran d'attente, titre qui prend le focus, un seul
    bouton : « Retour à la connexion », ou « Retour aux comptes liés » pour une liaison) : « Connexion annulée » ou
    « Liaison annulée » (la personne a refusé chez le fournisseur, `error=access_denied`), « Connexion interrompue » ou
    « Liaison interrompue » (autre erreur du fournisseur ; retour sans code, expiré, déjà servi ou qui ne répond à aucune
    demande de ce navigateur), « Connexion impossible » ou « Liaison impossible » (refus du back, son message : fournisseur
    en panne, identité déjà liée à un autre compte…), « Session expirée » (liaison revenue après la fin de la session) ;
  - **session déjà ouverte sur l'appareil** (un jeton est rangé à l'arrivée) et retour annulé ou interrompu d'une
    connexion : le bouton devient « Continuer » (vers l'accueil) et le message finit par « Une session est déjà
    ouverte sur cet appareil : vous pouvez continuer. », au lieu de renvoyer à l'écran de connexion, d'où le guard
    ramenait à l'accueil sans un mot. Le message reste affiché (pas de redirection muette) : la demande a pu être
    une liaison commencée dans un autre onglet, et la personne doit savoir qu'elle n'a pas abouti. Les messages d'une
    liaison ne changent pas.
- **Confirmation** (`SocialConfirmation`, sur l'écran de retour, quand aucun compte n'est lié à l'identité reconnue ; la
  carte `SocialIdentityCard` montre le compte reconnu : logo, « Compte Google », nom, adresse ou « Adresse email non
  communiquée ») :
  - **« Créer votre compte ? »** (aucun compte ne porte l'adresse) : « Créer mon compte » (compte en attente, puis
    `/register/profile`, nom et prénom repris du fournisseur), ou « J'ai déjà un compte Kantica » ;
  - **« Lier votre compte Google ? »** (un compte porte l'adresse et le fournisseur fait foi pour elle : Gmail, Google
    Workspace) : « Lier et me connecter », d'un appui ;
  - **« Lier votre compte Facebook »** (un compte porte l'adresse sans que le fournisseur fasse foi, ou « J'ai déjà un
    compte Kantica ») : `SocialLinkForm`, les champs et le schéma de la connexion (adresse remplie quand un compte la
    porte), « Mot de passe oublié ? », « Lier et me connecter », et la phrase « Votre compte Kantica n'a pas de mot de
    passe ? Connectez-vous comme d'habitude, puis liez votre compte Facebook depuis « Comptes liés », dans votre profil. » ;
    « Retour » revient au choix quand il y en avait un ;
  - **« Adresse email manquante »** (Facebook n'a pas donné d'adresse) : « Autoriser mon adresse email » (nouveau départ
    avec `rerequest`), ou « J'ai déjà un compte Kantica » ;
  - **un compte a pris l'adresse entre le retour et l'appui** : « Créer mon compte » reçoit le 409 `SOCIAL_EMAIL_TAKEN`,
    et l'écran devient « Lier votre compte Google ? », le message du back au-dessus du bouton (« Un compte Kantica
    existe déjà avec cette adresse : liez-le plutôt que d'en créer un autre. »), « Lier et me connecter » d'un appui,
    sans « Créer mon compte ». Le front ne sait pas alors si le fournisseur fait foi pour l'adresse : si le back
    demande le mot de passe (422 `SOCIAL_PASSWORD_REQUIRED`), l'écran passe au formulaire du mot de passe, adresse
    remplie, son message au-dessus, sans « Retour » (il ne reste que ce moyen). Le ticket sert toujours ;
  - refus : adresse ou mot de passe faux, 422 sous le champ (« Adresse email ou mot de passe incorrect. ») ; refus qui
    laisse la demande valable, au-dessus des actions (`role="alert"`), dont le 429 `SOCIAL_TOO_MANY_ATTEMPTS` (dix mots de
    passe faux pour une adresse : « Trop de mots de passe faux pour cette adresse : réessayez dans 14 minutes. En
    attendant, connectez-vous à Kantica avec votre mot de passe (ou « Mot de passe oublié »), puis liez votre compte
    Facebook depuis « Comptes liés », dans votre profil. ») ; demande qui ne vaut plus (`SOCIAL_TICKET_INVALID` : quinze
    minutes passées, cinq mots de passe faux, ou demande qui a déjà ouvert une session) : « Connexion interrompue » avec
    le message du back ; erreur sans message : toast ;
  - le ticket reste en mémoire : page rechargée, la connexion se recommence.
- **« Comptes liés »** (`/profile/linked-accounts`, `LinkedAccountsPage`, sous `RequireAuth` et `AppLayout`, tous les rôles,
  ouvert depuis les Réglages du Profil ; le mail « compte lié » du back y mène) : une ligne par fournisseur
  (`SocialAccountRow`) : logo, nom, puis « adresse · lié le 8 décembre 2026 » ou « Non lié » ; « Lier » (départ chez le
  fournisseur, la session vaut preuve : pas d'autre confirmation) ou « Délier » (noms accessibles « Lier mon compte
  Facebook », « Délier mon compte Google »). Sans bouton : le dernier moyen de connexion (`can_unlink` faux), avec la
  phrase « C'est le seul moyen de connexion de votre compte. Pour le délier, liez d'abord un autre compte, ou choisissez un
  mot de passe avec « Mot de passe oublié » sur l'écran de connexion : cela le déliera. » ; un fournisseur que le back ne
  propose plus garde sa ligne tant qu'un compte y est lié (« La connexion avec Google n'est plus proposée… »).
  **« Délier »** ouvre `UnlinkSocialAccountDialog` (feuille en bas sous `md`, fenêtre centrée au-delà) : « Délier votre
  compte Google ? », « Vous ne pourrez plus vous connecter à Kantica avec votre compte Google (<adresse>). Vos sessions
  sur vos autres appareils seront fermées ; celle-ci reste ouverte. » (« avec <adresse> » seul laissait croire que
  l'adresse elle-même, souvent celle du compte Kantica, ne servirait plus à se connecter), « Annuler » et « Délier » ;
  toast « Compte Google délié. » ; un refus du back (dernier moyen de connexion, compte déjà délié) s'affiche en toast
  et la liste est relue **avant** la fin de la mutation (`onError` de `useUnlinkSocialAccount` rend la promesse de la
  relecture) : la fenêtre se ferme sur une ligne déjà à jour, et le focus ne retombe pas sur un bouton « Délier » qui
  va disparaître. Une erreur sans refus du back (réseau) n'attend pas la relecture. Le focus revient au bouton de la
  ligne, ou au titre quand il a disparu (`useReturnFocus`).
- **Session changée hors du document** (`subscribeToAuthTokenChanges` de `lib/auth-token.ts`, abonné une fois par
  `app/providers.tsx`) : quand le jeton rangé dans le navigateur n'est plus celui que ce document a vu (connexion,
  déconnexion ou autre compte dans un autre onglet), **la page se recharge** sur la session du navigateur. Sans cela,
  l'onglet gardait les écrans et le cache d'un compte et envoyait ses requêtes avec le jeton d'un autre : `getAuthToken`
  lit le stockage à chaque requête. C'est le retour d'un fournisseur dans un second onglet qui a rendu ce cas courant
  (`localStorage` partagé, voir plus haut), mais la règle vaut pour toute connexion ou déconnexion. Trois signaux :
  `storage` (un autre document a écrit la clé ; jamais déclenché dans le document qui écrit), `pageshow` avec
  `persisted` (page rendue par le cache des pages précédentes, qui n'a rien reçu pendant son sommeil) et le retour au
  premier plan (`visibilitychange`, filet pour un onglet gelé). Le jeton vu est noté avant de prévenir : un
  rechargement refusé ne se redemande pas en boucle. Un stockage illisible n'est pas un changement (une session
  gardée en mémoire seulement survit).
- **Limites connues** : le navigateur ne garde qu'une demande à la fois (deux onglets partis chez un fournisseur : seul le
  retour du dernier est accepté, l'autre voit « Connexion interrompue » et recommence) ; un onglet rechargé parce que la
  session a changé ailleurs perd une saisie non enregistrée (un formulaire modifié fait demander confirmation au
  navigateur, `beforeunload` ; si la personne refuse, l'onglet garde ses écrans avec la nouvelle session jusqu'à son
  prochain rechargement) ; un compte créé par Facebook doit
  encore vérifier son adresse (mail du back), et un compte actif dont l'adresse n'est pas vérifiée reçoit toujours le 403
  `EMAIL_NOT_VERIFIED`, que le front ne traite pas (limite d'avant KAN-2) ; l'écran de retour n'a qu'un titre d'onglet
  (« Connexion ») ; au retour d'un fournisseur sur un appareil où une session est déjà ouverte, si la fermeture de
  cette session échoue (réseau, 5xx), son jeton quitte le navigateur (remplacé par le nouveau, autres onglets
  rechargés) mais reste valable côté back jusqu'au prochain nouveau mot de passe ou à la prochaine déliaison de ce
  compte : plus rien ne le porte, et rien n'est signalé à l'écran (revue de la PR ; le retenter demanderait d'envoyer
  un autre jeton que celui du navigateur, et un 401 tardif sur lui renverrait à l'écran de connexion la personne qui
  vient d'entrer).
- **Vérifié contre le vrai back** (branche `feature/kan-2-connexion-google-facebook` du back, base de travail à part ;
  **Google et Facebook simulés** par un faux fournisseur local, de fausses clés : aucun des deux n'a été contacté, les
  départs réels étant interceptés avant de quitter la page) :
  - sans clés : `/login` sans bouton ni séparateur (390 px en clair, 1440 px en clair) ; messages de retour (annulée,
    interrompue) à 390 px en clair et 1440 px en sombre ;
  - boutons de `/login` et de `/register` à 390 px et 1440 px, en clair et en sombre (56 px de haut, texte de 16 px, aucun
    débordement) ; un vrai appui sur « Continuer avec Google » : demande gardée (même `state`, dix minutes), boutons en
    attente, départ vers `https://accounts.google.com/o/oauth2/v2/auth` avec `redirect_uri`, `scope`, `state`, `nonce`,
    `code_challenge` (S256) et `prompt=select_account` ; « Lier » de « Comptes liés » : départ vers
    `https://www.facebook.com/v27.0/dialog/oauth`, intention `link` ; « Autoriser mon adresse email » :
    `auth_type=rerequest` ; boutons rendus après un retour arrière simulé (`pageshow` avec `persisted`) ;
  - création d'un compte par Google : « Créer votre compte ? », focus sur le titre, code retiré de l'adresse, demande
    effacée, puis `/register/profile` (nom et prénom remplis) ; en base : compte en attente, sans mot de passe, adresse
    vérifiée, rôle Membre, aucun mail ; la même identité ensuite : connexion directe ;
  - création d'un compte par Facebook : compte en attente, adresse à vérifier, mail « Vérifiez votre adresse email
    Kantica » lu dans le journal du back ;
  - liaison d'un appui (adresse Gmail), avec la session d'un autre compte ouverte : compte lié, arrivée sur l'écran demandé
    (`/profile`), ancienne session fermée côté back, mail « Un compte Google est lié à votre compte Kantica » ;
  - liaison par mot de passe (Facebook, adresse d'un compte) : mot de passe faux refusé sous le champ (`aria-invalid`, focus
    gardé), bon mot de passe : compte lié, session ouverte, mail parti ; « J'ai déjà un compte Kantica » (adresse vide) et
    « Retour » ; dix mots de passe faux pour une adresse : message d'attente du back au-dessus du formulaire (revu
    après la revue de la PR du back, qui l'a allongé : cinq lignes à 390 px, sans débordement, en clair et en sombre) ;
  - « Adresse email manquante », fournisseur en panne (« Connexion impossible », message du back), demande expirée
    (« Connexion interrompue ») ;
  - « Comptes liés » : Google lié et Facebook « Non lié » ; « Lier » puis retour avec le toast ; « Délier » : dialogue,
    toast, focus sur le bouton « Lier » de la ligne, mails « lié » puis « n'est plus lié » ; « Annuler » rend le focus au
    bouton ; compte sans mot de passe à un seul compte lié : phrase du dernier moyen de connexion, sans bouton ; liaison
    annulée (« Liaison annulée », « Retour aux comptes liés ») ; ligne « Comptes liés » du Profil ;
  - affichages : confirmation (créer, lier d'un appui, mot de passe, adresse manquante), « Comptes liés » et Profil à
    390 px et 1440 px, en clair et en sombre ; dialogue « Délier » à 390 px en sombre et 1440 px dans les deux thèmes ;
  - `npm run lint`, `npm run build`.
- **Revérifié après la relecture du 10 décembre 2026** (mêmes conditions : back de la branche, faux fournisseur, comptes
  d'essai) :
  - compte arrivé entre le retour et l'appui (créé en base pendant que « Créer votre compte ? » était affiché) :
    Google, 409 puis « Lier votre compte Google ? » avec le message du back, focus sur le titre, « Lier et me
    connecter » : compte lié en base, session ouverte, répertoire ; Facebook, 409, puis 422 au second appui :
    formulaire du mot de passe, adresse remplie, sans « Retour », bon mot de passe : session ouverte ;
  - ordre des requêtes d'une liaison par ticket : `POST /api/auth/social/link`, puis `GET /api/me`, puis la
    navigation ; un seul `GET /api/me`, aucun écran de chargement ;
  - session déjà ouverte : retour annulé, interrompu ou qui ne vaut plus, chacun avec « Continuer » (qui mène au
    répertoire) et la phrase ; sans session, textes et bouton d'avant ; avec une liaison en cours dans le
    navigateur, « Liaison interrompue » et « Retour aux comptes liés » ;
  - session changée ailleurs, deux onglets réels : l'onglet du profil d'un compte se recharge sur le compte connecté
    dans l'autre onglet, puis sur l'écran de connexion après sa déconnexion, puis rentre dans l'application après une
    nouvelle connexion ; dans un seul document : `pageshow` avec `persisted` et un jeton changé recharge la page, le
    même jeton ou un `pageshow` ordinaire ne font rien ;
  - boutons : départ retenu dans la page (vrai appui, vraie réponse du back) : en attente à 1,5 s et à 8,5 s,
    utilisables à 11 s ; au second essai, utilisables dès le retour au premier plan ; clé de Facebook retirée du back
    le temps d'un appui : toast « La connexion avec Facebook n'est pas proposée. », bouton Facebook retiré, Google et
    le séparateur gardés ;
  - « Délier » : compte délié en base, fenêtre ouverte : toast du back, liste relue avant la fermeture, focus sur
    « Lier mon compte Google » ; mot de passe retiré en base, fenêtre ouverte : toast du dernier moyen de connexion,
    ligne sans bouton, focus sur le titre ;
  - parcours rejoués après le passage de la logique dans `useSocialReturn` : connexion d'une identité liée (arrivée
    sur l'écran demandé), compte en attente (fiche de choriste), fournisseur en panne, liaison depuis « Comptes liés »
    avec son toast, liaison refusée (identité liée à un autre compte) ;
  - affichages à 390 px et 1440 px, en clair et en sombre (thème changé dans la page) : fenêtre « Délier » et son
    nouveau texte (cinq lignes à 390 px, trois à 1440 px), message de retour avec « Continuer » (« Connexion
    annulée » à 1440 px, « Connexion interrompue » et ses deux paragraphes à 390 px), « Lier votre compte Google ? »
    après le 409, formulaire du mot de passe après le 422 (à 390 px, la page défile : 1044 px de haut) ; aucun
    débordement horizontal ;
  - `npm run lint`, `npm run build`.

- **Revérifié après la revue de la PR** (10 décembre 2026 ; accueil pris dans `paths.home` ; mêmes conditions, navigation
  seule, aucune mise en page changée) : identité liée sans écran demandé (répertoire) ; identité liée d'un compte en
  attente, une autre session étant ouverte (fiche de choriste) ; retour annulé avec une session ouverte (« Continuer »
  mène à `/songs`) ; liaison par l'écran de confirmation (compte lié, répertoire) ; création d'un compte par Facebook
  (compte en attente, fiche de choriste) ; `npm run lint`, `npm run build`.

  **Vérifié avec les vrais Google et Facebook, en local** (10 décembre 2026, clés créées ce jour-là : voir la section du
  même nom dans `kantica-back/CLAUDE.md` ; front sur `http://localhost:5175`, Chrome de l'utilisateur à 1568 px, en
  sombre ; il a fait lui-même chaque geste chez les fournisseurs) :
  - `/login` avec les deux boutons ; « Continuer avec Google » mène à la page « Sélectionnez un compte » de Google
    (« Accéder à l'application Kantica »), « Continuer avec Facebook » à la fenêtre de consentement de Facebook ;
  - première connexion, par chacun : retour sur `/auth/:provider/callback`, « Créer votre compte ? » avec le nom et
    l'adresse rendus par le fournisseur, rien de créé avant l'appui, puis `/register/profile` ; relevé pour Google :
    adresse de la page sans code ni `state`, demande effacée, nom et prénoms repris de Google ;
  - reconnexion, par chacun : session ouverte sans confirmation, puis l'écran du compte (fiche de choriste pour un compte
    en attente) ; Google redemande de choisir le compte, Facebook de continuer (« Continuer en tant que … ») ;
  - « Comptes liés » : compte créé par Facebook, sans bouton « Délier » et avec la phrase du seul moyen de connexion ;
    « Lier » Google : retour sur « Comptes liés », « Délier » sur les deux lignes ; « Délier » Google : fenêtre (adresse
    citée), toast « Compte Google délié. », focus rendu à « Lier mon compte Google », session gardée.

  **Non vérifié** : avec les vrais fournisseurs, un refus réel, la liaison à un compte existant depuis l'écran de
  connexion (d'un appui ou par mot de passe), « Adresse email manquante », la liaison de Facebook depuis « Comptes
  liés », le retour depuis l'application Facebook d'un téléphone, et ces écrans à 390 px ou en clair (vus avec le faux
  fournisseur seulement) ; un vrai retour arrière du navigateur depuis la page du fournisseur ; un lecteur d'écran
  réel ; le hors-ligne (`networkMode: 'always'`) ; pour la session changée ailleurs : une page réellement rendue par le
  cache des pages précédentes, un onglet gelé par un téléphone, et le rechargement refusé par un formulaire modifié.

  **Préprod** : en ligne depuis la fusion (contrôlé par `/version.txt` le 10 décembre 2026 : front `a1aff38`, back
  `efa6ecc` ; code servi relu : « Continuer avec », « Comptes liés » et `/profile/linked-accounts` dans le script de
  l'application). Sans clés, `GET /api/auth/providers` rendait une liste vide, et les écrans de connexion et
  d'inscription, revus, n'avaient ni bouton ni séparateur ; le front a été en ligne environ cinq minutes avant le back :
  la même route répondait alors 404, et les deux écrans s'affichaient de même. **Les clés y sont depuis le 10 décembre
  2026 au soir** (variables du back, collées par l'utilisateur) : la route rend les deux fournisseurs à travers le proxy
  du front ; avec une session admin déjà ouverte, la ligne « Comptes liés » du Profil et l'écran « Comptes liés »
  (Google et Facebook « Non lié », chacun avec « Lier ») s'affichent (1568 px, en clair). Non revus en préprod : l'écran
  de connexion avec ses boutons (une session était ouverte dans le navigateur) et tout parcours avec un fournisseur
  (l'utilisateur a choisi de ne pas le faire le 10 décembre 2026).

## Répertoire

Route `/songs` (`paths.songs`, `SongsListPage` de `features/songs`) : premier onglet et page d'accueil après la connexion,
pour tous les rôles. Maquettes `03-Repertoire-et-voix/{mobile,web}/01-Repertoire`, ticket KAN-18 (US-04).

- **Back** (KAN-18) : `GET /api/songs?search=&page=`, 20 cantiques par page triés par titre (sans casse ni accents),
  recherche dans le titre et l'auteur. Lignes au format de `SongListItemResource` (type `SongListItem` : `id`,
  `title`, `author`, `reference`, ce que la liste affiche ; le cantique complet sera lu par la fiche) ;
  `meta.songs_count` (« 13 chants ») porte sur tout le répertoire, `meta.total` suit la recherche.
- **En-tête** : « Répertoire », « N chants », et le bouton « + Ajouter » sous `lg`, « + Ajouter un chant » dès `lg`
  (un seul lien, nom accessible « Ajouter un chant » : la fin du libellé est en `max-lg:sr-only`). Bouton **réservé à
  l'admin** (`RoleGuard`, KAN-13) ; il mène à `/songs/new` (`paths.songNew`, sous `RequireRole` admin) : le formulaire
  d'un cantique (voir « Formulaire d'un cantique et sections »).
- **Recherche** « Rechercher un chant » (KAN-101 : tout ce qui décrit le chant, voir « Recherche du répertoire » ; KAN-96 :
  un nombre trouve aussi la page, voir « Livrets ») : `SearchField` de `components/common/` (aussi utilisé par les membres et la gestion
  des rôles), retardée. Chaque nouvelle recherche ramène à la page 1, même quand elle revient à une valeur déjà vue
  (« a » en page 3, effacée, puis « a » de nouveau) : `useSongsFilters` garde la recherche pour laquelle la page a été
  choisie et remet la page à 1 pendant le rendu quand elle change (motif React « ajuster un état quand une valeur
  change », accepté par les règles des hooks), sans effet ni requête pour l'ancienne page. `useMembersFilters` et
  `useUsersFilters` suivent le même motif.
- **Page devenue trop grande** (relevé par la revue de KAN-18) : si des cantiques disparaissent pendant qu'on est en
  page 3, le back répond `data: []` avec `current_page > last_page`. `usePageInRange` (`hooks/`, générique) ramène
  alors la page à la dernière pendant le rendu de `SongsListPage`, et `SongsResults` affiche « Chargement du
  répertoire… » le temps que cette page arrive, au lieu d'un faux « Aucun chant ». Ce chargement ne s'affiche que
  dans le cas corrigé (`isPageOutOfRange` : dernière page d'au moins 1 et dépassée) ; toute autre liste vide, même
  incohérente, montre le message de liste vide : jamais de chargement sans fin (deuxième revue de KAN-18). Les listes
  des membres et des rôles l'utilisent aussi. Cas typique : des cantiques supprimés pendant qu'on lit la page 1, puis
  « Suivant » vers une page 2 qui n'existe plus. La page 1 réaffichée vient du cache :
  son compteur peut dater de 30 s au plus (`staleTime`), jusqu'à son prochain rechargement. **Vérifié contre le vrai
  back** (28 cantiques dont 15 temporaires, 10 supprimés par l'API avec le compte admin, puis « Suivant ») à 1440 px
  en clair et 390 px en sombre : retour en page 1, ni « Aucun chant » ni écran bloqué. Le rechargement au retour du
  réseau n'a pas pu être simulé dans le navigateur intégré.
- **Deux mises en page**, une seule montée (`useMediaQuery`) : lignes sous `lg` (titre en Cormorant Garamond, auteur en
  dessous, page du livret à droite (KAN-96), boutons « Écouter » et « Partition » (KAN-100), chevron ; séparateurs d'un bord à
  l'autre de l'écran par `-mx-4`) ; tableau dès
  `lg` (Titre, Auteur, Catégories, Livret à la place de la Cote depuis KAN-96, boutons « Écouter » et « Partition » de KAN-100,
  chevron ; le lien du titre couvre la ligne, et son `::after` porte l'anneau de focus clavier, `ring-3` comme les lignes
  mobiles, vérifié à 1440 px ; le tableau des membres n'a encore que le fond grisé). Un auteur ou une référence absents
  s'affichent « - » dans le tableau ;
  sous `lg`, la ligne de l'auteur est omise. Un titre trop long passe à la ligne, même sans espace (`wrap-anywhere`, qui
  laisse aussi la colonne du tableau se resserrer). Une ligne ouvre `/songs/:id` (`getSongPath`), la fiche du cantique
  (KAN-25, voir « Fiche d'un cantique » ; l'onglet Répertoire reste actif). Pagination `ListPagination`, états
  chargement, liste vide (message différent pendant une recherche) et erreur : « Impossible de charger le répertoire. »
  avec « Réessayer », ou, pour un 403 (compte sans rôle), « Votre compte n'a pas accès au répertoire. » sans bouton.
- `useSongs` est en `networkMode: 'always'` : hors ligne, le mode par défaut met la requête en pause et la page d'accueil
  resterait sur « Chargement du répertoire… » ; ici la requête échoue et l'erreur s'affiche avec « Réessayer ».
- **Mesures relevées sur les PNG des maquettes** (largeur des textes, position des séparateurs) : titre de page de 36 px
  sur les deux maquettes, compteur de 16 px, titres des cantiques de 20 px, lignes de 70 px (mobile) et 53 px (web), bouton
  de 44 px aligné sur le bas du bloc titre. Le tableau web reprend les classes de celui des membres. En-têtes de
  colonnes en `text-xs`, capitales espacées : la maquette web les dessine en capitales de 8,5 px de haut (17 px sur le
  PNG @2x), soit du 12 à 13 px ; la règle des 16 px vise le texte courant, pas ces libellés.
- **Catégories** (KAN-95, voir « Catégories de chants ») : « · ● Noël » après l'auteur en mobile, colonne « Catégories » en
  web, bouton « Catégories » de l'admin ; le filtre par catégorie passe par la fenêtre « Filtrer » depuis KAN-102 (les
  pastilles « Tous, Avent, Noël… » ont disparu, voir « Filtres du répertoire »).
- **Informations de chaque ligne** (KAN-103) : auteur et catégories par défaut ; chacun choisit dans « Préférences »
  l'auteur, les catégories, la messe chantée, la cote et la dernière fois chanté (voir « Préférences »). Titre, page du
  livret et boutons rapides sont toujours là.
- **Écarts avec les maquettes** : « Venez, divin Messie » passe avant
  « Veni Creator Spiritus » (ordre alphabétique strict, la maquette les inverse).
- **Retour de la fiche** : recherche et filtres sont dans l'adresse depuis KAN-102. Le retour de la fiche les retrouve, à la
  même position de la liste (voir « Défilement entre les écrans »). La liste des membres garde sa recherche en état local :
  elle est perdue au retour d'une fiche membre.
- **Vérifié contre le vrai back** (branches `feature/kan-18-repertoire`, base de dev, `SongReferenceSeeder`) à 1440 px et
  390 px, en clair et en sombre : liste et compteur, recherche (sans accent, en majuscules, mots du titre et de l'auteur),
  liste vide, une seule requête par recherche, ligne vers la fiche, bouton « + Ajouter » pour l'admin et absent pour un
  membre (`/songs/new` le renvoie au répertoire), pagination (10 cantiques temporaires ajoutés puis supprimés). La
  recherche des Membres et de la Gestion des rôles a été revérifiée après le passage à `SearchField`. Après la revue :
  retour en page 1 quand une recherche revient (« zz » en page 2, effacée puis retapée), titre de 98 caractères sans
  espace (trois lignes à 390 px, deux dans le tableau à 1440 px, sans défilement), vrai 403 d'un compte sans rôle (rôle
  retiré puis rendu au compte `membre@scenarios.kantica.test`), « Membre introuvable » toujours affiché après le passage à
  `lib/api-errors.ts`. **Non vérifié** à l'écran : le hors-ligne (`networkMode: 'always'`).

## Fiche d'un cantique

Route `/songs/:id` (`paths.song`, `SongDetailPage`), pour tous les rôles, ouverte depuis une ligne du répertoire (l'onglet
Répertoire reste actif). Maquettes `03-Repertoire-et-voix/mobile/02-Fiche-cantique`, `mobile/03-Fiche-cantique-sombre`,
`web/02-Fiche-cantique` et `02-Mode-sombre-et-charte/web/03-Fiche-cantique-sombre`. Ticket KAN-25 (US-05).

- **Back** : `GET /api/songs/{id}` (`SongDetailResource`, type `SongDetail`), lu par `useSong` comme le formulaire de
  modification : titre, auteur, référence, sections triées et `can.update`. Chaque strophe porte `display_label`
  (« Couplet 2 », « Refrain 2 », « Pont ») et `display_number`, **calculés par le back** (KAN-97, voir « Strophes d'un
  chant ») : le numéro saisi, sinon la suite du couplet précédent (1 pour le premier) ; un refrain n'est numéroté que si le
  chant en a plusieurs. `number` reste le numéro saisi, que relit le formulaire. `SongLoader`
  gère le chargement, le cantique introuvable (404, ou identifiant illisible sans appel), le 403 et l'erreur avec
  « Réessayer », comme pour la modification.
- **Deux mises en page** (`SongDetailView`, bascule `lg`) : en mobile, barre collée en haut (`SongDetailToolbar` : retour
  au répertoire, « A− », « A+ », lune ou soleil, crayon) et contenu à 24 px des bords (`px-2` en plus de `AppLayout`) ;
  en web, fil « ‹ Répertoire », titre avec « A− », « A+ », « Mode sombre » ou « Mode clair » et « Modifier » à droite,
  paroles en colonne centrée de 720 px. Titre en Cormorant Garamond (34 px en mobile, 36 px en web), puis la ligne
  « Auteur · Cote 041 » (`SongMeta`, chaque partie omise si elle manque, la ligne entière si les deux manquent).
- **Paroles** (`SongLyrics`) : les sections dans l'ordre, **telles que saisies : un refrain saisi une fois n'est pas
  répété** après chaque couplet (décision du cadrage, 30 novembre 2026 ; la maquette de la fiche le répète alors que la
  maquette d'édition n'en saisit qu'un). Chaque strophe porte au-dessus son libellé (`display_label` : « COUPLET 2 »,
  « REFRAIN 2 », « PONT », 13 px en capitales espacées) : **la pastille ronde du numéro a disparu** (KAN-97, voir
  « Strophes d'un chant »). Refrain : bloc `bg-chorus`, paroles en demi-gras ; les autres strophes gardent le même retrait
  que le texte du refrain, pour que les libellés soient alignés. Retours à la ligne conservés (`whitespace-pre-line`), mot
  trop long coupé. Sans strophe : « Aucune parole saisie pour ce chant. »
  **Libellés sous 16 px, voulus** : le libellé (13 px, capitales espacées) reprend l'étiquette « REFRAIN » relevée sur la
  maquette, un repère comme les en-têtes de colonnes du répertoire ; la règle des 16 px vise le texte courant, et les
  paroles ne descendent jamais sous 16 px.
- **Taille du texte** (`useLyricsSize`) : « A− » et « A+ » ne changent que les paroles (les libellés des strophes
  restent fixes, comme sur la maquette sombre, dessinée un cran au-dessus), de 2 px par cran autour de la maquette
  (22 px en mobile, 26 px en web, variable `--lyrics-base`, en rem) : de 16 à 30 px en mobile, de 20 à 34 px en web
  (crans -3 à +4). Le cran est gardé dans le navigateur (clé `kantica-lyrics-size`, copie en mémoire si le stockage est
  indisponible) par `lib/lyrics-size.ts`, qui prévient ses abonnés ; `useLyricsSize` (`hooks/`) le lit par
  `useSyncExternalStore`, et le cran suivant part du cran enregistré, relu à chaque appui : deux appuis rapprochés
  comptent deux crans. Depuis KAN-103, « Préférences » règle le même cran, et le compte le garde (voir « Préférences »). Aux bornes, `aria-disabled` plutôt que
  `disabled` : le bouton garde le focus du clavier.
- **Mode sombre** : le thème de toute l'application (`ThemeToggle`, next-themes, choix déjà mémorisé), le même réglage
  que dans le Profil et la barre latérale ; en web, `ThemeToggle withLabel`.
- **Crayon et « Modifier »** : seulement si `can.update` (admin) ; ils ouvrent `/songs/:id/edit`, dont « Annuler » et
  l'enregistrement reviennent à la fiche.
- **Mesures relevées sur les PNG** (canvas, polices réelles) : barre mobile de 64 px, boutons de 44 px (« A− » en 15 px,
  « A+ » en 20 px), paroles en interligne 1,55, écart de 22 px entre sections (26 px en web), refrain en `px-5` (`px-7`
  en web). Couleurs du refrain et des libellés : tokens de la fiche (voir « Thème et charte graphique »).
- **Écarts avec les maquettes** : un badge par thème liturgique (KAN-23, plusieurs possibles) ; refrain non répété (voir
  plus haut) ; barre d'onglets gardée en mobile (la maquette de la fiche ne la dessine pas, pas plus que celle de
  l'édition) ; en sombre, titre et couplets en `foreground` (les deux maquettes sombres divergent : blanc chaud
  `#E9E6DF` en mobile, `#ECEEF3` en web) ; libellés des boutons web et ligne de l'auteur en 16 px (15 px sur les
  maquettes, règle des 16 px). L'historique d'usage (`usage`) renvoyé par le back n'est pas affiché, faute de maquette.
- **Vérifié contre le vrai back** (branches `feature/kan-25-fiche-cantique`, base de dev, sections de la maquette posées
  sur « Il est né le divin Enfant » puis retirées) à 1440 px et 390 px, en clair et en sombre : positions relevées dans
  le DOM à 2 px près de la maquette (lignes de base du titre, de l'auteur, de « REFRAIN », des paroles et du numéro de la
  pastille, bords des blocs) ; cran +1 à 24 px avec les mêmes retours à la ligne que la maquette sombre ; crans de 16 à
  30 px, bornes atteintes au clavier sans perdre le focus ; cran et thème gardés après rechargement ; membre (jeton de
  test créé puis supprimé) sans crayon ni « Modifier », sa barre placée comme sur la maquette sombre ; compte sans rôle
  (rôle retiré puis rendu) : « Votre compte n'a pas accès au répertoire. » ; cantique sans section, inconnu et
  identifiant illisible ; crayon puis « Annuler », retour à la fiche ; numéro saisi 3 sur le premier couplet : pastilles
  3 puis 4 ; titre et mots très longs sans défilement horizontal à 390 px. **Non vérifié** : le hors-ligne, un lecteur
  d'écran réel, la largeur tablette (768 à 1023 px).

## Préférences (KAN-103)

Route `/profile/preferences` (`paths.preferences`, `PreferencesPage` de `features/profile`), pour tous les rôles, ouverte
par « Préférences » dans les Réglages du Profil (l'onglet Profil reste actif). Ticket KAN-103 (lot 5, décisions du
cadrage : propres à chaque personne, elles ne règlent que la liste). Pas de maquette : écran fait d'après le besoin, avec
les cartes du Profil.

- **Back** : `GET` et `PATCH /api/me/preferences` (`UserPreferencesResource` : `song_list_columns`, `theme` `light`,
  `dark` ou null, `lyrics_size` de -3 à 4 ou null ; null tant que rien n'est enregistré). Seules les clés envoyées
  changent. Chaque ligne du répertoire porte `last_sung_at` (`AAAA-MM-JJ` ou null). Types `UserPreferences`,
  `UserPreferencesInput`, `SongListColumn` (`features/profile/types.ts`) ; `last_sung_at?` dans `SongListItem`.
- **Données** : `usePreferences` (`preferenceKeys.all`, `networkMode: 'always'`) ; `useUpdatePreferences` : mise à jour
  optimiste, envois l'un après l'autre (`scope`), et seul le dernier envoi en cours range l'état du serveur dans le cache
  (sa réponse après un succès, une relecture après un échec : `isMutating` vaut encore 1 dans `onSettled`). Notification
  d'échec unique (`id`). `useToggleSongListColumn` calcule la liste sur la dernière demandée (variables du dernier envoi
  en cours, sinon le cache) : la mise à jour optimiste n'est rangée qu'après `cancelQueries`, et des cases cochées coup sur
  coup partaient de la même liste (la dernière effaçait les autres, constaté à l'écran puis corrigé).
- **Écran** : retour « Mon profil », titre « Préférences », deux cartes (`ProfileSection` avec une phrase sous le titre),
  côte à côte dès `lg` :
  - « Liste du répertoire » (`SongListColumnsSection`) : « Le titre, la page du livret et les boutons « Écouter » et
    « Partition » sont toujours affichés. » ; une case par information (Auteur, Catégories, Messe chantée, Cote, Dernière
    fois chanté, `SONG_LIST_COLUMN_OPTIONS`, avec une phrase pour les quatre dernières), toute la ligne la coche, chaque
    case s'enregistre aussitôt. La case porte le seul nom de l'information (`aria-labelledby`), sa phrase en description ;
  - « Affichage » (`DisplaySection`) : « Mode sombre » (`ThemeSwitch`) et « Taille du texte des paroles » (`TextSizeButtons`
    avec un contour, `muted` ayant en sombre la couleur des cartes ; cran annoncé, `getLyricsStepLabel` : « Taille
    normale », « Plus grande (+2) »).
  Chargement, puis erreur avec « Réessayer ».
- **Thème et taille suivis par le compte** (`usePreferencesSync`, monté par `AppLayout`, `useSyncedPreference` pour chacun) :
  à la première lecture, une valeur que le compte n'a pas (null) est prise dans ce navigateur **si elle y a été choisie**
  et envoyée ; une valeur qu'il a s'applique ici (`setTheme`, `saveLyricsStep`). Rien n'est envoyé tant que rien n'est
  choisi : le thème « système » (`theme` de next-themes, et non `resolvedTheme`) et la taille par défaut (aucune clé
  `kantica-lyrics-size`, `readChosenLyricsStep`) passeraient sinon pour des choix et écraseraient, sur un autre appareil,
  un vrai réglage (revue de la PR). Ensuite, seul un nouveau choix fait ici part au compte, d'où qu'il vienne (barre
  latérale, Profil, fiche, « Préférences ») : la valeur locale est comparée à la dernière vue et à la dernière connue du
  compte, jamais au cache. Un envoi en échec ne repart donc pas en boucle (le cache relu remettrait sinon l'ancienne
  valeur), et le rendu intermédiaire qui précède l'application d'une valeur du compte ne la renvoie pas. Un changement
  d'apparence de l'appareil, en mode « système », n'est pas envoyé.
- **Appareil partagé** (revue de la PR) : le navigateur retient le compte à qui appartiennent ses choix (clé
  `kantica-preferences-owner`, `preferences-owner.ts`), rangé à la première lecture de chaque connexion. Quand un autre
  compte se connecte, ses valeurs s'appliquent ; celles qu'il n'a pas ne sont pas prises dans le navigateur mais oubliées
  (thème « système », `clearLyricsStep`) : les choix de la personne précédente ne partent jamais à son compte, même au
  rechargement suivant. Sans clé (avant KAN-103), les choix du navigateur sont repris par le premier compte connecté. Rien
  ne se synchronise tant que le compte connecté n'est pas lu.
- **Répertoire** (`SongsList`, `useSongListColumns`) : la liste attend les préférences (« Chargement du répertoire… »)
  plutôt que de changer de colonnes sous les yeux ; auteur et catégories si elles n'ont pas pu être lues. Mobile : sous le
  titre, les informations choisies dans l'ordre des colonnes (« John Francis Wade · ● Noël · Messe des anges · Cote 041 ·
  Chanté le 22 nov. 2026 », `formatLastSung`, date lue en UTC) ; le « · » est posé dans la marge de chaque partie, sous un
  cadre qui rogne : il n'apparaît pas en début de ligne. Web : Titre, les colonnes choisies (`OPTIONAL_COLUMNS` : Auteur,
  Catégories, Messe chantée, Cote, Dernière fois chanté ; « - » sans valeur), Livret, boutons, chevron. Au-delà de deux
  colonnes, le titre passe de `w-2/5` à `w-1/4`, jamais sous 11 rem (`min-w-44`) ; les pastilles des catégories ne se
  coupent pas (`[&>li]:whitespace-nowrap`). La carte du tableau est `relative` : quand tout ne tient pas (cinq colonnes à
  1024 px), le tableau défile dans sa carte, et les textes `sr-only` de ses en-têtes ne font plus défiler la page entière.
  Le choix d'un chant d'une messe ne change pas.
- **Fichiers remontés** : `useLyricsSize` (`hooks/`), `TextSizeButtons` (`components/common/`) et `lib/lyrics-size.ts`
  servent à la fiche (`features/songs`) et à « Préférences » (`features/profile`). `features/songs` lit les préférences par
  l'index de `features/profile` (`useSongListColumns`, type `SongListColumn`).
- **Vérifié contre le vrai back** (branches `feature/kan-103-preferences`, base de dev migrée, compte admin, préférences
  remises à NULL pour l'essai puis rétablies) :
  - à 1440 px en clair et en sombre : première visite avec un thème et un cran choisis dans le navigateur (deux PATCH ;
    en base, ces deux clés seulement) ; première visite sans rien de choisi (aucun PATCH, le compte reste à null, y compris
    quand l'apparence émulée de l'appareil change), puis « A+ » et l'interrupteur (un PATCH chacun) ; valeurs du compte
    sur un navigateur sans rien de choisi, comme un nouvel appareil (thème et cran appliqués, aucun PATCH) ; choix d'un
    autre compte dans le navigateur (propriétaire changé dans la page) avec un compte vide : aucun PATCH, thème remis à
    « système », cran oublié, propriétaire mis à jour ; mêmes choix appartenant au compte : repris (deux PATCH) ; valeurs
    changées par l'API comme depuis un autre appareil puis rechargement (thème clair et cran +2 appliqués, aucun PATCH) ; quatre cases cochées dans la même tâche (toutes enregistrées, avant la correction trois clics
    en perdaient un) ; échec forcé d'un PATCH (requête détournée dans la page) : une notification, case revenue à la valeur
    du compte, un seul envoi ; échec du thème : un seul envoi, aucune boucle ; « A+ » jusqu'à la borne (`aria-disabled`) ;
    tableau à cinq colonnes sans défilement, « wade » montre « Auteur : John Francis Wade » sous le titre quand l'auteur est
    masqué, « 012 » ne rappelle pas la cote quand elle est affichée ;
  - à 1024 px en clair : cinq colonnes, titre de 176 px et tableau qui défile dans sa carte, page sans défilement ; colonnes
    par défaut sans défilement ;
  - à 390 px en sombre : Profil (lignes « Modifier ma fiche » et « Préférences »), « Préférences » (lignes de 65 à 104 px,
    boutons de 44 px), répertoire à cinq informations sans « · » en début de ligne ni défilement horizontal ; fiche d'un
    chant au cran du compte (+3, paroles de 28 px), « A− » enregistré sur le compte ; « Modifier ma fiche » ouvre
    `/profile/edit` avec `state.from` et le retour mène au Profil.

  **Non vérifié** : les préférences illisibles (liste par défaut, déduit du code), un vrai second appareil, un lecteur
  d'écran réel.

## Filtres du répertoire (KAN-102)

Ticket KAN-102 (lot 5, décisions du cadrage) : les pastilles des catégories et les listes du livret et de la messe chantée
laissent la place à une fenêtre de filtres.

- **Back** : `GET /api/songs` reçoit `categories[]` (20 au plus ; « ou » dans une famille, « et » entre familles),
  `libretto`, `mass_setting`, `with_score` (partition visible) et `with_video` (lien YouTube), `1` pour actif. Axios envoie
  `categories[]=2&categories[]=7`.
- **Données** : `features/songs/song-filters.ts` (fonctions pures) : `SongFilters` (`categories`, `libretto`,
  `massSetting`, `withScore`, `withVideo`), `countFilters`, `pruneFilters` (un choix supprimé entre-temps est ignoré),
  `toSongsQuery`, lecture et écriture de l'adresse, `getActiveFilters`, `matchesFilterSearch` (sans casse ni accents,
  comme les noms usuels), `getShowResultsLabel`. `SongsQuery` porte `categories`, `with_score`, `with_video` (plus de
  `category`).
- **Hook** `useSongsFilters(lists, { inUrl })` : recherche retardée, filtres, page ramenée à 1 à chaque changement. Avec
  `inUrl` (répertoire), recherche et filtres vivent dans l'adresse : `?search=gloria&categories=2&categories=7&libretto=1
  &mass_setting=3&with_score=1&with_video=1` ; un lien se partage, un changement de filtre s'ajoute à l'historique (le
  retour arrière le défait), la frappe remplace l'entrée courante. La page reste un état local : `usePageInRange` la
  corrige pendant le rendu, ce qui ne doit pas naviguer. Sans `inUrl` (choix d'un chant d'une messe), tout reste local.
- **Bouton « Filtrer »** (`SongFiltersButton`) à droite de la recherche, avec le nombre de filtres actifs en pastille
  (« Filtrer, 2 filtres actifs » pour les lecteurs d'écran ; plus serré sous `lg`, pour que « Rechercher un chant » tienne à
  390 px).
- **Fenêtre** (`SongFiltersDialog`, feuille en bas sur mobile, fenêtre centrée dès `md`) : « Chercher un filtre », les
  catégories par famille (cases), « Livret » et « Messe chantée » (boutons radio, « Tous les livrets » et « Toutes les
  messes chantées » d'abord), « Partitions et vidéos » (« Avec partition », « Avec vidéo »). Chaque choix s'applique
  aussitôt ; « Afficher 12 chants » (« Fermer (aucun chant) » sans résultat) ferme, « Tout effacer » retire les filtres
  (pas la recherche). Le focus va à « Chercher un filtre » dès `lg`, à la fenêtre elle-même sur un téléphone (le clavier
  couvrirait la feuille), et revient au bouton « Filtrer » à la fermeture (`returnFocusRef` : sans `DialogTrigger`, Radix le
  laisserait sur la page), sans faire défiler la page (`preventScroll`, voir « Défilement entre les écrans »). Catégories, livrets ou messes chantées en chargement : « Chargement des filtres… » ; en échec :
  « Certains filtres n'ont pas pu être chargés. » avec « Réessayer », qui recharge les listes en échec (revue de la PR ;
  vérifié en faisant échouer celle des livrets dans la page).
- **Filtres actifs** (`ActiveSongFilters`) : une pastille par filtre sous la recherche (pastille de couleur pour une
  catégorie ou un livret), « Retirer le filtre « Noël » » d'un appui, puis « Tout effacer ». Après un retrait, le focus
  passe, sans défilement, à la pastille qui prend la place, sinon au bouton « Filtrer » (la demande se règle au rendu où les filtres changent :
  un retrait les change toujours, même sans pastille affichée). Un filtre dont la liste n'est pas chargée n'a pas de nom, donc pas de pastille :
  « Tout effacer » reste affiché tant qu'un filtre est actif (revue de la PR).
- **20 catégories au plus**, comme le back : au-delà, les cases non cochées ne répondent plus (`aria-disabled`) et une note
  le dit ; une adresse modifiée à la main est coupée à 20 (vérifié avec 21 : la liste se charge, sans 422).
- **Choix d'un chant** d'une messe : même bouton, même fenêtre (ouverte par-dessus) et mêmes pastilles, en état local ; le
  texte indicatif de la recherche y est « Rechercher » (la feuille est plus étroite).
- `CategoryFilter` et `FilterSelect` sont retirés.
- **Vérifié contre le vrai back** (branches `feature/kan-102-filtres`, base de dev ; livret et messe chantée d'essai
  supprimés ensuite, aucune messe modifiée) :
  - à 1440 px en clair : Noël (8 chants), Noël et Avent (14, même famille), Noël et Entrée (aucun, deux familles) ; adresse
    `?categories=2&categories=1` ; lien rechargé avec ses pastilles ; retour arrière ; « noe » et « vid » dans « Chercher un
    filtre » ; « Avec vidéo » au clavier (Tab, Espace) ; Échap et focus rendu à « Filtrer » ; pastilles retirées l'une après
    l'autre avec le focus qui suit ; livret et messe chantée en boutons radio, cochés d'après l'adresse ; « Tout effacer »
    qui garde la recherche ;
  - à 390 px en sombre : recherche et « Filtrer » sur une ligne sans défilement horizontal, feuille du bas qui défile,
    focus sur la fenêtre puis Tab vers la recherche, choix d'un chant avec la fenêtre par-dessus, fermé sans rien choisir.

  **Non vérifié** : un lecteur d'écran réel, un vrai téléphone (clavier virtuel).

## Recherche du répertoire (KAN-101)

Ticket KAN-101 (lot 5, décisions du cadrage) : la recherche porte sur tout ce qui décrit un chant.

- **Back** : `GET /api/songs?search=` cherche en SQL, sans casse ni accents, tous les mots (les 10 premiers) dans le titre, les
  noms usuels, l'auteur, la cote, la page et le livret, les catégories, la messe chantée et les paroles ; un nombre trouve la
  page exacte. Ordre : titre, nom usuel ou page d'abord, puis les autres informations, puis les paroles. Chaque ligne porte
  `match` (null sans recherche) : `found_in` (les champs trouvés : `title`, `alias`, `page`, `author`, `reference`,
  `category`, `libretto`, `mass_setting`, `lyrics`) et `excerpt`, l'extrait des paroles quand il a fallu les chercher
  (12 mots autour du mot trouvé, « … » aux coupures).
- **Types** : `SongMatchField`, `SongSearchMatch` ; `match?` dans `SongListItem` (optionnel : un back plus ancien ne casse rien).
- **Champ** : « Rechercher un chant », dans le répertoire et dans le choix d'un chant d'une messe (même route, même
  recherche) ; nom accessible « Rechercher un chant : titre, nom usuel, auteur, cote, page, livret, catégorie, messe chantée
  ou paroles ».
- **Sous le titre** (`SongMatchDetails`, lignes mobiles, tableau web, choix d'un chant) : le nom usuel trouvé (KAN-98), puis
  l'extrait des paroles en italique entre guillemets (« Paroles : » pour les lecteurs d'écran), puis l'information trouvée
  qui n'est pas déjà sur la ligne (`getSearchHint` : « Cote 012 », le nom des livrets, « Messe chantée : Messe des anges
  (Solesmes) ») ; titre et page se voient toujours. Depuis KAN-103, l'auteur (« Auteur : … »), les catégories, la cote
  et la messe chantée ne sont rappelés que si la ligne ne les montre pas (informations choisies dans « Préférences » ; le
  choix d'un chant montre toujours l'auteur et les catégories, `PICKER_DETAILS`). Un livret trouvé fait citer **tous** les livrets du
  chant : le back dit qu'un livret a été trouvé, pas lequel (revue de la PR de KAN-101 ; celui qui a été trouvé y figure
  toujours).
- **Vérifié contre le vrai back** (branches `feature/kan-101-recherche`, base de dev migrée, aucune donnée modifiée) : à
  1440 px en clair, « venite » (extrait « venite, venite in Bethlehem. » sous « Adeste fideles »), « 012 » (« Cote 012 »),
  « wade » et « noel » (rien à ajouter : auteur et catégorie déjà visibles) ; à 390 px en sombre, la ligne avec son extrait,
  sans défilement horizontal ; le choix d'un chant d'une messe avec le même extrait, fermé sans rien choisir. **Non
  vérifié** : un lecteur d'écran réel.

## Vidéo et partitions (KAN-100)

Ticket KAN-100 (lot 5, décisions du cadrage) : des liens (enregistrement YouTube, page de partitions) et des fichiers de
partition (PDF, JPEG ou PNG de 10 Mo au plus) pour chaque chant, réservés aux membres connectés : rien sur le programme public.

- **Back** : `links: [{id, url, type}]` (`youtube` ou `autre`, type déduit de l'adresse par le back) et `scores: [{id, name,
  mime, size, is_masked, url}]` sur la fiche, l'ajout et la modification ; `links: [{url}]` dans le corps du POST et du PUT (10
  au plus, https seulement, sans doublon ; absent d'un PUT : inchangés). Les partitions ont leurs propres routes, admin :
  `POST /api/songs/{id}/scores` (multipart `file`), `PATCH /api/songs/{id}/scores/{score}` (`{is_masked}`), `DELETE …`. `url`
  est une adresse **signée, relative et de courte durée** (`/api/scores/12/file?expires=…&signature=…`, 2 heures ; 10 minutes
  pour l'adresse de l'admin d'une partition masquée), qui s'ouvre dans un nouvel onglet sans jeton. Un membre ne reçoit pas
  les partitions masquées. Chaque ligne du répertoire porte `first_link` (`{url, type}`) et `first_score` (`{id, name, url}`,
  jamais une partition masquée). Les erreurs de l'onglet (lien expiré, partition retirée, trop d'ouvertures) sont un texte en
  français servi par le back.
- **Types et données** : `SongLink`, `SongLinkType`, `SongScore` ; `links?` et `scores?` dans `Song`, `first_link?` et
  `first_score?` dans `SongListItem` (optionnels : un back plus ancien ne casse rien) ; `links` dans `SongInput`. Fonctions
  pures dans `features/songs/links.ts` (`getLinkType`, comme le back ; `getLinkLabel`, `getFileSizeLabel`,
  `getScoreFileRefusal`). API `upload-song-score.ts` (FormData, `onUploadProgress`), `update-song-score.ts`,
  `delete-song-score.ts` ; hooks `useUploadSongScore`, `useUpdateSongScore`, `useDeleteSongScore`
  (`use-song-score-mutations.ts`), qui rechargent `songKeys.all`.
- **Formulaire, bloc « Liens »** (`SongLinksField`, dans `SongInfoCard`) : une adresse par ligne, icône YouTube ou lien
  (`getLinkType`), « Ajouter un lien » (focus sur la nouvelle ligne), croix « Retirer le lien N » (focus au lien qui prend sa
  place, sinon à « Ajouter un lien » : la croix disparaît avec sa ligne), message à 10 liens. Schéma `songLinksSchema` : https
  (« Le lien doit être une adresse https (https://…). », message du back), 2000 caractères, sans doublon ; l'erreur s'affiche
  sous la ligne, qui prend le focus. Les liens partent avec le chant (PUT complet) : `SongLoader` exige `links` dans la réponse.
- **Formulaire, bloc « Partitions »** (`SongScoresField`) : les partitions ne partent pas avec « Enregistrer le chant ».
  Le bloc les lit dans le cache du chant (`song.scores`, transmis par `SongLoader`), sans copie locale : chaque envoi,
  masquage ou retrait recharge le chant (le hook attend ce rechargement), et la liste et ses adresses signées suivent
  (revue de la PR).
  « Ajouter une partition » ouvre le choix du fichier et l'envoie aussitôt, avec une barre de progression (un envoi à la
  fois) ; un fichier qui n'est ni PDF, ni JPEG, ni PNG (extension ou type annoncé par le navigateur : « partition (1) » sans
  extension passe), ou de plus de 10 Mo, est refusé avant l'envoi (le back lit aussi le contenu : un texte
  renommé en `.pdf` revient en notification). Chaque partition tient sur deux rangées (revue de la PR : sur une seule, la
  colonne étroite du formulaire écrasait le nom) : son nom (lien vers le fichier, nouvel onglet), sa taille et « Masquée : seul
  l'admin la voit », puis la case « Masquer » (`role="switch"`, nouvel état affiché dès l'appui, un masquage à la fois) et
  « Retirer », avec confirmation (feuille en bas sur
  mobile). Pendant un envoi, les commandes sont `aria-disabled` et non `disabled` (désactivées, elles perdraient le focus
  du clavier) ; après un retrait, le focus passe à « Ajouter une partition ». Pour un nouveau chant : « Les partitions
  s'ajoutent une fois le chant enregistré. » Les notifications sont posées par les hooks (`use-song-score-mutations.ts`) et
  non par le formulaire : elles s'affichent même s'il est quitté pendant un envoi (revue de la PR). Échecs : 403, 404, 413
  (refus d'un nginx avant le back, `isPayloadTooLargeError` de `lib/api-errors.ts` : « La partition est trop lourde pour
  être envoyée : 10 Mo au plus. ») et 422 (raison du back).
- **Fiche** (`SongMedia`, sous l'auteur et les pages) : « Écouter · YouTube », « Écouter · partitions-chorale.fr » (le domaine),
  puis les partitions (« nom, 391 Ko », « · masquée » pour l'admin) ; chaque lien s'ouvre dans un nouvel onglet
  (`rel="noopener noreferrer"`, « (nouvel onglet) » lu par les lecteurs d'écran).
- **Répertoire** (`SongQuickButtons`) : boutons « Écouter » (premier lien : icône YouTube ou casque) et « Partition » (première
  partition visible) de 44 px, nouvel onglet, nom accessible « Écouter « Titre » (nouvel onglet) », info-bulle. En mobile,
  avant le chevron : la ligne est réorganisée, le lien de la fiche est sur le titre et couvre la ligne
  (`after:absolute after:inset-0`, ligne `relative`), les boutons sont posés au-dessus (`relative z-10`) : un lien ne peut
  pas en contenir un autre. En web, une colonne sans titre visible (« Écouter et partition » pour les lecteurs d'écran), avant
  le chevron.
- **Adresses sûres** : la fiche, le formulaire et les boutons du répertoire ne posent dans un `href` qu'une adresse sûre
  (`links.ts`) : https pour un lien (`isSafeLinkUrl`), relative à l'appli ou https pour une partition (`isSafeScoreUrl`) ;
  défense en profondeur contre une adresse `javascript:` restée en base, le back et le formulaire n'acceptant déjà que https
  (revue de la PR). Vérifié avec un lien `javascript:` posé un instant en base, hors
  validation : ni bloc « Écouter » sur la fiche, ni bouton dans le répertoire.
- **Adresses à jour** : `useSongs` (répertoire, choix d'un chant) et `useSong` (fiche, formulaire) sont en
  `refetchOnWindowFocus: true`, malgré le réglage général : au retour sur un onglet resté ouvert, après 30 s (`staleTime`), la
  liste et la fiche sont rechargées, avec des adresses signées neuves (revue de la PR). Le formulaire ne relit pas ses valeurs.
- **nginx** : `client_max_body_size 12m` (`nginx.conf`, `nginx.railway.conf`) : au-dessus des 10 Mo d'une partition et de son
  enveloppe multipart (1 Mo par défaut).
- **Vérifié contre le vrai back** (branches `feature/kan-100-liens-partitions`, base de dev, compte admin ; liens et
  partitions d'essai retirés ensuite, aucun fichier restant) à 1440 px en clair, à 1024 px et à 390 px en sombre :
  - liens : adresse `http` refusée sous le champ (focus, aucune requête), PUT avec les deux liens et tous les autres champs,
    focus après chaque croix ;
  - partitions : fichier texte refusé avant l'envoi, texte renommé en `.pdf` refusé par le back (notification), PDF de 400 Ko
    et de 2 Mo envoyés (barre de progression vue, focus gardé sur « Ajouter une partition »), adresse signée suivie
    (200, `application/pdf`, `inline`, `no-store`, `nosniff`), masquage (adresse de l'admin valable 10 minutes), lien altéré
    (texte du back en français), retrait confirmé (focus sur « Ajouter une partition »), 413 réel (nginx local du back ramené
    un instant à 1 Mo : notification dédiée) ;
  - fiche et répertoire : liens et partition sur la fiche, boutons du répertoire de 44 px, atteints au-dessus du lien de la
    ligne, lignes de même hauteur, aucun défilement horizontal à 390, 1024 et 1440 px ;
  - compte membre (jeton de test supprimé ensuite) : partition masquée absente de la fiche et de la liste, liens présents ;
  - après la revue, à 390 px en sombre : ligne d'une partition sur deux rangées (nom de 80 caractères sur toute la largeur),
    notification d'un envoi de 9 Mo terminé après la sortie du formulaire, affichée sur le répertoire ; partitions lues dans
    le cache (envoi, masquage avec adresse de l'admin rechargée, démasquage avec le focus gardé sur la case, retrait) ;
    répertoire rechargé au retour sur l'onglet après 30 s, pas avant (`onFocus` du cache de requêtes appelé dans la page).

  **Non vérifié** : l'ouverture dans un vrai nouvel onglet (l'adresse a été suivie par `fetch`), un vrai téléphone, un
  lecteur d'écran réel, la préprod (volume Railway).

## Messes chantées (KAN-99)

Ticket KAN-99 (lot 5, décisions du cadrage) : un groupe de chants composés ensemble (Kyrie, Gloria, Sanctus, Agnus de la « Messe
de saint Boniface »). « Messe chantée » s'écrit toujours en deux mots.

- **Back** : `GET /api/mass-settings` (trois rôles, par nom, chacune avec `songs_count` et `songs: [{id, title}]`), `POST`,
  `PUT` et `DELETE /api/mass-settings/{id}` (admin, `{name, composer}` : nom unique sans casse ni accents, 422 « Cette messe
  chantée existe déjà. »). Un chant envoie `mass_setting_id` (une au plus, `null` pour aucune) et reçoit `mass_setting: {id,
  name, composer}` ou `null` (liste, ajout, modification) ; la fiche y ajoute tous les chants du groupe (`songs`).
  `GET /api/songs?mass_setting=` : ses chants seulement. Supprimer une messe chantée laisse ses chants sans groupe.
- **Types et données** : `MassSetting`, `MassSettingInput` ; `mass_setting` dans `Song` et `SongListItem`, `mass_setting_id`
  dans `SongInput`, `mass_setting` dans `SongsQuery`. `useMassSettings` (`songKeys.massSettings()`, sous `songKeys.all`),
  `useSaveMassSetting`, `useDeleteMassSetting` (rechargent `songKeys.all`). Libellés dans `features/songs/mass-settings.ts`.
- **Écran « Messes chantées »** (`/songs/mass-settings`, `paths.massSettings`, `MassSettingsPage`, admin) : ouvert par le
  bouton « Messes chantées » du répertoire (`MassSettingsLink`, icône seule sous `lg`). Une ligne par messe chantée : nom,
  « Compositeur · 2 chants », ses chants en liens vers leur fiche, « Modifier » et « Supprimer ». Fenêtre
  `MassSettingFormDialog` (« Nom », « Compositeur (facultatif) »). Suppression confirmée (`DeleteMassSettingDialog` : « 2 chants
  y sont rattachés : ils resteront au répertoire, sans messe chantée. »), liste rechargée à l'ouverture pour un compte à jour.
- **Formulaire d'un chant** (`SongMassSettingField`, dans `SongInfoCard` après les livrets) : liste native « Messe chantée
  (facultatif) », « Aucune » puis les messes chantées (« Nom (Compositeur) »). Une messe chantée supprimée pendant la saisie est
  retirée du formulaire dès que la liste rechargée ne la contient plus (comme une page de livret), et le retrait est dit sous
  le champ (« La messe chantée de ce chant vient d'être supprimée : il n'en a plus. », calculé pendant le rendu, revue de la
  PR). `SongLoader` exige
  `mass_setting` dans la réponse (le PUT est complet).
- **Fiche** (`SongMassSetting`) : bloc « MESSE CHANTÉE », son nom, « · Compositeur », et les autres chants du groupe en liens.
- **Répertoire** : choix d'une messe chantée au-dessus de la liste (« Messe chantée : Toutes »), à côté du livret. Les deux
  listes passent par `FilterSelect` (liste native commune, qui remplace `LibrettoSelect` de KAN-96), en attendant la fenêtre
  de filtres de KAN-102. Choix oublié si la messe chantée disparaît (`useSongsFilters`). Dès `lg`, recherche, livret et messe
  chantée sont sur une ligne qui passe à la ligne quand la place manque (vérifié à 1024 px : la messe chantée passe dessous,
  sans défilement horizontal) ; les pastilles des catégories sont dessous, et non plus à droite de la recherche comme sur la
  maquette web (trois champs ne laissaient plus de place, revue de la PR).
- **Vérifié contre le vrai back** (branches `feature/kan-99-messes-chantees`, base de dev migrée, compte admin ; messe chantée
  d'essai supprimée ensuite, ses deux chants sans groupe) à 1440 px en clair et à 390 px en sombre : écran vide puis ajout
  (nom et compositeur), rattachement d'un chant depuis son formulaire (PUT `mass_setting_id`), fiche (bloc et lien vers le
  Sanctus du groupe), filtre « Messe de saint Boniface » (2 chants), écran avec les chants du groupe, suppression confirmée.
  **Non vérifié** : un lecteur d'écran réel.

## Noms usuels (KAN-98)

Ticket KAN-98 (lot 5, décision du cadrage) : les noms sous lesquels la chorale connaît aussi un chant (« Cantique de Noël »
pour « Minuit, chrétiens »), 10 au plus.

- **Back** : `aliases` (liste, vide sans nom usuel) dans `SongResource` et dans le corps du POST et du PUT (10 au plus, 255
  caractères chacun, ni vide ni en double sans casse ni accents ; absent d'un PUT : inchangés). La recherche du répertoire
  couvre les noms usuels, et chaque ligne porte `matched_alias`, le nom usuel qui a fait trouver le chant (`null` quand le
  titre ou l'auteur suffisent). Le choix d'un chant dans une messe passe par la même route.
- **Formulaire** (`SongAliasesField`, sous le titre dans `SongInfoCard`) : saisie à étiquettes. Entrée ou « Ajouter » ajoute
  le nom tapé (Entrée n'envoie jamais le formulaire du chant depuis ce champ), et un nom tapé sans Entrée est ajouté quand le
  champ perd le focus, par exemple sur « Enregistrer le chant ». La croix d'une étiquette (« Retirer « … » ») la retire et
  rend le focus au champ. Nom vide ignoré ; doublon sans casse ni accents refusé (`getAliasKey`, comme `Str::ascii` du back :
  « « cantique de noel » est déjà dans la liste. ») ; à dix, l'ajout est refusé avec la raison, sans désactiver le champ ni
  « Ajouter » (désactivés, ils perdaient le focus au dixième ajout, revue de la PR). Schéma : `aliases` (10 au plus, en
  filet). Une 422 sur `aliases` s'affiche sous le champ, qui reçoit le focus (`fieldState`, `field.ref`, `SHOWN_FIELD`) ;
  celle d'un nom précis (`aliases.0`) part en notification. `aliases` et `matched_alias` sont optionnels dans les types :
  un back antérieur à KAN-98 n'affiche rien au lieu de casser la fiche.
- **Fiche** (`SongDetailView`) : « Aussi appelé : Cantique de Noël · O Holy Night » sous le titre.
- **Répertoire et choix d'un chant** : « Aussi appelé « O Holy Night » » en italique sous le titre de la ligne trouvée par un
  nom usuel (`getMatchedAliasLabel`), en mobile, en web et dans `SongPickerDialog`. Nom accessible de la recherche :
  « Rechercher un titre, un nom usuel, un auteur ou une page ».
- **Vérifié contre le vrai back** (branches `feature/kan-98-noms-usuels`, base de dev migrée, compte admin ; noms d'essai
  retirés ensuite du chant « Minuit, chrétiens ») à 1440 px en clair et à 390 px en sombre : ajout par Entrée, doublon
  « cantique de noel » refusé (aucune requête), nom tapé sans Entrée ajouté à l'enregistrement (PUT `["Cantique de Noël",
  "O Holy Night"]`), fiche « Aussi appelé », recherche « holy » dans le répertoire et dans le choix d'un chant d'une messe
  (rien n'y a été choisi), retrait des deux noms (focus rendu au champ, PUT `[]`) ; après la revue, dix noms ajoutés au
  clavier sans perte du focus, onzième refusé avec la raison (rien d'enregistré), 422 sur `aliases` simulée dans la page :
  message sous le champ et focus. **Non vérifié** : un lecteur d'écran réel.

## Livrets (KAN-96)

Ticket KAN-96 (lot 5, décisions du cadrage) : la page d'un chant dans chaque livret de la chorale.

- **Back** : `GET /api/libretti` (trois rôles, dans l'ordre de création, chacun avec `songs_count`), `POST`, `PUT` et
  `DELETE /api/libretti/{id}` (admin, `{name, color}` : nom unique sans casse ni accents, 422 « Ce livret existe déjà. » ;
  une couleur, celle de la couverture). Un chant envoie `libretti: [{libretto_id, page}]` (page de 1 à 9999, une par
  livret ; plusieurs chants peuvent partager une page) et reçoit `libretti: [{id, name, color, page}]` (liste, fiche,
  ajout, modification). `GET /api/songs?libretto=` : ses chants seulement, triés par page. Un nombre seul dans la recherche
  trouve les chants de cette page exacte (41 et non 141), dans le livret choisi sinon dans tous. Supprimer un livret retire
  les pages, les chants restent.
- **Types** : `Libretto`, `SongLibretto` (livret et page), `LibrettoInput` ; `libretti` dans `Song`, `SongListItem` et
  `SongInput` ; `libretto` dans `SongsQuery`. Fonctions pures dans `features/songs/libretti.ts` (`getShownPage`,
  `getLibrettoPageLabel`, libellés des comptes).
- **Données** : `useLibretti` (`songKeys.libretti()`, sous `songKeys.all`), `useSaveLibretto`, `useDeleteLibretto` (ils
  rechargent `songKeys.all` : répertoire, fiches et livrets ; la composition des messes ne montre pas les pages).
- **Écran « Livrets »** (`/songs/libretti`, `paths.libretti`, `LibrettiPage`, admin) : ouvert par le bouton « Livrets » du
  répertoire (`LibrettiLink`, icône seule sous `lg`). Sur le modèle de « Catégories » : une ligne par livret (couleur, nom,
  « 5 chants », « Modifier », « Supprimer »), « Ajouter ». Fenêtre `LibrettoFormDialog` (« Nom », « Couleur de la
  couverture », sélecteur natif ; bloquée pendant l'envoi). Suppression avec confirmation (`DeleteLibrettoDialog` : « 4 chants
  ont une page dans ce livret : ils la perdront, sans quitter le répertoire. »).
- **Formulaire d'un chant** (`SongLibrettiField`, dans `SongInfoCard`, après les catégories) : « Livrets et pages
  (facultatif) », une ligne par livret (couleur, nom, « p. » et un champ de 4 chiffres) ; vide, le chant n'est pas dans ce
  livret. La valeur du formulaire ne garde que les livrets où le chant a une page (`libretti: [{libretto_id, page}]`, la
  page en texte) : une page effacée retire sa ligne, et les erreurs se lisent par rang, comme celles du back
  (`libretti.0.page`, posées sous la ligne). Règle `songLibrettoSchema` (« Page de 1 à 9999. »). La référence de focus du
  champ `libretti` est posée sur la première page refusée : « Enregistrer » y amène le focus. `SongLoader` n'ouvre pas le
  formulaire si la réponse n'a pas `libretti` (le PUT est complet). Pas d'écran de saisie en série (décision du cadrage).
- **Répertoire** : choix d'un livret au-dessus de la liste (`FilterSelect` depuis KAN-99, liste native « Livret : Tous les livrets »,
  `dark:scheme-dark`, à côté de la recherche dès `lg`, dessous sous `lg` ; en attendant la fenêtre de filtres de KAN-102),
  page remise à 1 et livret supprimé oublié (`useSongsFilters(categories, libretti)`). Page montrée (`getShownPage`,
  décision du cadrage) : celle du livret choisi, sinon celle du premier livret du chant. Web : colonne « Livret » (« ● Livret
  bleu · p. 41 ») à la place de la cote (restée sur la fiche) ; mobile : « ● p. 41 » à droite du titre (un lecteur d'écran
  entend « Livret bleu, page 41 »). Recherche « Titre, auteur ou page ». L'en-tête passe à la ligne sous 390 px : trois
  boutons d'admin (Catégories, Livrets, Ajouter) recouvraient le titre.
- **Fiche** (`SongMeta`) : sous « Auteur · Cote 041 », toutes les pages (« ● Livret bleu, p. 41 ● Livret rouge, p. 12 »),
  puis les catégories.
- **Vérifié contre le vrai back** (branches `feature/kan-96-livrets`, base de dev migrée, compte admin ; livrets d'essai
  supprimés ensuite, leurs pages avec eux) à 1440 px en clair et à 390 px en sombre : écran « Livrets » vide puis deux livrets,
  doublon « livret BLEU » refusé sous le champ (focus), couleur choisie, suppression confirmée (« 4 chants ont une page… »,
  chants gardés) ; formulaire (page 0 refusée sous la ligne avec le focus, sans requête ; PUT `[{1, 41}, {2, 12}]`) ;
  fiche (pages sous l'auteur) ; répertoire (colonne « Livret », « Livret rouge » trié par page 1, 7, 12, 90 ; « 41 » trouve
  les trois chants de la page 41 et pas la page 141 ; lignes mobiles « ● p. 41 », sans défilement horizontal). **Non
  vérifié** : un lecteur d'écran réel, un vrai téléphone.

## Strophes d'un chant (KAN-97)

Ticket KAN-97 (lot 5, décisions du 1er décembre 2026 et du cadrage du lot) : titres parlants, type « Autre », glisser-déposer.

- **Back** : trois types (`couplet`, `refrain`, `autre`) ; une strophe « autre » porte un libellé saisi (`label`, 50
  caractères, obligatoire pour ce type et refusé pour les autres : le front ne l'envoie que pour elle, `toSectionsPayload`).
  Chaque strophe reçoit `display_label` (« Couplet 2 », « Refrain », ou « Refrain 2 » quand le chant en a plusieurs,
  « Pont ») et `display_number`, calculés par le back ; les paroles publiques renvoient `label`, le libellé affiché.
  `GET /api/songs/section-labels` (admin) : les libellés « autre » déjà utilisés, du plus utilisé au moins utilisé,
  regroupés sans casse ni accents. L'ancien type `pont` est devenu un « autre » libellé « Pont » (migration du back).
- **Carte d'une strophe** (`SongSectionCard`) : poignée de glisser-déposer, titre (`h3` en Cormorant Garamond, chiffres
  alignés `lining-nums`, sinon « Couplet 1 » se lirait « Couplet ı » ; bleu pour un refrain), flèches ; type en trois
  segments (Couplet, Refrain, Autre) ; pour « Autre », champ « Libellé » (indication « Pont, Coda, Antienne… ») qui
  propose les libellés déjà utilisés (un seul `<datalist>`, posé par l'éditeur ; `useSectionLabels`,
  `songKeys.sectionLabels()`, rechargé avec le répertoire) ; texte ; « Numéro » et « Supprimer ». **La pastille de rang a
  disparu** : la carte est un groupe (`role="group"`) nommé par son titre, et ses champs le citent (« Texte de « Couplet 2 » »,
  « Numéro de « Couplet 2 » (facultatif) », « Supprimer « Couplet 2 » », « Type de « Couplet 2 » »).
- **Titres et numéros** (`getSectionTitles`, `getDisplayNumbers` de `sections.ts`) : calculés dans le formulaire comme le
  back (`VerseNumbering`, `SectionLabels`), pour suivre la saisie : le numéro saisi l'emporte ; sinon un couplet suit le
  couplet précédent, un refrain suit le refrain précédent seulement si le chant en a plusieurs, une strophe « autre » n'a que
  son numéro saisi. **Numéro automatique en gris** : le champ « Numéro » vide l'affiche en indication (`placeholder`) ;
  saisi, le numéro reste attaché à la strophe quand elle est déplacée.
- **Validation** (`songSectionSchema`, `superRefine`) : libellé obligatoire pour « Autre » (« Le libellé d'une strophe
  « Autre » est obligatoire. », message du back) et 50 caractères au plus ; l'erreur s'affiche sous le champ, qui prend le
  focus.
- **Glisser-déposer** : par la poignée (souris, doigt, clavier), en plus des flèches. La copie qui suit le pointeur montre le
  titre et le premier vers (`renderPreview`, `getFirstLine`), sans champs : elle est posée hors du formulaire. Annonces de la
  liste commune, avec le titre (« Fin du déplacement : « Coda » en position 2 sur 6. ») ; après une suppression, « Strophe
  « Couplet 2 » supprimée. »
- **Fiche et programme public** (`SongLyrics`) : le libellé au-dessus de chaque strophe, en capitales de 13 px
  (« COUPLET 2 », « REFRAIN 2 », « PONT ») ; **plus de numéro cerclé**. Refrain dans son bloc (`chorus-label`), autres
  strophes en `verse-label`, avec le même retrait que le texte du refrain : tous les libellés sont alignés.
- **Composition** : chaque ligne de l'ordre de chant porte `display_label` (`getSectionLabel`) ; le résumé (« Coda · R1 · R2 ·
  C5 · Pont · C6 ») et les surtitres du programme et du PPTX (« Entrée · Couplet 5 ») viennent du back. « Refrain entre les
  couplets » répète le premier refrain, comme avant.
- **Vérifié contre le vrai back** (branches `feature/kan-97-strophes`, base de dev migrée, compte admin, chant et messe
  d'essai supprimés ensuite) : formulaire à 1440 px en clair et à 390 px en sombre, fiche à 1440 px en clair et en sombre et à
  390 px en clair, composition et paroles publiques à 390 px en sombre. Titres « Refrain 1 », « Couplet 1 », « Refrain 2 »,
  « Couplet 5 », « Pont », « Couplet 6 » identiques à ceux du back ; numéros automatiques en gris ; glissement à la souris
  (« Couplet 1 » passé en tête) et au clavier (Espace, flèche, Espace : annonce, focus rendu à la poignée) ; « Autre » puis
  « Coda » (titre mis à jour à la saisie, suggestion « Pont ») ; libellé vide refusé sous le champ (focus, aucune requête) ;
  PUT avec `label` pour les seules strophes « autre » ; fiche, composition (« Coda · R1 · R2 · C5 · Pont · C6 »), programme
  (« Entrée · Coda ») et paroles publiques ; aucun défilement horizontal à 390 px. Le glisser-déposer au clavier échoue quand
  le panneau du navigateur intégré est masqué (images ralenties : les positions ne sont pas mesurées) ; il réussit panneau
  affiché. **Non vérifié** : un vrai écran tactile, un lecteur d'écran réel, le choix d'une suggestion dans la liste native
  du `<datalist>` (chaque navigateur mobile l'affiche à sa façon).

## Catégories de chants

Ticket KAN-95 (lot 5, décision de l'utilisateur du 1er décembre 2026) : les thèmes liturgiques (KAN-23) deviennent des
**catégories**, chacune dans une **famille** : **temps liturgique** (liste fixe : Avent, Noël, Carême, Pâques, Temps
ordinaire), **ordinaire de la liturgie** (Entrée, Kyrie… Envoi, administrable) et **thème** (Marial, Pentecôte…,
administrable). Un chant peut en avoir plusieurs, dans plusieurs familles.

- **Back** : `GET /api/song-categories` (trois rôles ; chaque catégorie avec `family`, `code` du temps ou `null`, et
  `songs_count`), `POST`, `PUT` et `DELETE /api/song-categories/{id}` (admin, `{name, color, family}` avec `family` dans
  `ordinary`, `theme`). Un temps liturgique ne se crée, ne se modifie ni ne se supprime (422 sur `category`). Un chant envoie
  `category_ids` et reçoit `categories`, dans l'ordre de l'écran (temps, ordinaire, thèmes). Filtre `GET /api/songs?category=`.
  `/api/liturgical-themes`, `theme_ids`, `themes` et `?theme=` n'existent plus (PR back et front fusionnées ensemble).
- **Types** : `SongCategory` (`id`, `name`, `color`, `family`, `code`, `songs_count?`), `SongCategoryFamily`,
  `EditableSongCategoryFamily`. Fonctions pures dans `features/songs/categories.ts` (`groupByFamily`, `FAMILY_TITLES`,
  `EDITABLE_FAMILY_OPTIONS`, libellés des comptes).
- **Données** : `useSongCategories` (`songKeys.categories()`, sous `songKeys.all`), `useSaveSongCategory` (ajout sans `id`,
  modification avec), `useDeleteSongCategory`. Après un enregistrement ou une suppression, **tout le cache est marqué périmé**
  (`invalidateQueries()` sans clé) : une catégorie se lit jusque dans la composition et le programme des messes, dont
  `features/songs` ne connaît pas les clés ; seules les requêtes affichées repartent aussitôt (revue de la PR, vérifié : la
  composition d'une messe en cache passe à « périmée »). Le filtre du répertoire et du choix d'un chant oublie une catégorie
  qui n'est plus dans la liste chargée (`useSongsFilters(categories)`, pendant le rendu) : supprimée par un autre admin, elle
  laissait la liste filtrée sans pastille active (vérifié).
- **Écran « Catégories »** (`/songs/categories`, `paths.songCategories`, `SongCategoriesPage`, sous `RequireRole` admin) :
  ouvert par le bouton « Catégories » du répertoire (`CategoriesLink`, icône seule sous `lg`, nom accessible « Catégories de
  chants »). L'ancienne adresse `/songs/themes` y renvoie (`Navigate`). Trois sections : « Temps liturgiques » (liste fixe,
  lecture seule, avec une phrase qui le dit), « Ordinaire de la liturgie » et « Thèmes » (bouton « Ajouter » par famille, qui
  préchoisit la famille). Chaque ligne : pastille, nom, « 6 chants » ; « Modifier » et « Supprimer » (icônes seules sous
  `lg`, nom accessible complet). Dès `lg`, l'écran garde la largeur de la liste (`max-w-2xl`).
- **Fenêtre « Nouvelle catégorie » / « Modifier la catégorie »** (`CategoryFormDialog`, feuille en bas sur mobile) : Nom,
  Famille (`SegmentedControl` : Ordinaire de la liturgie, Thème ; changer reclasse la catégorie avec ses chants), Couleur
  (sélecteur natif). Le doublon dans la famille se juge côté back (422 sous le champ). Un refus sur la catégorie elle-même
  (`category`, un temps) part en toast (`getCategoryRefusal`). Le formulaire de la fenêtre arrête la propagation de son
  envoi (portail dans l'arbre React du formulaire du chant). Pendant l'envoi, la fenêtre ne se ferme pas (Échap, clic à côté,
  croix et « Annuler » désactivés ; la mutation est portée par la fenêtre) : démonté, le formulaire perdrait la réponse, donc
  la notification ou la coche de la catégorie créée (revue de la PR, vérifié avec une requête ralentie de 3 s).
- **Suppression** (`DeleteCategoryDialog`, décision du cadrage) : « Supprimer « Marial » ? » puis « 7 chants portent cette
  catégorie : ils la perdront, sans quitter le répertoire. » (« Aucun chant ne porte cette catégorie. » sinon). Pendant
  l'envoi, la fenêtre ne se ferme pas (`closeDisabled`). Toasts : « Catégorie supprimée. », temps refusé (422), 404, 403.
- **Formulaire d'un chant** (`SongCategoriesField`, dans `SongInfoCard`) : « Catégories (facultatif) », un sous-groupe par
  famille (légende « Temps liturgiques », « Ordinaire de la liturgie », « Thèmes »), pastilles à cocher avec la couleur, puis
  « + Nouvelle catégorie » : la catégorie créée est aussitôt cochée. Comme pour `sections`, `SongLoader` n'ouvre pas le
  formulaire si la réponse n'a pas `categories`. Une 422 sur `category_ids` (catégorie supprimée pendant l'enregistrement)
  part en toast (`getHiddenValidationMessage`).
- **Répertoire, fiche, choix d'un chant, composition** : pastilles de filtre `CategoryFilter` (toutes les catégories, rangées
  par famille, une à la fois ; elles laissent la place à la fenêtre de filtres de KAN-102), badges `CategoryBadges` (colonne
  « Catégories » en web, fiche), ligne « Auteur · ● Noël » en mobile, « John Francis Wade · Noël · Entrée » dans la
  composition (`getSongAuthorAndCategories`).
- **Vérifié contre le vrai back** (branches `feature/kan-95-categories`, base de dev migrée : « Carême » et « Temps
  ordinaire », thèmes du jeu de démonstration, sont devenus des temps avec leurs chants) à 1440 px en clair et à 390 px en
  sombre : `/songs/themes` renvoie à `/songs/categories` ; trois familles et comptes de chants ; ajout d'un thème (famille
  préchoisie), reclassement dans l'ordinaire, doublon « kyrie » refusé sous le champ (focus), confirmation « 5 chants portent
  cette catégorie… » puis annulation, suppression d'une catégorie sans chant ; formulaire d'un chant (catégories par
  famille, « Entrée » ajoutée puis retirée, badges « Noël, Entrée » sur la fiche, ligne de la composition) ; filtre « Noël »
  (`?category=2`, 8 chants) ; feuille d'ajout et formulaire à 390 px sans défilement horizontal, boutons de ligne de 44 px.
  **Non vérifié** : le hors-ligne, un lecteur d'écran réel.

## Thèmes liturgiques (KAN-23, remplacés par les catégories de KAN-95)

Ticket KAN-23 (US-03). Maquettes `03-Repertoire-et-voix` : liste déroulante « Thème liturgique » de l'édition, pastilles de
filtre et colonne Thème du répertoire, badge de la fiche. **Décisions du cadrage (30 novembre 2026)**, qui s'écartent des
maquettes : les thèmes sont **administrables** par l'admin (ajout et modification, pas de suppression), leur couleur est
**libre**, et un cantique peut en avoir **plusieurs**.

- **Back** : `GET /api/liturgical-themes` (trois rôles), `POST` et `PUT /api/liturgical-themes/{id}` (admin, `{name, color}`,
  nom unique sans tenir compte de la casse, couleur `#rrggbb`). Type `LiturgicalTheme` (`id`, `name`, `color`). Un cantique
  envoie `theme_ids` (liste complète : vide pour n'en garder aucun) et reçoit `themes`, dans l'ordre de la liste des thèmes.
  Filtre `GET /api/songs?theme={id}`. Thèmes de départ (migration du back) : Avent, Noël, Pâques, Pentecôte, Marial, aux
  couleurs de la maquette.
- **Données** : `useLiturgicalThemes` (`songKeys.themes()`, sous `songKeys.all`), `useSaveLiturgicalTheme` (ajout sans `id`,
  modification avec), qui invalide `songKeys.all` : thèmes et répertoire (badges) sont rechargés.
- **Écran « Thèmes liturgiques »** (`/songs/themes`, `paths.songThemes`, `LiturgicalThemesPage`, sous `RequireRole` admin ; un
  membre qui l'ouvre est renvoyé au répertoire) : ouvert par le bouton « Thèmes » du répertoire (`ThemesLink`, `RoleGuard`
  admin : icône seule sous `lg`, nom accessible « Thèmes liturgiques »). Aucune maquette : en-tête de « Gestion des rôles »
  (retour, titre, « N thèmes »), « + Ajouter un thème », lignes du répertoire en mobile et carte en web ; chaque ligne a
  sa pastille, son nom et « Modifier ». Dès `lg`, l'écran garde la largeur de la liste (`max-w-2xl`).
- **Fenêtre « Nouveau thème » / « Modifier le thème »** (`ThemeFormDialog`, feuille en bas sur mobile, fenêtre centrée dès
  `md`) : « Nom » et « Couleur » (sélecteur natif `type="color"`, la valeur `#rrggbb` écrite à côté ; Bleu CFF au départ d'un
  ajout). Schéma `liturgicalThemeSchema` (nom obligatoire, 50 caractères au plus). Le doublon se juge côté back : 422 « Ce
  thème existe déjà. » sous le champ. Le formulaire de la fenêtre arrête la propagation de son envoi : rendue dans un
  portail, elle reste dans l'arbre React du formulaire du cantique, qui serait sinon enregistré avec elle.
- **Formulaire d'un cantique** (`SongThemesField`, dans `SongInfoCard`) : « Thèmes liturgiques (facultatif) », pastilles à
  cocher avec la couleur de chaque thème (comme `ChoiceChips`), puis « + Nouveau thème » : le thème créé dans la fenêtre est
  aussitôt coché. Thèmes indisponibles (chargement, erreur avec « Réessayer ») : les thèmes déjà choisis restent dans
  `theme_ids` et repartent avec l'enregistrement. Comme pour `sections`, `SongLoader` n'ouvre pas le formulaire si la
  réponse n'a pas `themes` (relation conditionnelle côté back) : le PUT complet enverrait sinon `theme_ids: []` et
  effacerait les thèmes (revue de la PR). Une 422 sur `theme_ids` (rare) part en toast (`getHiddenValidationMessage`).
- **Répertoire** : pastilles de filtre (`ThemeFilter`, même pastille que le filtre de voix des membres, `aria-pressed`) :
  rangée qui défile sous la recherche en mobile, avec la couleur ; à droite de la recherche en web, texte seul (maquette),
  sur plusieurs lignes au-delà de cinq ou six thèmes. Un thème choisi ramène en page 1 (`useSongsFilters`, même motif que les
  membres) ; le filtre n'est pas gardé dans l'URL. Sans thème chargé, pas de pastilles. Lignes mobiles « Auteur · ● Noël ·
  ● Marial » (`SongRowDetails`), colonne « Thème » en web (`ThemeBadges`, « - » sans thème).
- **Fiche** : `SongMeta` ajoute un badge par thème (`ThemeBadges`) après « Auteur · Cote 041 ».
- **Vérifié contre le vrai back** (branches `feature/kan-23-theme-liturgique`, base de dev migrée, cantiques de démonstration
  avec leur thème) : répertoire à 1440 px en clair et en sombre et à 390 px (pastilles, colonne Thème, lignes, bouton
  « Thèmes », pas de défilement horizontal), filtre « Noël » (4 cantiques, compteur inchangé), écran « Thèmes » à 1440 et
  390 px, ajout (« noël » refusé sous le champ, « Carême » ajouté), modification d'une couleur, « Nouveau thème » depuis le
  formulaire (thème coché, cantique **non** enregistré, Entrée et Échap compris), nom vide refusé côté client, enregistrement
  d'un cantique avec Pâques puis badge sur la fiche, feuille du bas en mobile sombre, membre (jeton de test supprimé ensuite) :
  ni « Thèmes » ni « Ajouter », pastilles et badges visibles, `/songs/themes` renvoie au répertoire. Les thèmes de test ont
  été retirés de la base. **Non vérifié** : le hors-ligne, un lecteur d'écran réel.

## Messes

Route `/masses` (`paths.masses`, `MassesListPage` de `features/masses`), pour tous les rôles. Maquettes
`05-Messes-et-PPTX/{mobile,web}/01-Liste-messes` et `02-Creation-messe`. Ticket KAN-21 (US-16).

- **Back** : `GET /api/masses?period=upcoming|past&page=` (20 par page ; « À venir » à partir du jour même, à l'heure de la
  chorale, de la plus proche ; « Passées » de la plus récente) et `POST /api/masses` (`{date, liturgical_name, prayer_cycle}`,
  201, la messe avec ses parties vides). Type `Mass` calqué sur `MassResource` : `liturgical_season` (`advent`, `christmas`,
  `lent`, `easter`, `ordinary`) est **calculé par le back** d'après la date, jamais saisi ; `parts_count` et `ready_parts_count`
  (parties qui ont un cantique) ne viennent que de la liste. `PUT` et `DELETE /api/masses/{mass}` existent côté back, sans écran
  (aucune maquette).
- **Liste** : « Messes » et « + Nouvelle messe » (tous les rôles), onglets « À venir » (par défaut) et « Passées »
  (`MassesTabs`, `SegmentedControl` dont les segments prennent la largeur du libellé dès `lg` grâce à `itemClassName`) ; changer
  d'onglet ramène à la page 1 (`useMassesFilters`). Deux mises en page (`useMediaQuery`) : cartes sous `lg` (bloc date
  `MassDateBlock` « DIM. 25 OCT. », nom en Cormorant Garamond, badges du temps et du cycle ; toute la carte ouvre la
  composition) ; tableau dès `lg` (Date, Nom liturgique, Temps, Cycle, Chants « 0 / 7 parties », « Composer »). Dès `xl`, les
  colonnes prennent les largeurs de la maquette ; entre 1024 et 1280 px, marges resserrées et nom à la ligne entre les mots :
  le tableau tient sans défilement à 1024 px. États : chargement, liste vide (« Aucune messe à venir. », « Aucune messe
  passée. »), erreur avec « Réessayer », 403 sans bouton, pagination et page devenue trop grande (`usePageInRange`).
  `useMasses` et `useCreateMass` sont en `networkMode: 'always'`.
- **Badges** : `SeasonBadge` (contour, pastille de la couleur liturgique, nom : « Temps ordinaire », « Avent », « Noël »,
  « Carême », « Pâques ») et `CycleBadge` (« Année A »), en 13 px (repères relevés sur les maquettes, comme « REFRAIN »). En
  sombre, le bloc date et le badge du cycle prennent `secondary` : `muted` y est le gris des cartes, ils disparaissaient.
- **Nouvelle messe** (`CreateMassDialog`, `CreateMassForm`) : écran plein sous `lg` (« Annuler » en haut à gauche, « Créer et
  composer » en bas), fenêtre centrée de 560 px dès `lg` (Date et Nom liturgique sur une ligne, croix « Fermer », « Annuler » et
  « Créer et composer » en bas à droite). Date : sélecteur natif (`type="date"`, bornes 2000 à 2100 comme le back), **prochain
  dimanche** par défaut (le jour même un dimanche, à l'heure de la chorale). Nom liturgique : focus à l'ouverture dès `lg`
  seulement (sur un téléphone, le clavier cacherait la date, le cycle et le bouton ; revue de la PR), 255 caractères au plus. Cycle en trois tuiles (`CyclePicker`, radios natifs), **coché d'après la date** (`getLiturgicalCycle` :
  l'année change au premier dimanche de l'Avent, l'année liturgique qui se termine en 2026 est l'année A) ; changer la date
  recoche le cycle tant qu'il est celui proposé, un cycle choisi à la main est gardé. Schéma `massSchema` ; une 422 est posée
  sous le champ (`applyServerErrors`, focus), 403 et autres erreurs en toast. Succès : toast « Messe créée. », la fenêtre se
  ferme et `/masses/:id` s'ouvre. **Pendant l'envoi** (dès l'appui, validation comprise : `busy`, posé par le formulaire), la
  fenêtre ne se ferme pas (Échap, clic à côté, « Annuler », croix désactivés) et un second appui est ignoré, le bouton restant
  en chargement : fermée, la fenêtre perdait la réponse (messe créée sans toast ni composition), et deux appuis rapides
  créaient deux messes (revue de la PR). Vérifié avec une requête ralentie de 3 s : Échap ignoré, trois Entrée pour un seul
  envoi, puis toast et composition ; la garde est levée après une erreur de validation ou une 422.
- **Depuis KAN-105** (voir « Lecture et modification d'une messe ») : une carte, ou le nom d'une ligne du tableau, ouvre le
  programme en lecture (`/masses/:uuid`) ; « Modifier » (ancien « Composer ») ouvre la modification (`/masses/:uuid/edit`),
  comme « Créer et modifier » (ancien « Créer et composer ») et « Dupliquer et modifier ». Les adresses portent l'UUID de la
  messe. Les passages ci-dessus et ci-dessous qui citent `/masses/:id` ou « Composer » décrivent l'avant.
- **Dupliquer une messe** (KAN-24, US-21, maquettes `05-Duplication-messe`) : icône de copie (`DuplicateMassButton`, 44 px, nom
  accessible « Dupliquer {nom} ») à droite de chaque carte en mobile (bouton posé à côté du lien de la carte, jamais dedans) et
  après « Composer » en web. Elle ouvre « Dupliquer la messe » (`DuplicateMassDialog`, `DuplicateMassForm`) : feuille en bas avec
  sa poignée sous `lg`, fenêtre centrée de 560 px dès `lg`, comme « Nouvelle messe ». Rappel de la source : encadré avec l'icône
  en mobile (« À partir de **nom** (29 nov.). Les chants et l'ordre des strophes sont repris. »), description en web (« À
  partir de « nom » : … »). Champs communs avec « Nouvelle messe » (`MassFields` : date, nom, cycle recoché d'après la date
  tant qu'il n'a pas été choisi à la main), cycle en boutons d'une ligne « Année A » sous `lg` (`CyclePicker compact`), tuiles
  dès `lg`. **Valeurs proposées** (`getDuplicateDefaults`, décision du cadrage) : le dimanche qui suit la messe source, ou le
  prochain dimanche si cette date est passée ; le nom de la source, à corriger ; le cycle de la date. « Dupliquer et modifier »
  (`useDuplicateMass`, `POST /api/masses/{id}/duplicate`, `networkMode: 'always'`) : toast « Messe dupliquée. », la fenêtre se
  ferme et la composition de la copie s'ouvre. Mêmes gardes que « Nouvelle messe » pendant l'envoi (fenêtre bloquée dès
  l'appui, second appui ignoré, date et nom en lecture seule) ; 422 sous le champ, 404 « Cette messe n'existe plus. » (fenêtre
  fermée, listes rechargées), 403 et autres erreurs en toast. Les toasts sont posés par le hook : ils s'affichent même si la
  liste est quittée pendant l'envoi (revue de la PR). La fenêtre garde sa messe après la fermeture, le temps de l'animation.
- **Chiffres alignés** : les noms des messes (cartes, tableau, titre de la composition) portent `lining-nums`. Cormorant Garamond
  dessine par défaut des chiffres elzéviriens (« 1er » se lisait « ıer »), alors que les maquettes ont des chiffres alignés
  (relevé avec KAN-7, en agrandissant les PNG).
- **Mesures relevées sur les PNG** : nom des messes en 21 px (mobile et web), badges en 13 px, bloc date de 52 px de large
  (numéro en 22 px, jour et mois en 11 px), titre « Nouvelle messe » en 34 px (30 px en web), tuiles de 84 px de haut (72 px en
  web), lettre du cycle en 34 px (30 px en web), fenêtre de 560 px. Les libellés des boutons restent en 16 px (15 px sur les
  maquettes).
- **Écarts avec les maquettes** : « Fête » (Toussaint, Christ Roi) n'existe pas, ces
  messes affichent le temps de leur date ; onglets de 44 px de haut en web (38 px sur la maquette) ; champs de 48 px (52 px sur
  la maquette mobile) ; Modifier et Supprimer n'ont pas d'écran. Duplication (KAN-24) : légende « Cycle liturgique » aussi en
  mobile (« Cycle » sur la maquette mobile), icône de 44 px (38 px sur la maquette web) ; feuille mobile à 6 px au plus de la
  maquette (relevé dans le DOM), fenêtre web à 5 px.
- **Vérifié contre le vrai back** (branches `feature/kan-21-creer-messe`, base de dev, compte admin, 11 messes de démonstration
  créées puis supprimées) à 1440 px et 390 px, en clair et en sombre, et à 1024 px : création depuis la fenêtre (201, écran
  « Bientôt » de la composition, toast), cycle recoché d'après la date et cycle choisi à la main gardé, nom vide refusé côté
  client (focus, aucune requête), vraie 422 d'une date hors bornes (sous le champ, focus), « Annuler » et Échap, onglets et tri,
  « N / 7 parties », temps et cycle, aucun défilement horizontal ; positions relevées dans le DOM à 1 ou 2 px de la maquette web
  (colonnes du tableau) et à 4 px de la maquette mobile (écran de création). **Non vérifié** : un compte membre ou secrétaire à
  l'écran (droits couverts par les tests du back), le 403 et l'erreur réseau à l'écran, un lecteur d'écran réel, le hors-ligne.
- **Duplication vérifiée contre le vrai back** (branches `feature/kan-24-dupliquer-messe`, base de dev, compte admin, messe de
  démonstration composée, sa copie ensuite retirée) à 1440, 1024 et 390 px, en clair et en sombre : valeurs proposées pour une
  source à venir (dimanche suivant) et passée (prochain dimanche), nom modifié, « Dupliquer et modifier » ouvre la composition de
  la copie avec le même ordre de chant (refrain répété, couplet décoché) et « 4 / 7 parties prêtes » ; « Nouvelle messe »
  inchangée (cycle recoché d'après la date, tuiles) ; tableau sans défilement à 1024 px. **Non vérifié** : la 404 et la 403 à
  l'écran (couvertes par les tests du back), un lecteur d'écran réel.

## Lecture et modification d'une messe (KAN-105)

Ticket KAN-105 (lot 6, décisions du 1er décembre 2026 et du cadrage du lot du 2 décembre 2026) : une messe a deux pages, la
lecture du programme, ouverte avec ou sans connexion, et la modification. Les adresses portent l'**UUID** de la messe.

- **Adresses** (`lib/paths.ts`) :
  - `/masses/:uuid` (`paths.mass`, `getMassPath`) : programme en lecture, et lien partagé ;
  - `/masses/:uuid/edit` (`paths.massEdit`, `getMassEditPath(uuid, view)`) : modification ;
  - `/masses/:uuid/parts/:partId` (`paths.massLyrics`, `getMassLyricsPath`) : paroles d'un chant du programme ;
  - `/masses/:uuid/program` (ancien écran « Programme ») renvoie à `/masses/:uuid/edit?view=preview`
    (`MassProgramRedirectPage`) ;
  - `/public/masses/:token` et `/public/masses/:token/parts/:partId` (anciens liens de partage de KAN-11) : `LegacyMassLinkPage`
    demande l'UUID au back (`GET /api/public/masses/{jeton}`, `useLegacyMassLink`) puis remplace l'adresse par la nouvelle ;
    jeton inconnu : « Programme introuvable ».
  Une adresse qui n'est pas un UUID (`parseMassUuid` de `reading.ts`, ancien numéro `/masses/42` compris) donne « Messe
  introuvable » ou « Programme introuvable », sans appel au back.
- **Données** : toutes les routes `/api/masses/{mass}` prennent l'UUID (PR du back de KAN-105). Types : `uuid` dans `Mass` et
  `MassProgram` (plus de `share_token`) ; `MassStatusChange` (`id`, `uuid`, `status`, ancien `MassShare`) ; `PublicMassLink`.
  Fonctions d'API, hooks et clés de cache (`massKeys`) prennent l'UUID (`massUuid`) ; la duplication envoie `sourceUuid`.
- **Mise en page** (`app/layouts/reading-layout.tsx`, `ReadingLayout`, sans guard) : un compte actif lit la messe dans
  l'application (barre d'onglets ou latérale, onglet Messes actif) ; un visiteur ou un compte en attente, dans `PublicLayout`.
  Les pages font le même choix (`useIsMember`), par la même règle (`isActiveUser` de `features/auth`, revue de la PR). Un
  compte connecté qu'on n'a pas pu lire (`GET /api/me` en échec, réseau ou serveur) n'est traité ni en visiteur (un brouillon
  lui serait « pas encore publié ») ni en membre : « Impossible de charger votre compte. » et « Réessayer »
  (`FullScreenError` de `guards.tsx`, revue de la PR).
- **Lecture, connecté** (`MassReading`) : retour « Messes », date complète, nom, badges (statut, temps, cycle), « Animation : »
  (s'il y a des animateurs), « Modifier » (bouton plein) et « Partager le programme », puis « Programme des chants »
  (`PublicProgram`, les parties chantées tirées de la composition par `getProgramSongs` : un chant et au moins une strophe
  cochée, comme le back pour le public). Un brouillon s'y lit, avec le rappel « Brouillon : seuls les membres connectés voient ce
  programme. Marquez-le comme prêt, dans « Modifier », pour le partager. ». Colonne de 760 px (`max-w-190`), comme la page
  publique.
- **Lecture, sans connexion** : la page publique de KAN-11 (marque, date, nom, temps, cycle, « Programme des chants », pied),
  par `GET /api/public/masses/{uuid}`. Brouillon : 404 avec le code `MASS_NOT_PUBLISHED` (`isMassNotPublishedError`), affiché
  « Ce programme n'est pas encore publié » (« La chorale le prépare : il se lira à cette adresse dès qu'il sera prêt. ») ;
  autre 404 : « Programme introuvable » (« Ce lien ne mène à aucun programme : vérifiez l'adresse reçue. »). `PublicLoader`
  fait ce tri ; `PublicNotFound` et `PublicNotPublished` sont dans `public-not-found.tsx`.
- **Paroles** (`MassLyricsPage`) : sans connexion, la route publique (refusée pour un brouillon) ; connecté, les strophes
  cochées tirées de la composition dans l'ordre de chant (`getPartLyrics`, comme le back), brouillon compris, sans la marque
  (`PublicLyrics brand={false}`). Partie absente du programme : « Chant introuvable » avec « Retour au programme »
  (`ProgramSongNotFound`).
- **Modification** (`MassEditPage`, `MassEdit`, titre de l'onglet « Modifier la messe ») : en-tête `MassEditHeader` (repris de
  l'ancien en-tête de la composition) : retour « Programme » vers la lecture (chevron seul sous `lg`), « N / 7 parties
  prêtes » et l'icône de partage en haut à droite sous `lg`, nom, date, badges, animation (`MassAnimators`, modifiable par la
  secrétaire et l'admin), puis « Marquer comme prêt » / « Repasser en brouillon », « Diapositives » (KAN-124, voir
  « Diapositives d'une messe ») et dès `lg` « Partager le programme » et « Télécharger le PPTX » (« Générer le PPTX » avant KAN-128). Ensuite deux vues (`SegmentedControl`) : « Composition » (`MassComposition`, inchangée hors de son en-tête)
  et « Aperçu » (`MassProgramPreview` : aperçu de la 1re diapositive et liste des parties ; sous `lg`, « Télécharger le PPTX » fixé en
  bas). La vue est dans l'adresse (`?view=preview`) ; changer de vue remplace l'entrée de l'historique et ne touche qu'à ce
  paramètre (revue de la PR). « Prévisualiser le programme » et sa barre fixée en bas de la composition ont disparu.
- **Pictogrammes** : `PartIcon` (une note, `Music` de lucide) remplace la pastille numérotée (`PartNumber`, retiré) dans les
  cartes des parties et dans la liste de l'aperçu : pleine quand la partie a un chant, en pointillés sinon. Les numéros
  disparaissent aussi du détail d'une partie (« ENTRÉE » au lieu de « 1 · ENTRÉE ») et du choix d'un chant. La structure des
  messes (KAN-107) donnera un pictogramme par type d'élément.
- **Partage** (`useShareProgram`) : le lien est l'adresse de la lecture (`/masses/{uuid}`), connue sans requête ; brouillon :
  bouton grisé et notification, comme avant (KAN-110). Le statut lu vient de la composition (`useMass`), rechargée à chaque
  ouverture et à chaque retour sur la fenêtre, même dans les 30 s du `staleTime` (`refetchOnMount` et `refetchOnWindowFocus` à
  `'always'`, comme le programme avant) : un statut changé ailleurs est repris avant un nouveau partage (revue de la PR). Pas
  pendant un envoi de la composition (`isMutating` sur `massKeys.composition`) : la réponse d'une lecture partie avant lui
  écraserait sa mise à jour optimiste, et c'est la réponse de l'envoi qui fait foi (revue de la PR).
- **Liste** : voir « Messes » (carte et nom vers la lecture, « Modifier » vers la modification ; le lien du nom couvre la ligne
  du tableau, les boutons sont posés au-dessus, comme dans le répertoire).
- **Pages non indexées** : `<meta name="robots" content="noindex, nofollow">` dans `index.html`, pour tout le site (interne).
- Retirés : `MassCompositionPage`, `MassProgramPage`, `PublicMassPage`, `PublicMassLyricsPage`, `MassCompositionHeader`,
  `MassProgramMobileHeader` et `MassProgramWebHeader`, `PreviewProgramButton` et `PreviewProgramBar`, `parseMassId`,
  `getMassProgramPath`, `getPublicMassPath`, `getPublicMassLyricsPath`.
- **Vérifié contre le vrai back** (branches `feature/kan-105-lecture-modification`, base de dev migrée, compte admin ; jeton mis
  de côté le temps des essais sans connexion, puis rendu) :
  - connecté, à 1440 px en sombre et en clair : lecture d'un brouillon (rappel, partage grisé, deux chants au programme) et d'un
    programme terminé (animation, partage qui copie `http://localhost:5173/masses/{uuid}`) ; paroles d'un brouillon ; modification
    (actions, vues, pictogrammes pleins et en pointillés) ; aperçu ; `/masses/{uuid}/program` vers `…/edit?view=preview` ;
    liste (nom vers la lecture, « Modifier » et la copie au-dessus du lien, aucun défilement) ; `/masses/84` : « Messe
    introuvable » ; « Créer et modifier » ouvre la modification de la nouvelle messe (messe d'essai supprimée ensuite) ;
  - connecté, à 390 px en sombre : lecture, modification (icône de partage en haut, vues), aperçu avec « Générer le PPTX » fixé
    en bas, aucun défilement horizontal ;
  - sans connexion, à 390 px en sombre et à 1440 px en clair : programme public d'un programme terminé (marque, ni statut, ni
    animation, ni « Modifier », pas de barre d'onglets) ; brouillon : « Ce programme n'est pas encore publié » ; UUID inconnu et
    `/masses/84` : « Programme introuvable » ; ancien lien et ancien lien des paroles vers les nouvelles adresses ; jeton
    inconnu : « Programme introuvable » ; `/masses/{uuid}/edit` vers la connexion ; `noindex` présent.

  **Non vérifié** : un vrai partage natif sur un téléphone, un lecteur d'écran réel, un compte en attente (même règle qu'un
  visiteur, déduit du code).

## Structure des messes et éléments d'une messe (KAN-107)

Ticket KAN-107 (lot 6, décisions du cadrage du 2 décembre 2026) : une seule structure, celle de la chorale, réglée par l'admin et
la secrétaire ; une nouvelle messe en recopie les éléments ; dans une messe, on ajoute, retire et déplace des éléments, et on
saisit le texte de ceux qui en portent. Les deux temps prévus au cadrage sont livrés ensemble (une PR par repo).

- **Back** : `GET /api/mass-structure` (trois rôles) et `PUT /api/mass-structure` (admin et secrétaire, `{elements: [...]}`, la
  liste complète dans l'ordre ; un élément sans `id` est créé, un élément absent retiré de la structure, les messes gardent
  leur copie). Types `MassStructureElement` (`id`, `label`, `kind`, `category` `{id, name}` ou null, `sunday_only`,
  `allows_song`, `allows_text`) et `MassStructureElementInput`. Un élément de messe (`MassPart`) porte maintenant `position`,
  `label`, `kind`, `category_id`, `allows_song`, `allows_text` et `text` ; **`type` a disparu**.
- **Types d'élément** (`MassElementKind`, `elements.ts`) : chant (note), lecture (livre), prière (mains), annonce (porte-voix),
  antienne (rouleau), autre (point). `PartIcon` prend le type : pastille pleine quand l'élément est renseigné (un chant choisi,
  un texte saisi). Un chant accepte toujours un chant ; un autre élément, toujours un texte, et un chant s'il est coché « Avec
  un chant » (psaume, prière universelle) ; un chant coché « Peut aussi être récité » accepte aussi un texte (Credo, Pater).
- **« Réglages des messes »** (`/masses/settings`, `paths.massesConfig`, `MassesConfigPage`, `RequireRole` admin et
  secrétaire ; le segment fixe `settings` l'emporte sur `/masses/:uuid`) : ouvert par « Réglages » de la liste des messes
  (`MassesConfigLink`, icône seule sous `lg`, `RoleGuard`). Retour « Messes », titre, puis « Structure de messe »
  (`MassStructureForm`) : une carte par élément dans la liste triable commune (KAN-93), avec poignée, pictogramme, libellé,
  flèches ; « Type » et « Catégorie des chants » (ordinaire de la liturgie, `useSongCategories` exporté par
  `features/songs`, seulement pour un élément qui accepte un chant) ; « Dimanche seulement » ; « Avec un chant (refrain) »
  pour un élément non chanté, « Peut aussi être récité (texte) » pour un chant ; « Retirer ». « Ajouter un élément » (50 au
  plus) et « Enregistrer la structure » (collé au-dessus de la barre d'onglets sous `lg`). Garde des saisies non enregistrées.
  Le formulaire ne s'ouvre que sur une structure relue à l'ouverture (`MassStructureLoader`, `useMassStructure` avec
  `fresh`, soit `refetchOnMount: 'always'`, puis `isFetchedAfterMount`) : l'envoi est complet. Une catégorie absente du menu (reclassée hors de l'ordinaire entre-temps) n'est pas reprise dans le formulaire
  (`toStructureFormValues`), que le back refuserait sinon. Schéma `massStructureSchema` (libellé obligatoire, 100 caractères, unique sans
  casse ni accents comme le back) ; une 422 sur un libellé est posée sous le champ, une autre (élément retiré entre-temps) part
  en notification (`applyShownServerErrors` de `lib/form-errors.ts`, qui lit aussi la 422 sans faire confiance à son corps :
  un champ sans message n'est pas posé, pour tous les formulaires ; revue de la PR). Corps du `PUT` : `toStructureInput` (ce qu'accepte un élément ramené à son type, catégorie envoyée
  seulement s'il accepte un chant).
- **Composition** (`MassComposition`) : les éléments de la messe, dans leur ordre, nommés par leur libellé (`getPartLabel`), dans
  la liste triable commune (KAN-93 : poignée de glisser-déposer, flèches, annonces) ; un déplacement envoie la liste complète
  (`useSetMassPartOrder`, mise à jour optimiste, retour en arrière sur un échec). Chaque carte s'ouvre (accordéon sous `lg`,
  panneau de droite dès `lg`) sur le détail de l'élément (`MassPartDetails`) : pour un élément qui accepte un chant, le chant et
  l'ordre de ses strophes, ou « Choisir un chant » ; puis, pour tout élément, son libellé et son texte s'il en porte
  (`MassPartEditor` : « Enregistrer l'élément » n'envoie que ce qui a changé, libellé et texte sans les blancs autour, comme le
  back les range ; un texte vidé, ou fait de seuls blancs, est retiré ; bouton grisé tant que le libellé est vide, champs en
  lecture seule pendant l'envoi, la réponse remontant l'éditeur ; une saisie non enregistrée est gardée hors de l'éditeur,
  `MassPartDraftsProvider` autour de la modification et `useMassPartDrafts` : changer d'élément, replier la carte ou passer
  à l'aperçu ne la perd pas, et quitter l'écran avec une saisie en attente demande confirmation ; seules comptent les saisies
  des éléments encore dans la messe, `partIds`, un élément retiré depuis un autre appareil ne retenant pas la sortie, revue de
  la PR) et « Retirer
  l'élément » (confirmation, `RemoveMassPartDialog` : il part avec son chant et son texte, la structure ne change pas). Sous
  `lg`, toucher un élément vide l'ouvre (le choix du chant est dans le détail), au lieu d'ouvrir directement le choix.
  « Ajouter un élément » sous la liste (`AddMassPartDialog`) : un élément de la structure ou un nouvel élément (libellé et
  type, ce qu'il accepte suivant son type comme dans la structure), ajouté en dernier, puis montré. La boîte, montée avec la composition, ne lit la structure qu'à son ouverture
  (`useMassStructure({ enabled: open })`, revue de la PR) : ouvrir une messe ne la demande pas ; un échec affiche « Impossible
  de charger la structure. » et « Réessayer ». L'élément montré après l'ajout est celui que la réponse donne en plus des
  éléments connus (`partIds`, avec notre libellé), et non le dernier de la liste. Un élément non chanté (lecture, annonce…) montre son type et le début de son texte,
  ou « aucun texte saisi ». « N / M chants » (`getReadyPartsLabel`, `getSongsCountLabel`) compte les éléments qui acceptent un
  chant, dans l'en-tête de la modification comme dans la colonne « Chants » de la liste (le back compte de même). Hooks
  `useAddMassPart`, `useUpdateMassPart`, `useRemoveMassPart`, `useSetMassPartOrder` (`use-mass-parts.ts`), dans la même file que
  le choix d'un chant (`composition-mutation.ts`).
- **Aperçu du programme** : le back n'y liste encore que les éléments qui acceptent un chant (KAN-112 y ajoutera les autres) ;
  leur pictogramme est la note.

## Heure d'une messe et messe dominicale (KAN-106)

Ticket KAN-106 (lot 6, décisions du cadrage du 2 décembre 2026) : créer une messe en quelques gestes (dimanche prochain,
heure habituelle, messe dominicale ou non). L'heure par défaut est un réglage de la chorale, dans « Réglages des messes ».

- **Back** : `time` (« 10:30 » ou null) et `is_sunday_mass` dans `MassResource` (type `Mass`) et le programme (`MassProgram`),
  `time` dans le programme public (`PublicMass`). `MassInput` porte `time?` et `is_sunday_mass?` : sans `time`, le back prend
  l'heure habituelle (création) ou celle de la source (duplication), `null` veut dire sans heure ; sans case, il la coche un
  dimanche ou un samedi à partir de 16 h. Seule une messe dominicale reçoit les éléments « Dimanche seulement » de la
  structure (KAN-107). `GET` et `PATCH /api/choir-settings` (`ChoirSettings` : `mass_time`, ou null), lus par les trois rôles,
  réglés par l'admin et la secrétaire ; API `api/choir-settings.ts`, hooks `useChoirSettings` (option `fresh` :
  `refetchOnMount: 'always'`) et `useUpdateChoirSettings` (`use-choir-settings.ts`, cache `massKeys.choirSettings()`).
- **Champs d'une messe** (`MassFields`, création et duplication) : « Date » avec le bouton « Dimanche prochain » au bout de la
  ligne du libellé (`labelAction`, nouvelle prop de `FormField` ; même date que celle proposée à l'ouverture, `getNextSunday` :
  le jour même un dimanche), « Heure » (facultatif, `type="time"`), « Messe dominicale » (case, `Controller`), puis le nom et
  le cycle. Dès `lg`, date et heure sur une ligne, le reste sur toute la largeur ; l'ordre du focus suit l'écran. Changer la
  date ou l'heure coche la case proposée (`getSundayMassSuggestion` : dimanche, ou samedi à partir de 16 h, comme le back)
  tant que la case est celle proposée, comme le cycle : une case changée à la main est gardée. Schéma `massSchema` (`time` :
  vide ou « HH:MM ») ; corps du POST `toMassInput` (heure vide envoyée en `null`).
- **« Nouvelle messe »** : l'heure préremplie est l'heure habituelle. `CreateMassDialog` lit les réglages dès la liste des
  messes (fenêtre fermée), pour s'ouvrir avec l'heure ; le formulaire attend la fin de cette lecture (« Chargement… », rare).
  Si les réglages n'ont pas pu être lus et que le champ est resté intact, `time` n'est pas envoyé : le back met l'heure
  habituelle (`keepDefaultTime`). Sous la case : « Avec les éléments du dimanche : Gloria, 2e lecture et Credo. », lus dans la
  structure à l'ouverture de la fenêtre (`useSundayOnlyLabels` avec `enabled`, `getSundayOnlyHint`), rien tant qu'elle n'est
  pas lue.
- **« Dupliquer la messe »** : l'heure et la case de la source, modifiables (`getDuplicateDefaults`) ; le rappel de la source
  porte son heure (« (6 déc., 18 h) ») ; sous la case, « Les éléments restent ceux de la messe copiée. » (le back copie les
  éléments de la source, quelle que soit la case). Une heure effacée donne une copie sans heure.
- **Affichage de l'heure** (`formatMassTime` : « 18 h », « 10 h 30 ») : sous le mois dans le bloc date de la liste
  (`MassDateBlock`, lu « dimanche 6 décembre 2026 à 18 h ») ; « Dimanche 6 décembre 2026 à 18 h » en tête de la lecture d'un
  programme (`MassReading`) et du programme public (`PublicMassHeader`, `formatMassDateTime`) ; « Dim. 6 déc. · 18 h » dans
  l'en-tête de la modification. Sans heure, rien n'est ajouté. Le même jour, la liste range les messes par heure (back).
- **« Réglages des messes »** : section « Heure habituelle » au-dessus de la structure (`MassTimeSetting`) : « Heure des
  messes » (facultatif) et « Enregistrer l'heure » ; champ vide, aucune heure proposée. Relue à chaque ouverture de l'écran.
  Toast « Heure habituelle enregistrée. » ou « … retirée. » ; une 422 sous le champ. Pas de garde des saisies non
  enregistrées sur ce champ seul (`useBlocker` n'en admet qu'une par écran, celle de la structure).
- **Vérifié contre le vrai back** (branches `feature/kan-106-creation`, base de dev migrée, compte admin ; messes d'essai
  supprimées ensuite, heure habituelle remise à vide) à 1440 px en sombre et en clair, à 390 px en clair et en sombre :
  heure habituelle enregistrée (PATCH 200, toast) puis proposée par « Nouvelle messe » ; case cochée le dimanche 6 décembre,
  décochée au mercredi 9, décochée au samedi 12 à 10 h puis cochée à 18 h, case décochée à la main gardée après « Dimanche
  prochain » ; création (201 : 18:00, dominicale, 21 éléments) ; heure dans la liste (bloc date), la lecture, la modification
  et le programme public (compte retiré le temps de l'essai) ; duplication préremplie (« (6 déc., 18 h) », 18:00, case cochée),
  heure effacée : copie sans heure, case et 21 éléments gardés ; feuille de duplication et formulaire mobile sans défilement
  horizontal ; date et heure alignées dès `lg`. **Non vérifié** : la création quand les réglages n'ont pas pu être lus (heure
  laissée au back), un lecteur d'écran réel, un vrai téléphone (sélecteurs natifs de date et d'heure).

## Lectures du jour de l'AELF (KAN-109)

Ticket KAN-109 (lot 6, décisions du cadrage du 2 décembre 2026) : les lectures du jour arrivent de l'AELF dans le programme,
copiées dans la messe ; le texte reste aux membres, le public voit la référence et le titre.

- **Back** : un élément de messe porte `reading` (`lecture_1`, `psaume`, `lecture_2`, `acclamation`, `evangile`, ou null),
  `reference` et `title` (le refrain pour le psaume) ; le texte va dans `text`. `POST /api/masses/{uuid}/readings` les
  récupère (503 `AELF_UNAVAILABLE` si l'AELF ne répond pas, 422 sur `readings` sans lecture ce jour-là) ; la création et la
  duplication aussi, et `meta.readings` dit l'issue (`fetched`, `unavailable`, `missing`, `not_needed`) : `createMass` et
  `duplicateMass` rendent `{mass, readings}` (`CreatedMass`). `GET /api/liturgical-days/{date}?is_sunday_mass=` : le nom du
  jour proposé. Réglage de la chorale `aelf_zone` (calendrier, `afrique` par défaut). Le programme public
  (`PublicMassPart`) a `title` (le chant, ou null), `reference` et `reading_title`, jamais le texte. Depuis la revue de la PR
  back : le jour liturgique ne vaut que pour une date à moins de deux ans (422 sinon : aucun nom proposé) ; les routes qui
  appellent l'AELF (jour liturgique, récupération, création, duplication) partagent une limite de 30 appels par minute et
  par compte (429) ; après un échec, l'AELF n'est plus appelée pendant une minute (503 aussitôt) ; `meta.readings` peut
  valoir `outdated` (date changée pendant l'appel, rien d'écrit ; sans avertissement à l'écran).
- **Fichiers** : `api/mass-readings.ts` (`fetchMassReadings`, `getLiturgicalDay`), `hooks/use-mass-readings.ts`
  (`useFetchMassReadings`, dans la file de la composition ; `useLiturgicalDay`, sans nouvel essai, gardé 24 h),
  `readings.ts` (libellés des lectures et des calendriers, `isAelfUnavailableError`, `getReadingsErrorMessage`,
  `getCreatedReadingsWarning`, `hasReadingContent`), `massKeys.liturgicalDay`.
- **« Lectures du jour »** (`MassReadingsBar`, au-dessus de la composition, seulement si la messe a un élément de lecture) :
  « Pas encore récupérées de l'AELF. » ou « Récupérées de l'AELF : … », et « Récupérer les lectures du jour » (bouton plein
  sans lecture, à contour sinon). Avec des lectures déjà là, confirmation d'abord (`ReplaceReadingsDialog` : leur texte, même
  retouché, sera remplacé ; une saisie non enregistrée sur un élément de lecture aussi, oubliée par le hook avant que la
  réponse ne remonte les éditeurs). Toasts du hook : « Lectures du jour récupérées. », ou la raison de l'échec (« L'AELF ne répond pas
  pour l'instant : réessayez dans un moment. », raison du 422) ; le bouton reste pour réessayer.
- **Composition** : la carte d'un élément de lecture montre le début de son titre plutôt que celui de son texte, et sa
  référence en dessous ; son détail, un encadré « Lecture du jour (AELF) » (référence, titre) au-dessus du libellé et du texte.
- **« Nouvelle messe »** : le nom liturgique est proposé par l'AELF pour la date choisie (le dimanche pour une messe
  dominicale du samedi), après 400 ms sans changement de date ni de case (attendues ensemble : un seul appel quand on change
  l'une puis l'autre, revue de la PR) ; il remplit le champ tant qu'il est vide ou porte la
  proposition précédente (un nom tapé est gardé), avec l'aide « Nom proposé par l'AELF pour ce jour. ». AELF muette : rien
  de proposé ; une date sans nom (AELF muette, date à plus de deux ans) retire le nom proposé pour l'ancienne date, s'il n'a
  pas été retouché ; un envoi pendant que le nom suit encore l'ancienne date est retenu (« Le nom proposé se met à jour pour
  la nouvelle date : un instant. », effacé dès que le nom suit ; revue de la PR).
  Après la création ou une duplication, `meta.readings` à `unavailable` ajoute l'avertissement « Les lectures du jour n'ont
  pas été récupérées : l'AELF ne répond pas. Réessayez avec « Récupérer les lectures du jour ». » (`missing` : « L'AELF ne
  donne pas de lectures pour ce jour. »). La duplication garde le nom de la source (KAN-24).
- **Programme** (`PublicProgram`, titre « Programme » au lieu de « Programme des chants ») : à leur place, les lectures avec
  leur référence et leur titre ; pour un membre (`getProgramParts`, tiré de la composition), « Lire le texte » ouvre le texte
  sous la ligne (`aria-expanded`). Le psaume chanté garde son lien « Paroles ». Programme vide : « Rien n'est encore prévu
  pour cette messe. »
- **Structure** : « Lecture du jour (AELF) » (facultatif) sur chaque élément, une lecture une seule fois (même message que le
  back) ; envoyée dans le `PUT` (`reading`), un élément qui en reçoit une accepte un texte. « Ajouter un élément » reprend la
  lecture d'un élément de la structure.
- **« Réglages des messes »** : section « Lectures du jour » (`AelfZoneSetting`) : « Calendrier liturgique » (Afrique, dont
  Madagascar, par défaut ; Belgique, Canada, France, Luxembourg, Monaco, Romain, Suisse) et « Enregistrer le calendrier ».
  Un nouveau calendrier oublie les noms déjà proposés (`removeQueries` sur `liturgical-day` : ils en dépendent, revue de la PR).
- **Vérifié contre le vrai back** (branches `feature/kan-109-lectures`, base de dev migrée, AELF réelle jointe par le back ;
  messes d'essai supprimées ensuite) à 1440 px en sombre et à 390 px en clair et en sombre : réglages (calendrier Afrique,
  cinq éléments de la structure avec leur lecture) ; « Nouvelle messe » avec « 2e dimanche de l'Avent » proposé, puis
  « Mercredi de la 2e semaine de l'Avent » au mercredi 9, nom tapé gardé après « Dimanche prochain » ; création avec les
  lectures (cartes et encadré du détail, texte dans l'éditeur) ; nouvelle récupération confirmée (POST 200, toast) ;
  programme d'un membre avec « Lire le texte » ; programme public sans texte (compte retiré le temps de l'essai) ; AELF
  coupée côté back (`KANTICA_AELF_ENABLED=false` le temps de l'essai) : 503 et toast, lectures gardées ; création sans
  lectures avec l'avertissement et « Pas encore récupérées », puis récupération après rétablissement. En préprod (3 décembre
  2026) : « Nouvelle messe » propose « 2e dimanche de l'Avent » pour le 6 décembre, nom de l'AELF jointe depuis Railway (rien
  créé). **Non vérifié** : un lecteur d'écran réel, un vrai téléphone.

## Suggestions de chants (KAN-108)

Ticket KAN-108 (lot 6, décisions du cadrage du 2 décembre 2026) : dans le choix d'un chant pour un élément d'une messe,
les chants qui conviennent viennent d'abord.

- **Back** : `GET /api/songs` reçoit `suggest_category` (la catégorie de l'ordinaire de l'élément) et `suggest_season` (le
  temps liturgique de la messe) ; les chants qui ont les deux viennent d'abord, puis ceux qui ont l'un des deux, puis le
  reste ; avec une recherche, son rang passe d'abord ; les thèmes ne comptent pas. Chaque ligne porte `suggested`.
- **Types** : `SongSuggestionContext` (`categoryId`, ou null ; `season`), exporté par `features/songs` ; `suggested?` dans
  `SongListItem`, `suggest_category?` et `suggest_season?` dans `SongsQuery`.
- **Choix d'un chant** (`SongPickerDialog`, prop `suggestFor`) : la requête porte le contexte (le cache le suit) ; un
  repère « Suggéré » (pastille `bg-secondary`, `text-link`) suit le titre des chants suggérés, et « Chanté le 15 nov. 2026 »
  (`formatLastSung`) s'affiche sous l'auteur et les catégories, sans changer l'ordre. La composition passe la catégorie de
  l'élément et le temps de la messe. Le répertoire n'en a pas. La catégorie n'est envoyée que si elle est encore dans
  l'ordinaire (catégories lues par le choix d'un chant) : copiée dans l'élément à la création de la messe, elle a pu être
  reclassée en thème depuis, et le back la refuserait (422), laissant la liste en erreur ; tant que les catégories se lisent,
  la liste part sans elle, puis se reclasse.
- **Vérifié contre le vrai back** (branches `feature/kan-108-suggestions`, base de dev, messe « 1 er Dimanche de l'avent »,
  rien choisi ni modifié) à 1440 px en sombre et à 390 px en sombre et en clair : chant d'entrée, les six chants de l'Avent
  « Suggéré » en tête (aucun chant de la base n'a la catégorie « Entrée »), puis les autres dans l'ordre du répertoire,
  « Chanté le … » sous les chants déjà chantés ; recherche « kyrie » : Kyrie XVII (Avent, suggéré) avant Kyrie VIII ;
  feuille sans défilement horizontal. **Non vérifié** : le groupe des chants qui ont les deux (catégorie et temps) à
  l'écran (couvert par les tests du back), un lecteur d'écran réel.

## Programme et PPTX sur tous les éléments (KAN-112)

Ticket KAN-112 (lot 6, décisions du cadrage du 2 décembre 2026) : le PPTX suit le programme, qui contient désormais des
lectures et des annonces.

- **Back** : le programme (`GET /api/masses/{uuid}/program`) liste **tous les éléments** dans leur ordre, chacun avec `kind`,
  `projected`, `slides_count` et, sans diapositive, `skip_reason` (`no_song`, `no_section`, `reading`, `not_projected`,
  `no_text`, `no_refrain`, `not_projectable`). Diapositives : les chants comme avant ; le refrain du psaume (« Psaume ·
  Refrain ») sans chant ; le texte d'une annonce, d'une prière ou d'une antienne cochée « Projeter » ; jamais une lecture.
  Un élément de messe porte `projected`, que `PUT …/parts/{part}` reçoit (annonce, prière, antienne seulement).
- **Types** : `MassProgramPart` gagne `kind`, `projected`, `skip_reason` (`ProgramSkipReason`) ; `MassPart` et
  `UpdateMassPartInput` gagnent `projected`.
- **Composition** : « Projeter » dans le détail d'une annonce, d'une prière ou d'une antienne (`MassPartProjectToggle`,
  `isProjectableKind`), enregistré dès l'appui (`useUpdateMassPart`, file de la composition), avec l'aide « Son texte aura
  sa diapositive dans le PPTX, sous son libellé. » ; un échec ouvre une notification.
- **Aperçu** (`ProgramParts`, titre « Programme ») : chaque élément avec le pictogramme de son type (plein quand il est
  projeté), son chant et son résumé, ou ce qui est projeté sans chant (« Refrain projeté · 1 diapositive », « Texte projeté ·
  2 diapositives », `getProjectedTextLabel` ; aussi sous un chant sans strophe cochée, dont seul le texte est projeté), ou la raison (`getIgnoredPartLabel`) : « Aucun chant choisi : non projeté »,
  « Aucune strophe chantée : non projeté », « Lecture : jamais projetée », « Non projeté : cochez « Projeter » dans la
  composition », « « Projeter » est coché, mais aucun texte n'est saisi », « Ni chant ni refrain : … », « Ne se projette
  pas ». Fond ambré seulement quand il manque quelque chose (chant, strophe, texte, refrain, `isActionableSkip`), pas pour
  une lecture ni une annonce non cochée.
- **Vérifié contre le vrai back** (branches `feature/kan-112-pptx`, base de dev, messe d'essai avec lectures de l'AELF et une
  annonce, supprimée ensuite) à 1440 px en sombre et à 390 px en clair : « Projeter » coché (PUT 200) ; aperçu de 22
  éléments avec leurs raisons, refrain du psaume en première diapositive, annonce « Texte projeté » ; PPTX généré (200,
  49 Ko) pour une messe sans chant. **Non vérifié** : le PPTX ouvert dans PowerPoint (aperçu macOS seulement pour KAN-19),
  un lecteur d'écran réel.

## Suivre la messe (KAN-111)

Ticket KAN-111 (lot 6, décisions du cadrage du 2 décembre 2026) : sur `/masses/{uuid}`, une longue page pour suivre la
messe sur un téléphone, élément par élément, sans dépendre du diaporama.

- **Back** : le programme public (`GET /api/public/masses/{uuid}`) donne le déroulé complet en une réponse : pour chaque
  élément, `kind`, le chant projeté (`title`, `author`, `sections` : paroles cochées dans l'ordre de chant), la lecture du
  jour (`reference`, `reading_title`, sans son texte) et le `text` d'une annonce ou d'une prière ; un élément vide n'y est
  pas. Type `PublicMassPart` étendu (`kind?`, `author?`, `sections?`, `text?`).
- **Membres** : `getProgramParts` (`reading.ts`) tire le même déroulé de la composition, avec en plus le texte de tout
  élément qui en porte (lectures comprises) ; `getSungSections` calcule les paroles dans l'ordre de chant (partagé avec
  `getPartLyrics`), `toSongSections` les met au format de la fiche du chant (partagé avec `PublicLyrics`).
- **Page** (`MassFollow`, pour le public comme pour les membres, à la place de l'ancien `PublicProgram`) :
  - une barre collée en haut : « A− » et « A+ » (`TextSizeButtons`, `useLyricsSize` : le même cran que la fiche d'un chant)
    et le mode sombre (`ThemeToggle`), puis « Écran maintenu allumé » quand c'est le cas ;
  - un sommaire (`nav`, « Sommaire ») : une ligne par élément (son nom, son chant, sinon la référence de sa lecture, sinon le
    début de son texte) ; un appui fait défiler jusqu'à l'élément et donne le focus à son titre, sans changer l'adresse
    (le retour arrière quitte la page) ;
  - le déroulé : chaque élément (`section`, titre `h2`) avec son chant (titre, auteur, paroles au format de la fiche :
    `SongLyrics`, refrain en bloc), sa lecture (référence, titre ou refrain du psaume) et son texte, à la taille des paroles.
- **Écran allumé** : `useWakeLock` (`hooks/`, API Screen Wake Lock) tant que la page est ouverte et qu'il y a quelque chose
  à suivre, repris au retour sur l'onglet (le navigateur le relâche en arrière-plan), une demande à la fois (deux demandes
  rapprochées prendraient deux verrous) ; rien sur un appareil qui ne le permet pas.
- Le lien « Paroles » et la page des paroles d'un chant (`/masses/{uuid}/parts/{id}`) restent servis (anciens liens), mais
  la page ne les propose plus : tout est sur elle. Pas de mode « Projeter » (décision du cadrage).
- **Vérifié contre le vrai back** (branches `feature/kan-111-suivre`, base de dev, messe d'essai avec un chant, les lectures
  de l'AELF et une annonce, supprimée ensuite) : membre à 1440 px en sombre (sommaire de sept éléments, déroulé, saut vers
  « Psaume » avec le focus sur son titre sous la barre collée, adresse inchangée, « A+ » de 26 à 28 px) ; public (compte
  retiré le temps de l'essai, messe prête) à 390 px en sombre puis en clair (thème changé depuis la barre) : lectures sans
  texte, annonce avec son texte, paroles au format de la fiche, pas de défilement horizontal. **Non vérifié** : l'écran
  maintenu allumé (la demande n'aboutit pas dans le navigateur intégré : un vrai téléphone le dira), un lecteur d'écran réel.

## Diapositives d'une messe (KAN-124, lot 9)

Décisions du cadrage du lot 9 (5 décembre 2026) : les diapositives d'une messe sont **enregistrées** par le back, puis
retouchées à la main dans l'éditeur (KAN-125 à KAN-127) ; le PPTX les lira (KAN-128). KAN-124 livre l'enregistrement, l'écran
qui les montre et les choix qu'attend une diapositive retouchée. Aucune maquette : écran fait d'après le besoin, sur le modèle
de l'aperçu (KAN-5) et de la modification d'une messe.

- **Back** (section « Diapositives enregistrées » de `kantica-back/CLAUDE.md`) : droit « modifier les messes » sur chaque route
  (403, avant le 404 d'une messe ou d'une diapositive inconnue) ; chaque réponse est la liste des diapositives dans l'ordre du
  diaporama :
  - `GET /api/masses/{uuid}/slides` : la première lecture les génère d'après le programme, chaque lecture les accorde ensuite
    à la messe (une diapositive non retouchée la suit ; une retouchée attend un choix ; une ajoutée n'est jamais touchée) ;
  - `POST …/slides/{slide}/refresh` (« Mettre à jour » : texte de la messe repris, retouches perdues ; 422 sur `slide` pour
    une diapositive ajoutée ou retirée de la messe), `POST …/slides/{slide}/keep` (« Garder mes retouches », ou « Garder »
    une diapositive retirée, qui devient une diapositive ajoutée), `DELETE …/slides/{slide}` et `POST …/slides/reset`
    (« Réinitialiser les diapositives ») ;
  - une diapositive (`MassSlideResource`) : `uuid`, `origin` (`generated` ou `added`), `part_id` (élément d'origine), `retouched`,
    `status` (`outdated` : la messe a changé depuis la retouche ; `removed` : sa source a quitté la messe ; `null`) et
    `objects`, dans l'ordre d'empilement. Une zone de texte (`type: 'text'`) a un seul style : `x`, `y`, `width`, `height` en
    pixels d'une diapositive de 1280 × 720, `text`, `font` (`Cormorant Garamond` ou `Source Sans 3`), `size` en points, `bold`,
    `italic`, `color`, `align`, `uppercase`, `letter_spacing` en points, `line_height`.
- **Code** :
  - types `MassSlide`, `MassSlideOrigin`, `MassSlideStatus`, `SlideObject` (`SlideTextObject`), `SlideFont`, `SlideTextAlign`,
    `MassSlideAction` (`types.ts`) ; API `api/mass-slides.ts` (`getMassSlides`, `applyMassSlideAction`, `resetMassSlides`) ;
  - hooks `useMassSlides` (`massKeys.slides(uuid)`, `networkMode: 'always'`, `refetchOnMount: 'always'` : la liste est
    accordée à la messe à chaque ouverture), `useMassSlideAction`, `useResetMassSlides` et `useIsSlideActionPending`
    (`use-mass-slide-actions.ts`, clé `massKeys.slideActions(uuid)`). La réponse d'une action remplace la liste du cache, après
    l'annulation d'une lecture en cours ; chaque réponse de la composition (`applyCompositionResponse`) invalide aussi les
    diapositives ;
  - fonctions pures dans `slides.ts` : `toSlideLength` (pixels sur 1280), `toSlideFontSize` (points sur 960),
    `getSlideFontFamily`, `getSlideBadge`, `getSlideTitle`, `keepSelection`.
- **Dessin** (`SlideView`) : le fond `slide` et le logo du masque du PPTX, communs à toutes, puis chaque zone de texte, en HTML
  et CSS : positions, tailles, polices et espacements en part de la largeur (`cqw` d'un conteneur `@container`). Retours à la
  ligne et lignes vides gardés (`whitespace-pre-wrap`), mot trop long coupé. `slide-view.tsx` importe la graisse normale de
  Cormorant Garamond (`@fontsource/cormorant-garamond/400.css`, celle des paroles) : l'interface ne charge que la 600.
- **Aperçu** de la modification (`MassProgramPreview`, `SlidePreview`) : la 1re diapositive enregistrée, retouches comprises,
  et non plus le gabarit recalculé (`toSlideUnits` et `SLIDE_WIDTH_PT` de `program.ts` retirés). Cadre en pointillés pendant
  le chargement, après un échec et sans diapositive.
- **Route** `/masses/:uuid/slides` (`paths.massSlides`, `getMassSlidesPath`, `MassSlidesPage`, onglet « Diapositives »), sous
  `RequireRight` « modifier les messes », comme la modification. **Chargée à part** (cadrage : l'éditeur sera lourd) : son
  `lazy` importe `features/masses/lazy.ts`, seconde entrée publique de la feature, que `index.ts` ne reprend pas (sinon l'écran
  retournerait dans le paquet principal). Le build en fait un fichier `lazy-*.js`.
- **Chargement à part et mises en ligne** (`lazyRoute` de `app/lazy-route.ts`, à reprendre pour tout écran chargé à part) :
  après une mise en ligne, les fichiers de l'ancienne version disparaissent (`/assets/` répond 404) et un onglet ouvert avant ne
  trouve plus l'écran. La route affiche alors `LazyRouteReload`, qui recharge la page à l'adresse demandée (pendant `lazy`,
  l'adresse est encore celle de l'écran d'avant) : la nouvelle version ouvre l'écran. Un seul rechargement en 10 s
  (`sessionStorage`, clé `kantica-lazy-reload`) ; au-delà, hors ligne ou sans stockage, `LazyRouteError` : « Impossible
  d'ouvrir cet écran : vérifiez la connexion, puis rechargez la page. » et « Recharger la page », à la place de l'erreur
  anglaise du routeur.
- **Entrée** : bouton « Diapositives » (icône `Presentation`, à contour) dans l'en-tête de la modification, après le changement
  de statut, en web comme en mobile.
- **Écran** (`MassSlides`, sous `MassLoader`) :
  - en-tête (`MassSlidesHeader`) : retour « Modifier la messe » (chevron seul sous `lg`), « Diapositives », « Nom · Mar. 8 déc. ·
    16 diapositives » ; dès `lg`, « Réinitialiser les diapositives » ;
  - dès `lg` (`SlidesWorkspace`) : miniatures à gauche (`SlideThumbnails`, liste « Miniatures » : numéro, diapositive en petit
    et repère ; chaque miniature est un bouton, `aria-current` sur la choisie, nommé « Diapositive 2 : Chant d'entrée ·
    Couplet 2, À mettre à jour »), puis la diapositive choisie, collée en haut pendant le défilement, « Diapositive 2 sur 16 »
    et les choix qu'elle attend (`SlidePendingNotice`, fond `warning`) ;
  - sous `lg` (`SlidesList`) : consultation seule (cadrage), chaque diapositive avec son numéro et son repère. Si une
    diapositive attend un choix : « Des diapositives retouchées attendent votre choix : ouvrez cet écran sur un ordinateur
    pour les mettre à jour ou les garder. » ;
  - messe sans diapositive (`SlidesEmpty` depuis KAN-126) : « Aucune diapositive pour l'instant. Choisissez un chant et ses
    strophes dans la messe, ou cochez « Projeter » sur une annonce ou une prière. », « Modifier la messe » et, dès `lg`,
    « Nouvelle diapositive » (KAN-126) ; chargement ; échec avec « Réessayer », ou, pour un 403, « Votre compte n'a pas le
    droit de modifier cette messe. » ; 404 : « Messe introuvable ».
- **Repères** (`getSlideBadge`, `SlideBadge`) : « Retirée de la messe » et « À mettre à jour » (`warning`), « Ajoutée »
  (`accent`), « Retouchée » (gris) ; aucun pour une diapositive générée telle quelle.
- **Choix** : « À mettre à jour » propose « Mettre à jour » (plein) et « Garder mes retouches » ; « Retirée de la messe »,
  « Supprimer » (rouge) et « Garder ». Pendant une action, tous les boutons sont `aria-disabled` et celui qui a été touché
  tourne. Notifications posées par le hook : « Diapositive mise à jour. », « Retouches gardées. », « Diapositive gardée. »,
  « Diapositive supprimée. » ; échecs : 422 avec la raison du back, 404 « Cette diapositive n'existe plus : la liste a été
  rechargée. », 403, sinon « Impossible de … Réessayez. », et la liste est relue. Depuis KAN-126, « Supprimer » passe par
  l'éditeur, comme le bouton sous la diapositive (voir « Ordre des diapositives ») : sans notification, et « Annuler » la
  remet.
- **Sélection et focus** : une diapositive qui disparaît (supprimée, réinitialisation) laisse la place choisie à celle qui la
  suit, ou à la dernière (`keepSelection`), et la place retenue suit la diapositive choisie. Après un choix, l'encadré
  disparaît avec le bouton touché : le focus passe à la miniature de la diapositive choisie (la suivante après
  « Supprimer »), sauf si la personne est passée à une autre miniature pendant l'envoi.
- **Réinitialiser** (`ResetSlidesDialog`) : « Réinitialiser les diapositives ? », « Toutes les diapositives repartent du
  programme de la messe : les retouches, les diapositives ajoutées et les suppressions seront perdues. », « Annuler » ou
  « Réinitialiser » (rouge). Pendant l'envoi, la fenêtre ne se ferme pas (croix désactivée) ; ensuite, « Diapositives
  réinitialisées. » et le focus revient au bouton (`useReturnFocus`).
- **Vérifié contre le vrai back** (branches `feature/kan-124-diapositives`, base de dev du lot 9, compte membre par jeton de
  test ; retouches posées en base, l'éditeur venant avec KAN-125, puis diapositives réinitialisées) :
  - 1440 px en sombre : aperçu de la modification (1re diapositive enregistrée), bouton « Diapositives », écran (miniatures,
    repères, encadrés), « Garder mes retouches », « Supprimer » d'une diapositive retirée, « Mettre à jour » (texte de la messe
    repris), « Réinitialiser » confirmé ; au clavier : focus rendu à la miniature après « Garder mes retouches » et après
    « Supprimer » (la suivante, choisie), et au bouton après la réinitialisation ;
  - 1440 px en clair : écran et repères ;
  - 390 px en clair et en sombre : liste, rappel et repère « À mettre à jour » ; en-tête de la modification (« Marquer comme
    prêt » et « Diapositives » sur une ligne) et aperçu, en sombre ;
  - chargement à part en échec (module rendu fautif le temps de l'essai, en dev) : l'adresse passe à `/slides`, la page se
    recharge une fois, puis le message et « Recharger la page » s'affichent ; module rétabli, l'écran s'ouvre ;
  - `npm run lint`, `npm run build` (écran dans `lazy-*.js`, 15 Ko).

  **Non vérifié** : un vrai fichier disparu après une mise en ligne (même chemin que l'essai : import rejeté), un lecteur
  d'écran réel, un vrai téléphone.

  **Préprod** : en ligne (contrôlé par `/version.txt` le 6 décembre 2026 : front `5f54cc8` et back `d3bd3fc`, qui
  contiennent ce ticket) ; écrans non revus en préprod.
- Depuis KAN-128 : « Projeter » et « Télécharger le PPTX » dans l'en-tête, la diapositive choisie tenue par l'écran (voir
  « PPTX fidèle et projection »). Depuis KAN-125 : la diapositive choisie s'ouvre dans l'éditeur (voir « Éditeur de texte des
  diapositives »).

## PPTX fidèle et projection (KAN-128, lot 9)

Décisions du cadrage du lot 9 (5 décembre 2026) : le PPTX **lit les diapositives enregistrées** (KAN-124) ; « Télécharger le
PPTX » remplace « Générer le PPTX » ; « Projeter » s'ajoute à l'écran des diapositives (question Q31 : plein écran, flèches) ;
sous `lg`, l'écran reste une consultation (diapositives, repères, « Télécharger le PPTX »). Côté back, deux temps : le fichier
fait des diapositives enregistrées (premier temps, fusionné), puis les polices incluses dans le fichier, une fois vérifiées
dans PowerPoint (section « PPTX fidèle aux diapositives » de `kantica-back/CLAUDE.md`). Aucune maquette : fait d'après le
besoin.

- **Back** : `GET /api/masses/{uuid}/pptx` ne change pas pour le front. Il accorde d'abord les diapositives à la messe, comme
  l'ouverture de l'écran, puis dessine celles qui sont enregistrées, dans leur ordre, sans les supprimées ; une diapositive
  retouchée qui attend un choix part telle qu'enregistrée. Nouvelle 422 sur `mass` quand toutes les diapositives ont été
  supprimées : sa raison s'affiche en notification (`getPptxErrorMessage`, inchangé).
- **« Télécharger le PPTX »** (`DownloadPptxButton`, `GeneratePptxButton` renommé ; même hook `useDownloadMassPptx`) :
  notification « PPTX téléchargé. » (« PPTX généré. » avant), échec « Impossible de télécharger le PPTX. Réessayez. ». Il
  attend aussi la fin d'un choix en route sur une diapositive (`useIsSlideActionPending`) : le fichier est fait des
  diapositives enregistrées. Ses places : en-tête de la modification (dès `lg`) et vue « Aperçu » (fixé en bas sous `lg`),
  comme avant ; écran des diapositives, s'il y en a : dans l'en-tête dès `lg`, fixé en bas sous `lg`, au-dessus de la barre
  d'onglets (`bottom-(--tabbar-height)`, liste en `pb-20`).
- **« Projeter »** (`MassSlidesHeader`, à contour, icône `MonitorPlay`, en web comme en mobile, s'il y a des diapositives) :
  la projection part de la diapositive choisie dès `lg`, de la première sous `lg`. À la fin, la dernière diapositive affichée
  devient la choisie (dès `lg`) et le focus revient à « Projeter » (`useReturnFocus`).
- **Diapositive choisie** (`useSlideSelection`, `hooks/use-slide-selection.ts`) : sortie de `SlidesWorkspace` (props
  `selectedUuid` et `onSelect`) et tenue par `MassSlides`, pour que « Projeter » parte d'elle. Même règle qu'avant
  (`keepSelection`, motif « ajuster un état pendant le rendu ») ; la projection se sert du même hook pour sa diapositive
  affichée, qui reste la même si la liste est rechargée pendant la projection. Liste vidée : la projection s'arrête.
- **Projection** (`SlidesProjection`) : fenêtre Radix (`DialogContent` surchargé : tout l'écran, fond `slide`, sans zoom à
  l'ouverture), une diapositive à la fois, aussi grande que l'écran le permet (`SlideView` en
  `w-[min(100vw,calc(100dvh*16/9))]`), centrée. Titre et consigne pour les lecteurs d'écran ; région `aria-live` « Diapositive
  3 sur 16 : Chant d'entrée · Couplet 4 ».
  - **Plein écran** de toute la page (`requestPageFullscreen` de `lib/fullscreen.ts`), demandé pendant le clic sur
    « Projeter » (le navigateur le refuse plus tard). En sortir (Échap, geste, menu du navigateur) arrête la projection ;
    l'arrêter (« Quitter », écran quitté, liste vidée) sort du plein écran. Sans l'API (Safari sur iPhone) ou après un refus,
    la projection occupe la fenêtre et Échap la ferme.
  - **Changer de diapositive** : flèches, Page précédente et Page suivante (télécommandes de présentation), Espace et Entrée
    (la suivante, sauf sur une commande, qu'ils actionnent), Retour arrière, Début, Fin ; clic ou toucher (tiers gauche : la
    précédente, ailleurs : la suivante) ; glissement du doigt de 40 px au moins (vers la gauche : la suivante). Rien avant la
    première ni après la dernière.
  - **Commandes** (pastille en bas : « Diapositive précédente », « 3 / 16 », « Diapositive suivante », « Quitter ») :
    visibles à l'ouverture, quand la souris bouge, au toucher et au focus du clavier (`has-[:focus-visible]`), puis effacées
    avec le pointeur après 2,5 s sans mouvement, sauf pendant le survol de la pastille. Le premier toucher sur des commandes
    effacées ne fait que les montrer, pour atteindre « Quitter » sans changer de diapositive. Après un clic de souris sur
    « Précédente » ou « Suivante », le focus revient à la projection : Espace, pressé ensuite, actionnerait sinon le bouton
    cliqué.
  - L'écran reste allumé pendant la projection (`useWakeLock`), comme pour « Suivre la messe ».
- **Polices des diapositives** : `slide-view.tsx` importe aussi Cormorant Garamond italique, gras et gras italique, et
  Source Sans 3 italique : une zone en gras ou en italique a les vraies lettres de la police, comme le PPTX, et non des
  lettres épaissies ou penchées par le navigateur. Le navigateur ne télécharge chaque fichier que si une diapositive affichée
  s'en sert.
- **Vérifié contre le vrai back** (branches `feature/kan-128-pptx-fidele`, base de dev du lot 9, messe de 16 diapositives,
  compte membre par jeton de test) :
  - 1440 px, en sombre et en clair : « Projeter » depuis la 3e diapositive choisie ; flèche droite, Fin (16 sur 16, puis rien
    au-delà), Début ; clic à droite et dans le tiers gauche ; commandes effacées avec le pointeur après 2,5 s, revenues au
    mouvement de la souris, gardées pendant le survol de la pastille ; « Suivante » et « Précédente » à la souris (focus
    rendu à la projection, Espace avance ensuite) ; Tab jusqu'à « Quitter » puis Entrée ; Échap ; à la fin, la dernière
    diapositive affichée est la choisie (« Diapositive 2 sur 16 », miniature `aria-current`) et le focus est sur
    « Projeter » ; « Télécharger le PPTX » dans l'en-tête ;
  - 390 px, en sombre et en clair : liste, « Projeter » (la première diapositive, 390 × 219 px, centrée), barre fixe
    « Télécharger le PPTX » sans masquer la fin de la liste, aucun défilement horizontal ; au toucher (événements tactiles
    simulés dans la page) : premier toucher qui ne fait que montrer les commandes, toucher à droite et dans le tiers gauche,
    glissement vers la gauche, puis « Quitter » (focus rendu à « Projeter ») ;
  - `GET /api/masses/{uuid}/pptx` lu dans la page (200, fichier PPTX de 68 Ko et son nom), sans cliquer sur le bouton (rien
    d'enregistré sur le poste) ;
  - `npm run lint`, `npm run build`.

  **Non vérifié** : le vrai plein écran (le navigateur intégré n'y entre jamais, aucun événement : seul le repli a été vu),
  un vrai téléphone (toucher réel, Safari sur iPhone), une vraie télécommande de présentation, un lecteur d'écran réel, un
  second écran ou un vidéoprojecteur.

  **Préprod** : en ligne (contrôlé par `/version.txt` le 6 décembre 2026 : front `5f54cc8` et back `d3bd3fc`, qui
  contiennent ce ticket) ; écrans non revus en préprod.

## Éditeur de texte des diapositives (KAN-125, lot 9)

Décisions du cadrage du lot 9 (5 décembre 2026) : dès `lg`, la diapositive choisie s'ouvre dans l'éditeur, avec sa barre
d'outils au-dessus (police, taille de 8 à 120 pt, gras, italique, couleur, alignement ; **un seul style par zone de texte**) ;
on modifie le texte directement sur la diapositive, retours à la ligne compris ; on ajoute et on supprime des zones de
texte ; « Annuler » et « Rétablir » ; enregistrement **automatique**, avec son état affiché ; dessin en HTML et CSS, sans
canevas ni nouvelle dépendance ; sous `lg`, consultation seule. Aucune maquette : fait d'après le besoin.

- **Back** (section « Retouches des diapositives (KAN-125, lot 9) » de `kantica-back/CLAUDE.md`) :
  `PUT /api/masses/{uuid}/slides/{slide}` avec `{ objects }`, la liste **complète** des objets dans l'ordre d'empilement ;
  réponse : la liste des diapositives. La diapositive devient « Retouchée », et ne l'est plus quand son contenu redevient
  celui de la messe (une retouche défaite par « Annuler »). Bornes : 50 objets, texte de 20 000 caractères, taille entière de
  8 à 120, zone qui tient dans la diapositive ; 422 avec un message en français par champ.
- **Code** :
  - `slide-editing.ts` (fonctions pures) : bornes du back, paliers de taille (`getLargerFontSize`, `getSmallerFontSize`,
    comme PowerPoint), `parseFontSize`, `applySlideDrafts`, `updateSlideObject`, `removeSlideObject`, `createTextBox`,
    `getTextOffsetAt` (place du curseur au point touché), `getTextBoxName`, `getHistoryShortcut`, `isTextEntry` ;
  - `slide-editor-store.ts` : `SlideEditorStore`, hors de React (lu par `useSyncExternalStore`), qui tient les brouillons,
    leur enregistrement et l'historique ; hooks `use-slide-editor.ts` (`useSlideEditorStore`, tenu par `MassSlides` au-dessus
    de la bascule mobile / web, `useSlideEditorSnapshot`, `useSlideEditor`, `SlideEditorContext`) et `slides-mutation.ts`
    (`getSlidesScope`, `applySlides`, sortie de `use-mass-slide-actions.ts`) ; API `updateMassSlide` ; clé
    `massKeys.slideSaves(uuid)` ;
  - composants `SlideEditor` (diapositive choisie, `key` par diapositive), `SlideEditorCanvas` (zones et champ de frappe),
    `SlideTextToolbar` (`SlideToolbar` depuis KAN-127), `SlideSaveControls` (en-tête), `SlideSavesGuard` (sortie de
    l'écran) ; `SlideFrame` (fond, logo, échelle) sort de `SlideView`, qui devient `memo` ; `getSlideBoxStyle`,
    `getSlideTextStyle`, `SLIDE_TEXT_CLASS` et `SLIDE_FONTS` (`slides.ts`) servent au dessin comme au champ de frappe.
- **Zones de texte** : un clic (ou le focus du clavier, Tab) choisit une zone (contour doré) ; un second clic ouvre son texte
  au point touché, Entrée ou F2 à la fin. Le texte se modifie dans un champ posé à la place de la zone, au même style, qui
  grandit et rétrécit avec ses lignes (une copie invisible du texte lui donne sa hauteur) ; Entrée passe à la ligne. Échap
  referme le texte et rend le focus à la zone ; un clic ailleurs le referme aussi. Sur une zone choisie : Suppr ou Retour
  arrière la retire (annonce « Zone de texte supprimée. », focus sur la diapositive), Ctrl ou ⌘ + B ou I, Échap retire le
  choix ; un clic à côté des zones aussi. Le logo laisse passer les clics. Nom d'une zone : « Zone de texte 2 : » suivi de sa
  première ligne.
- **Barre d'outils** (`role="group"`, « Barre d'outils ») : « Texte » (nom accessible et bulle « Ajouter une zone de
  texte ») et, pour la zone choisie, la corbeille « Supprimer la zone de texte », puis « Police », la taille (« Réduire le
  texte », champ « Taille du texte, en points » avec flèches haut et bas, « pt », « Agrandir le texte » ; une taille tapée
  compte dès qu'elle est valable, le champ quitté reprend celle de la zone), « Gras », « Italique », la couleur (un « A » de
  cette couleur sur le fond des diapositives, qui ouvre le choix de couleur du navigateur) et l'alignement (« Aligner à
  gauche », « Centrer », « Aligner à droite », `aria-pressed`). Sans zone choisie : « Choisissez une zone de texte pour la
  modifier. ». Boutons de 44 px ; la barre tenait sur une ligne à 1440 px et passait à la ligne par groupes en dessous (deux
  lignes à 1024 px) ; depuis KAN-127, elle a deux lignes de hauteur fixe (voir « Objets des diapositives »). Un appui à la
  souris sur un bouton laisse le texte ouvert.
- **Nouvelle zone** : « Texte » en Source Sans 3 blanc de 40 pt, 1100 × 120, posée dans la bande libre la plus proche du
  milieu (sur une diapositive générée : en haut, au-dessus du repère), sinon au milieu, décalée si une zone y est déjà ;
  texte ouvert et choisi en entier, la frappe le remplace. 50 objets au plus (bouton `aria-disabled`, bulle).
- **Enregistrement automatique** :
  - chaque changement devient le **brouillon** de sa diapositive, montré partout à la place du contenu reçu (diapositive,
    miniatures, projection) ; il part 700 ms après la dernière frappe, au plus tard après 3 s de frappe continue ;
  - les enregistrements, les choix d'une diapositive retouchée et la réinitialisation partagent une file (`scope`) : ils
    partent dans l'ordre des gestes. Les enregistrements ont leur propre clé de mutation : « Télécharger le PPTX » ne tourne
    pas à chaque pause de la frappe ;
  - un brouillon n'est retiré qu'une fois enregistré tel quel (changé pendant l'envoi, il repart) ; chaque réponse remplace
    la liste du cache après l'annulation d'une lecture en cours ;
  - état dans l'en-tête, à droite du retour : « Enregistrement automatique », « Enregistrement… », « Enregistré », ou
    « Non enregistré » (rouge) avec « Réessayer » ; de retour en ligne, un envoi échoué repart ;
  - échecs, une notification à la fois : 422 « Modification non enregistrée. » et la raison du back, 403 « Vous n'avez pas le
    droit de modifier cette messe. », 404 « Cette diapositive n'existe plus : la liste a été rechargée. » (brouillon et
    historique de la diapositive oubliés), sinon « Impossible d'enregistrer vos modifications. Réessayez. ».
- **Historique** (100 entrées, toutes diapositives) : une entrée par geste ; la frappe dans une zone, une taille tapée et un
  choix de couleur n'en font qu'une. « Annuler » et « Rétablir » (en-tête, `aria-disabled` sans rien à faire ; Ctrl ou ⌘ +
  Z, Maj + Ctrl ou ⌘ + Z, Ctrl + Y) choisissent la diapositive qu'ils changent. Les raccourcis ne s'appliquent ni dans un champ
  de saisie (le texte ouvert a son propre « Annuler »), ni dans une fenêtre ; ⌘ + Y reste au navigateur. Annuler enregistre
  le contenu d'avant comme un changement. « Mettre à jour » et « Supprimer » oublient tout de suite le brouillon et
  l'historique de leur diapositive ; « Réinitialiser les diapositives » oublie tout ; « Garder » ne change rien.
- **Quitter l'écran** (`SlideSavesGuard`) : avec un brouillon, la navigation attend l'enregistrement, puis reprend seule ; s'il
  échoue, « Quitter sans enregistrer ? » (`UnsavedChangesDialog`, nouvelle prop `open`). Fermer ou recharger l'onglet :
  confirmation du navigateur (`useUnsavedChangesGuard`). « Télécharger le PPTX » fait d'abord enregistrer les brouillons
  (prop `prepare` de `DownloadPptxButton`) ; un échec arrête le téléchargement : « Le PPTX n'a pas été téléchargé : des
  modifications des diapositives ne sont pas enregistrées. ».
- **Limite du back** : une retouche est comptée sur le texte du moment (voir la section du back).
- **Vérifié contre le vrai back** (branches `feature/kan-125-editeur-texte`, base de dev du lot 9, messe de 16 diapositives,
  compte membre ; diapositives réinitialisées à la fin) :
  - 1440 px en sombre : choix d'une zone, second clic au milieu d'un mot (curseur à cet endroit), retour à la ligne ajouté
    puis retiré, Échap (focus rendu), miniature et repère « Retouchée » qui suivent ; envois `PUT` en 200, état
    « Enregistrement… » puis « Enregistré » ; « Agrandir » (54), taille tapée (36), gras, italique, centré, police, couleur,
    chacun relu depuis le back ; cinq « Annuler » ramènent à 54, le sixième à 50 ; un « Annuler » défait deux changements de
    couleur ; retouche défaite : plus « Retouchée » ; ajout d'une zone (posée en haut), frappe, Suppr, corbeille, et
    « Annuler » pas à pas ; Ctrl+Z, Maj+Ctrl+Z, Ctrl+Y et les boutons ; « Annuler » depuis la diapositive 3 qui revient à la
    2 ; au clavier seul : Tab, Ctrl+B, F2, Échap ;
  - échec réseau (envois détournés dans la page) : « Non enregistré », « Réessayer » et la notification ; sortie par « Modifier
    la messe » : « Quitter sans enregistrer ? », « Rester » ; réseau rendu : « Réessayer » puis « Enregistré » ; sortie juste
    après un changement : envoi puis écran suivant, sans fenêtre ; 404 réel (UUID d'une autre diapositive) : notification,
    brouillon oublié, liste relue ;
  - « Mettre à jour » (diapositive rendue périmée en base) cliqué avant la fin de la frappe : seule la mise à jour part, la
    retouche est oubliée ; « Réinitialiser » juste après une retouche : la retouche part, puis la réinitialisation ;
  - 1024 px : barre sur deux lignes, aucun défilement horizontal ; 1440 px en clair (thème changé dans la page) : barre,
    « A » de la couleur lisible dans les deux thèmes ; 390 px en sombre et en clair : consultation seule, ni barre ni
    historique, aucun défilement horizontal ;
  - `npm run lint`, `npm run build` (écran dans `lazy-*.js`, 41 Ko).

  **Non vérifié** : « Télécharger le PPTX » avec des brouillons (le clic est exclu des essais : rien ne doit être téléchargé
  sur le poste ; il attend le même `flush` que la sortie de l'écran, vérifiée), la fermeture de l'onglet avec un brouillon,
  les 422 et 403 à l'écran (couverts par le code et les tests du back), deux onglets sur la même diapositive (le dernier
  enregistrement l'emporte), Safari (`caretRangeFromPoint`), une tablette tactile en paysage, un lecteur d'écran réel.

  **Préprod** : en ligne (contrôlé par `/version.txt` le 6 décembre 2026 : front `5f54cc8` et back `d3bd3fc`, qui
  contiennent ce ticket) ; écrans non revus en préprod.

## Ordre des diapositives (KAN-126, lot 9)

Décisions du cadrage du lot 9 (5 décembre 2026) et du ticket : on réordonne les diapositives par glisser-déposer des
miniatures ; on ajoute une diapositive vierge à l'endroit voulu, on duplique et on supprime ; l'ordre choisi est celui de la
projection et du PPTX ; une diapositive ajoutée n'est jamais écrasée par la mise à jour d'après la messe. Une diapositive
vierge garde le fond et le logo ; une diapositive peut sortir de son chant. Dès `lg` seulement : sous `lg`, la consultation
suit l'ordre enregistré. Aucune maquette : fait d'après le besoin.

- **Back** (section « Ordre des diapositives (KAN-126, lot 9) » de `kantica-back/CLAUDE.md`) : `after` est l'UUID de la
  diapositive derrière laquelle poser (`null` : au début) ; chaque réponse est la liste à jour :
  - `POST /api/masses/{uuid}/slides` (`{after, objects}`) : 201, la liste et `meta.slide`, l'UUID de la nouvelle ;
  - `POST …/slides/{slide}/move` (`{after}`) et `POST …/slides/{slide}/restore` (`{after}`, « Annuler » une suppression : la
    diapositive sort de la corbeille du back avec son contenu) ;
  - `DELETE …/slides/{slide}` (KAN-124) vaut pour toute diapositive ;
  - refus : 422 sur `after` (« Les diapositives ont changé entre-temps : rechargez la page. », derrière elle-même, place
    absente), 422 sur `slide` (plus de 300 diapositives, remise d'une diapositive retirée de la messe), 404, 403.
- **Code** :
  - API `createMassSlide`, `moveMassSlide` et `restoreMassSlide` (`api/mass-slides.ts`) ;
  - `slide-editing.ts` : `SlideLayoutChange` et `applySlideLayout` (changements en route appliqués à la liste reçue),
    `SlidePlace`, `getSlidePlace` (voisines d'une diapositive), `resolveSlidePlace` (place retrouvée dans la liste du moment),
    `moveSlideAfter` ;
  - `SlideEditorStore` (KAN-125) tient aussi les changements de la liste (`create`, `move`, `remove`) et leur historique ; une
    seule mutation pour les quatre routes (`useSlideEditorStore`, clé `massKeys.slideChanges(uuid)`), dans la file des
    enregistrements (`getSlidesScope`) : les gestes partent dans l'ordre. Le `snapshot` porte `layout` (changements montrés
    avant la réponse) et `busy` (un changement en route) ;
  - composants `SlideListActions` (actions sous la diapositive), `SlidesEmpty` (liste vide des deux mises en page) ;
    `SlideThumbnails` passe sur la liste triable commune (`SortableList`, KAN-93).
- **Miniatures triables** : poignée de 44 px (`GripVertical`) sous le numéro de chaque miniature, nommée « Déplacer « Chant
  d'entrée · Couplet 1 », ligne 4 » (le surtitre, et non le numéro, qui change avec le déplacement). Souris : glisser-déposer ;
  clavier : Espace ou Entrée pour saisir, flèches haut et bas, Espace ou Entrée pour poser, Échap pour annuler ; annonces de la
  liste commune (« Fin du déplacement : « … » en position 4 sur 20. », « Déplacement annulé : … »).
- **Actions sous la diapositive** (`SlideListActions`, à droite de « Diapositive 2 sur 16 », à contour, 44 px) :
  - « Nouvelle diapositive » (vierge : fond et logo du gabarit, sans objet) et « Dupliquer » (contenu affiché, retouches pas
    encore enregistrées comprises) ajoutent derrière la diapositive choisie. Le bouton attend la réponse, qui donne l'UUID
    (il tourne, `aria-busy`) ; un second clic pendant l'attente est ignoré. La diapositive ajoutée devient la choisie ; annonce
    « Nouvelle diapositive ajoutée : diapositive 3 sur 17. » ou « Diapositive dupliquée : diapositive 2 sur 20. » ; le focus
    reste sur le bouton ;
  - « Supprimer » retire la diapositive tout de suite, sans confirmation (le back la met à la corbeille, « Annuler » la
    remet) ; la suivante devient la choisie ; le focus reste sur le bouton. L'annonce « Diapositive « … » supprimée. »
    attend la réponse du back (`editor.remove` rend une promesse, vraie une fois la suppression faite) : après un échec,
    seule la notification de l'échec est lue (revue de la PR). Pendant un ajout, « Supprimer » est `aria-disabled` et
    ignore les appuis, comme les deux autres boutons : la place de la diapositive ajoutée et son annonce restent justes.
    « Supprimer » de l'encadré d'une diapositive retirée de la messe (KAN-124) passe aussi par l'éditeur : plus de
    notification, le focus passe à la miniature de la suivante, et l'annonce attend de même la réponse.
- **Avant la réponse** : un déplacement, une suppression et le retour d'une diapositive se voient tout de suite (`layout`),
  un ajout à la réponse. La liste reçue remplace celle du cache avant que le changement montré soit retiré : l'ancien ordre ne
  réapparaît pas un instant.
- **Historique** (KAN-125) : chaque ajout, déplacement et suppression y fait une entrée. Annuler un ajout supprime la
  diapositive (corbeille), le rétablir la remet (`restore`, même UUID) ; annuler une suppression la remet entre ses voisines
  d'alors, avec son contenu ; annuler un déplacement la renvoie à sa place d'avant. Pendant un changement en route,
  « Annuler » et « Rétablir » attendent sa réponse (`busy`). Une entrée dont la diapositive a disparu est passée.
- **Échecs** (une notification à la fois) : « Impossible d'ajouter (de déplacer, de remettre, de supprimer) la diapositive.
  Réessayez. » ; 422 sur `after` : sa raison ; 404 : « Cette diapositive n'existe plus : la liste a été rechargée. » (« Cette
  messe n'existe plus. » pour un ajout) ; 403. Le changement montré est retiré. Un refus définitif (404, 403, 422 sur
  `after`) relit la liste et retire l'entrée de l'historique ; après un échec passager (réseau), l'entrée reste, pour un
  nouvel essai.
- **Liste vide** (`SlidesEmpty`) : « Aucune diapositive pour l'instant. Choisissez un chant et ses strophes dans la messe, ou
  cochez « Projeter » sur une annonce ou une prière. », « Modifier la messe » et, dès `lg`, « Nouvelle diapositive » (au
  début). La dernière diapositive supprimée, le focus perdu passe à « Nouvelle diapositive » ; une diapositive ajoutée depuis la
  liste vide, il passe à « Nouvelle diapositive » sous elle : le bouton touché a disparu avec la liste vide
  (`SlidesWorkspace`, demande de focus `actions`).
- **Quitter l'écran** (`SlideSavesGuard`) : un changement de la liste en route retient aussi la sortie, le temps de sa
  réponse ; « Télécharger le PPTX » attend aussi les changements en route (`flush`).
- **Sous `lg`** : consultation seule, dans l'ordre enregistré ; une diapositive ajoutée porte le repère « Ajoutée » ; la liste
  vide n'a pas « Nouvelle diapositive ».
- **Navigateur intégré** : panneau masqué, la page tourne en arrière-plan. Après un ajout depuis la liste vide (201), la
  liste vide est restée affichée ; une fois le panneau affiché, la diapositive était là (faux défaut, constaté pendant la
  vérification). Vérifier ces écrans panneau affiché.
- **Vérifié contre le vrai back** (branches `feature/kan-126-ordre-diapositives`, base de dev du lot 9, compte membre par
  jeton de test ; messes remises en état par « Réinitialiser les diapositives ») :
  - 1440 px en sombre, messe de 16 diapositives : trois diapositives vierges ajoutées (la 1re à la 3e place, 201, focus resté
    sur le bouton, annonce, page qui ne défile pas) ; « Dupliquer » de la 1re, retouchée (copie à la 2e place, même texte) ;
    « Supprimer » de la copie (focus resté, annonce, `DELETE` 200), puis « Annuler » (`restore` 200, copie revenue à la
    2e place) ; copie glissée à la souris de la 2e à la 4e place (`move` 200), « Annuler » et « Rétablir » ; au clavier :
    poignée saisie, flèches, miniature posée (annonces, `move` 200), puis Échap (« Déplacement annulé ») ; flèches enchaînées
    vite ou lentement : un rang par appui ;
  - liste vide (messe sans chant) : message, « Nouvelle diapositive » et « Modifier la messe » ; ajout (201, focus sur
    « Nouvelle diapositive » sous la diapositive, annonce « Nouvelle diapositive ajoutée : diapositive 1 sur 1. ») ;
    « Supprimer » de la seule diapositive (liste vide, focus sur « Nouvelle diapositive ») ; « Annuler » de l'ajout (liste
    vide), puis « Rétablir » (même UUID, sortie de la corbeille) ;
  - 1440 px en clair (thème changé dans la page) ; 1024 px (actions sur deux lignes, aucun défilement horizontal) ; 390 px en
    sombre et en clair (consultation seule, diapositives vierges avec le logo et « Ajoutée », aucun défilement horizontal) ;
  - après la revue de la PR (bouton libéré par `.finally`, même si l'ajout lève une erreur) : ajout depuis la liste vide,
    puis derrière la diapositive, boutons sans `aria-busy` ni `aria-disabled` après la réponse ;
  - après la seconde revue, à 1440 px en sombre (requêtes suivies dans la page) : ajout retardé de 2 s, « Supprimer »
    `aria-disabled` pendant l'attente et appui sans effet (aucun `DELETE`), annonce « diapositive 2 sur 2 » juste ;
    « Supprimer » : annonce lue 5 ms après le `DELETE` 200 ; `DELETE` détourné vers un UUID inconnu (404) : aucune annonce,
    notification « Cette diapositive n'existe plus : la liste a été rechargée. », diapositive revenue ;
  - `npm run lint`, `npm run build`.

  **Non vérifié** : l'échec d'un changement de la liste à l'écran autre que ce 404 (réseau coupé, 422 sur `after` venu d'un
  autre onglet ; couverts par le code et les tests du back), « Supprimer » de l'encadré d'une diapositive retirée de la messe
  après la seconde revue (même fonction de l'éditeur), la sortie de l'écran pendant un changement en route, le plafond de 300
  diapositives à l'écran, un glisser-déposer au toucher (tablette), un lecteur d'écran réel.

  **Préprod** : en ligne depuis la fusion (contrôlé par `/version.txt` : front `5f54cc8`, back `d3bd3fc` ; code servi relu,
  route du back présente) ; écran non revu en préprod.

## Objets des diapositives (KAN-127, lot 9)

Décisions du cadrage du lot 9 (5 décembre 2026) : KAN-127 se fait en deux temps. Premier temps, décrit ici : déplacer et
redimensionner les objets, à la souris comme au clavier, repères d'alignement, ordre des objets (« Premier plan »,
« Arrière-plan », « Avancer », « Reculer » : on ne dit pas « calques »), suppression. Second temps : images (PNG ou JPEG,
10 Mo, progression de l'envoi) et formes (rectangle, ellipse, couleur), voir « Images et formes » plus bas. Aucune
maquette : fait d'après le besoin, sur le modèle de PowerPoint et de Google Slides. Premier temps en front seul : le back de
KAN-125 accepte déjà toute place et toute taille qui tiennent dans la diapositive, et l'ordre des objets est celui de la
liste envoyée.

- **Code** :
  - `slide-geometry.ts` (fonctions pures) : mesures de la diapositive (`SLIDE_WIDTH`, `SLIDE_HEIGHT`), `moveRect` et
    `resizeRect` (au pixel près, jamais hors de la diapositive, 20 px de côté au moins ; une zone déjà plus petite, que le
    back accepte, n'est pas agrandie d'office : revue de la PR), repères (`getSnapLines`,
    `snapMovedRect`, `snapResizedRect`, calage à 8 px près), ordre (`StackChange`, `canRestack`, `restackSlideObject`).
    `slides.ts` et `slide-editing.ts` y prennent les mesures de la diapositive, qu'ils définissaient chacun ;
  - `NEW_TEXT_STYLE` (`slide-editing.ts`) : style d'une nouvelle zone, repris par les outils invisibles de la barre ;
  - `SlideEditorCanvas` suit les gestes (pointeur écouté sur toute la page, `useEffectEvent`) et dessine les poignées
    (`SlideObjectHandles`) et les repères (`SlideGuideLines`) ; `SlideEditor` enregistre la place (`changeRect`) et l'ordre
    (`restack`) par l'éditeur de l'écran ; `SlideTextToolbar` (`SlideToolbar` depuis le second temps) reçoit le groupe
    « Ordre des objets ».
- **À la souris** :
  - tirer une zone la déplace. Au-delà de 4 px, c'est un geste ; en deçà, un clic, qui choisit la zone puis ouvre son texte
    comme avant. Le clic qui suit un geste n'ouvre pas le texte. Une zone non choisie montre le curseur de déplacement, et
    au survol un contour en pointillés (`slide-foreground` à 60 %, revue de la PR : il était en blanc écrit en dur) ;
  - la zone choisie a huit poignées, aux coins et au milieu des côtés (12 px visibles, 32 px de prise) ; seuls les côtés
    tirés bougent ;
  - pendant le geste, la zone se cale à 8 px près sur les bords et le milieu de la diapositive et des autres objets ; des
    lignes en pointillés rouges (`brand-red`) montrent où. Alt retire le calage. Échap annule le geste : la zone revient et
    reste choisie. Un geste interrompu par le navigateur (`pointercancel`) est annulé aussi. Un relâchement que la page n'a
    pas reçu (bouton lâché hors de la fenêtre) arrête le geste au mouvement suivant, sans bouton enfoncé : la zone reste où
    elle était ;
  - la zone ne sort jamais de la diapositive ; elle n'est enregistrée qu'au relâchement, en une entrée de l'historique, et
    sa place (sa taille, après une poignée) est alors annoncée, comme aux flèches (revue de la PR).
- **Au clavier** (consignes lues par `aria-describedby`) :
  - flèches sur la zone choisie : 10 px, 1 px avec Maj ; Alt, Ctrl et ⌘ restent au navigateur ; la page ne défile pas. Une
    touche tenue ne fait qu'une entrée de l'historique, close au relâchement de la touche ;
  - Tab depuis la zone mène à la poignée du coin bas droit (« Redimensionner la zone de texte ») : flèches droite et gauche
    pour la largeur, haut et bas pour la hauteur, 1 px avec Maj ; Échap rend le focus à la zone ;
  - chaque appui est annoncé (revue de la PR) : la place (« Zone à 100 pixels de la gauche, 300 du haut. »), la taille
    (« Zone de 1090 pixels sur 120. »), ou la limite qui l'arrête (« Bord de la diapositive atteint. », « Taille minimale
    atteinte. »), relues même identiques (espace insécable une fois sur deux, comme l'ordre des objets).
- **Ordre des objets** (groupe « Ordre des objets » de la barre) : « Mettre au premier plan », « Avancer », « Reculer » et
  « Mettre à l'arrière-plan », `aria-disabled` quand ils ne changeraient rien. Annonces « Zone de texte passée au premier
  plan. », « Zone de texte avancée d'un plan. », « Zone de texte reculée d'un plan. » et « Zone de texte passée à
  l'arrière-plan. », relues même identiques (espace insécable une fois sur deux). Le texte ouvert se referme. Bouton touché
  à la souris : le focus revient à la zone (déplacée dans le dessin, elle le perdait) ; au clavier, il reste sur le bouton.
  Une entrée de l'historique par appui.
- **Barre d'outils sur deux lignes** : en haut « Texte », puis, pour la zone choisie, la corbeille et l'ordre ; en bas, le
  style. Sans zone choisie, les outils du style restent à leur place, invisibles et inertes (`inert`), sous la consigne :
  la barre garde sa hauteur quand on choisit une zone (114 px à 1440 px ; 166 px à 1024 px, où le style passe sur deux
  lignes). Sinon, la diapositive descendait sous le pointeur à l'appui d'un geste : à 1440 px, le groupe de l'ordre faisait
  passer la barre d'une à deux lignes.
- **Exceptions voulues** :
  - poignées de 32 px de prise, et non 44 : posées sur le contour d'une zone, plus grandes, elles couvriraient le texte des
    petites zones ; l'éditeur n'existe que dès `lg` (souris ou pavé tactile) ;
  - au bord de la diapositive, la moitié d'une poignée est coupée (`overflow-hidden` du cadre) ; sa moitié intérieure se prend
    toujours ;
  - pendant un geste, chaque mouvement du pointeur redessine le canevas et toutes ses zones (`SlideTextBox`, devenu
    `SlideObjectBox` au second temps, n'est pas mémoïsé). Mesuré à la revue de la PR (build de développement, 1440 px, 80 mouvements simulés, trois séries ; temps de
    l'événement au rendu et à la mise en page) : avec 50 zones, le plafond du back, 1,7 à 2,4 ms par mouvement en médiane
    (2,3 à 3,5 ms au 90e centile une fois la page chauffée, 8 ms à la première série) ; avec 3 zones, 1,2 à 1,3 ms. Une image
    dure 16,7 ms à 60 Hz, et Chrome ne délivre qu'un `pointermove` par image : ni `memo` ni regroupement par
    `requestAnimationFrame`, qui ajouteraient des rappels stables à tenir pour moins d'une milliseconde. À revoir si le
    plafond monte ou si les images du second temps alourdissent le rendu.
- **Vérifié contre le vrai back** (branche `feature/kan-127-objets-diapositives`, base de dev du lot 9, compte membre par
  jeton de test ; diapositive ajoutée à la messe de test, avec trois zones) :
  - 1440 px en sombre :
    - glisser réel à la souris : zone déplacée, bornée au bord droit, enregistrée (« Enregistré »), miniature à jour, texte
      non ouvert ; « Annuler » ;
    - gestes simulés en plusieurs temps (événements de pointeur dans la page) : repères aux bords et aux milieux des zones
      voisines et de la diapositive, calage de 415 à 420 ; Alt (415, sans repère) ; Échap (zone revenue, toujours choisie,
      aucune entrée de l'historique) ; `pointercancel` ; poignée est calée sur le bord droit (curseur ↔) ; poignée ouest tirée
      trop loin (20 px de large) ;
    - clavier : flèches (10 px), Maj (1 px), zone bornée au bord, touche tenue (un seul « Annuler »), poignée du coin
      (largeur, hauteur, Maj, Échap vers la zone, contour de focus blanc de 2 px) ;
    - ordre à la souris (focus gardé, annonces, boutons désactivés aux extrémités, appui sans effet sur un bouton désactivé)
      et au clavier (focus resté sur « Reculer »), puis « Annuler » ;
    - KAN-125 intact : premier clic, second clic au point touché, Échap, clic à côté ;
    - données relues depuis le back (`GET` : places, tailles, ordre) ;
  - 1440 px en clair (thème changé dans la page) : barre et repères ;
  - 1024 px en clair et en sombre : barre de même hauteur avec ou sans zone choisie, outils réservés hors du parcours au
    clavier (seul « Texte » prend le focus), redimensionnement calé sur le milieu de la diapositive ; flèches sans défilement
    de la page (page défilable à 1024 × 768) ;
  - après la relecture, 1024 px en sombre : glisser réel à la souris ; relâchement manqué simulé (mouvement sans bouton :
    geste arrêté et enregistré, mouvement suivant sans effet) ; nouvelle zone de texte (Source Sans 3 blanc de 40 pt, texte
    choisi en entier) ; trois « Annuler » ;
  - après la seconde revue, 1440 px en sombre : annonces des flèches lues dans la région `aria-live` (place, bord atteint
    après neuf appuis, largeur, bord atteint par la poignée, hauteur jusqu'à 20 px puis « Taille minimale atteinte. »,
    répétée avec l'espace insécable) et place enregistrée par l'éditeur ; gestes simulés : place annoncée au relâchement
    d'un déplacement (calé sur le bord droit), taille après la poignée est (avec Alt), rien après `pointercancel`, puis deux
    « Annuler » (Ctrl + Z) et état d'origine relu depuis le back ; règle du contour au survol présente dans la feuille de
    style ; mesure ci-dessus (50 zones enregistrées le temps de la mesure, puis les trois zones d'origine rétablies) ;
  - `npm run lint`, `npm run build`.

  **Non vérifié** : un glisser lent à la souris réelle, panneau affiché (les gestes en plusieurs temps sont simulés ; le
  glisser réel s'est fait d'un seul mouvement), le toucher (tablette), Safari, un lecteur d'écran réel, les écrans en
  préprod.

  **Préprod** : en ligne depuis la fusion (contrôlé par `/version.txt` le 6 décembre 2026 : `1ab11ab` ; code servi relu) ;
  écran non revu en préprod.

### Images et formes (KAN-127, second temps)

- **Back** (section « Images et formes des diapositives (KAN-127, lot 9) » de `kantica-back/CLAUDE.md`) :
  - `POST /api/masses/{uuid}/slide-images` (multipart `file`) : PNG ou JPEG reconnu sur son contenu, 10 Mo et 8000 px de
    côté au plus, 100 images par messe, 30 envois par minute (429) ; 201 `{ uuid, mime, width, height, size }`, taille
    affichée (orientation d'un JPEG appliquée) ;
  - `GET …/slide-images/{image}` : le fichier, `Cache-Control: immutable` (le contenu d'un UUID ne change jamais) ; 404
    pour une image d'une autre messe, retirée, ou dont le fichier a disparu ;
  - objets `image` (`{ id, type, x, y, width, height, image }`) et `shape` (`{ id, type, x, y, width, height, shape:
    'rectangle' | 'ellipse', color: '#rrggbb' }`) dans `PUT …/slides/{slide}` ; une image citée qui n'existe plus donne une
    422 sur `objects.{n}.image` (« Cette image n'est plus disponible : retirez-la de la diapositive. ») ;
  - une image que plus aucune diapositive ne cite (corbeille comprise), envoyée depuis plus de 24 heures (10 minutes avant la
    revue de la PR du back : une image dont l'enregistrement attend le retour du réseau ne doit pas partir quand un autre
    membre ouvre l'écran), est supprimée à la lecture suivante des diapositives (prochaine ouverture de l'écran), et toutes
    partent avec la messe : d'ici là, « Annuler » peut remettre sur sa diapositive une image qu'on vient d'en retirer. Un
    éditeur resté ouvert plus d'un jour sans avoir enregistré une image envoyée (onglet en veille, réseau coupé) peut
    recevoir ensuite cette 422 si l'écran a été ouvert entre-temps : « Non enregistré » et le message du back ; l'image est
    à retirer puis à renvoyer. Le PPTX dessine images (entières et
    centrées dans leur cadre) et formes (pleines, sans contour).
- **Code** :
  - types `SlideImageObject`, `SlideShapeObject`, `SlideShapeKind`, `MassSlideImage` ; `SlideObject` devient leur union
    avec `SlideTextObject` ;
  - API `mass-slide-images.ts` (`uploadMassSlideImage`, avec la progression de l'envoi ; `getMassSlideImage`, en `Blob`) ;
  - `use-slide-image.ts` : `useSlideImageUrl` garde chaque fichier dans le cache en adresse `blob:` (clé
    `massKeys.slideImage(uuid, imageUuid)`, hors de `massKeys.all`, `staleTime: Infinity`), partagée par la diapositive, les
    miniatures et la projection ; l'adresse est rendue (`revokeObjectURL`) quand sa requête quitte le cache.
    `primeSlideImage` y pose le fichier qu'on vient d'envoyer : il s'affiche sans être téléchargé. Une adresse en cache
    n'est jamais remplacée (revue de la PR) : une requête relancée (tout le cache invalidé par les catégories de chants, par
    exemple) la garde sans relire le fichier, et `primeSlideImage` ne fait rien pour une image déjà en cache ; sinon
    l'adresse rendue pouvait être celle d'une image encore affichée ;
  - `use-slide-image-upload.ts` : `useSlideImageUpload`, tenu par `SlidesWorkspace` au-dessus de l'éditeur ;
  - `slide-editing.ts` : `SlideObjectChanges`, `SLIDE_IMAGE_TYPES`, `SLIDE_IMAGE_MAX_BYTES`, `getSlideImageRefusal`,
    `createImageObject`, `createShapeObject`, `NEW_SHAPE_COLOR`, `getSlideObjectName`, `SLIDE_OBJECT_NOUNS` ;
    `updateSlideObject` rend la même liste quand rien ne change (alignement ou forme déjà choisis), sans entrée de
    l'historique ;
  - `slides.ts` : `getSlideShapeStyle` (ellipse : `border-radius: 50%`) ; `getSlideTitle` ne lit que les zones de texte ;
  - `SlideView` dessine images et formes et reçoit `massUuid` (miniatures, projection, liste mobile, aperçu du
    programme) ; `SlideImageContent`, exporté de `slide-view.tsx`, sert aussi à l'éditeur ;
  - `SlideTextToolbar` devient `SlideToolbar` (`slide-toolbar.tsx`), `SlideTextBox` devient `SlideObjectBox` ;
  - `SlideEditorStore.track` : l'envoi d'une image compte comme un enregistrement (« Enregistrement… » dans l'en-tête ;
    `flush` l'attend, donc la sortie de l'écran et « Télécharger le PPTX ») ; `uploading` dans l'instantané, lu par
    `SlideSavesGuard` ;
  - `isTooManyRequestsError` passe de `features/auth/utils.ts` à `lib/api-errors.ts`.
- **Ajouter une image** (« Image ») : choix d'un fichier de l'appareil (PNG ou JPEG). Refus sans envoi, en notification :
  « L'image doit être un PNG ou un JPEG. », « L'image ne peut pas dépasser 10 Mo. ». Une image à la fois :
  - pendant l'envoi, l'icône d'« Image » tourne (sauf mouvement réduit) et le bouton attend (`aria-disabled`, bulle « Une
    image est en cours d'envoi ») ; « Envoi de l'image : 40 % » et sa barre (`role="progressbar"`) sont posés sur le bas
    de la diapositive qui la recevra, sans rien décaler, et laissent passer clics et gestes ; annonce « Envoi de
    l'image… » ;
  - l'envoi continue si l'on choisit une autre diapositive : l'image arrive sur celle d'où elle est partie ;
  - l'image est posée au centre, à sa taille en pixels, réduite pour tenir dans la moitié de la diapositive en largeur et
    en hauteur ; son cadre a ses proportions. Elle est choisie (sauf pendant la frappe d'un texte, qu'elle n'interrompt
    pas) et prend le focus s'il était dans l'éditeur ou perdu ; annonce « Image ajoutée. » ;
  - échecs, une notification à la fois : 422 du back (son message : un faux PNG, une image trop grande, la 101e image),
    413 d'un nginx (« L'image est trop lourde pour être envoyée : 10 Mo au plus. »), 403, 404, 429 (« Trop d'images
    envoyées en une minute : réessayez dans un instant. »), sinon « Impossible d'envoyer l'image. Réessayez. » ;
    diapositive supprimée ou remplie pendant l'envoi : « Image non ajoutée : … » (le back retire plus tard le fichier).
- **Image dessinée** : entière dans son cadre et centrée (`object-contain`), comme dans le PPTX ; le navigateur applique
  l'orientation d'un JPEG. Rien pendant sa lecture ; une image introuvable (404) laisse un cadre en pointillés et une icône
  (« Image introuvable »). Dans l'éditeur, son objet a pour description « Image introuvable » (le nom « Image 3 » cachait ce
  texte aux lecteurs d'écran, revue de la PR) ; la copie des miniatures leur reste masquée, comme toute la miniature. Elle
  se choisit, se déplace, se redimensionne (son cadre change, elle y garde ses proportions), change d'ordre et se supprime
  comme une zone de texte, sans texte à ouvrir. Phrase de la barre : « Tirez l'image pour la déplacer, ou ses poignées pour
  changer son cadre : elle y garde ses proportions. ».
- **Formes** (« Forme ») : un rectangle de 320 × 180 au centre, de l'or des surtitres (`#e7c766`, une donnée comme la
  couleur d'un texte), choisi et focalisé ; annonce « Forme ajoutée. ». Outils de la forme choisie : « Type de forme »
  (« Rectangle », « Ellipse », `aria-pressed`) et « Couleur de la forme » (carré de sa couleur sur le fond des
  diapositives, choix de couleur du navigateur ; un choix ne fait qu'une entrée de l'historique).
- **Noms, consignes et annonces** : « Image 3 », « Forme 4 : ellipse » (rang dans l'ordre des objets, qui change avec
  lui) ; « Supprimer l'image », « Redimensionner la forme » ; consigne « Flèches : déplacer l'objet, d'un pixel avec Maj.
  Suppr : le supprimer. Échap : le désélectionner. » ; annonces « Image supprimée. », « Forme passée au premier plan. »,
  « Image à 490 pixels de la gauche, 271 du haut. », « Forme de 320 pixels sur 180. » (les trois noms sont féminins).
- **Barre d'outils** : en haut « Texte », « Image », « Forme », puis la corbeille et l'ordre de l'objet choisi ; en bas, à
  hauteur fixe, les outils de l'objet choisi (style du texte, type et couleur de la forme, phrase de l'image) ou « Choisissez
  un objet de la diapositive pour le modifier. ». Les libellés des trois ajouts ne s'affichent que si la barre a 36 rem
  (requête de conteneur, `@container` et `@xl:`) : à 1024 px, icônes seules (nom au survol et pour les lecteurs d'écran),
  sans quoi la ligne du haut passait sur deux lignes et la barre faisait 218 px. Hauteur mesurée : 114 px à 1440 et
  1280 px, 166 px à 1024 px, la même sans choix et avec une zone de texte, une image ou une forme choisie.
- **Quitter l'écran pendant un envoi** : la navigation attend que l'image soit posée et enregistrée, puis reprend seule ;
  même attente avant le PPTX.
- **Vérifié contre le vrai back** (branches `feature/kan-127-images-formes`, base de dev du lot 9, compte membre par jeton
  de test, messe de test ; fichiers fabriqués dans la page et posés dans le champ par un script) :
  - 1440 px en sombre :
    - envoi d'un PNG 16:9 puis d'un JPEG en portrait : progression 0, 25, 50 et 75 % (envoi retardé dans la page),
      « Enregistrement… », icône qui tourne ; images posées au centre à leur taille (640 × 360 et 270 × 360), choisies,
      focus et annonce ; rechargées depuis le back après un rechargement de la page ;
    - forme ajoutée, passée en ellipse, couleur changée (deux valeurs, une entrée de l'historique), trois « Annuler » puis
      trois « Rétablir » ; flèches, Maj, Suppr (« Forme supprimée. ») et ⌘ + Z ;
    - « Mettre au premier plan » d'une image (annonce, focus rendu à l'image) ; poignée au clavier (« Image de 640 pixels
      sur 460. », image entière et centrée dans son cadre) ;
    - refus d'un GIF et d'un fichier de plus de 10 Mo, sans requête ; faux PNG : 422 du back et son message ;
    - image introuvable (fichier retiré côté back) : cadre en pointillés sur la diapositive et la miniature ; image retirée
      en base, puis la diapositive changée : « Non enregistré » et le message du back, puis l'image supprimée :
      « Enregistré » ;
    - sortie de l'écran pendant un envoi : attente, puis page de la messe, image enregistrée ;
    - projection et aperçu du programme avec les images ; PPTX lu par l'API (les trois images, l'ellipse de sa couleur) ;
  - 1024 px en clair (thème changé dans la page) : barre à icônes seules, outils de la forme ; 1024, 1280 et 1440 px :
    hauteur de la barre constante dans les cinq états ;
  - 390 px en sombre : liste des diapositives avec les images ;
  - après la revue de la PR, 1440 px en sombre : tout le cache invalidé depuis la page (requêtes des images relancées,
    aucun fichier relu, mêmes adresses, images toujours affichées) ; image mise en erreur dans la page (cadre en pointillés,
    description « Image introuvable » de l'objet, copie de la miniature masquée), puis relue ; envoi réel (image posée sans
    être relue, choisie, focus, « Image ajoutée. »), puis supprimée et enregistrée ;
  - `npm run lint`, `npm run build`.

  **Non vérifié** : un vrai choix de fichier dans la fenêtre du système, un envoi lent réel (progression simulée dans la
  page), un JPEG tourné par son EXIF à l'écran (vérifié côté back), le coût du rendu pendant un geste avec des images (non
  mesuré), Safari, le toucher, un lecteur d'écran réel, les écrans en préprod. Le panneau du navigateur intégré était
  masqué pendant une partie des essais : ce qui suit un geste a été relu dans la page (attributs, styles, région
  `aria-live`) plutôt qu'à l'écran.

  **Préprod** : en ligne depuis la fusion (contrôlé par `/version.txt` le 7 décembre 2026 : front `0107c7c`, back `0a85162` ;
  code servi relu : « Type de forme » et « Couleur de la forme » dans le morceau de l'éditeur, routes des images du back en
  401 sans jeton) ; écran non revu en préprod.

## Composition d'une messe

Route `/masses/:id` (`paths.mass`, `MassCompositionPage`), pour tous les rôles. **Depuis KAN-105** : vue « Composition » de la
modification, `/masses/:uuid/edit` (voir « Lecture et modification d'une messe »), sous son en-tête `MassEditHeader`. Maquettes `05-Messes-et-PPTX/{mobile,web}/
03-Composition-messe`. Tickets KAN-7 (US-17, cantique de chaque partie) et KAN-17 (US-18, ordre de chant des sections), livrés
ensemble (décision du cadrage, 30 novembre 2026).

- **Back** : `GET /api/masses/{id}` (messe composée), `PUT` et `DELETE /api/masses/{id}/parts/{part}/song` (`{ song_id }` :
  associer ou remplacer, retirer), `PUT /api/masses/{id}/parts/{part}/sections` (`{ items: [{section_id, selected}] }`, liste
  complète). Chaque réponse est la messe composée. Types `MassComposition` et `MassPart` (calqués sur `MassPartResource`) :
  `song` est le `Song` du répertoire (`SongResource`, avec `sections` et `themes`), `order` l'ordre de chant (une même section
  peut revenir), `summary` le résumé calculé par le back (« R · C1 · R · C2 », « Texte complet » pour un cantique d'une seule
  section). Un seul cantique par partie ; une partie est « prête » dès qu'elle a un cantique.
- **Chargement** : `MassLoader` (chargement, « Messe introuvable » pour une 404 ou un identifiant illisible, `parseMassId`, 403
  sans « Réessayer », autres erreurs avec « Réessayer ») ; une fois affichée, la messe reste à l'écran si un rechargement échoue,
  sauf sur une 404 (messe supprimée entre-temps : « Messe introuvable »).
- **En-tête** (`MassCompositionHeader`) : retour « Messes » (chevron seul sous `lg`), nom liturgique (28 px en mobile, 36 px en
  web), « Dim. 29 nov. », badges du temps et du cycle, « N / 7 parties prêtes » (en haut à droite sous `lg`, à la suite de la date
  dès `lg`). « Prévisualiser le programme » (KAN-5) : à droite du nom dès `lg` (`PreviewProgramButton`), fixé en bas de
  l'écran sous `lg`, au-dessus de la barre d'onglets (`PreviewProgramBar`, la bande grise garde `pb-24`).
- **Web** : les parties à gauche (cartes : pastille numérotée bleue, ou en pointillés pour une partie vide ; nom de la partie en
  capitales ; titre du cantique ; résumé ou « Aucun chant choisi »), la partie choisie à droite, la première à l'ouverture
  (`MassPartDetails` en panneau : « 1 · ENTRÉE », titre en 28 px, « Auteur · Thème », « Changer de chant », sections).
  **Mobile** : cartes en accordéon sur bande grise (une seule dépliée, encadrée en bleu, la première partie composée dépliée à
  l'ouverture) ; une partie vide ouvre directement le choix du cantique. Une partie vide en web propose « Choisir un chant ».
- **Choix d'un cantique** (`SongPickerDialog` de `features/songs`, aucune maquette, décision du cadrage) : feuille en bas sur
  mobile, fenêtre centrée dès `md` ; « Titre ou auteur », pastilles des thèmes et liste du répertoire (mêmes hooks que l'onglet
  Répertoire), pagination ; le cantique déjà choisi est marqué « Choisi », et l'appuyer ferme la fenêtre sans rien envoyer. « Auteur · Thèmes » vient de
  `getSongAuthorAndThemes`, exportée par `features/songs` (une seule copie pour la fenêtre et le panneau, revue de la PR). Choisir enregistre aussitôt (toast « « Titre » :
  Entrée. »), la fenêtre se ferme et la partie s'affiche.
- **Ordre de chant** (`SectionOrderEditor`, « Strophes à chanter, dans l'ordre ») : une ligne par élément, poignée de
  glisser-déposer (KAN-93, liste triable commune `SortableList` : voir « Listes triables »), case à cocher (chantée ou non),
  « Refrain » en bleu ou « Couplet N », début des paroles (première ligne, coupée, « … » si d'autres suivent), flèches haut et
  bas. Chaque ligne a une clé stable pour le glisser-déposer (`getOrderItemKeys` : « 12-0 », « 12-1 » pour un refrain répété) ;
  après un déplacement, chaque ligne garde la sienne (`movedKeys`, tant que la suite des sections reçue est celle attendue) :
  un refrain répété passé au-dessus de son jumeau garde sa clé et son focus (revue de la PR). Refrain sur fond `chorus`, ligne décochée grisée ; en sombre, les lignes prennent `secondary` (`muted` est le gris
  des cartes). **« Refrain entre les couplets »** (décision du cadrage, l'ordre par défaut étant celui du répertoire) place le
  refrain avant chaque couplet qui n'en a pas juste avant (R · C1 · R · C2 · R · C3), puis, au second appui, retire ses
  répétitions (`aria-pressed`). Chaque changement envoie la liste complète (`useSetMassSectionOrder`) et l'écran change tout de
  suite (mise à jour optimiste).
- **File des envois** (revue de la PR, `hooks/composition-mutation.ts`) : choix, retrait et ordre de chant d'une même messe
  partagent une file (`scope`) et une clé de mutation ; ils partent l'un après l'autre, et seule la réponse du dernier remplace le
  cache (une réponse plus ancienne effacerait un changement encore en route). Un envoi qui échoue ne revient en arrière, et ne
  recharge la messe, que si aucun envoi ne le suit (`reloadAfterCompositionError`) : sinon la réponse du suivant fait foi. Messages d'échec (`getCompositionErrorMessage`) : 404 « Cette messe ou
  cette partie n'existe plus. » (la messe est rechargée : « Messe introuvable » si elle a été supprimée), 403 « Vous n'avez pas le
  droit de composer cette messe. », 422 la raison du back ; la fenêtre ouverte se ferme dans ces deux premiers cas. Une section ajoutée au répertoire après la
  composition apparaît en fin de liste, décochée. Déplacement, annonces et retour du focus : ceux de la liste triable commune.
- **Animation** (KAN-26, non maquettée, décision du cadrage du 1er décembre 2026 : une animation est le rôle de messe
  « Animation » du MCD) : ligne « Animation : Fanja Rakotomalala, Kanto Rasoamanarivo » sous la date et les badges
  (`MassAnimators`, texte à gauche et bouton à droite sous `lg`, à la suite dès `lg`). La secrétaire et l'admin ont
  « Choisir » (« à choisir » sans animateur) puis « Modifier », qui ouvrent « Animation de la messe »
  (`MassAnimatorsDialog`, feuille en bas sur mobile, fenêtre centrée dès `md`) : animateurs choisis en pastilles (un appui
  les retire), recherche « Nom ou prénom » dans la liste des membres (`useMembers` de `features/members`, 20 par page,
  `ListPagination`), cases à cocher, « Enregistrer » (`useSetMassAnimators`, `PUT /api/masses/{id}/animators`, liste
  complète, même file que les autres envois de la composition ; toasts « Animation enregistrée. » et erreurs 404, 403,
  422 posés par le hook). Pendant l'envoi, la fenêtre ne se ferme pas (Échap, clic à côté, croix désactivée :
  `closeDisabled` de `SheetDialogContent`), comme « Nouvelle messe » ; la mutation vit dans la fenêtre, qui se ferme au
  succès (revue de la PR, vérifié avec une requête ralentie de 3 s). Un membre voit la ligne seulement si des animateurs
  sont choisis, sans bouton. Type
  `MassAnimator` ; `animators` est optionnel dans `MassComposition` (absent des réponses de création et de duplication).
- **Retirer ce cantique** (non maquetté, validé au cadrage) : confirmation (« « Titre » quittera la partie « Entrée », avec
  l'ordre de ses sections »), puis toast.
- **Mesures relevées sur les PNG** (canvas) : web, cartes et panneau en haut à 177 px, colonnes de 427 et 641 px, titre de la
  messe en 36 px, titre du cantique en 28 px, lignes de 72 px, cases de 28 px ; mobile, titre en 28 px, cartes à 160 px, titre du
  cantique en 20 px, lignes de 68 px. Petits libellés (nom de la partie 12 px, résumé 14 px) comme les repères des maquettes.
- **Écarts avec les maquettes** : barre d'onglets gardée en mobile ; « Antienne »
  n'existe pas (le résumé suit les sections) ; « Refrain entre les couplets », « Retirer ce chant » et le choix d'un cantique
  ajoutés (décisions du cadrage).
- **Vérifié contre le vrai back** (branches `feature/kan-7-composer-messe`, base de dev, compte admin, messe et sections de
  démonstration créées puis retirées) à 1440 px et 390 px, en clair et en sombre : choix d'un cantique par la recherche
  (« venez »), résumé « R · C1 · C2 · C3 », « Refrain entre les couplets » aller et retour (ordre relu en base), cases décochées
  (« R · C1 · R · C2 »), deux cases cochées à 300 ms d'écart, flèche (focus et annonce), retrait avec confirmation (« 4 / 7
  parties prêtes »), « Texte complet », cantique sans paroles, accordéon et partie vide en mobile, messe inconnue et identifiant
  illisible ; positions relevées dans le DOM à quelques pixels des maquettes. Après la revue : quatre gestes enchaînés à 50 ms
  (refrain, deux cases, flèche), même ordre à l'écran et en base ; messe supprimée en base puis « Retirer » : toast de la 404,
  fenêtre fermée, « Messe introuvable ». **Non vérifié** : un compte membre ou secrétaire à
  l'écran (droits couverts par les tests du back), l'échec réseau d'un ordre (retour en arrière déduit du code), un lecteur
  d'écran réel.

## Programme d'une messe et PPTX

Route `/masses/:id/program` (`paths.massProgram`, `getMassProgramPath`, `MassProgramPage`), pour tous les rôles, ouverte par
« Prévisualiser le programme » de la composition. **Depuis KAN-105** : vue « Aperçu » de la modification
(`/masses/:uuid/edit?view=preview`, `MassProgramPreview`), les actions dans l'en-tête de la modification ; l'ancienne adresse y
renvoie (voir « Lecture et modification d'une messe »). Maquettes `05-Messes-et-PPTX/{mobile,web}/04-Previsualisation-PPTX`. Tickets
KAN-5 (US-20, programme) et KAN-19 (US-19, PPTX), livrés ensemble (décision du cadrage, 30 novembre 2026).

- **Back** : `GET /api/masses/{id}/program` (type `MassProgram`, calqué sur `MassProgramResource`) : la messe, `parts`
  (`number`, `name`, `song` `{id, title}` ou `null`, `summary`, `slides_count` : 0 pour une partie ignorée par le PPTX) et
  `slides` (`label`, `lines`, `font_size` en points), la séquence exacte du PPTX, **calculée par le back** (taille et découpage
  des paroles compris). `GET /api/masses/{id}/pptx` : le fichier (`Blob`, nom lu dans `Content-Disposition`,
  `2026-11-29-1er-dimanche-de-l-avent.pptx`) ; 422 (clé `mass`) pour une messe sans diapositive.
- **Chargement** : `MassProgramLoader`, comme `MassLoader` (404 « Messe introuvable », 403 sans « Réessayer », autres erreurs
  avec « Réessayer »). `useMassProgram` (`massKeys.program`) ; chaque réponse de la composition (`applyCompositionResponse`)
  invalide le programme, pour qu'il ne soit jamais en retard sur elle.
- **Web** (dès `lg`) : « ‹ Composition », « Programme · 1er dimanche de l'Avent » (36 px), « Dim. 29 nov. · Année B »,
  « Télécharger le PPTX » à droite ; aperçu de la 1re diapositive à gauche, « PROGRAMME DES CHANTS » à droite (colonnes de la
  maquette dès `xl`, deux colonnes égales entre 1024 et 1280 px). **Mobile** : barre collée en haut (retour à la composition,
  « Programme »), nom de la messe (28 px) et date, aperçu, liste des parties, « Télécharger le PPTX » fixé en bas au-dessus de la
  barre d'onglets.
- **Aperçu** (`SlidePreview`) : le gabarit du PPTX (`MassSlideDeck` du back) à l'échelle de sa largeur : positions et tailles
  en `cqw` d'un conteneur `@container` (`toSlideUnits` : points du PPTX sur 960), taille des paroles celle du back pour cette
  diapositive, surtitre en capitales, logo en haut à droite. **Depuis KAN-124**, l'aperçu montre la 1re diapositive
  enregistrée, dessinée par `SlideView` (voir « Diapositives d'une messe ») ; `toSlideUnits` a disparu. Sans diapositive, un cadre en pointillés l'annonce. Légende
  « Aperçu de la 1re diapositive · 16:9 » (« · format 16:9, aux couleurs de la charte » en web), en 16 px (14 px sur la
  maquette, règle des 16 px : revue de la PR).
- **Liste** (`ProgramParts`) : numéro en Cormorant Garamond bleu, nom de la partie en capitales, titre du cantique, résumé (à
  droite en web, dessous en mobile). Partie ignorée (`getIgnoredPartLabel`) : fond `warning`, « Aucun cantique : partie
  ignorée » (maquette web) ou « Aucune strophe chantée : partie ignorée » (cantique sans section cochée), en 16 px. Le résumé
  (« R · C1 · R · C2 ») reste en 14 px, comme sur les cartes de la composition (KAN-7) : un repère court, pas du texte
  courant. Un lecteur d'écran entend le numéro avant le nom.
- **Télécharger le PPTX** (« Générer le PPTX » et `GeneratePptxButton` avant KAN-128, `DownloadPptxButton` depuis ;
  `useDownloadMassPptx`, `networkMode: 'always'`) : un appui, chargement (bouton
  désactivé, second appui ignoré ; aussi tant qu'un envoi de la composition est en route, `useIsMutating` sur
  `massKeys.composition`, sans quoi le fichier serait généré sans lui : revue de la PR), puis téléchargement (`downloadBlob`)
  et toast « PPTX téléchargé. » (« PPTX généré. » avant KAN-128), tous deux dans le hook : ils aboutissent même si l'écran est quitté (les rappels de `mutate` ne
  sont plus appelés une fois le composant démonté, revue de la PR). Échec (`getPptxErrorMessage`) : la raison du back pour une 422 (relue par `readBlobErrorBody`, la
  réponse étant lue en `Blob`), « Cette messe n'existe plus. » (404), refus (403), sinon « Réessayez ».
- **Mesures relevées sur les PNG** (canvas) : web, titre et date à 1 px, « Générer le PPTX » à 1 px en hauteur, aperçu de 642 ×
  361 px (surtitre et première ligne de paroles à 0,1 % de la hauteur près), carte de 46 px d'en-tête et lignes de 75 px ; mobile,
  titre (28 px), date, aperçu, légende et liste à 2 px au plus, lignes de 84 px.
- **Partager le programme** (`ShareProgramButton`, `useShareProgram`) : « Partager le programme » à contour à gauche de
  « Télécharger le PPTX » en web, icône de partage à droite de la barre du haut en mobile. Depuis KAN-110, le lien
  (`/public/masses/{jeton}`) d'un programme prêt ou terminé part sans requête dans la feuille de partage du téléphone
  (`navigator.share`, pointeur tactile) ou est copié (toast « Lien du programme copié. ») ; copie refusée : toast « Lien du
  programme prêt. » avec le lien et un bouton « Copier » (nouveau geste). Un brouillon n'a pas de lien : voir « Statuts du
  programme ». Historique : KAN-11 publiait la messe au premier partage (`POST /api/masses/{id}/publish`, retiré par KAN-110),
  ce qui faisait perdre à iOS le geste exigé par sa feuille de partage native. **Depuis KAN-105**, le lien partagé est
  l'adresse de la messe, `/masses/{uuid}`, et le bouton est dans l'en-tête de la modification et dans la lecture.
- **Écarts avec les maquettes** : barre d'onglets gardée en
  mobile ; libellé du bouton du PPTX en 16 px (14 px sur la maquette web) ; paroles de l'aperçu en Cormorant Garamond 600,
  seule graisse chargée par l'application (le PPTX utilise la graisse normale). Depuis KAN-124, les diapositives chargent
  aussi la graisse normale (400) et l'aperçu l'utilise, comme le PPTX.
- **Vérifié contre le vrai back** (branches `feature/kan-5-kan-19-programme-pptx`, base de dev, compte admin, messes et sections
  de démonstration créées puis retirées) à 1440, 1024 et 390 px, en clair et en sombre : programme de la maquette (refrain entre
  les couplets, Kyrie « Texte complet », parties ignorées), PPTX téléchargé sous son nom (téléchargement intercepté dans la page,
  rien d'enregistré sur le poste), bouton en chargement pendant la génération, 422 d'une messe vide en toast, « Prévisualiser le
  programme » de la composition en web et en mobile (dernière partie visible au-dessus de la barre). **Non vérifié** : un compte
  membre ou secrétaire à l'écran (droits couverts par les tests du back), le hors-ligne, un lecteur d'écran réel.

## Statuts du programme (KAN-110)

Ticket KAN-110 (lot 6, décisions du cadrage du 2 décembre 2026) : le programme d'une messe est **Brouillon, Prêt ou Terminé**.
**Depuis KAN-105** : plus de jeton (`share_token`) ; le programme porte `uuid`, et la réponse du changement de statut est
`MassStatusChange` (`id`, `uuid`, `status`). Le changement de statut est dans l'en-tête de la modification.

- **Back** : `status` (`MassStatus` : `draft`, `ready`, `done`) dans `MassResource` (liste, composition) et dans le programme
  (`MassProgram`, avec `share_token`, `null` pour un brouillon) ; `PUT /api/masses/{id}/status` avec `{status: "draft" |
  "ready"}` (`setMassStatus`, réponse `MassShare` : `id`, `status`, `share_token`). « Terminé » est calculé par le back : un
  programme prêt l'est le lendemain de la messe ; un brouillon reste un brouillon. Une nouvelle messe et une copie sont des
  brouillons. `is_public` a disparu (type `Mass`), `publishMass` et `POST /publish` aussi.
- **Badge** `MassStatusBadge` (« Brouillon » sur `warning`, « Prêt » sur `success-soft`, « Terminé » en gris, `secondary` en
  sombre ; « Statut : » pour les lecteurs d'écran ; `statuses.ts`) : premier badge des cartes de la liste sous `lg` ; dans le
  tableau, colonne « Statut » dès `xl` (1280 px) et, entre 1024 et 1280 px, badge sous le nom de la messe : avec une colonne de
  plus, le tableau débordait de sa carte à 1024 px (730 px pour 678, revue de la PR) ; ligne des badges de la composition, à
  côté de la date du programme.
- **Changement de statut** `MassStatusButton` (`useSetMassStatus`) : « Marquer comme prêt » pour un brouillon, « Repasser en
  brouillon » sinon ; dans la composition (à gauche de « Prévisualiser le programme » dès `lg`, sous l'animation en mobile) et
  dans le programme (à gauche de « Partager le programme » dès `lg`, sous la date en mobile). Ouvert à toute personne qui peut
  modifier la messe (décision du cadrage) : pas de `RoleGuard`, le back l'ouvre aux trois rôles. Pendant l'envoi,
  `aria-disabled` et un indicateur de chargement ; l'état de l'envoi est lu par sa clé (`massKeys.status`, `useIsMutating`),
  partagé par les deux boutons de la composition (mobile et web, revue de la PR). Le programme en
  cache reçoit aussitôt statut et jeton, la composition son statut (son badge change avec la notification), puis
  `massKeys.all` est rechargé en arrière-plan : la mutation ne l'attend pas, et un échec de ce rechargement n'affiche pas
  l'échec d'un changement fait (revue de la PR). Notifications : « Programme prêt : il est lisible par
  son lien. », « Programme repassé en brouillon : son lien ne mène plus nulle part. », « Programme terminé : il reste lisible
  par son lien. » ; échecs 404, 403 et autres en notification.
- **Partager** (`useShareProgram`) : partage ou copie le lien d'un programme prêt ou terminé, sans requête (la feuille de partage
  native d'iOS s'ouvre donc dès le premier partage, ce que la publication de KAN-11 empêchait). Pour un brouillon, le bouton
  est grisé (`aria-disabled`, il garde le focus), avec son explication en info-bulle et en description pour les lecteurs
  d'écran (`aria-describedby` vers un texte `sr-only`, l'info-bulle n'apparaissant pas au toucher, revue de la PR) ; un appui
  ouvre « Ce programme est un brouillon. Marquez-le comme prêt pour partager son lien. ». Un programme prêt sans jeton (réponse
  incomplète : le back en donne toujours un) affiche « Le lien de ce programme est indisponible. Rechargez la page. », et non le
  message du brouillon (revue de la PR). Le programme est rechargé à chaque
  ouverture de l'écran et à chaque retour sur la fenêtre, même dans les 30 s du `staleTime` (`useMassProgram`,
  `refetchOnWindowFocus: 'always'`) : un statut changé ailleurs y est repris avant un nouveau partage ; seul un écran resté au
  premier plan pendant ce changement garde l'ancien lien (relire le programme au moment du partage casserait le partage natif
  d'iOS, qui exige le geste lui-même).
- **Écarts avec les maquettes** (antérieures au lot 6) : badge et changement de statut ajoutés sous la date du programme et
  dans la composition (en mobile, une ligne de plus sous l'animation) ; colonne « Statut » dans la liste.
- **Vérifié contre le vrai back** (branches `feature/kan-110-statuts`, base de dev migrée, compte admin) à 1440 px en sombre
  et en clair et à 390 px en sombre : colonne « Statut » (messes à venir en brouillon, passées terminées), cartes mobiles,
  « Marquer comme prêt » depuis la composition (notification, badge « Prêt », bouton inversé), programme avec « Partager »
  actif, « Repasser en brouillon » depuis le programme (« Partager » grisé avec son info-bulle, notification au clic), aucun
  défilement horizontal à 390 px. La messe d'essai est revenue en brouillon, son état d'avant. Après la revue : tableau de la
  liste sans défilement à 1024 px (678 px pour 678, statut sous le nom) et colonne « Statut » à 1440 px ; explication du bouton
  grisé reliée par `aria-describedby`, barre mobile inchangée (44, 278 et 44 px). Après la deuxième revue, à 1440 px : lecture
  de la composition retardée de 4 s dans la page, « Marquer comme prêt » passe le badge à « Prêt » avant son retour, et le
  bouton (« Repasser en brouillon ») n'est plus en chargement pendant ce rechargement ; messe remise en brouillon ensuite.
  **Non vérifié** : un vrai partage natif sur un téléphone, un lecteur d'écran réel, le message d'un programme prêt sans
  jeton (le back en donne toujours un ; déduit du code).

## Programme public d'une messe

> **Depuis KAN-105** : le programme public se lit à l'adresse de la messe (`/masses/:uuid`, par UUID), et les anciens liens
> `/public/masses/:token` y renvoient (voir « Lecture et modification d'une messe »). La suite décrit KAN-11 tel qu'il a été
> livré.

Routes `/public/masses/:token` (`paths.publicMass`, `getPublicMassPath`, `PublicMassPage`) et `/public/masses/:token/parts/:partId`
(`paths.publicMassLyrics`, `PublicMassLyricsPage`), **sans connexion** : hors des guards, dans `PublicLayout` (ni barre d'onglets
ni barre latérale, filigrane en bas à droite). Un membre connecté voit la même page. Maquettes `05-Messes-et-PPTX/{mobile,web}/
06-Programme-public`, ticket KAN-11 (US-22). Le lien se partage depuis l'écran « Programme » (voir « Programme d'une messe et
PPTX »).

- **Depuis KAN-110** : le lien d'un programme **prêt ou terminé** mène à cette page ; un brouillon donne le 404 (plus de
  « messe privée » ni de « partage arrêté » : voir « Statuts du programme »).
- **Back** : `GET /api/public/masses/{jeton}` (type `PublicMass` : date, nom, cycle, temps, `parts` `{id, name, title}`, les
  parties que le PPTX projette) et `GET /api/public/masses/{jeton}/parts/{partie}` (`PublicMassLyrics` : `part`, `song`
  `{title, author}`, `sections` `{type, number, text}` dans l'ordre de chant de la messe). 404 pour un brouillon (KAN-110), un
  jeton inconnu ou une partie non montrée ; 60 appels par minute (429, jamais rejouée automatiquement :
  `NO_RETRY_STATUSES` de `lib/query-client.ts`). `usePublicMass`, `usePublicMassLyrics`
  (`massKeys.publicProgram`, `networkMode: 'always'`). Le jeton, lu dans l'adresse, est encodé dans les chemins (lien trafiqué).
- **Page du programme** : marque (logo au-dessus du nom sous `lg`, à sa gauche dès `lg`), date complète (« Dimanche 29 novembre
  2026 »), nom (34 px, 52 px dès `lg`), badges du temps et du cycle, « PROGRAMME DES CHANTS » (au-dessus de la carte sous `lg`,
  dans la carte dès `lg`) avec une ligne par partie (nom en capitales, titre en Cormorant Garamond, « Paroles › »), pied « Programme
  en lecture seule, partagé par la CFF ».
- **Paroles** (`PublicLyrics`, pas de maquette) : la marque, « ‹ Programme », le nom de la partie, le titre et l'auteur, puis
  l'affichage de la fiche du cantique (`SongLyrics`, exporté par `features/songs`, taille de la maquette), refrain répété compris
  (chaque élément a son rang : une même section peut revenir).
- **États** (`PublicLoader`) : chargement ; 404 « Programme introuvable » (« Ce lien n'est plus actif… », sans lien vers la
  connexion) ; 429 « Trop de demandes » et autres erreurs avec « Réessayer ».
- **Mesures relevées sur les PNG** : web, marque, date, nom, badges, carte (en-tête de 52 px, lignes de 90 px) à 1 ou 2 px ; mobile,
  logo, nom de la chorale, date, titre, intitulé et carte (lignes de 84 px) à 2 px au plus.
- **Vérifié contre le vrai back** (branches `feature/kan-11-programme-public`, base de dev migrée, messe de démonstration partagée
  puis retirée) à 1440 et 390 px, en clair et en sombre : partage depuis l'écran « Programme » (lien copié par un vrai clic ; repli
  « Lien du programme prêt. » quand la copie est refusée), programme public sans jeton de connexion, paroles de l'Entrée (refrain
  répété), jeton inconnu. **Non vérifié** : la feuille de partage d'un vrai téléphone (iOS, Android), un lecteur d'écran réel.

## Répétitions et événements (KAN-117, KAN-118, lot 8)

Décisions du cadrage du lot 8 (5 décembre 2026) : l'onglet « Présences et Classements » devient **« Répétitions et
événements »** (« Événements » dans la barre d'onglets mobile). Il ouvre la liste des événements ; classements, saisie
des présences et réglages sont des sous-pages (`/events/...`). Aucune maquette de la liste, de la fiche ni des réglages :
écrans faits d'après le besoin, sur le modèle des listes et des réglages existants (« Réglages des messes », « Types de
voix », « Externes »). Code dans `features/events` ; la saisie et les classements restent dans `features/attendance`
(voir « Saisie des présences et classements »), qui importe `EventTypeLabel` et `eventKeys` de l'`index.ts` des
événements (jamais l'inverse).

- **Back** (section « Répétitions et événements » de `kantica-back/CLAUDE.md`) :
  - `GET /api/events?period=upcoming|past&type=&page=` (20 par page ; « À venir » : en cours d'abord, puis par date ;
    « Passés » : du plus récent) et `GET /api/events/{uuid}` (la fiche : `manager`, `subscriptions_count`,
    `attendances_recorded`, `me.present`, `can.update`, `can.cancel`, `can.delete`, `can.record_attendances`) ;
  - droit « gérer les événements » : `POST` et `PUT /api/events/{uuid}` (`event_type_id`, `name`, `date_start`,
    `date_end`, `place_id`, `manager_id` ; modification complète), `PUT /api/events/{uuid}/cancellation`
    (`{cancelled}`), `DELETE /api/events/{uuid}` (422 sur `event` dès qu'une présence, une inscription ou un paiement y
    est lié) ; `PUT /api/event-types` (liste complète et ordonnée) ; `POST`, `PUT` et `DELETE /api/places` (422 sur
    `place` pour un lieu utilisé). `GET /api/event-types` et `GET /api/places` sont ouverts à tous ;
  - droit « saisir les présences » : `GET /api/events/attendance-overview?type=` (onglet « À saisir » : le groupe
    `to_record`) ;
  - statut calculé par le back (`upcoming`, `ongoing`, `finished`, `cancelled`), dates en UTC, lues à l'heure de la
    chorale (`lib/choir-time.ts`).
- **Code** : types calqués sur les Resources (`EventType`, `Place`, `EventListItem`, `EventDetail`, `EventManager`,
  `EventToRecord`… dans `types.ts`) ; clés `eventKeys` (`records()` regroupe listes, « À saisir » et fiches, rechargées
  après tout changement d'un événement et après une saisie des présences ; `types()` et `places()` pour les réglages) ;
  hooks en `networkMode: 'always'`. Un enregistrement met la fiche renvoyée en cache (`setQueryData`) et recharge les
  listes ; une suppression marque les listes périmées sans les relire (la fiche, encore affichée, répondrait 404).
- **Liste** (`/events`, `paths.events`, `EventsListPage`, tous les rôles) :
  - en-tête : « Répétitions et événements », phrase d'explication, « Classements » (`/events/rankings`), et avec « gérer
    les événements » « Réglages » (`/events/settings`) et « Nouvel événement » ; sous `lg`, « Classements » et
    « Réglages » en icônes (nom accessible gardé) ;
  - onglets « À venir », « Passés » et, avec « saisir les présences », « À saisir » ; filtre par type en pastilles
    (types dans l'ordre des réglages, masqués compris : leurs événements restent) ; onglet, type et page dans l'adresse
    (`useEventsFilters` : `?period=past&type=2&page=3`, adresse remplacée et non empilée ; un type inconnu est ignoré ;
    sans le droit, `?period=to-record` affiche « À venir ») ;
  - une ligne par événement (`EventRow`) : bloc date (jour, numéro, mois ; en bleu pour un événement en cours), intitulé,
    type et « heures · lieu » (sous `lg`, le type a sa ligne : le « · » ne reste pas seul en fin de ligne), badges « En
    cours » et « Annulé » (les autres statuts se lisent dans l'onglet), et dans « Passés » la présence du compte connecté
    une fois saisie (« Présent » ou « Absent ») ; toute la ligne ouvre la fiche et lui passe l'adresse de la liste
    (`state.from`) ;
  - « À saisir » (`ToRecordResults`, sans pagination) : événements passés ou du jour non annulés dont les présences
    n'ont pas été saisies ; chaque ligne ouvre la saisie (badge « À saisir » dès `lg`, lu seulement par les lecteurs
    d'écran en dessous) ;
  - pagination `ListPagination`, page ramenée à la dernière (`usePageInRange`) ; chargement, liste vide (message propre à
    l'onglet et au filtre), erreur avec « Réessayer », 403.
- **Fiche** (`/events/:uuid`, `paths.event`, `getEventPath`, `EventPage`, tous les rôles) :
  - `EventLoader` : chargement, 404 et UUID illisible (« Événement introuvable », lien « Retour aux événements »), 403,
    erreur avec « Réessayer » ;
  - en-tête : retour à la liste quittée (`readEventsListPath(state)` : seule une adresse de `/events` est reprise, sinon
    « À venir » ; chevron seul sous `lg`), type, intitulé, badge du statut ;
  - carte (`EventInfoCard`) : Date (jour, heures), Lieu (nom, adresse, « Voir sur la carte » dans un nouvel onglet :
    Google Maps par les coordonnées, sinon par l'adresse ; « Non précisé » sans lieu), Responsable (« Non précisé »),
    Inscriptions (« 3 inscrits » ; bloc à part depuis KAN-119, voir « Inscriptions »), et « Ma présence » une fois les
    présences saisies (événement non annulé) ;
  - carte « Actions » selon `can` (à droite dès `lg`, sous la fiche en dessous ; absente pour un membre) : « Saisir les
    présences » ou « Corriger les présences » (vers la saisie, avec `from`), « Modifier », « Annuler l'événement » ou
    « Rétablir l'événement », « Supprimer » ; sans `can.delete`, une phrase dit pourquoi (« Des présences, des
    inscriptions ou des paiements y sont liés : il ne peut plus être supprimé, seulement annulé. ») ;
  - bloc « Historique des modifications » en dernier, pour le responsable et « gérer les événements » (KAN-123, voir
    « Historique des modifications »).
- **Annuler, rétablir, supprimer** : « Annuler l'événement » ouvre `CancelEventDialog` (« L'événement reste dans la
  liste, marqué « Annulé », et ses présences ne se saisissent plus. Vous pourrez le rétablir. »), « Rétablir
  l'événement » envoie aussitôt (`aria-disabled` et non `disabled` pendant l'envoi : un bouton désactivé perd le focus) ;
  le focus reste sur le bouton, qui change de libellé. « Supprimer » ouvre `DeleteEventDialog` (« Il disparaîtra de la
  liste des événements. La suppression est définitive. ») ; réussie : « Événement supprimé. » et retour à la liste
  quittée (`replace`) ; une 422 donne la raison du back en notification. 404 et 403 en notification.
- **Nouvel événement et modification** (`EventFormDialog`, feuille en bas sur mobile, fenêtre centrée dès `md`) :
  - Type en tuiles (`EventTypeTiles` : types non masqués ; à la modification, le type actuel même masqué), Intitulé
    (proposé par le type, remplacé au changement de type tant qu'il n'a pas été retouché), Début (date et heure, champs
    natifs) et Fin facultative (« Une heure sans date : l'événement finit le jour même. »), Lieu (liste des lieux, et
    « Nouveau lieu » qui ouvre `PlaceFormDialog` par-dessus : le lieu créé est choisi), Responsable (`EventManagerField` :
    « Choisir un membre », puis le nom avec « Changer » et « Retirer » ; le choix se fait dans la même fenêtre avec
    `MemberChooser` de `features/members` ; à la création, le créateur par défaut s'il est membre de la chorale) ;
  - création : le premier type proposé (la Répétition au départ), son nom pour intitulé, aujourd'hui à 15 h, sans fin
    ni lieu ; dates lues et écrites à l'heure de la chorale (« 2026-12-05 15:00 » dans le corps) ;
  - 422 posées sous les champs (`date_end` sous la fin, `manager_id` sous le responsable ; un champ non affiché part en
    notification) ; 404 et 403 en notification ; réussie : « Événement créé. » et ouverture de la fiche, ou « Événement
    modifié. ». Pendant l'envoi, la fenêtre ne se ferme pas ; fermée sans enregistrer, elle rend le focus au bouton qui
    l'a ouverte.
- **Réglages des événements** (`/events/settings`, `paths.eventsSettings`, `EventsSettingsPage`, `RequireRight` « gérer les
  événements ») :
  - « Types d'événements » (`EventTypesForm`, une liste enregistrée d'un seul envoi, `PUT /api/event-types`) : une carte
    par type (`EventTypeCard` : poignée, couleur en sélecteur natif `#rrggbb`, nom, flèches ; sous `lg`, les flèches
    passent sous la poignée pour laisser la largeur au nom ; case « Masqué », désactivée pour la répétition avec « La
    répétition ne se masque pas : le Top 7 la compte. ») dans `SortableList` (glisser-déposer, flèches, annonces) ;
    « Ajouter un type » (focus sur son nom), « Retirer » pour un type pas encore enregistré seulement (un type enregistré
    se masque) ; « Enregistrer les types » collé en bas (au-dessus de la barre d'onglets sous `lg`), garde de sortie
    (`UnsavedChangesDialog`), « Types enregistrés. » ;
  - « Lieux » (`PlacesManager`) : nom, adresse, nombre d'événements et « Voir sur la carte » ; « Modifier » toujours,
    « Supprimer » pour un lieu qui ne sert à aucun événement (icônes seules sous `sm`) ; « Ajouter un lieu ». Fenêtres
    `PlaceFormDialog` (Nom, Adresse et Coordonnées GPS facultatives, collées depuis une carte : « -18.9137, 47.5361 »)
    et `DeletePlaceDialog` ; focus rendu au bouton d'ouverture (`useReturnFocus`), ou à « Ajouter un lieu » après une
    suppression.
- **Navigation** : onglet « Répétitions et événements » (`nav-items.ts`, icône `CalendarCheck`) pour tous, actif sur toutes
  les adresses de `/events` ; lien « Événements » du Profil.
- **Hors ticket** : `ExternalMemberChooser` (choix du membre de rattachement d'un externe) devient `MemberChooser`, exporté
  par `features/members`.
- **Vérifié contre le vrai back** (branches `feature/kan-117-kan-118-evenements`, base de dev migrée, données de
  démonstration ; comptes admin et membre par jetons de test, supprimés ensuite ; événement et lieu d'essai supprimés,
  événement modifié remis en état, ordre des types rétabli) :
  - admin à 1440 px en sombre : onglets « À venir », « Passés » (« Absent » du compte) et « À saisir », filtre par type,
    fiche d'un événement saisi (actions, phrase de la suppression), modification (fin, responsable choisi dans la
    fenêtre, PUT 200, fiche à jour), retour à la liste quittée (`?period=past`), création (valeurs de départ, intitulé
    remplacé au changement de type, « Nouveau lieu » choisi d'office, focus rendu), ouverture de la nouvelle fiche,
    « Voir sur la carte » par les coordonnées, annulation et rétablissement (focus gardé), suppression (« Événement
    supprimé. », retour à la liste) ; réglages : type déplacé (annonce, focus gardé, ordre suivi par le filtre de la liste
    après l'envoi), type ajouté puis retiré (focus), nom vide refusé sans requête, corps du PUT (`hidden: false` pour la
    répétition), lieu modifié (coordonnées refusées puis acceptées, PUT 200, focus rendu) et supprimé ;
  - admin à 390 px en sombre : liste (type sur sa ligne), « À saisir » (sans badge), saisie puis retour à la fiche, puis
    à « À saisir », fiche et formulaire, réglages (types et lieux), aucun défilement horizontal ;
  - à 1440 px en clair (thème changé dans la page seulement) : réglages, liste, fiche ;
  - membre à 1440 px en sombre : liste sans « Réglages », « Nouvel événement » ni « À saisir », fiche sans actions avec
    « Ma présence », `/events/settings` et la saisie renvoyés au répertoire, `?period=to-record` affiché en « À venir »,
    anciennes adresses (`/rankings`, `/rankings/attendances`, `/rankings/attendances/12`), « Classements », lien du
    Profil ;
  - `npm run lint`, `npm run build`.

  **Préprod** : en ligne depuis la fusion (contrôlé par `/version.txt`).

  **Non vérifié** : les écrans en préprod, un lecteur d'écran réel, un vrai téléphone (champs natifs de date et
  d'heure), le 403 à l'écran (couvert par les tests du back).
- **Relecture de la PR** (faite par Claude, la revue de la CI étant indisponible ce jour-là) :
  - filtre par type : tous les types, masqués compris ; il cachait un type masqué, dont les événements restent dans
    « Passés » ;
  - adresse avec `?type=` : la liste attend les types avant de partir ; un type inconnu (`/events?type=999`) est ignoré,
    sans requête refusée (422) ni erreur affichée ;
  - responsable proposé à la création : le créateur seulement s'il est membre de la chorale, d'après `choir_member` de
    `GET /api/me` (champ ajouté par le back, faux pour le compte administrateur originel, que le back ne pose jamais en
    responsable) ; sinon aucun, et l'aide ne dit plus « vous, par défaut » ;
  - responsable sans nom (compte inscrit sans nom) : « Nom non renseigné » (`getManagerName`) ; l'envoi n'est plus bloqué
    sans message (`last_name` peut être `null` dans le type et le schéma) ;
  - suppression refusée par le back (une inscription ou une présence arrivée entre-temps) : la fiche relue n'a plus
    « Supprimer » ; le focus va à la phrase qui dit pourquoi (repli de `useReturnFocus`) ;
  - erreurs des dates renvoyées par le back : reliées aux champs date et heure (`aria-invalid`, `aria-describedby`),
    effacées dès qu'une date ou une heure change ;
  - tuiles du type : plus désactivées pendant l'envoi, pour qu'une 422 sur `event_type_id` (type masqué entre-temps) y
    mette le focus ;
  - lieu supprimé ailleurs pendant la saisie : le choix passe à « Aucun lieu », valeur comprise, avec la phrase « Le lieu
    « X » vient d'être retiré de la liste : choisissez-en un autre ou laissez « Aucun lieu ». », reliée au choix (même
    motif que `VoiceTypeSelect`) ;
  - **limites gardées** : le Top 7 et l'historique de présence ne sont pas relus après un changement d'événement (ils le
    sont au plus 30 s après ; `events` n'importe pas `attendance`) ; dans les réglages des types, si deux admins
    enregistrent l'un après l'autre, le second reçoit le refus du back jusqu'au rechargement de la page, et une frappe
    pendant l'envoi est remplacée par la liste enregistrée.
- **Vérifié après la relecture** (base de dev, compte admin) :
  - à 1440 px en clair : `/events?type=999` (une seule requête, sans type, 200) ; type masqué présent dans le filtre et
    absent des tuiles ; responsable proposé avec son aide ; type masqué pendant la saisie (422, message, focus sur la
    première tuile) ; erreur de la fin reliée aux deux champs (focus sur l'heure de fin, message effacé au changement du
    début) ; lieu supprimé pendant la saisie (« Aucun lieu » et la phrase) ; suppression refusée (inscription ajoutée
    pendant que la fenêtre était ouverte : notification du back, « 1 inscrit », focus sur la phrase) ;
  - à 390 px en sombre : la phrase du lieu retiré dans la feuille ;
  - `npm run lint`, `npm run build`.

  **Non vérifié** : le formulaire ouvert par le compte administrateur originel (couvert par le test du back sur
  `choir_member`), un responsable sans nom à l'écran.

### Inscriptions (KAN-119, lot 8)

Décisions du cadrage du lot 8 (5 décembre 2026) : un événement **prend des inscriptions ou non** (par défaut, oui sauf pour
une répétition), avec une ouverture et une clôture facultatives (la clôture vaut au plus tard le début de l'événement). Le
membre s'inscrit lui-même, avec un **motif** facultatif (« Invitation », « Absence possible », « Autre »), un message pour le
responsable et ses **invités**, choisis parmi les externes (10 au plus). « Annuler mon inscription » demande un message, que
le responsable reçoit par courriel (la préprod l'écrit dans ses journaux) ; on se réinscrit tant que les inscriptions sont
ouvertes. La liste des inscrits est lue par le responsable et par qui gère les événements. Aucune maquette.

- **Back** (section « Inscriptions » de `kantica-back/CLAUDE.md`) :
  - `PUT /api/events/{uuid}/subscription` (`reason`, `message`, `guest_ids` : crée, modifie ou rétablit l'inscription ; 422
    sur `subscription` quand on ne peut pas s'inscrire, sur `guest_ids` pour un invité refusé) et
    `PUT /api/events/{uuid}/subscription/cancellation` (`message` obligatoire ; 422 sur `subscription` après le début) :
    les deux renvoient la fiche ;
  - `GET /api/events/{uuid}/subscriptions` (responsable ou « gérer les événements », 403 sinon) : en cours puis annulées,
    `meta.subscriptions_count`, `guests_count`, `cancelled_count` ;
  - la liste porte `subscriptions_status` (`none`, `planned`, `open`, `closed`) et `me.subscribed` ; la fiche
    `subscriptions_enabled`, `subscriptions_open_at`, `subscriptions_close_at`, `guests_count`, `me.subscription` et
    `can.subscribe`, `can.cancel_subscription`, `can.view_subscriptions` ; le formulaire envoie `subscriptions_enabled`,
    `subscriptions_open_at` et `subscriptions_close_at` (« 2026-12-20 08:00 » à l'heure de la chorale, `null` si vide) ;
  - `GET /api/externals` est ouvert à tous les membres (choix des invités) ; `phone` et `member` restent réservés à « gérer
    les membres » (optionnels dans `External`). Les anciennes routes `subscribe` et `check-in` ont disparu.
- **Code** : types `SubscriptionsStatus`, `SubscriptionReason`, `SubscriptionGuest`, `OwnSubscription`, `EventSubscription`,
  `EventSubscriptionsResponse`, `OwnSubscriptionInput`, `ListSubscriptionBadge` ; API `save-own-subscription.ts`,
  `cancel-own-subscription.ts`, `get-event-subscriptions.ts` ; hooks `useSaveOwnSubscription` et `useCancelOwnSubscription`
  (fiche renvoyée mise en cache, `eventKeys.records()` rechargé), `useEventSubscriptions`
  (`eventKeys.subscriptions(uuid)`, relu à chaque ouverture) ; `subscriptionFormSchema`, `cancelSubscriptionSchema` ;
  utilitaires `getSubscriptionsState`, `getActiveSubscription`, `getListSubscriptionBadge`, `SUBSCRIPTION_REASON_LABELS`.
  `ExternalChooser` (choix d'un externe dans la même fenêtre, sur le modèle de `MemberChooser`) est exporté par
  `features/members`.
- **Formulaire de l'événement** (`EventSubscriptionsFields`, après le responsable) : case « Prendre des inscriptions »
  (cochée à la création sauf pour une répétition ; changer de type la suit tant qu'elle garde la valeur du type
  précédent), puis « Ouverture (facultatif) » et « Clôture (facultatif) », date et heure chacune (« Vide : les inscriptions
  ouvrent tout de suite. », « Vide : au début de l'événement. Elles ferment au plus tard à ce moment. »). Case décochée
  avec des inscrits : « 2 inscrits : leurs inscriptions restent enregistrées et reviennent si vous rouvrez les
  inscriptions. ». Une date sans heure (ou l'inverse) est refusée sans requête ; une 422 du back sur
  `subscriptions_open_at` ou `subscriptions_close_at` s'affiche sous sa rangée, reliée aux deux champs, focus sur la date
  (table `ROW_ERRORS`, qui sert aussi au début et à la fin).
- **Bloc « Inscriptions » de la fiche** (`EventSubscriptionCard`, sous les informations ; la ligne « Inscriptions » de la
  carte des informations a disparu) : absent d'un événement sans inscriptions et sans inscrit. État en badge et en phrase
  (« Ouvertes », « Jusqu'au samedi 26 décembre 2026, 18 h 00. » ; « Pas encore ouvertes », « À partir du … » ; « Closes »,
  « Depuis le … », « L'événement est annulé. » ou, inscriptions retirées d'un événement qui a des inscrits, « L'événement ne
  prend plus d'inscriptions : celles déjà enregistrées restent. » ; « Sans inscription »), « 2 inscrits · 1 invité », « Voir
  les inscrits » (`can.view_subscriptions`, avec `state.from`), puis « Mon inscription » : où elle en est (« Inscription
  enregistrée le samedi 5 décembre. », « Inscription annulée le … », « Aucune inscription de votre part pour l'instant. »),
  motif, message et invités, et les boutons « S'inscrire », « Modifier mon inscription » ou « Me réinscrire »
  (`can.subscribe`) et « Annuler mon inscription » (`can.cancel_subscription`).
- **Fenêtre de l'inscription** (`SubscriptionFormDialog`) : titre et bouton selon le cas, figé à l'ouverture (« S'inscrire »
  et « M'inscrire », « Modifier mon inscription » et « Enregistrer », « Me réinscrire ») ; Motif (liste native, « Aucun
  motif »), Message (« Pour le responsable. Un invité qui n'est pas dans la liste ? Donnez ici son nom. »), Invités
  (`SubscriptionGuestsField` : nom, type, « Retirer » ; « Ajouter un invité » ouvre `ExternalChooser` à la place du
  formulaire, qui reste monté ; focus à la recherche dès `lg`, au groupe sur un téléphone ; un externe déjà choisi est coché
  et désactivé ; le bouton disparaît à 10). Une 422 sur un champ affiché va sous le champ ; sur `subscription`
  (inscriptions fermées entre-temps), message du back en notification et fenêtre fermée ; 404 et 403 en notification.
  Réussie : « Inscription enregistrée. » ou « Inscription modifiée. ».
- **« Annuler mon inscription »** (`CancelSubscriptionDialog`) : « Tojo Randria, responsable de l'événement, recevra votre
  message par courriel. » (sans responsable, ou pour le sien : « Votre message reste dans la liste des inscrits, pour qui
  gère l'événement. »), puis « Vous pourrez vous réinscrire tant que les inscriptions sont ouvertes. » ; « Votre message »
  obligatoire (« Dites au responsable pourquoi vous annulez votre inscription. ») ; « Retour » et « Annuler mon
  inscription » ; réussie : « Inscription annulée. ».
- **Focus** : le bouton qui a ouvert une fenêtre disparaît souvent avec la fiche renvoyée ; le focus va alors à la phrase
  de « Mon inscription », ou, sans elle, au titre du bloc (`useReturnFocus` avec un repli calculé).
- **Liste des inscrits** (`/events/:uuid/subscriptions`, `paths.eventSubscriptions`, `getEventSubscriptionsPath`,
  `EventSubscriptionsPage`, titre de l'onglet « Inscrits ») : retour à la fiche (« Fiche de l'événement », chevron seul sous
  `lg`, `state` rendu : le retour de la fiche ramène à la liste quittée), type, « Inscrits », intitulé et date, « 2 inscrits
  · 1 invité » ; « Inscriptions en cours » (nom et surnom, pupitre, motif en badge, « Inscription enregistrée le … »,
  message, invités avec leur type) puis « Inscriptions annulées (1) » (date et message d'annulation). Pas de garde de
  route : le 403 du back affiche « Seuls le responsable de l'événement et les personnes qui gèrent les événements voient
  la liste des inscrits. ».
- **Liste des événements** : dans « À venir », badge « ✓ Inscrit » (`secondary`) quand le compte est inscrit, sinon
  « Inscriptions ouvertes » (`success-soft`) ; rien pour un événement annulé (`SubscriptionBadge`).
- **Vérifié contre le vrai back** (branches `feature/kan-119-inscriptions`, base de dev migrée ; comptes admin et membre par
  jetons de test ; événements d'essai « Vérif KAN-119 ») :
  - admin à 1440 px en clair (thème changé dans la page) : bloc de la fiche, « Modifier mon inscription » (invitée ajoutée
    depuis le choix, message, « Inscription modifiée. », focus rendu au bouton), « Voir les inscrits » (en cours et
    annulées) puis retour à la fiche et à la liste quittée, « Annuler mon inscription » (message vide refusé sans requête,
    texte pour le responsable lui-même, « Inscription annulée. », focus sur la phrase), « Me réinscrire » (fenêtre vide,
    motif choisi, focus sur « Modifier mon inscription »), formulaire de l'événement (vrai 422 du back sur une clôture après
    le début : message sous « Clôture », focus sur la date ; corrigée puis enregistrée, nouvelle clôture sur la fiche),
    badge « Inscrit » de la liste ;
  - admin à 1440 px en sombre : inscriptions fermées par l'API pendant que « Modifier mon inscription » était ouverte
    (notification « Cet événement ne prend pas d'inscriptions. », fenêtre fermée, fiche relue, focus sur la phrase) ;
  - membre à 390 px en sombre : badge « Inscriptions ouvertes », fiche sans « Voir les inscrits », « Me réinscrire » dans la
    feuille du bas avec un invité choisi (focus sur le groupe, puis sur « Ajouter un invité »), « Annuler mon inscription »
    (texte qui nomme le responsable) fermée par « Retour » (focus rendu), liste des inscrits refusée (message du 403) ;
  - admin à 390 px en sombre : liste des inscrits, formulaire d'une répétition (case décochée, zone de 44 px), ouverture
    future (« Pas encore ouvertes », « À partir du … », sans « Mon inscription »), case suivant le type à la création
    (concert et événement particulier cochés, répétition décochée) ; aucun défilement horizontal ;
  - `npm run lint`, `npm run build`.

  **Préprod** : en ligne depuis la fusion (contrôlé par `/version.txt`).

  **Non vérifié** : les écrans en préprod, le courriel au responsable (couvert par les tests du back ; journaux en
  local), la limite de 10 invités à l'écran (deux externes dans la base de dev), un lecteur d'écran réel, un vrai téléphone.

### Cotisations (KAN-120, lot 8)

Décisions du cadrage du lot 8 (5 décembre 2026) : un événement qui prend des inscriptions peut demander une **cotisation
par personne**, en ariary ; l'inscrit la paie pour lui et pour chacun de ses invités. Les paiements se font de la main à la
main : qui a le droit « suivre les cotisations » les **enregistre**, en plusieurs fois au besoin (montant, jour,
commentaire), jamais au-delà du reste à payer ; un paiement erroné est **annulé**, jamais effacé. Un inscrit qui annule ne
doit plus rien, et ce qu'il a payé est à lui rendre. Chacun voit sa situation sur la fiche et dans « Mes cotisations » du
Profil, à la place de la ligne « Paiements · Bientôt ». Aucune maquette : écrans faits d'après le besoin, sur le modèle de
la liste des inscrits et de « Mon historique de présence ».

- **Back** (section « Cotisations des événements » de `kantica-back/CLAUDE.md`) :
  - formulaire de l'événement : `dues_amount` (entier de 1 à 10 000 000, `null` sans cotisation, refusé sans
    inscriptions) ; retirer une cotisation qui a des paiements non annulés, ou fermer ses inscriptions, donne une 422 sur
    `dues_amount` (« Des paiements sont enregistrés pour cette cotisation : annulez-les avant de retirer la cotisation ou
    les inscriptions. ») ;
  - fiche : `dues_amount`, `me.dues` (`due`, `paid`, `remaining`, `overpaid` du compte connecté ; `null` s'il ne doit rien
    et n'a rien payé) et `can.track_dues` (le droit, sur un événement qui demande une cotisation) ;
  - droit « suivre les cotisations » (403 sinon) : `GET /api/events/{uuid}/dues` (une ligne par inscrit : inscriptions en
    cours par nom, puis inscriptions annulées qui ont des paiements ; sa situation et tous ses paiements, annulés compris,
    avec qui les a saisis ou annulés et quand ; `meta.dues_amount` et `meta.totals`), `POST …/dues/payments` (`member_id`,
    `amount`, `paid_on`, `comment` ; 201) et `PUT …/dues/payments/{id}/cancellation`. Les écritures renvoient le tableau
    entier. 422 sur `amount` (au-delà du reste à payer), `paid_on` (dans le futur), `comment`, `member_id` (personne qui
    n'est pas inscrite) ou `dues` (événement sans cotisation ou annulé) ;
  - `GET /api/me/dues` (tous) : les cotisations du compte connecté, de l'événement le plus récent au plus ancien, avec ses
    paiements non annulés (sans commentaire) ; `meta.remaining` et `meta.overpaid`, tous événements confondus.
- **Code** :
  - `lib/ariary.ts` : `formatAriary` (« 10 000 Ar » : espace fine insécable entre les milliers, espace insécable avant
    « Ar », comme `Ariary::format` du back ; un montant ne se coupe jamais en fin de ligne) et `parseAriary` (« 10 000 » ou
    « 10000 » ; `null` pour une virgule, un point, un signe ou des lettres) ;
  - types `DuesSituation`, `DuesPayment`, `DuesPerson`, `EventDuesRow`, `EventDuesTotals`, `EventDuesResponse`,
    `DuesPaymentInput`, `MyDuesItem` et `MyDuesResponse` ; `dues_amount`, `me.dues` et `can.track_dues` dans `EventDetail`,
    `dues_amount` dans `EventInput` ;
  - API `api/dues.ts` ; hooks `useEventDues` (`eventKeys.dues(uuid)`) et `useMyDues` (`eventKeys.myDues()`), sous
    `eventKeys.records()` (rechargés avec les fiches) et relus à chaque ouverture (`refetchOnMount: 'always'`) ;
    `useRecordDuesPayment` et `useCancelDuesPayment` (`networkMode: 'always'`) partagent `useDuesPaymentCache` : le tableau
    renvoyé remplace celui du cache, la fiche et « Mes cotisations » sont relues, et une erreur fait relire le tableau ;
  - `dues.ts` : état et libellé d'une situation, jour d'un paiement (« 1er décembre 2026 », `formatPaidOn`), rappels des
    fenêtres de l'inscription, valeurs de départ et corps d'un paiement ; `schemas.ts` : règle de `dues_amount` dans
    `eventFormSchema`, `createDuesPaymentSchema(remaining)`, `DUES_AMOUNT_MAX` et `DUES_COMMENT_MAX` ;
  - `SubscriberName` (nom et surnom d'un inscrit) remplace `MemberName` de la liste des inscrits : le tableau des
    cotisations s'en sert aussi.
- **Formulaire de l'événement** (`DuesAmountField`, dans `EventSubscriptionsFields`, après la clôture) : « Cotisation par
  personne (facultatif) », « Ar » au bout du champ, aide qui redit le montant lu (« 10 000 Ar par personne : l'inscrit la
  paie pour lui et pour chacun de ses invités. » ; vide, « … Vide : pas de cotisation. »). Montant contrôlé sans requête
  (« Saisissez un montant en ariary, sans virgule (ex. 10 000). », de 1 Ar à 10 000 000 Ar), seulement quand l'événement
  prend des inscriptions : la case décochée masque le champ, la cotisation part à `null`, et la phrase « La cotisation par
  personne est retirée avec les inscriptions. » le dit ; une saisie invalide dans le champ masqué ne bloque pas l'envoi.
  La 422 du back sur `dues_amount` va sous le champ, ou, quand il est masqué, sous la case « Prendre des inscriptions »,
  qui prend le focus (`root.dues`).
- **Bloc « Cotisation » de la fiche** (`EventDuesCard`, sous « Inscriptions », pour tous, sur un événement qui demande une
  cotisation) : badge « 10 000 Ar par personne », « Chaque inscrit la paie pour lui et pour chacun de ses invités. » (ou,
  événement annulé, « … la cotisation n'est plus due, les paiements reçus sont à rendre. »), puis :
  - « Ma cotisation » : badge de la situation (`DuesStateBadge` : « Reste 5 000 Ar », « Tout payé », « À vous rendre
    15 000 Ar », « Rien à payer »), chiffres Dû (« pour vous et 1 invité »), Payé, puis Reste ou À rendre (`DuesFigures`,
    trois colonnes qui tiennent à 390 px), lien « Mes cotisations » ; sans dû ni paiement, « Rien à payer de votre part. » ;
  - « Suivi des cotisations » (`can.track_dues`) : « 15 000 Ar encaissés sur 20 000 Ar dus » (« , rien n'est dû » quand
    rien n'est dû), « 1 inscrit doit encore 5 000 Ar · 2 inscrits ont tout payé · 8 000 Ar à rendre », puis « Suivre les
    cotisations » (le tableau, avec `state.from`). Les totaux sont ceux du tableau (`useEventDues`) : s'il ne se charge
    pas, seul le lien reste.
- **Rappels dans les fenêtres de l'inscription** : « S'inscrire » et « Modifier mon inscription » donnent le total, qui
  suit les invités choisis (« Cotisation : 10 000 Ar par personne, soit 20 000 Ar pour vous et 1 invité. ») ; « Annuler mon
  inscription » ajoute « Vous ne devrez plus la cotisation. », ou « … ; les 15 000 Ar déjà payés seront à vous rendre. ».
- **Tableau des cotisations** (`/events/:uuid/dues`, `paths.eventDues`, `getEventDuesPath`, `EventDuesPage`,
  `RequireRight` « suivre les cotisations », titre de l'onglet « Cotisations ») :
  - en-tête : retour à la fiche (« Fiche de l'événement », chevron seul sous `lg`, `state` rendu), type, « Cotisations »,
    intitulé et date, « 10 000 Ar par personne : chaque inscrit la paie pour lui et pour chacun de ses invités. » ;
    événement annulé : « Événement annulé : il ne prend plus de paiement, et ce qui a été payé est à rendre. » ;
  - totaux (`DuesSummary`) : « Encaissé » (« sur 20 000 Ar dus », ou « Rien n'est dû »), « Reste à encaisser » (qui doit
    encore, qui a tout payé), et « À rendre » (tuile `failure`) s'il y a un trop-perçu ;
  - « Inscriptions en cours », puis les « Inscriptions annulées » qui ont des paiements (« Elles ne doivent plus rien ; ce
    qu'elles ont payé est à rendre. ») ;
  - deux mises en page, une seule montée (`DuesList`, `useMediaQuery`) : lignes sous `lg` (nom et surnom, « avec 1 invité »
    ou « Inscription annulée le … », badge, « Dû 20 000 Ar · Payé 15 000 Ar », boutons pleine largeur sous `sm`) ; tableau
    dès `lg` (Inscrit, Dû, Payé, Situation ; boutons « Paiement » et « Paiements (2) ») ; le nom de la personne complète le
    nom accessible des boutons (« Paiement à enregistrer pour Soa Ravelo », « Paiements (2) de Soa Ravelo ») ;
  - « Enregistrer un paiement » pour une inscription en cours qui doit encore, sur un événement non annulé
    (`canRecordDuesPayment`) ; « Paiements (n) » dès qu'il y a un paiement, annulés compris ;
  - chargement, 403 (« Seules les personnes qui suivent les cotisations voient ce tableau. »), erreur avec « Réessayer »,
    événement sans cotisation (« Cet événement ne demande pas de cotisation. »), « Aucun inscrit pour le moment. ».
- **« Enregistrer un paiement »** (`RecordDuesPaymentDialog`, feuille en bas sur mobile, fenêtre centrée dès `md`) : rappel
  (« Soa Ravelo, avec 1 invité : 20 000 Ar dus, 15 000 Ar déjà payés. »), Montant (le reste à payer proposé ; aide
  « 15 000 Ar : il restera 5 000 Ar à payer. » ou « … : tout sera payé. »), Date du paiement (aujourd'hui proposé, jamais
  après, à l'heure de la chorale), Commentaire facultatif (« Mode de paiement, numéro de reçu… », 500 caractères). Un
  montant au-delà du reste est refusé sans requête (« Le paiement dépasse le reste à payer (5 000 Ar). »), avec le reste
  relu dans le tableau. 422 sous les champs ; sur `member_id` ou `dues` (inscription annulée, cotisation retirée ou
  événement annulé entre-temps), la raison du back en notification et la fenêtre fermée ; 404 et 403 en notification.
  Réussi : « Paiement enregistré. » ; le focus revient au bouton, ou, s'il a disparu (tout est payé), à la ligne.
  - Ligne relue qui n'a plus rien à payer pendant que la fenêtre est ouverte (revue de la PR : paiement saisi par
    quelqu'un d'autre, puis refusé à l'envoi, ce qui relit le tableau) : la raison remplace le formulaire (« Tout est
    payé : plus rien à enregistrer. », ou l'inscription, ou l'événement, annulés : `getDuesPaymentClosedReason`) avec
    « Fermer », qui prend le focus et porte la raison en description. Sans cela, tout montant était refusé par le message
    de dépassement.
  - Pendant l'envoi et une fois la fenêtre fermée, la ligne affichée ne suit plus le tableau : le tableau renvoyé par un
    paiement réussi arrive avant la fermeture, et l'aide du montant ou le rappel ne doivent pas changer sous les yeux.
  - Le montant saisi (« 10 000 ») sort de la validation en nombre (`transform` de `createDuesPaymentSchema`, types
    `DuesPaymentFormInput` et `DuesPaymentFormValues`) : `toDuesPaymentInput` l'envoie tel quel, sans valeur de repli
    (deuxième revue de la PR).
- **« Paiements de Soa Ravelo »** (`DuesPaymentsDialog`) : la situation, puis les paiements du plus ancien au plus récent :
  montant et jour, commentaire, « Saisi le samedi 5 décembre par Tojo Randria » ; un paiement annulé reste, barré, avec le
  badge « Annulé » et « Annulé le … par … ». « Annuler » demande confirmation **dans la même fenêtre** (« Annuler ce
  paiement ? », « Le paiement restera dans l'historique, barré, et ne comptera plus dans le payé. », « Garder le paiement »
  ou « Annuler le paiement » ; Échap revient à la liste). Réussi : « Paiement annulé. », focus sur le paiement annulé ;
  404 : « Ce paiement n'existe plus. » ; 403 : fenêtre fermée. Le titre prend le focus à l'ouverture et quand la
  confirmation remplace la liste ; « Garder le paiement » rend le focus à son « Annuler ». Pendant l'envoi, la fenêtre ne
  se ferme pas.
- **« Mes cotisations »** (`/profile/dues`, `paths.myDues`, `MyDuesPage`, tous les rôles, onglet Profil actif) : retour au
  Profil (« Mon profil », chevron seul sous `lg`), carte du total (« 5 000 Ar à payer, tous événements confondus » ou
  « Vous êtes à jour de vos cotisations. », puis « 15 000 Ar à vous rendre (…) »), et une ligne par cotisation
  (`MyDuesList` : type, intitulé en lien vers la fiche, date et montant par personne, badge « Annulé » d'un événement
  annulé, situation, chiffres, « Paiements reçus »). Vide : « Aucune cotisation pour l'instant : celles des événements où
  vous vous inscrivez s'afficheront ici. » ; erreur avec « Réessayer » (sans, pour un 403).
- **Vérifié contre le vrai back** (branches `feature/kan-120-cotisations`, base de dev migrée ; concert d'essai à
  10 000 Ar par personne, avec un membre inscrit et son invité ; comptes admin et membre par jetons de test) :
  - admin à 1440 px en sombre : bloc de la fiche, tableau, « Enregistrer un paiement » (montant trop élevé refusé sans
    requête ; 15 000 puis 5 000 Ar ; focus sur la ligne une fois tout payé), « Paiements » (« Garder le paiement », Échap,
    annulation confirmée, focus sur le paiement annulé) ;
  - admin à 1440 px en clair (thème changé dans la page) : tableau, fenêtre des paiements, trop-perçu (« À rendre ») et
    « Inscriptions annulées » ;
  - admin à 390 px en sombre : lignes, feuilles du bas, fiche, champ de la cotisation dans le formulaire ;
  - formulaire : vrai 422 du back (inscriptions décochées sur un événement qui a un paiement : message sous la case),
    montant changé puis enregistré, saisie invalide dans le champ masqué sans blocage de l'envoi ;
  - membre à 390 px en sombre : fiche (« Ma cotisation »), rappel dans la fenêtre d'inscription, phrase de l'annulation,
    Profil, « Mes cotisations » ; à 1440 px en clair : « Mes cotisations » et fiche ; à 390 px en clair : « À vous
    rendre » (inscription payée puis annulée) ;
  - après la revue, admin à 1440 px en sombre : fenêtre ouverte, reste payé par l'API, puis « Enregistrer le paiement » :
    vrai 422, tableau relu, « Tout est payé : plus rien à enregistrer. » avec le focus sur « Fermer », puis focus sur la
    ligne à la fermeture ; paiement réussi : ni ce message ni un autre rappel pendant l'envoi et la fermeture (relevé par un
    observateur dans la page) ; les deux paiements d'essai annulés ensuite ;
  - après la deuxième revue, admin à 1440 px en sombre : « abc » (message de format) et « 6 000 » pour 5 000 Ar de reste
    (« Le paiement dépasse le reste à payer (5 000 Ar). ») refusés sans requête ; « 5 000 » enregistré (201, `amount` à
    5000), puis annulé par l'API ;
  - `npm run lint`, `npm run build`.

  **Préprod** : en ligne depuis la fusion (contrôlé par `/version.txt`).

  **Non vérifié** : les écrans en préprod ; le tableau ouvert par un compte sans le droit (même garde que les autres
  écrans ; le back répond 403) ; une erreur réseau ; le 404 d'un paiement ; un lecteur d'écran réel ; un vrai téléphone.

### Historique des modifications (KAN-123, lot 8)

Décision du cadrage du lot 8 (Q28, 5 décembre 2026) : la fiche d'un événement montre le **journal** de ses inscriptions, de
ses paiements de cotisation et de ses présences : qui, quand, quoi, avec l'ancienne et la nouvelle valeur. Il est lu par le
responsable de l'événement et par le droit « gérer les événements » ; les lignes des paiements demandent en plus « suivre
les cotisations ». Un bloc « Historique des modifications », replié, en bas de la fiche, du plus récent au plus ancien.
Personne ne peut le modifier ; une inscription annulée y reste visible. Aucune maquette : bloc fait d'après le besoin, sur
le modèle des autres blocs de la fiche et de « Mon historique de présence ».

- **Back** (section « Historique des modifications d'un événement » de `kantica-back/CLAUDE.md`) :
  - `GET /api/events/{uuid}/history?page=` : 20 lignes par page, de la plus récente à la plus ancienne ; 403 sans le droit,
    404 pour un événement supprimé ; sans « suivre les cotisations », les lignes des paiements sont écartées par le back ;
    aucune route n'écrit dans l'historique ;
  - une ligne : `id`, `type`, `created_at` (UTC), `author` (nom de l'auteur), `subject` (la personne concernée ; `null` pour
    les présences) et `lines` (`[{label, old, new}]`, `old` à `null` pour une valeur qui n'existait pas). Les textes sont
    rédigés et figés par le back (noms, montants, jours) : le front les affiche tels quels ;
  - neuf types : `subscription_created`, `subscription_updated`, `subscription_cancelled`, `subscription_resumed`,
    `payment_recorded`, `payment_cancelled`, `attendances_recorded` (première saisie), `attendances_corrected`,
    `external_deleted` ;
  - `can.view_history` sur la fiche (responsable ou « gérer les événements »).
- **Code** :
  - types `EventHistoryType`, `EventHistoryLine`, `EventHistoryEntry` et `EventHistoryPage` ; `can.view_history` dans
    `EventDetail` ;
  - API `get-event-history.ts` ; hook `useEventHistory` (`useInfiniteQuery`, `eventKeys.history(uuid)` sous
    `eventKeys.records()`, `networkMode: 'always'`, relu à chaque ouverture du bloc par `refetchOnMount: 'always'`) ; son
    `select` aplatit les pages, les dédoublonne par `id` et les trie comme le back (`selectEventHistory`) : une ligne écrite
    entre deux pages décale la suite ;
  - `history.ts` : titre d'une ligne (`getEventHistoryTitle` : « Inscription modifiée : Soa Ravelo », « Présences
    corrigées », « Modification » pour un type inconnu), moment (`formatEventHistoryMoment` : « Samedi 5 décembre à
    20 h 55 », à l'heure de la chorale, avec l'année quand ce n'est pas l'année en cours), seuils du repli ;
  - composants `EventHistoryCard` (le bloc) et `EventHistoryEntryItem` (une ligne) ;
  - `LoadMoreTrigger` (libellé en prop `label`) et `useFirstNewRowFocus` remontent de `features/attendance` dans
    `components/common/` et `hooks/` : l'historique de présence (KAN-22) et celui-ci s'en servent.
- **Bloc de la fiche** (`EventHistoryCard`, avec `can.view_history`) : en dernier ; sous les actions en dessous de `lg`,
  sous la colonne de gauche dès `lg` (la carte « Actions » y occupe deux rangées de la grille, `lg:row-span-2`, pour que le
  bloc suive « Cotisation » sans attendre le bas des actions). Son titre est le bouton qui l'ouvre et le ferme
  (`aria-expanded`, chevron) : replié à chaque ouverture de la fiche, il ne charge l'historique qu'une fois ouvert. Ouvert :
  « Les changements des inscriptions, des paiements et des présences, du plus récent au plus ancien. » (sans « des
  paiements » sans le droit « suivre les cotisations », lu dans `me` : c'est la règle du back pour leurs lignes ; pas
  `can.track_dues`, faux sur un événement dont la cotisation a été retirée après des paiements annulés, qui restent dans
  l'historique, revue de la PR), puis les lignes.
- **Une ligne** (`EventHistoryEntryItem`) : titre, « Samedi 5 décembre à 20 h 55 · par Tojo Randria » (`<time>`), puis les
  valeurs dans un cadre gris : « Motif : Invitation → Absence possible », ou « Montant : 5 000 Ar » pour une valeur qui
  n'existait pas. L'ancienne valeur est en gris ; la flèche est lue « devient » par les lecteurs d'écran ; les retours à
  la ligne d'un message sont gardés et un mot trop long se coupe. Une première saisie sans présent dit « Aucun présent. ».
  Au-delà de 6 valeurs (saisie des présences de toute la chorale), la liste se replie sur les 5 premières : « Afficher les
  N autres », puis « Afficher moins » (`aria-expanded`, le focus reste sur le bouton). Les coins d'une ligne ne
  s'arrondissent qu'au focus : arrondie, sa bordure de séparation (`divide-y`, bordure basse depuis Tailwind 4) se relevait
  aux deux bouts.
- **Pages suivantes** : « Afficher les modifications précédentes » charge la suite au défilement (`LoadMoreTrigger`, comme
  l'historique de présence : 200 px d'avance, vrai bouton, `aria-disabled` pendant le chargement, « Réessayer » après un
  échec) ; demandée au clavier, le focus passe à la première ligne chargée (`useFirstNewRowFocus`, lignes en
  `tabIndex={-1}` avec `data-history-row`).
- **États** : « Chargement de l'historique… » ; 403 (« Vous n'avez pas le droit de voir l'historique de cet événement. »)
  et 404 (« Cet événement n'existe plus. ») sans « Réessayer » ; autre erreur : « Impossible de charger l'historique. » avec
  « Réessayer » ; « Aucune modification pour l'instant. » ; rechargement en échec : la liste reste, avec l'alerte
  « Impossible de mettre à jour l'historique. » et « Réessayer » ; page suivante en échec : « Impossible de charger la suite
  de l'historique. ».
- **Fraîcheur** : la clé est sous `eventKeys.records()`, que relisent une inscription, son annulation et une saisie des
  présences ; un paiement enregistré ou annulé l'invalide aussi (`useDuesPaymentCache`). La suppression d'un externe
  (écran « Externes ») ne touche pas aux clés des événements : l'historique est relu à la réouverture du bloc.
- **Vérifié contre le vrai back** (branches `feature/kan-123-historique`, base de dev migrée ; concert d'essai avec un
  membre inscrit, son invité externe, des paiements et des présences saisies puis corrigées ; compte admin) :
  - 1440 px en sombre : bloc replié en bas de la colonne de gauche ; ouvert : titres, dates, auteurs, valeurs (message de
    deux lignes gardé, « 5 000 Ar ») ; page suivante chargée seule au défilement (23 lignes, bouton retiré) ; « Afficher les
    4 autres » puis « Afficher moins », focus gardé ; au clavier, « Afficher les modifications précédentes » donne le focus
    à la première ligne chargée ;
  - 390 px en sombre : blocs dans l'ordre Informations, Inscriptions, Cotisation, Actions, Historique ; titre-bouton de
    64 px de haut, focus gardé à l'ouverture ; aucun défilement horizontal ;
  - 390 et 1440 px en clair (thème changé dans la page seulement) : lignes, cadres, séparateurs droits ;
  - externe invité et présent supprimé depuis « Externes » : « Externe supprimé : Hery Vérif119 », avec « Invités de Soa
    Ravelo : Hery Vérif119 → Aucun invité » et « Présence : Enregistrée → Retirée » ;
  - retour à la fiche sans recharger la page, une présence ayant été corrigée entre-temps par l'API : bloc de nouveau
    replié, page 1 relue à l'ouverture, nouvelle ligne en tête ;
  - après la revue, admin à 1440 px : sur une répétition sans cotisation, la phrase cite les paiements ;
  - `npm run lint`, `npm run build`.

  **Préprod** : en ligne depuis la fusion (contrôlé par `/version.txt` : `57baaa4`).

  **Non vérifié** : les écrans en préprod ; le bloc vu par un responsable sans le droit ou par un compte qui ne suit pas
  les cotisations (règles du back, couvertes par ses tests ; à l'écran, la phrase sans « des paiements ») ; l'écran d'un
  membre (l'API lui donne `can.view_history` faux : le bloc n'est pas monté) ; le 403, le 404 et une erreur réseau à
  l'écran ; un lecteur d'écran réel ; un vrai téléphone.

## Documentation

Validé le 28 décembre 2026, sans maquette. Les documents que tous les membres doivent connaître (statuts, règlement, codes de
conduite) et les informations pratiques des événements. Tous lisent ; le droit **« gérer la documentation »**
(`manage_documents`) ouvre la gestion, et le back refuse les autres. Feature `features/documents`.

- **Liste** (`/documents`) : documents par catégorie, recherche (titre, description, événement, sans accents) et filtre par
  catégorie, gardés dans l'adresse (`?q=`, `?category=`). Le back envoie tout en une fois : le filtre se fait à l'écran.
- **Lecture** (`/documents/:uuid`) : texte et « Télécharger le PDF » (fabriqué par le back), ou « Ouvrir le PDF » pour un PDF
  importé (adresse signée, nouvel onglet ; relue toutes les 5 minutes, celle d'un brouillon en dure 10). `DocumentContentView`
  écrit le texte en éléments React, **sans HTML injecté ni TipTap** : les membres ne chargent pas l'éditeur.
- **Gestion** (`DocumentActions`) : « Publier » ou « Repasser en brouillon » (un brouillon est invisible des membres), « Modifier
  le texte », « Titre et classement », « Supprimer » ; pour un PDF importé, « Remplacer le PDF » et « Créer une version
  modifiable ». Ajout, informations et catégories s'ouvrent en fenêtres.
- **Éditeur** (`/documents/:uuid/edit`, `lazy.ts`, environ 485 Ko à part) : styles de titre, taille, gras, italique, souligné,
  barré, couleurs, listes et retraits, alignement, lien, citation, tableau (cellules fusionnées, largeurs), ligne, saut de
  page. Sous `lg`, l'essentiel sur une ligne et « Plus d'outils » pour le reste.
  - Enregistrement **volontaire** (bouton ou Ctrl+S), et non automatique : le texte d'un document publié est aussitôt lu.
    `useUnsavedChangesGuard` protège la sortie.
  - Document modifié ailleurs (409) : `ConflictDialog`, revenir à son texte, ouvrir la dernière version ou la remplacer.
    Publier et remplacer un PDF contrôlent aussi la version : la page relit alors le document.
    L'éditeur relit toujours le document à l'ouverture (`fresh` de `DocumentLoader`).
  - Extensions dans `editor-extensions.ts` : **les mêmes éléments que `DocumentContent` du back**, qui refuse les autres. Tout
    ajout se fait aux quatre endroits : ici, `DocumentContentView`, `DocumentContent` et `DocumentHtml`.
  - Collage (`paste-html.ts`) : les listes de Word, collées en paragraphes, redeviennent des listes ; le noir et la taille
    courante ne sont pas gardés.
- **Version modifiable d'un PDF** (`convert-document.ts`, `pdf-content.ts`) : pdf.js lit le texte dans le navigateur, les titres
  sont devinés à la taille, et un nouveau document en brouillon est créé ; l'original ne change pas. Ni mise en page, ni
  tableaux, ni images. PDF scanné : « Aucun texte trouvé ». pdf.js est chargé à cet instant seulement (environ 1,7 Mo) ; son worker
  passe par `?worker`, qui donne un fichier `.js` (le `.mjs` d'origine dépendrait des types MIME de nginx).
- **Feuille toujours claire** : `.theme-light` (`index.css`) garde les couleurs claires en mode sombre, sinon les couleurs du
  texte y seraient illisibles. Ne pas y mettre de classes `dark:`. Aspect du texte : `.document-content`, partagé par
  l'éditeur et la lecture. Le texte courant fait 11 points dans le PDF et 16 px à l'écran.
- **Événement** : un document de la catégorie « Événementiel » (`code` `event`) peut être lié à un événement (les 20 prochains ou
  les 20 derniers) ; il s'affiche dans le bloc « Documents » de sa fiche (`EventDocumentsCard`). `features/events` importe
  `features/documents`, jamais l'inverse : la liste des événements est lue par l'API de la documentation.
- **Dépendances ajoutées** : `@tiptap/*` et `pdfjs-dist` : reconstruire le conteneur de dev (voir « Docker »).
- **Vérifié** : types, lint, build ; contre le vrai back local (SQLite), à 1440 px en clair et 390 px en sombre, comptes d'une
  commission ayant le droit et d'un membre : import, version modifiable, PDF sans texte, fichier refusé, collage au format de
  Word, enregistrement, conflit, sortie sans enregistrer, publication, téléchargement, document d'un événement, catégories,
  suppression ; membre sans action ni brouillon, éditeur refusé.
- **Non vérifié** : le neuvième droit sur l'écran « Commissions et droits », les fenêtres à 1440 px, un collage depuis le vrai Word, un vrai téléphone (clavier affiché), un lecteur d'écran, la préprod.

## Saisie des présences et classements

Saisie des présences d'un événement et classements, dans `features/attendance` : tickets KAN-12 (US-11), KAN-3 (US-13) et
KAN-26 (US-14), maquettes `04-Presence-et-classements/{mobile,web}`. Depuis KAN-118, l'onglet « Présences et
Classements » est devenu « Répétitions et événements » (voir cette section) : le choix de l'événement est l'onglet « À
saisir » et la fiche, la création d'un événement est dans `features/events`, et l'écran « Présences »
(`AttendanceOverviewPage`, `CreateEventDialog`, `EventTypePicker`, filtres et groupes) a disparu.

- **Routes** : `/events/:uuid/attendances` (`paths.eventAttendances`, `getEventAttendancesPath(uuid)`,
  `EventAttendancesPage`, `RequireRight` « saisir les présences ») et `/events/rankings` (`paths.eventRankings`,
  `AttendanceRankingsPage`, tous les rôles, voir « Classements »). Un UUID illisible (`parseUuid`) ou une 404 affiche
  `EventNotFound` (« Retour aux événements ») ; un 403 un message dédié ; toute autre erreur « Réessayer »
  (`EventAttendancesLoader`). Retour de la saisie : « Retour à l'événement » (la fiche), avec l'état reçu : la fiche y lit
  l'adresse de la liste quittée (`from`), et ramène à « À saisir » quand la saisie a été ouverte depuis cet onglet.
  **Anciennes adresses** (routeur) : `/rankings` mène à `/events/rankings` ; `/rankings/attendances` et
  `/rankings/attendances/:id` à l'onglet « À saisir » (`EVENTS_TO_RECORD_PATH`, « À venir » sans le droit).
- **Back** : `GET` et `PUT /api/events/{uuid}/attendances` (le PUT envoie `present_member_ids`, la liste **complète** des
  présents, vide pour personne, et depuis KAN-121 `present_external_ids`, celle des externes ; idempotent ; la réponse est
  la liste à jour), droit « saisir les présences ». **Règle du
  jour J** : le back refuse (422, clé `event`) la liste d'un événement pas encore ouvert, et l'enregistrement d'un
  événement annulé (KAN-117) ; l'écran affiche la raison du back et « Retour à l'événement », sans « Réessayer ». Types
  calqués sur les Resources (`types.ts`, snake_case).
- **Heure de la chorale** : le back répond en UTC mais le jour d'un événement se lit à l'heure de la chorale
  (`Indian/Antananarivo`, `lib/choir-time.ts` depuis KAN-118) : les dates s'affichent à cette heure quel que soit le
  fuseau de l'appareil.
- **Saisie** (`EventAttendances`, maquettes `01-Saisie-presences`) : un formulaire RHF porte `present_member_ids` ;
  deux mises en page, une seule montée (`useMediaQuery`) : liste plate sous `lg` (pastille de voix à droite), cartes
  par voix dès `lg` (Soprano, Alto, Ténor, Basse avec « présents / membres » de la voix ; quatre colonnes dès `xl`,
  deux en dessous). Toute la ligne est l'étiquette de la case (64 px, 56 px dès `lg`). Compteur « 5 / 9 présents »
  mis à jour à chaque case. « **Tout cocher** » et « **Tout décocher** » (grisé quand personne n'est coché ; tous deux
  grisés pendant l'envoi) portent sur **tous** les membres, même pendant une recherche. Depuis KAN-121, cette vue par
  pupitre est « Toute la chorale », suivie de la section « Externes », et un événement qui prend des inscriptions s'ouvre
  sur le tableau des inscrits : voir « Saisie sur le tableau des inscrits (KAN-121, lot 8) ».
- **Recherche** (`AttendanceSearch`, enveloppe `SearchField`) : prénom, nom **ou surnom**, sans casse ni accents,
  plusieurs mots dans n'importe quel ordre (`filterMembers` de `utils.ts`). Elle ne filtre que l'affichage : les cases
  cochées, le compteur et les compteurs par voix restent ceux de tous les membres. Aucun résultat : « Aucun membre
  ne correspond à « … » ». Le champ est dans le `<form>` : **Entrée ne l'envoie pas** (elle ferme seulement le clavier
  du mobile), sinon elle enregistrerait les présences.
- **Surnom** : `nick_name` (colonne `users.nick_name`) s'affiche **entre parenthèses** après le nom et se cherche.
  `EventAttendanceResource` le renvoie depuis KAN-121 (champ obligatoire de `AttendanceMember`, `null` sans surnom).
- **Enregistrement** : `useRecordEventAttendances` (`networkMode: 'always'`) met la réponse en cache et recharge
  les listes et fiches des événements (`eventKeys.records()` : l'événement quitte « À saisir »), les classements et
  l'historique ; l'écran reste ouvert sur la liste à jour (la saisie se corrige tout de suite), toast « Présences
  enregistrées. ». `useEventAttendances` est en `gcTime: 0` et `staleTime: Infinity` : un rechargement en arrière-plan
  ne doit pas réécrire la saisie en cours. Une 422 donne la raison du back en toast, réseau et 5xx « Réessayez ».
- **Garde de sortie** : comme le formulaire de cantique, `useUnsavedChangesGuard` et `UnsavedChangesDialog`
  demandent confirmation (lien, onglet, geste « retour ») tant que des cases ne sont pas enregistrées. Le formulaire
  n'est « modifié » que si `setValue` reçoit `shouldDirty` : les présents sont donc écrits **dans l'ordre de la liste
  des membres**, comme la valeur de départ, pour qu'une case cochée puis décochée ne laisse pas la garde armée.
  L'enregistrement réinitialise le formulaire (`form.reset`), ce qui la lève. Le compteur lit `countPresent` (les
  membres de la liste), pas la longueur du tableau. **404 à l'enregistrement** (événement supprimé entre-temps) :
  toast « Cet événement n'existe plus. », retour à la liste des événements sans confirmation
  (`leaveWithoutConfirmation`) et listes rechargées par `useRecordEventAttendances` : un nouvel essai échouerait pareil.
- **Vérifié contre le vrai back** (avant KAN-118 : `develop`, PR back 23, comptes secrétaire et membre) à 390 px et
  1440 px, en clair et en sombre : trois groupes, filtre, pagination, création, saisie puis retour, 422 du jour J, lien absent et
  `/rankings/attendances` renvoyé au Répertoire pour le compte `membre`, onglet actif et titres, « Tout décocher »,
  recherche (Entrée sans requête), garde de sortie (confirmation, « Rester », « Quitter sans enregistrer », garde
  levée après un enregistrement dont le PUT était détourné en GET pour ne rien écrire). Le **surnom** n'a été vérifié qu'avec une réponse modifiée dans le navigateur (le
  back ne l'envoie pas). **Non vérifié** à l'écran : le compte admin, les toasts 403 et d'erreur réseau, « Annuler ».
- **Écarts et restes** : pas de repère des comptes en attente (pas de `status` par membre dans la Resource, la maquette
  en marque un) ; le fond grisé de la maquette mobile n'est pas reproduit. L'en-tête montre le type, la date, les heures et
  le lieu depuis KAN-121 (tâche laissée ouverte par KAN-12).

### Saisie sur le tableau des inscrits (KAN-121, lot 8)

Décisions du cadrage du lot 8 (5 décembre 2026) : pour un événement qui prend des inscriptions, la saisie part du **tableau
des inscrits**, avec une recherche parmi les membres et les externes pour cocher ou ajouter quelqu'un ; la vue par pupitre
(« Toute la chorale ») reste au choix, **mémorisé par personne** ; sans inscriptions, la vue par pupitre est la seule. Les
**présences des externes** sont enregistrées, jamais dans les classements. L'en-tête rappelle le type, la date et le lieu ;
le surnom s'affiche. Aucune maquette du tableau : fait d'après le besoin, avec les lignes et les cartes de la saisie
existante.

- **Back** (section KAN-121 de `kantica-back/CLAUDE.md`) :
  - `GET /api/events/{uuid}/attendances` : `event` porte aussi `date_end`, `type`, `place` et `subscriptions_enabled` ;
    chaque membre `nick_name` et `subscribed` (inscription en cours) ; `externals` (`id`, `last_name`, `first_name`,
    `type`, `guest_of`, `present`) : les invités des inscriptions en cours (`guest_of`, identifiant du membre qui invite)
    et les externes déjà présents. `present_count` et `total_count` ne comptent que les membres ;
  - `PUT` : `present_external_ids`, liste complète des externes présents (sans la clé, ils ne changent pas) ; un externe
    supprimé entre-temps donne une 422, dont la raison s'affiche en notification ;
  - les autres externes se cherchent par `GET /api/externals?search=` (ouvert à tout membre depuis KAN-119) ;
  - préférence `attendance_view` (`subscribers`, `choir` ou null) de `/api/me/preferences`.
- **Choix de la vue** (`EventAttendances`) : un événement « prend des inscriptions » si `subscriptions_enabled` est vrai ou
  si quelqu'un est inscrit (inscriptions closes depuis). Il montre alors le choix « Inscrits » / « Toute la chorale »
  (`SegmentedControl`, légende « Vue de la saisie ») ; « Inscrits » par défaut. Le choix change la vue tout de suite et
  s'enregistre dans les préférences (`useAttendanceView` de `features/profile` : `PATCH` avec mise à jour optimiste de
  `useUpdatePreferences`). Pendant la lecture des préférences, « Chargement de la liste… » plutôt qu'une vue qui
  changerait sous les yeux ; dès le premier essai de lecture en échec (sans attendre les nouveaux essais), ou si la
  réponse n'a pas la clé `attendance_view` (back d'avant KAN-121, déploiement décalé), « Inscrits ». La vue préférée est
  figée à son premier affichage : une préférence lue après coup (essai réussi après un échec) ne change pas la vue sous
  les yeux. Sans inscriptions : vue par pupitre, sans le choix.
- **Tableau des inscrits** (`AttendanceSubscribersView`, `buildSubscribersTable` de `utils.ts`) :
  - section « Inscrits » (« 2 / 2 présents ») : chaque inscrit, puis ses invités en retrait (« Externe · Invité ·
    invitation de Soa Ravelo »). Sans inscrit : « Aucun inscrit pour l'instant : cherchez une personne pour la cocher
    présente. » ;
  - section « Sans inscription », seulement si elle n'est pas vide : les membres présents au dernier enregistrement, cochés
    depuis (même dans l'autre vue) ou ajoutés par la recherche, puis les externes présents ou ajoutés qui ne sont pas des
    invités ;
  - une ligne décochée **reste** jusqu'à l'enregistrement (`keptMemberIds`, `addedExternals`) : elle ne disparaît pas sous
    le doigt ; l'enregistrement repart de la liste du back ;
  - lignes communes (`AttendanceCheckRow` : toute la ligne est l'étiquette de la case, 64 px), membre (`AttendanceRow`,
    pastille du pupitre) et externe (`AttendanceExternalRow`), dans des sections communes (`AttendanceListSection`).
- **Recherche « Cocher ou ajouter une personne »** (`AttendancePersonSearch`, motif combobox d'ARIA 1.2) :
  - membres filtrés dans la liste reçue (`filterMembers` : prénom, nom ou surnom, sans casse ni accents), externes par
    `GET /api/externals?search=` après 300 ms (`useExternals` reçoit `enabled`) ; six résultats au plus par groupe, puis
    « D'autres personnes correspondent : précisez la recherche. » ; « Recherche parmi les externes… » pendant leur
    chargement ; seuls les externes de la saisie affichée sont montrés (pas ceux de la recherche précédente, que
    `keepPreviousData` garderait) ;
  - chaque résultat dit « Membre · Ténor · inscrit · présent » ou « Externe · Invité · présent » ;
  - le premier résultat est choisi d'office ; les flèches parcourent la liste (en boucle) ; Entrée prend le résultat et
    **n'envoie jamais le formulaire** ; sans résultat pendant la recherche des externes (retard de 300 ms ou requête en
    cours), Entrée annonce « Recherche en cours, réessayez dans un instant. » et garde le champ, sinon elle ferme
    seulement le clavier ; Échap ferme la liste, puis vide le champ ; après Échap, un clic dans le champ (qui a gardé le
    focus) rouvre la liste (troisième revue) ; un clic ou un toucher prend un résultat sans
    quitter le champ (le clavier du téléphone reste ouvert) : tout appui dans la liste (option, barre de défilement,
    phrase d'état) garde le focus dans le champ, la liste reste ouverte ;
  - choisir quelqu'un le coche présent et l'ajoute au tableau s'il n'y était pas ; la phrase « Andry Patrick Rabarison :
    ajout et présence cochée. » (ou « présence cochée. », « présence déjà cochée. ») s'affiche sous le champ, dans une zone
    `role="status"` toujours présente, et s'efface à la frappe suivante ; le nombre de résultats est lu par une zone
    masquée ;
  - sous `lg`, le champ remonte en haut de la page à son focus s'il est sous le premier quart de l'écran (le clavier
    couvrirait la liste) ; plus haut, il ne bouge pas, pour ne pas faire sauter la page à chaque retour dans le champ
    (retour de la revue). La liste passe au-dessus de la barre « Enregistrer les présences » (`z-35`), sous la barre
    d'onglets.
- **Vue « Toute la chorale »** (`AttendanceChoirView`) : la saisie par pupitre de KAN-12, puis la section « Externes »
  (`AttendanceExternalsSection`) : « Famille, invités, musiciens : leur présence est enregistrée, sans compter dans les
  classements. », une recherche « Ajouter un externe » (externes seulement) et les externes attendus (invités) ou présents,
  ou « Aucun externe attendu ni présent. ».
- **En-tête** (`AttendanceHeader`) : type (`EventTypeLabel`), intitulé, puis « Samedi 5 décembre · 22 h 00 – 23 h 30 ·
  Salle paroissiale » (`formatEventHoursAndPlace`, exporté par `features/events`) ; compteur des membres, puis « + 2
  externes » (`formatExternalsCount`). « Tout cocher » porte sur les personnes du tableau (membres et externes) dans la vue
  « Inscrits », sur tous les membres dans « Toute la chorale » ; « Tout décocher » sur tout le monde, membres et externes,
  dans les deux vues (les lignes restent).
- **Formulaire** : `present_member_ids` dans l'ordre de la liste des membres et `present_external_ids` par identifiant
  croissant (`getAttendanceDefaults`, `sortIds`) : une case cochée puis décochée rend le formulaire intact, et la garde de
  sortie ne reste pas armée.
- **Hors ticket** : l'heure d'un événement (`formatChoirTime`, « 22 h 00 ») a des espaces insécables : elle ne se coupe
  plus en fin de ligne (« 23 h » puis « 30 »), sur tous les écrans des événements.
- **Vérifié contre le vrai back** (branches `feature/kan-121-presences-inscrits`, base de dev ; concert d'essai du jour avec
  un inscrit, son invité et un externe sans invitation ; compte admin) :
  - 1440 px en sombre : tableau des inscrits (inscrit, invité en retrait, « Sans inscription ») ; recherche : flèches et
    Entrée (membre ajouté et coché, formulaire non envoyé), clic sur un externe déjà présent (« présence déjà cochée. »,
    focus resté dans le champ), aucun résultat, Échap deux fois ; ligne décochée qui reste ; « Tout décocher » puis « Tout
    cocher » (membres et externes) ; passage à « Toute la chorale » (`PATCH /api/me/preferences` 200), relu après un
    rechargement ; section « Externes » ; enregistrement réel (`PUT` 200 : le membre ajouté, l'inscrite et les deux
    externes présents dans la réponse, « Présences enregistrées. ») ; garde de sortie (confirmation sur une case cochée,
    retour sans confirmation une fois la case décochée) ;
  - 1440 px en clair : tableau des inscrits ; externe d'essai (créé pour l'occasion, supprimé ensuite) trouvé par la
    recherche et choisi par Entrée (« ajout et présence cochée. », « + 3 externes », ligne « Externe · Musicien » dans
    « Sans inscription »), puis enregistré : présent dans la liste relue par l'API ;
  - 390 px en clair : tableau, recherche (champ remonté en haut, liste entière au-dessus de la barre), choix au toucher
    (« ajout et présence cochée. », ligne dans « Sans inscription »), horaires coupés après le tiret et non dans l'heure ;
  - 390 px en sombre : « Toute la chorale » et sa section « Externes » ; répétition sans inscriptions : vue par pupitre
    seule, sans le choix ;
  - aucun défilement horizontal à 375 px ; `npm run lint`, `npm run build` ;
  - après la revue, à 390 × 844 : champ à 320 px du haut, il remonte ; à 134 ou 200 px, il ne bouge pas ; à 260 px, il
    remonte (événements `focusin` déclenchés par script : le panneau du navigateur intégré, sans le focus du système,
    ne les envoie pas pour un `focus()`) ;
  - deuxième revue, à 1440 px en sombre : appui sur la phrase d'état sous la liste, liste restée ouverte et focus dans le
    champ ; clic sur un résultat (« Soa Ravelo : présence déjà cochée. ») ; Entrée 30 ms après la frappe d'un nom
    d'externe : « Recherche en cours, réessayez dans un instant. », champ gardé, puis Entrée une fois les externes
    arrivés : l'externe est pris ; première lecture des préférences mise en échec (requête interceptée, préférence
    « Toute la chorale » enregistrée pour l'essai puis remise) : tableau des inscrits affiché avant le nouvel essai, et
    gardé quand l'essai réussit ;
  - troisième revue, à 1440 px en sombre : « ra » tapé (6 résultats), Échap (liste fermée, focus gardé), clic dans le
    champ : liste rouverte avec ses 6 résultats.

  **Préprod** : en ligne depuis la fusion (contrôlé par `/version.txt`).

  **Non vérifié** : les écrans en préprod ; le tableau sans aucun inscrit ; une réponse des préférences sans
  `attendance_view` (seulement relu dans le code) ; le glissement de la barre de défilement de la liste (barres
  superposées du navigateur intégré : le glissement simulé ne l'a pas saisie) ; le défilement de la liste au doigt (sur un
  écran tactile, `mousedown` n'est envoyé qu'après un toucher sans glissement : son `preventDefault`, qui garde le focus,
  ne devrait pas gêner le défilement ; non essayé sur un vrai téléphone) ; la 422 d'un externe supprimé
  entre-temps (couverte par les tests du back) ; un vrai téléphone (clavier virtuel, défilement au focus) ; un lecteur d'écran réel. La console
  signale « Encountered a script tag while rendering React component » : c'est la balise `<script>` que pose
  `next-themes` (React 19), sans rapport avec cet écran.

### Classements

Top 7 de la présence (KAN-3, US-13) et Top 3 de l'animation (KAN-26, US-14), maquettes
`04-Presence-et-classements/{mobile,web}/03-Classements`.

- **Deux classements** : sous `lg`, un à la fois, choisi par les onglets segmentés « Répétitions · Top 7 » (par défaut,
  « Présence · Top 7 » avant KAN-122) et
  « Animation · Top 3 » (`SegmentedControl`, 52 px de haut, à 16 px au-dessus de la carte, comme la maquette) ; la carte
  inactive est masquée (`max-lg:hidden`). Dès `lg`, les deux cartes côte à côte, sans onglets : la présence à gauche
  (`7fr`), l'animation à droite (`5fr`), relevées à 1 px de la maquette (marches de 124 px).
- **Top 3 de l'animation** (KAN-26) : `GET /api/rankings/animation`, même format (`useAnimationRanking`,
  `attendanceKeys.ranking('animation')`), même `RankingCard` sans liste : « Animation · Top 3 », « Merci pour votre
  engagement ! » (maquette web ; l'onglet mobile n'était pas maquetté), « 4 animations ». Vide : « Aucune animation
  saisie depuis janvier 2023. » Une animation est le rôle de messe « Animation », choisi depuis la composition (voir
  « Composition d'une messe ») ; un changement d'animateurs recharge les classements (`attendanceKeys`, exporté par
  `features/attendance`).

- **Back** : `GET /api/rankings/attendance` (type `Ranking`, calqué sur `RankingResource`, format commun aux
  classements) : `data[]` = `rank` (1 à 7, sans ex-aequo : égalité départagée par le nom puis le prénom, décision du
  cadrage du 1er décembre 2026), `id`, `first_name`, `last_name`, `initials` (calculées par le back), `total` ;
  `meta.since` (`2023-01-01`) et `meta.limit`. Présences depuis le 1er janvier 2023 (heure de la chorale), **aux
  répétitions seulement** depuis KAN-122 (tous types d'événements avant), membres de la liste de saisie ; un membre sans présence n'est pas classé (moins de 7 rangs, ou aucun).
  `useAttendanceRanking` (`attendanceKeys.ranking('attendance')`, `networkMode: 'always'`) ; une saisie des présences
  (`useRecordEventAttendances`) recharge les classements (`attendanceKeys.rankings()`).
- **En-tête** (`RankingsHeader`) : retour « Événements » vers la liste des événements, puis « Classements » (titre de la
  maquette, repris par KAN-118 ; « Présences et Classements » avant), période lue dans `meta.since` (`formatRankingSince` :
  « Présences depuis janvier 2023 » sous `lg`, « Depuis janvier 2023 » dès `lg`, ligne réservée pendant le chargement).
- **Carte** (`RankingCard`, réutilisable pour le Top 3 de l'animation) : cadre crème (`bg-podium`) avec le titre
  « Présence aux répétitions · Top 7 » (KAN-122 ; capitales dorées dès `lg`, lu seulement par les lecteurs d'écran sous
  `lg`), puis
  `RankingPodium` et `RankingList`. Sous `lg`, podium et liste sont deux cartes (podium à bords arrondis, liste bordée à
  16 px dessous) ; dès `lg`, une seule carte bordée, la liste sous le podium, dans la colonne de gauche d'une grille
  `7fr / 5fr` (colonnes de la maquette). Chargement, erreur (« Réessayer », sauf un refus 403 : « Votre compte n'a pas
  accès aux classements. ») et classement vide (« Aucune présence aux répétitions depuis janvier 2023. ») dans le cadre
  crème.
  Un classement déjà affiché reste à l'écran si son rechargement échoue : l'erreur ne s'affiche que sans données (revue
  de la PR : sinon l'erreur remplaçait le podium alors que la liste du cache restait affichée).
- **Podium** (`RankingPodium`) : « Merci pour votre fidélité ! » en Cormorant Garamond **italique** (fichier
  `600-italic` ajouté à `main.tsx`), puis trois colonnes alignées en bas, dans l'ordre des rangs pour la lecture et
  placées 2-1-3 à l'écran (`order`) : avatar à initiales cerclé d'or, d'argent ou de bronze (bordure de 4 px), prénom
  (et nom dès `lg` ; sous `lg` le nom reste lu par les lecteurs d'écran), total (« 156 présences ») et marche numérotée
  (chiffre décoratif, `aria-hidden` ; le rang est lu « 1er : »). Une place sans membre garde sa marche.
- **Liste** (`RankingList`, rangs 4 à 7) : rang en Cormorant bleu (`text-link`), prénom en gras et nom, total à droite
  (« 141 » sous `lg`, « 141 présences » dès `lg` ; l'unité reste lue sous `lg`). Lignes de 57 px (55 px dès `lg`), la
  première d'un pixel de moins (pas de filet au-dessus).
- **Tokens** (`src/index.css`, relevés sur les maquettes ; mode sombre dérivé, pas de maquette sombre) : `podium`
  (crème `#fbf4e2`), `podium-foreground` (`#6b4e0f`, remerciement et titre), `podium-muted` (`#5f5236`, totaux),
  `podium-avatar` et `podium-avatar-foreground`, `medal-gold` (`#c9a227`), `medal-silver` (`#9aa3b2`), `medal-bronze`
  (`#b87333`), `podium-step-1` à `-3` (`#3a6fc9`, `#5c86d2`, `#86a5de`, les mêmes en sombre), `podium-step-foreground` (chiffre
  blanc des marches, décoratif : contraste faible sur la marche 3, comme la maquette), `ranking-total` (`#4a505c`).
- **Mesures relevées sur les PNG** (canvas) : mobile, marges de 20 px (`px-1` en plus de `AppLayout`), avatars de 76 et
  60 px, marches de 104, 76 et 58 px, colonnes de 103 px à 8 px d'écart, podium de 295 px, liste à 16 px dessous ; web,
  avatars de 84 et 66 px, marches de 120, 88 et 66 px, colonnes de 183 px à 12 px d'écart, titre et période à 1 px.
  Total du podium en 16 px (14 px sur la maquette mobile, 15 px sur la maquette web : règle des 16 px, revue de la PR,
  c'est la donnée lue par les membres) ; seul le titre en capitales (13 px, dès `lg`) reste un petit repère.
- **Partager l'affiche** (KAN-16, US-15 ; maquette `mobile/04-Affiche-classement-4x5`) : « Partager » en haut à droite
  sous `lg`, « Partager l'affiche » dès `lg` (`SharePosterButton`, à contour, 46 et 44 px de haut, relevés), qui ouvre
  « Partager l'affiche » (`SharePosterDialog`, feuille en bas sur mobile, fenêtre centrée dès `md` ; aucune maquette pour
  ce choix). **Option A du ticket** (décision du cadrage) : l'image est dessinée **dans le navigateur**, sans code back.
  **Une affiche par classement** (décision du cadrage) : « Répétitions · Top 7 » ou « Animation · Top 3 » en haut de la
  fenêtre (l'onglet affiché sous `lg`, la présence dès `lg`), aperçu, puis « Partager » (feuille de partage de l'appareil,
  `navigator.share` avec le fichier, affiché seulement si l'appareil accepte les fichiers) et « Télécharger » (PNG,
  `classement-repetitions-top-7.png` depuis KAN-122, `classement-animation-top-3.png`, toast « Affiche téléchargée. »). Un partage refusé
  par l'appareil retombe sur le téléchargement ; la feuille fermée sans choix ne fait rien.
- **Dessin** (`poster.ts`, `renderRankingPoster`) : canvas de 1080 × 1350 px (4:5), positions relevées sur la maquette
  (1620 × 2025 px) et mises à l'échelle : fond bleu nuit `#172b52`, logo et « Chorale Francophone Faravohitra »,
  « DEPUIS JANVIER 2023 » doré espacé (lettre par lettre : `letterSpacing` du canvas n'est pas lu partout), titre « Top 7
  des répétitions » (« Top 7 de la présence » avant KAN-122 : 1280 px de large à 156 px, pour 1352 px disponibles) ou
  « Top 3 de l'animation », lignes espacées de 141 px (pastilles or, argent, bronze pour le podium, prénom
  en gras et nom, total à droite, filets), monogramme en filigrane (logo à 14 %), « Merci pour votre fidélité ! » ou
  « … engagement ! » en italique doré. Les couleurs sont celles du fichier (comme la diapositive du PPTX), pas celles du
  thème : fond, texte et doré lus dans les tokens `slide` (voir « Thème et charte graphique »). Les polices sont chargées
  avant le dessin (`document.fonts.load`) ; une police introuvable (liste vide) arrête le dessin, l'aperçu affiche
  « Impossible de créer l'affiche. » au lieu d'une affiche dégradée (revue de la PR) ; la police du calque SVG est téléchargée une fois, et redemandée si ce
  téléchargement a échoué (une 404 est refusée, revue de la PR). **Chiffres alignés** : Cormorant Garamond
  dessine par défaut des chiffres elzéviriens et un canvas ne sait pas choisir `lining-nums` : le titre et les rangs sont
  posés par un **calque SVG** qui embarque la police (`cormorant-garamond-latin-600-normal.woff2` en base64, une image SVG
  ne voyant pas les polices de la page). Nom trop long coupé avec « … » avant le total.
- **iOS** : `navigator.share` doit partir pendant le geste. L'image est donc dessinée dès l'ouverture de la fenêtre
  (`useRankingPoster`, requête locale `attendanceKeys.poster(...)`, `networkMode: 'always'`, gardée une minute tant que le
  classement ne change pas ; pendant un nouveau dessin du même classement, l'image précédente reste affichée,
  estompée, et « Partager » et « Télécharger » attendent la nouvelle, la précédente ne correspondant plus au classement
  chargé (`isPlaceholderData`) ; `placeholderData` compare le `type` porté par l'affiche, jamais l'affiche d'un autre
  classement),
  et « Partager » envoie le fichier déjà prêt. Le rendu renvoie le classement, le PNG et une adresse `data:` pour
  l'aperçu (pas d'`URL.createObjectURL` : sous `StrictMode`, l'effet rejoué libérait l'adresse et cassait l'aperçu ;
  revue de la PR).
- **États de l'aperçu** (revue de la PR) : « Chargement du classement… », « Classement indisponible : réessayez depuis
  l'écran des classements. » (le bouton reçoit les requêtes des deux classements, pas seulement leurs données),
  « Aucun membre classé : pas d'affiche à partager. », « Création de l'affiche… » ou « Impossible de créer l'affiche. ».
  Une seule région `role="status"`, toujours montée, porte ces messages (visible sans image, `sr-only` avec l'image) :
  une région qui apparaît déjà remplie n'est souvent pas annoncée ; l'échec du dessin passe par une alerte (revue de la
  PR). Un échec du partage ou du téléchargement ouvre un toast d'erreur au lieu d'un rejet silencieux. Le calque SVG
  échappe aussi les guillemets (`escapeXml`, texte et couleur des attributs).
- **Écarts avec les maquettes** : fil de retour « Événements » au-dessus du titre (KAN-118) ; fenêtre « Partager l'affiche » (choix de l'affiche et aperçu) ajoutée avant le partage ;
  libellé du bouton web en 16 px (15 px sur la maquette).
- **Vérifié contre le vrai back** (branches `feature/kan-3-classement-presence`, base de dev, données de démonstration,
  compte admin) à 1440 et 390 px, en clair et en sombre : sept rangs, égalités à 29 présences rangées par nom
  (« Élysée » avant « Randrianarisoa »), positions relevées dans le DOM à 1 px des maquettes (podium, marches, liste,
  titre). **Non vérifié** à l'écran : l'état vide et l'état d'erreur (couverts par le code, la base de dev a des
  présences), un lecteur d'écran réel.
- **Vérifié contre le vrai back** (KAN-26, branches `feature/kan-26-classement-animation`, base de dev migrée, compte
  admin) à 1440 et 390 px, en clair et en sombre : onglets mobiles (« Présence · Top 7 » par défaut, puis
  « Animation · Top 3 »), carte de l'animation à droite dès `lg` (positions à 1 px de la maquette), animateurs choisis
  depuis la composition (recherche « rasoa », case cochée, « Enregistrer », toast, ligne triée par nom), Top 3 à jour
  (4, 3 et 2 animations) ; compte membre (jeton de test supprimé ensuite) : ligne en lecture seule sans « Modifier », et
  aucune ligne sur une messe sans animateur. **Non vérifié** à l'écran : les toasts 403, 404 et 422 (couverts par les
  tests du back), un lecteur d'écran réel.
- **Vérifié contre le vrai back** (KAN-16, branche `feature/kan-16-affiche-classement`, base de dev, compte admin) à 390 et
  1440 px : bouton à la place de la maquette (1 px en hauteur), aperçu des deux affiches, positions de l'image relevées à
  5 px au plus de la maquette (sur 1620 px de large : titre, pastilles, rangs, noms), chiffres alignés, téléchargement
  intercepté dans la page (`classement-animation-top-3.png`, rien d'enregistré) et toast. **Non vérifié** : la feuille de
  partage d'un vrai téléphone (le navigateur intégré n'accepte pas les fichiers : seul « Télécharger » s'y affiche), Safari
  (calque SVG sur le canvas).

### Classement sur les répétitions (KAN-122, lot 8)

Décision du cadrage du lot 8 (5 décembre 2026) : le Top 7 ne compte plus que les **répétitions**, toujours depuis
janvier 2023 ; le Top 3 de l'animation ne change pas ; l'historique personnel garde tous les événements, avec leur type.

- Le back filtre (`GET /api/rankings/attendance` et `meta.presences_since` de `GET /api/me/attendances`) : réponses au
  même format, aucun type à changer.
- Textes : carte « Présence aux répétitions · Top 7 » dès `lg` ; onglet mobile et choix de l'affiche « Répétitions ·
  Top 7 » (forme courte : le titre complet passerait sur deux lignes dans un segment de 390 px) ; classement vide
  « Aucune présence aux répétitions depuis janvier 2023. » ; affiche « Top 7 des répétitions »
  (`classement-repetitions-top-7.png`) ; carte de l'historique « 149 répétitions depuis janvier 2023 ».
- Historique : type de chaque événement (`EventTypeLabel`), sous le nom sous `lg`, colonne « Type » dès `lg`.
- Depuis KAN-118, l'écran s'appelle « Classements » et vit à `/events/rankings` (voir « Répétitions et événements »).
- **Vérifié contre le vrai back** (branches `feature/kan-122-classement-repetitions`, base de dev, données de
  démonstration, compte admin par jeton de test, supprimé ensuite) : Top 7 égal aux présences aux répétitions de la base
  (15 et 14, contre 30 et 29 tous types) ; carte « 5 répétitions depuis janvier 2023 » de l'admin ; liste de l'historique
  avec répétitions, messes et concert, et leur type ; affiche « Top 7 des répétitions » sans coupure ; à 390 px en clair
  et en sombre (onglets sur une ligne, aucun défilement horizontal, lignes de l'historique) et à 1440 px en clair et en
  sombre (cartes, tableau de l'historique, fenêtre de l'affiche) ; `npm run lint`, `npm run build`.

  **Préprod** : en ligne depuis la fusion (contrôlé par `/version.txt`).

  **Non vérifié** : les écrans en préprod, un lecteur d'écran réel, le téléchargement réel de l'affiche.

## Listes triables

Ticket KAN-93 (lot 5, besoin du 1er décembre 2026 : « Ajouter une fonction drag and drop au projet, créée une fois et appelée
ailleurs »). Une seule implémentation, utilisée partout où une liste se réordonne.

- **Fichiers** : `components/common/sortable-list.tsx` (`SortableList`, seul à importer dnd-kit), `hooks/use-sortable-list.ts`
  (`useSortableList` : déplacement, annonces, retour du focus des flèches) et `lib/sortable.ts` (fonctions pures : `moveItem`,
  annonces et consignes en français, `restrictToVerticalAxis`).
- **Usage** : `SortableList` reçoit `items`, `getId` (identifiant stable et unique), `getLabel` (« Couplet 2 », lu aux lecteurs
  d'écran et dans les noms des boutons), `onMove(from, to)` (rangs dans `items` ; la liste reçue doit ensuite refléter le nouvel
  ordre) et `renderItem(item, controls)`. Elle pose elle-même le `<li>` (classes par `itemClassName`, attribut
  `data-sortable-id`) ; `controls` donne la poignée (`handle`, `null` si `dragDisabled`), les flèches (`arrows`), le rang et
  `isDragging`. `renderPreview` dessine la copie qui suit le pointeur (le libellé par défaut).
- **Gestes** : glissement **depuis la poignée seulement** (44 px, `touch-none` : le doigt posé dessus déplace l'élément, le reste
  de la ligne fait défiler la page), après 4 px de mouvement (un appui n'est pas un déplacement) ; clavier : Espace ou Entrée
  pour saisir, flèches haut et bas, Espace ou Entrée pour poser, Échap pour annuler (capteurs de dnd-kit). Mouvement vertical
  seulement. Les flèches « Monter » et « Descendre » restent.
- **Pendant le geste** : une copie (`DragOverlay`, dans `document.body`) suit le pointeur, cadre `ring-primary` ; l'élément
  attend en pointillés, estompé, à l'emplacement où il sera posé. Animations de 150 ms, coupées par
  `prefers-reduced-motion: reduce`.
- **Annonces** (lecteurs d'écran, sans accord en genre : le libellé est cité) : « Déplacement de « Couplet 2 », en position 2
  sur 4. », « « Couplet 2 » : position 3 sur 4. », « Fin du déplacement : … », « Déplacement annulé : … reste en position 2
  sur 4. » ; flèches : « « Couplet 2 » passe en position 1 sur 4. » (deux annonces identiques de suite sont relues). Après une
  flèche, le focus reste sur elle (sur l'autre en bout de liste) ; après un dépôt au clavier, dnd-kit le rend à la poignée.
- **Ordre déposé gardé le temps que la liste suive** : la composition d'une messe met son cache à jour de façon asynchrone
  (`onMutate` attend `cancelQueries`) ; sans relais, la liste reviendrait une image à l'ancien ordre au dépôt. `useSortableList`
  montre l'ordre déposé tant que la liste reçue n'a pas changé (800 ms au plus), et le lâche dès qu'elle change (nouvel ordre,
  retour en arrière après un échec, élément ajouté). Un geste fait pendant ce relais est ignoré, et annoncé (« Déplacement
  précédent en cours d'enregistrement : réessayez dans un instant. ») : ses rangs porteraient sur une liste qui n'a pas encore
  le déplacement précédent (revue de la PR). Avec `dragDisabled`, ni capteur ni copie flottante.
- **Usages** : ordre de chant d'une partie de messe (premier usage, avec poignée) ; strophes du formulaire d'un chant (avec
  poignée depuis KAN-97). À venir : structure de messe (lot 6), types d'événements (lot 8), diapositives
  (lot 9).
- **Vérifié contre le vrai back** (branche `feature/kan-93-glisser-deposer`, base de dev, compte admin, messe « Veillée de
  Noël », ordre remis en état ensuite) à 1440 px en clair et en sombre et à 375 px en clair et en sombre : glissement à la souris
  (PUT 200, « Couplet 1 » de la 2e à la 4e place), au clavier (Espace, deux flèches, Espace : annonces lues dans la région
  `aria-live`, focus rendu à la poignée), Échap (ordre inchangé, annonce d'annulation), flèches (focus gardé, annonce),
  pointillés et copie pendant le geste, formulaire d'un chant (flèches seules, focus et annonce). **Doigt** : glissement simulé
  par des événements `pointerdown` / `pointermove` / `pointerup` de type `touch` (déplacement enregistré), `touch-action: none`
  relu sur la poignée ; **non vérifié sur un vrai téléphone**. Non vérifié : un lecteur d'écran réel.

## Docker

Fichiers : `Dockerfile` (multi-étapes), `docker-compose.yml`, `nginx.conf`, `.dockerignore`.

| Cible | Rôle | Commande | URL |
|---|---|---|---|
| `prod` | Build statique (`tsc -b` puis `vite build`) servi par nginx non-root | `docker compose up --build` | http://localhost:8080 |
| `dev` | Vite avec HMR, code monté en volume (profil `dev`) | `docker compose --profile dev up dev` | http://localhost:5173 |

- Port de dev déjà pris : `DEV_PORT=5174 docker compose --profile dev up dev`.
- **Après tout ajout ou mise à jour de dépendance** (`package.json`), reconstruire et renouveler le volume
  anonyme de `node_modules` : `docker compose --profile dev up --build -V dev`. Sans `-V`, Compose réutilise
  l'ancien volume et Vite ne trouve pas les nouveaux paquets (`Failed to resolve import`).
- Le back n'est pas dans ce compose : il est lancé séparément (`kantica-back`, exposé sur le port 8008 de
  l'hôte). Le front le joint via `host.docker.internal:8008`.
- nginx : fallback SPA, gzip, `index.html` en `no-cache`, `/assets/` en cache immuable d'un an, en-têtes de
  sécurité, `client_max_body_size 10m` (import Excel), timeout de 120 s sur l'API (génération PPTX).
- nginx proxifie `/api/*` et `/sanctum/*` vers le back (`/sanctum` n'est plus utilisé depuis le passage au
  jeton Bearer ; conservé sans effet). `nginx.conf` est un **gabarit `envsubst`**, copié dans
  `/etc/nginx/templates/` : seules les variables d'environnement définies (`API_UPSTREAM`) sont remplacées.
- nginx n'hérite pas des `add_header` du niveau `server` dès qu'un `location` en déclare un : les en-têtes de
  sécurité sont répétés dans chaque `location` qui définit son propre `Cache-Control`.
- Le conteneur tourne en utilisateur non-root (uid 101) et expose un healthcheck sur le port 8080.

### Variables d'environnement

| Variable | Utilisée par | Défaut | Rôle |
|---|---|---|---|
| `API_PROXY_TARGET` | Proxy Vite (dev) | `http://localhost:8008` (`http://host.docker.internal:8008` dans Compose) | Cible du proxy `/api` et `/sanctum` |
| `API_UPSTREAM` | nginx (prod) | `http://host.docker.internal:8008` | Back Laravel joint par nginx |
| `DEV_PORT` | Compose | `5173` | Port hôte du service `dev` |

Aucune variable `VITE_*` : l'URL de l'API est relative (`/api`), donc identique en dev et en production.

---

### Préprod Railway

Le service `kantica-front` du projet Railway `kantica` (environnement `preprod`) se construit avec
`Dockerfile.railway`, pas avec le `Dockerfile` racine, et reçoit chaque commit de `develop` par la CI (voir
« Déploiement automatique »).

- `nginx.railway.conf` reprend `nginx.conf` : **toute modification de l'un est à reporter dans l'autre**. Seul le
  proxy de l'API diffère : le back est résolu à chaque requête (`resolver` + variable), car son adresse privée
  change à chaque déploiement, et les en-têtes `X-Forwarded-Proto` / `X-Real-IP` reçus de Railway sont retransmis.
- `API_UPSTREAM` pointe sur le réseau privé : `http://<domaine privé du back>:8080`.
- Pas de montage de cache npm dans ce Dockerfile : Railway impose un identifiant de cache par service.

Vérifié en local (image construite, SPA servie, connexion à travers le proxy, reprise après redémarrage du back).

#### Déploiement automatique

Chaque push sur `develop`, donc chaque PR fusionnée, déploie la préprod : workflow `.github/workflows/deploy.yml`
(« Déploiement »), qui attend que la CI du même commit (`ci.yml` : `build`) soit verte. Une PR ouverte, un push sur une
autre branche ou une CI en échec ne déploient rien.

- **Pourquoi un workflow et non Railway** : l'application GitHub de Railway n'est pas installée sur l'organisation
  `cff-it` (constaté le 1er décembre 2026 : « Could not load branches » dans les réglages du service, aucune branche
  reliée à `preprod`). Railway n'est donc prévenu d'aucun push : chaque déploiement était lancé à la main, et `develop`
  avançait sans la préprod (11 PR de retard ce jour-là). L'installer demande l'accord d'un propriétaire de
  l'organisation ; il faudrait alors retirer ce workflow, sinon chaque commit serait déployé deux fois.
- Une fois la CI verte, le job envoie le commit avec la CLI Railway (`railway up`, version figée dans le workflow), puis
  attend que la préprod serve ce commit. Il échoue si la construction échoue, ou si l'ancienne version est encore en
  ligne après 10 minutes : **un workflow « Déploiement » rouge sur `develop` veut dire que la préprod n'est pas à
  jour**.
- Une exécution à la fois, jamais interrompue : un push plus récent attend la fin du déploiement en cours, puis
  remplace ceux qui attendent derrière lui. Une CI annulée ne déploie rien : remplacée par un push plus récent, ce
  n'est pas un échec (le job de déploiement est ignoré, l'exécution du push suivant s'en charge) ; annulée alors que
  le commit est toujours le dernier de la branche, le workflow passe au rouge. Cas limite : GitHub ne garde qu'une
  exécution en attente, donc trois push rapprochés dont le dernier a une CI rouge laissent la préprod sur le premier,
  sans déployer le deuxième, pourtant vert ; l'exécution rouge du dernier le signale.
- `https://kantica-front-preprod.up.railway.app/version.txt` donne le commit en ligne (première ligne) et l'exécution
  du workflow qui l'a déployé (seconde ligne, différente à chaque relance : le contrôle compare les deux). Le fichier
  est écrit par le job dans `public/` (copié par Vite dans `dist/`) : il n'est pas dans le dépôt. Sans lui (image
  construite autrement), nginx répond `index.html` à cette adresse (fallback SPA) : seul le contenu fait foi, pas le
  code 200.
- Secret de dépôt `RAILWAY_TOKEN` : jeton de projet Railway limité à l'environnement `preprod` (Project Settings >
  Tokens). Pour le remplacer : `gh secret set RAILWAY_TOKEN --repo cff-it/kantica-front`.
- `.railwayignore` laisse `kantica-maquettes/` (18 Mo) hors de l'envoi : les maquettes ne servent pas à l'image.
- Redéployer sans nouveau commit : relancer la dernière exécution du workflow « Déploiement » sur `develop`.
- **Ne pas déplacer ce job dans `ci.yml`, et ne modifier `ci.yml` qu'en connaissance de cause** : l'action de revue
  Claude s'arrête sans rien publier, job vert, dès que le `ci.yml` de la PR diffère de celui de la branche par défaut
  (`main`) : « Workflow validation failed. The workflow file must exist and have identical content to the version on
  the repository's default branch ». Tant que `develop` et `main` n'ont pas le même `ci.yml`, aucune PR vers `develop`
  n'est relue. Constaté côté back : `ci.yml` y a différé du 28 novembre à la livraison du 29 novembre sur `main`, et
  la PR 23 du back, ouverte entre les deux, n'a reçu aucune revue. Un fichier de workflow à part n'a pas cet effet, et
  un workflow déclenché par `push` est lu dans le commit poussé : il fonctionne sur `develop` sans attendre `main`.

**Vérifié** (1er décembre 2026) :

- sur une branche d'essai sans PR : déploiement complet (CI attendue, envoi de 860 Ko sans les maquettes, préprod
  servant le commit poussé moins de 3 minutes après le push) ; relance d'une exécution (elle redéploie, la seconde
  ligne de `/version.txt` passe de `/attempts/1` à `/attempts/2`) ; trois push rapprochés (celui remplacé pendant sa
  CI n'est pas déployé, sans échec ; le déploiement en cours va au bout, le suivant attend puis déploie) ; secret
  absent (« Invalid RAILWAY_TOKEN ») ; côté back, CI annulée à la main sur le dernier commit (workflow rouge, préprod
  inchangée) ;
- par de vraies fusions dans `develop` : celle de ce workflow (PR 36), puis une PR d'essai ajoutant un fichier dans
  `public/` (PR 37) : workflow vert, `/version.txt` égal au commit de fusion et fichier servi par la préprod moins de
  3 minutes après la fusion ; une PR ouverte ne lance que la CI. La PR qui porte cette note retire le fichier d'essai.

**Non vérifié** : un déploiement qui échoue au démarrage et une CI rouge sur `develop` ; l'attente de la CI n'a été
essayée sur ces états que hors de GitHub (CI en échec réelle d'une branche d'essai du back, états simulés).

## Commandes

```bash
npm run dev      # Vite hors Docker (http://localhost:5173)
npm run build    # tsc -b puis vite build
npm run lint     # ESLint
```

---

## Tickets (Notion)

Les tickets sont dans **Notion** (pas Jira). Quand l'utilisateur donne un numéro de ticket (ex. « KAN-12 ») :

1. Retrouver et lire le ticket dans Notion (`notion-search`, puis `notion-fetch`).
2. Traiter les tâches **frontend** du ticket, et elles seules : les tâches du back sont laissées de côté.
3. Commiter le travail (`npm run lint` et `npm run build` doivent passer, voir « Style de code »).
4. Cocher dans le ticket Notion les tâches frontend traitées, une fois le commit fait. Ne jamais cocher une
   tâche non faite, ni une tâche du back.

---

## Points d'attention

- **Logo et filigrane** : les fichiers sont dans `src/assets/brand/` (`logo-cff.png`, `watermark-light.png`,
  `watermark-dark.png`, `watermark-gray.png`, tous en 543 x 487, fond transparent). `BrandMark` affiche le
  logo ; `Watermark` (`components/common/watermark.tsx`) affiche le filigrane clair ou sombre selon le thème,
  ancré en bas à droite par `AuthLayout` (panneau de gauche sur grand écran, derrière le formulaire sur
  mobile). Les versions claire (encre à environ 6 %) et sombre (blanc à environ 5 %) sont déjà à leur
  opacité : ne pas ajouter d'opacité CSS. `watermark-gray.png` (Gris CFF `#C8C8C8`, pleine opacité) est la
  version source, pas encore utilisée.
- **Favicon** : `public/favicon-32.png`, `favicon-192.png` et `apple-touch-icon.png` sont générés à partir du
  logo sur **fond blanc** (le logo reste lisible sur les onglets sombres). Les deux favicons sont des
  **disques** (cercle complet, hors-disque transparent) ; le logo est mis à l'échelle d'après son tracé
  bleu et rouge, les ailes grises très claires pouvant être rognées par le cercle.
  `apple-touch-icon.png` reste carré et opaque, car iOS applique son propre arrondi et refuse la
  transparence. Les régénérer si le logo change.
- **Lint** : `components/ui/button.tsx` (généré par shadcn) exporte `buttonVariants` à côté de `Button`, ce
  qui déclenche `react-refresh/only-export-components`. Un `eslint-disable-next-line` est posé sur l'export
  et `eslint.config.js` reste intact (le hook `config-protection` interdit de l'assouplir). Si la CLI shadcn
  réécrit `button.tsx`, remettre ce commentaire.
- **Taille du bundle** : un seul chunk d'environ 560 kB (175 kB gzip) avant `libphonenumber-js/min`, qui y ajoute environ 170 kB
  (33 kB gzip, mesuré isolément). Découper par route (`lazy`) quand les
  écrans des lots suivants arriveront. Mesuré le 2 décembre 2026 (KAN-93) : 1 421 kB (388 kB gzip) avant dnd-kit, 1 475 kB
  (406 kB gzip) après, soit **+54 kB (+18 kB gzip)** pour le glisser-déposer.

---

## Lot en cours : Lot 1, recensement des membres

1. Socle
   - [x] Providers, routeur, layouts, client API, thème clair/sombre, guards par rôle, Docker
   - [x] Composants shadcn `button`, `input`, `label`, `dialog`
   - [x] Logo officiel, filigrane et favicon
   - [ ] `DataTable` générique (la liste des membres a son propre tableau, `MembersList`)
2. `auth` : Connexion, Inscription (compte + fiche de recensement), Compte en attente
   - [x] Couche données : `useCurrentUser`, `useLogin`, `useLogout`, `useRegister`, `useUpdateOwnProfile`
   - [x] KAN-57 : inscription en 2 étapes, écran d'attente, guards du statut `pending`
   - [x] KAN-58 : page de connexion, déconnexion depuis Profil
   - [x] KAN-59 : modification de la fiche (formulaire pré-rempli, voix en lecture seule après validation)
   - [x] KAN-59 : route `/profile/edit` pour un compte validé
   - [ ] KAN-59 : lien d'entrée vers `/profile/edit` (à définir, avec l'écran Profil)
   - [ ] Vérification d'email (maquette absente ; le 403 `EMAIL_NOT_VERIFIED` n'est pas traité, voir « Connexion »)
   - [x] KAN-85 (lot 7) : mot de passe oublié, demande du lien et nouveau mot de passe (voir « Mot de passe oublié
     (KAN-85, lot 7) »)
3. `members` : Liste des membres (secrétaire), Fiche membre, Export PDF / CSV
   - [x] Couche données de la liste : `getMembers`, `useMembers`, `memberKeys`
   - [x] KAN-61 : export PDF / CSV (feuille « Exporter la liste », voir « Export de la liste des membres »)
   - [x] Liste : tableau (web, 5 colonnes de la maquette) et lignes (mobile), recherche, filtre de voix,
     pagination (voir « Liste des membres »)
   - [x] KAN-60 : fiche membre (identité, contacts, validation d'un compte en attente, changement de voix,
     modification de la fiche ; voir « Fiche membre »)
   - [x] KAN-62 : import Excel (modèle, envoi, vérification, rapport, historique ; voir « Import de membres
     (Excel) »)
   - [x] KAN-90 : ajout d'un membre (formulaire de la fiche en mode création, invitation par mail ; voir
     « Ajout d'un membre »)
   - [x] KAN-64 (Lot 2, US-10) : attribution de la voix par la route dédiée, même sur une fiche incomplète
     (voir « Fiche membre », « Attribution de la voix »)
4. Lot 2
   - [x] KAN-63 : écran Profil (maquette 06-Profil), « Gestion des rôles » dans Membres et ligne « Rôle » de la
     fiche (voir « Profil », « Gestion des rôles »)
   - [x] KAN-18 : répertoire (liste, recherche « Titre ou auteur », pagination, « + Ajouter » pour l'admin ; voir
     « Répertoire »)
   - [x] KAN-4 (US-02, absorbe KAN-67) : sections d'un cantique, dans le formulaire d'ajout et de modification (voir
     « Formulaire d'un cantique et sections »)
   - [x] KAN-13 : référence unique (422 sous le champ) et au moins une section (règle Zod, erreur sous l'en-tête des strophes),
     voir « Formulaire d'un cantique et sections »
   - [x] KAN-23 : thèmes liturgiques administrables (écran « Thèmes », « Nouveau thème » du formulaire), plusieurs par
     cantique, pastilles de filtre, colonne Thème et badges de la fiche (voir « Thèmes liturgiques »)
   - [x] KAN-25 : fiche du cantique (`/songs/:id`), avec le crayon qui ouvre `/songs/:id/edit` (voir « Fiche d'un
     cantique »)
5. Lot 3
   - [x] KAN-21 : liste des messes (« À venir », « Passées ») et « Nouvelle messe » (voir « Messes »)
   - [x] KAN-7 et KAN-17 : composition d'une messe (cantique de chaque partie, choix dans le répertoire, ordre de chant, refrain
     entre les couplets ; voir « Composition d'une messe »)
   - [x] KAN-5 et KAN-19 : écran « Programme » (aperçu de la 1re diapositive, liste des parties) et « Générer le PPTX » (voir
     « Programme d'une messe et PPTX »)
   - [x] KAN-24 : « Dupliquer la messe » depuis la liste (voir « Messes »)
   - [x] KAN-11 : partage du programme et programme public sans connexion (voir « Programme public d'une messe »)
6. Lot 4
   - [x] KAN-12 : choix de l'événement, création d'un événement et saisie des présences (recherche, « Tout cocher »
     et « Tout décocher »), dans « Présences et Classements » à l'époque (voir « Saisie des présences et classements »)
   - [x] KAN-3 : Top 7 de la présence (podium et rangs 4 à 7), voir « Classements »
   - [x] KAN-26 : Top 3 de l'animation (onglet mobile, carte web) et animateurs d'une messe dans la composition, voir
     « Classements » et « Composition d'une messe »
   - [x] KAN-22 : historique de présence du membre, ouvert depuis le Profil, voir « Historique de présence »
   - [x] KAN-16 : affiches à partager (Top 7 de la présence, Top 3 de l'animation), dessinées dans le navigateur, voir
     « Classements »
   - [ ] KAN-12 : type de l'événement dans l'en-tête de la saisie et surnom des membres (le back ne renvoie ni
     l'un ni l'autre)
7. Lot 5 (répertoire v2)
   - [x] KAN-93 : liste triable commune (glisser-déposer, flèches, annonces), sur l'ordre de chant d'une messe (voir « Listes
     triables »)
   - [x] KAN-94 : vocabulaire « chant », « strophe », « Paroles », « cote » sur tous les écrans (voir « Vocabulaire du
     répertoire »)
   - [x] KAN-95 : catégories de chants par famille (écran « Catégories », formulaire, pastilles, filtre ; voir
     « Catégories de chants »)
   - [x] KAN-97 : strophes à titre parlant (« Couplet 2 », « Refrain 2 », « Pont »), type « Autre » avec libellé proposé,
     glisser-déposer dans le formulaire, libellés au-dessus des strophes de la fiche (voir « Strophes d'un chant »)
   - [x] KAN-96 : livrets (écran « Livrets »), page d'un chant dans chaque livret (formulaire, liste, fiche), choix d'un
     livret trié par page, recherche d'une page (voir « Livrets »)
   - [x] KAN-98 : noms usuels (champ à étiquettes, « Aussi appelé » sur la fiche et sous le titre d'un chant trouvé par un
     nom usuel ; voir « Noms usuels »)
   - [x] KAN-99 : messes chantées (écran « Messes chantées », champ du formulaire, bloc de la fiche, filtre du répertoire ;
     voir « Messes chantées »)
   - [x] KAN-100 : liens et partitions d'un chant (blocs « Liens » et « Partitions » du formulaire, dépôt, masquage et
     retrait, bloc de la fiche, boutons « Écouter » et « Partition » du répertoire ; voir « Vidéo et partitions »)
   - [x] KAN-101 : recherche dans tout ce qui décrit un chant, extrait des paroles et information trouvée sous le titre,
     dans le répertoire et le choix d'un chant (voir « Recherche du répertoire »)
   - [x] KAN-102 : fenêtre « Filtrer » (catégories par famille, livret, messe chantée, avec partition, avec vidéo),
     filtres actifs en pastilles, filtres dans l'adresse ; aussi dans le choix d'un chant (voir « Filtres du répertoire »)
   - [x] KAN-103 : écran « Préférences » (informations de la liste du répertoire, thème, taille du texte), suivies par le
     compte ; « Modifier ma fiche » dans le Profil (voir « Préférences »)
8. Lot 6 (messes v2)
   - [x] KAN-110 : statuts du programme Brouillon, Prêt, Terminé (badge, changement de statut, partage d'un programme prêt ;
     voir « Statuts du programme »)
   - [ ] KAN-107 : structure des messes (« Réglages des messes ») et éléments d'une messe (ajout, retrait, déplacement, texte ;
     voir « Structure des messes et éléments d'une messe »)
   - [x] KAN-105 : adresses par UUID, programme en lecture avec ou sans connexion, modification avec l'aperçu fusionné,
     « Modifier », pictogrammes à la place des numéros, anciens liens redirigés, pages non indexées (voir « Lecture et
     modification d'une messe »)
