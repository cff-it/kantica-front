// Classes partagées des formulaires des événements (KAN-117, KAN-119).

// Champs natifs `type="date"` et `type="time"` : le sélecteur de date partagé
// (`DatePickerDialog`) est borné à aujourd'hui, alors qu'un événement se crée
// surtout à venir. `scheme-dark` fait suivre le thème sombre au sélecteur.
export const NATIVE_PICKER_CLASS = 'dark:scheme-dark';

// Liste déroulante native (lieu d'un événement, motif d'une inscription), au
// gabarit des champs : 48 px de haut, texte de 16 px.
export const SELECT_CLASS =
  'h-12 w-full min-w-0 cursor-pointer rounded-xl border border-input bg-transparent px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive dark:bg-input/30 dark:scheme-dark';
