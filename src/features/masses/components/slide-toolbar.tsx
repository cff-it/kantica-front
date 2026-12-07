import {
  Bold,
  BringToFront,
  Circle,
  ImagePlus,
  Italic,
  LayersArrowDown,
  LayersArrowUp,
  LoaderCircle,
  Minus,
  Plus,
  RectangleHorizontal,
  SendToBack,
  Shapes,
  TextAlignCenter,
  TextAlignEnd,
  TextAlignStart,
  Trash2,
  Type,
  type LucideIcon,
} from 'lucide-react';
import { useRef, useState, type ComponentProps } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import {
  getLargerFontSize,
  getSmallerFontSize,
  NEW_TEXT_STYLE,
  parseFontSize,
  SLIDE_IMAGE_TYPES,
  SLIDE_MAX_FONT_SIZE,
  SLIDE_MAX_OBJECTS,
  SLIDE_MIN_FONT_SIZE,
  SLIDE_OBJECT_NOUNS,
  type SlideObjectChanges,
} from '../slide-editing';
import { canRestack, type StackChange } from '../slide-geometry';
import { SLIDE_FONTS } from '../slides';
import type {
  SlideFont,
  SlideObject,
  SlideShapeKind,
  SlideShapeObject,
  SlideTextAlign,
  SlideTextObject,
} from '../types';

// Changement de style d'une zone de texte.
type TextBoxChanges = Partial<
  Pick<
    SlideTextObject,
    'font' | 'size' | 'bold' | 'italic' | 'color' | 'align'
  >
>;

// Style d'une zone tel que les outils le montrent.
type TextStyle = Pick<
  SlideTextObject,
  'id' | 'font' | 'size' | 'bold' | 'italic' | 'color' | 'align'
>;

// Outils du texte montrés, invisibles, sans zone de texte choisie : ils
// gardent leur place.
const PLACEHOLDER_STYLE: TextStyle = { id: '', ...NEW_TEXT_STYLE };

type SlideToolbarProps = {
  // Objet choisi, `null` sans choix.
  object: SlideObject | null;
  objectsCount: number;
  // Place de l'objet choisi parmi les objets (0 : tout dessous), -1 sans
  // choix.
  stackIndex: number;
  // Une image est en cours d'envoi : « Image » attend la fin.
  uploading: boolean;
  onAddText: () => void;
  onAddImage: (file: File) => void;
  onAddShape: () => void;
  onRemove: () => void;
  // Changement de l'objet choisi ; `mergeKey` pour une saisie continue
  // (taille tapée, couleur choisie au curseur), qui ne fait qu'une entrée de
  // l'historique.
  onChange: (changes: SlideObjectChanges, mergeKey?: string) => void;
  onRestack: (change: StackChange) => void;
  // Fin d'une saisie continue (champ quitté, couleur refermée).
  onSeal: () => void;
};

const ALIGNMENTS: { value: SlideTextAlign; label: string; icon: LucideIcon }[] =
  [
    { value: 'left', label: 'Aligner à gauche', icon: TextAlignStart },
    { value: 'center', label: 'Centrer', icon: TextAlignCenter },
    { value: 'right', label: 'Aligner à droite', icon: TextAlignEnd },
  ];

// Ordre des objets (KAN-127, vocabulaire du cadrage) : un bouton est
// désactivé quand il ne changerait rien (objet déjà devant ou derrière).
const STACK_ACTIONS: { value: StackChange; label: string; icon: LucideIcon }[] =
  [
    { value: 'front', label: 'Mettre au premier plan', icon: BringToFront },
    { value: 'forward', label: 'Avancer', icon: LayersArrowUp },
    { value: 'backward', label: 'Reculer', icon: LayersArrowDown },
    { value: 'back', label: "Mettre à l'arrière-plan", icon: SendToBack },
  ];

const SHAPES: { value: SlideShapeKind; label: string; icon: LucideIcon }[] = [
  { value: 'rectangle', label: 'Rectangle', icon: RectangleHorizontal },
  { value: 'ellipse', label: 'Ellipse', icon: Circle },
];

const FULL_TITLE = `${SLIDE_MAX_OBJECTS} objets au plus par diapositive`;

// Garde le focus où il est (le texte en cours de frappe reste ouvert) quand
// on touche un bouton de la barre à la souris.
const keepFocus = (event: { preventDefault: () => void }) =>
  event.preventDefault();

// Barre d'outils de l'éditeur (KAN-125, cadrage du lot 9), sur deux lignes
// (KAN-127). En haut, les objets : « Texte », « Image » (PNG ou JPEG de 10 Mo
// au plus, choisi sur l'appareil) et « Forme » les ajoutent ; pour l'objet
// choisi, « Supprimer » et son ordre parmi les objets. En bas, ce qui se règle
// sur l'objet choisi : pour une zone de texte, police, taille (8 à 120
// points), gras, italique, couleur et alignement, un seul style pour toute la
// zone ; pour une forme, rectangle ou ellipse et sa couleur ; pour une image,
// une phrase (elle se règle sur la diapositive). Boutons de 44 px. La hauteur
// de la barre ne change pas quand on choisit un objet : sans choix, ses
// outils restent à leur place, invisibles (ceux du texte passent sur deux
// lignes sous environ 1250 px de large). La diapositive ne bouge donc pas sous
// le pointeur au début d'un geste. Les libellés des ajouts ne s'affichent que
// si la barre a la place (36 rem, requête de conteneur) : plus étroite (écran
// de 1024 px), la ligne du haut tient avec leurs icônes seules, nommées au
// survol, au lieu de passer sur deux lignes.
export function SlideToolbar({
  object,
  objectsCount,
  stackIndex,
  uploading,
  onAddText,
  onAddImage,
  onAddShape,
  onRemove,
  onChange,
  onRestack,
  onSeal,
}: SlideToolbarProps) {
  const full = objectsCount >= SLIDE_MAX_OBJECTS;
  const text = object?.type === 'text' ? object : null;

  return (
    <div
      role="group"
      aria-label="Barre d'outils"
      className="@container space-y-2 rounded-xl border bg-card p-2"
    >
      <div className="flex flex-wrap items-center gap-x-0.5 gap-y-2">
        <AddButton
          label="Ajouter une zone de texte"
          text="Texte"
          icon={Type}
          disabledTitle={full ? FULL_TITLE : null}
          onClick={onAddText}
        />
        <AddImageButton
          disabledTitle={
            full
              ? FULL_TITLE
              : uploading
                ? "Une image est en cours d'envoi"
                : null
          }
          uploading={uploading}
          onChoose={onAddImage}
        />
        <AddButton
          label="Ajouter une forme"
          text="Forme"
          icon={Shapes}
          disabledTitle={full ? FULL_TITLE : null}
          onClick={onAddShape}
        />
        <div
          inert={!object}
          className={cn('flex items-center gap-x-0.5', !object && 'invisible')}
        >
          <ToolbarSeparator />
          <ToolbarButton
            label={`Supprimer ${SLIDE_OBJECT_NOUNS[object?.type ?? 'text'].the}`}
            icon={Trash2}
            onClick={onRemove}
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          />
          <ToolbarSeparator />
          <div
            role="group"
            aria-label="Ordre des objets"
            className="flex gap-1"
          >
            {STACK_ACTIONS.map((action) => {
              const disabled = !canRestack(
                stackIndex,
                objectsCount,
                action.value,
              );

              return (
                <ToolbarButton
                  key={action.value}
                  label={action.label}
                  icon={action.icon}
                  aria-disabled={disabled || undefined}
                  onClick={() => {
                    if (!disabled) {
                      onRestack(action.value);
                    }
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>
      <div className="relative">
        <div
          inert={!text}
          className={cn(
            'flex min-h-11 flex-wrap items-center gap-x-0.5 gap-y-2',
            !text && 'invisible',
          )}
        >
          <TextStyleTools
            object={text ?? PLACEHOLDER_STYLE}
            onChange={onChange}
            onSeal={onSeal}
          />
        </div>
        {text ? null : (
          <div className="absolute inset-0 flex flex-wrap items-start gap-x-0.5">
            {object?.type === 'shape' ? (
              <ShapeTools object={object} onChange={onChange} onSeal={onSeal} />
            ) : (
              <p className="flex min-h-11 items-center px-2 text-base text-muted-foreground">
                {object?.type === 'image'
                  ? "Tirez l'image pour la déplacer, ou ses poignées pour changer son cadre : elle y garde ses proportions."
                  : 'Choisissez un objet de la diapositive pour le modifier.'}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

type AddButtonProps = {
  label: string;
  text: string;
  icon: LucideIcon;
  // Raison de l'attente (diapositive pleine, image en route) ; `null` : le
  // bouton répond.
  disabledTitle: string | null;
  // Ajout en cours (image en route) : l'icône tourne, sauf si le système
  // demande moins d'animations.
  busy?: boolean;
  onClick: () => void;
};

// Bouton d'ajout d'un objet, avec son libellé court quand la barre a la
// place (nom complet pour les lecteurs d'écran et au survol).
function AddButton({
  label,
  text,
  icon: Icon,
  disabledTitle,
  busy = false,
  onClick,
}: AddButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      aria-label={label}
      aria-disabled={disabledTitle !== null || undefined}
      title={disabledTitle ?? label}
      onMouseDown={keepFocus}
      onClick={() => {
        if (disabledTitle === null) {
          onClick();
        }
      }}
      className="h-11 gap-2 rounded-lg px-3 text-base font-semibold aria-disabled:opacity-50"
    >
      {busy ? (
        <LoaderCircle
          aria-hidden
          className="size-5 motion-safe:animate-spin"
        />
      ) : (
        <Icon aria-hidden className="size-5" />
      )}
      <span className="hidden @xl:inline">{text}</span>
    </Button>
  );
}

type AddImageButtonProps = {
  disabledTitle: string | null;
  uploading: boolean;
  onChoose: (file: File) => void;
};

// « Image » : ouvre le choix d'un fichier de l'appareil (PNG ou JPEG). Pendant
// un envoi, le bouton tourne ; la progression se lit sur la diapositive.
function AddImageButton({
  disabledTitle,
  uploading,
  onChoose,
}: AddImageButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <AddButton
        label="Ajouter une image"
        text="Image"
        icon={ImagePlus}
        disabledTitle={disabledTitle}
        busy={uploading}
        onClick={() => inputRef.current?.click()}
      />
      <input
        ref={inputRef}
        type="file"
        accept={SLIDE_IMAGE_TYPES.join(',')}
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];

          // Le même fichier peut être choisi de nouveau.
          event.target.value = '';

          if (file) {
            onChoose(file);
          }
        }}
      />
    </>
  );
}

type TextStyleToolsProps = {
  object: TextStyle;
  onChange: (changes: TextBoxChanges, mergeKey?: string) => void;
  onSeal: () => void;
};

// Style de la zone choisie : police, taille, gras, italique, couleur,
// alignement.
function TextStyleTools({ object, onChange, onSeal }: TextStyleToolsProps) {
  return (
    <>
      <select
        aria-label="Police"
        value={object.font}
        onChange={(event) =>
          onChange({ font: event.target.value as SlideFont })
        }
        className="h-11 rounded-lg border border-input bg-background px-2 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
      >
        {SLIDE_FONTS.map((font) => (
          <option key={font} value={font}>
            {font}
          </option>
        ))}
      </select>
      <FontSizeField
        key={object.id}
        size={object.size}
        onChange={(size, typing) =>
          onChange({ size }, typing ? 'size' : undefined)
        }
        onSeal={onSeal}
      />
      <ToolbarSeparator />
      <ToolbarToggle
        label="Gras"
        shortcut="B"
        icon={Bold}
        pressed={object.bold}
        onToggle={() => onChange({ bold: !object.bold })}
      />
      <ToolbarToggle
        label="Italique"
        shortcut="I"
        icon={Italic}
        pressed={object.italic}
        onToggle={() => onChange({ italic: !object.italic })}
      />
      <ColorField
        label="Couleur du texte"
        preview="text"
        value={object.color}
        onChange={(color) => onChange({ color }, 'color')}
        onSeal={onSeal}
      />
      <ToolbarSeparator />
      <div role="group" aria-label="Alignement" className="flex gap-1">
        {ALIGNMENTS.map((alignment) => (
          <ToolbarToggle
            key={alignment.value}
            label={alignment.label}
            icon={alignment.icon}
            pressed={object.align === alignment.value}
            onToggle={() => onChange({ align: alignment.value })}
          />
        ))}
      </div>
    </>
  );
}

type ShapeToolsProps = {
  object: SlideShapeObject;
  onChange: (
    changes: Partial<Pick<SlideShapeObject, 'shape' | 'color'>>,
    mergeKey?: string,
  ) => void;
  onSeal: () => void;
};

// Forme choisie (KAN-127) : rectangle ou ellipse, et sa couleur.
function ShapeTools({ object, onChange, onSeal }: ShapeToolsProps) {
  return (
    <>
      <div role="group" aria-label="Type de forme" className="flex gap-1">
        {SHAPES.map((shape) => (
          <ToolbarToggle
            key={shape.value}
            label={shape.label}
            icon={shape.icon}
            pressed={object.shape === shape.value}
            onToggle={() => onChange({ shape: shape.value })}
          />
        ))}
      </div>
      <ToolbarSeparator />
      <ColorField
        label="Couleur de la forme"
        preview="fill"
        value={object.color}
        onChange={(color) => onChange({ color }, 'color')}
        onSeal={onSeal}
      />
    </>
  );
}

function ToolbarSeparator() {
  return <span aria-hidden className="mx-1 h-6 w-px bg-border" />;
}

type ToolbarButtonProps = Omit<ComponentProps<typeof Button>, 'children'> & {
  label: string;
  icon: LucideIcon;
};

// Bouton à icône seule, nommé par `label` (aussi en bulle au survol).
function ToolbarButton({
  label,
  icon: Icon,
  className,
  ...props
}: ToolbarButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      aria-label={label}
      title={label}
      onMouseDown={keepFocus}
      className={cn(
        'size-11 rounded-lg aria-disabled:opacity-50 aria-pressed:bg-accent aria-pressed:text-link',
        className,
      )}
      {...props}
    >
      <Icon aria-hidden className="size-5" />
    </Button>
  );
}

type ToolbarToggleProps = {
  label: string;
  // Lettre du raccourci (Ctrl ou ⌘ + lettre).
  shortcut?: string;
  icon: LucideIcon;
  pressed: boolean;
  onToggle: () => void;
};

function ToolbarToggle({
  label,
  shortcut,
  icon,
  pressed,
  onToggle,
}: ToolbarToggleProps) {
  return (
    <ToolbarButton
      label={label}
      icon={icon}
      aria-pressed={pressed}
      aria-keyshortcuts={
        shortcut ? `Control+${shortcut} Meta+${shortcut}` : undefined
      }
      title={shortcut ? `${label} (Ctrl+${shortcut})` : label}
      onClick={onToggle}
    />
  );
}

type FontSizeFieldProps = {
  size: number;
  // `typing` : taille tapée dans le champ (saisie continue).
  onChange: (size: number, typing: boolean) => void;
  onSeal: () => void;
};

// Taille du texte : « Réduire », le champ (8 à 120 points, flèches haut et
// bas), « Agrandir ». Une taille tapée compte dès qu'elle est valable ; le
// champ quitté reprend la taille de la zone.
function FontSizeField({ size, onChange, onSeal }: FontSizeFieldProps) {
  const [typed, setTyped] = useState<string | null>(null);

  const step = (next: number) => {
    setTyped(null);
    onChange(next, false);
  };

  return (
    <div role="group" aria-label="Taille du texte" className="flex items-center">
      <ToolbarButton
        label="Réduire le texte"
        icon={Minus}
        aria-disabled={size <= SLIDE_MIN_FONT_SIZE || undefined}
        onClick={() => {
          if (size > SLIDE_MIN_FONT_SIZE) {
            step(getSmallerFontSize(size));
          }
        }}
      />
      <label className="flex items-center gap-1">
        <span className="sr-only">Taille du texte, en points</span>
        <input
          type="text"
          inputMode="numeric"
          maxLength={3}
          value={typed ?? String(size)}
          onChange={(event) => {
            setTyped(event.target.value);

            const next = parseFontSize(event.target.value);

            if (next !== null && next !== size) {
              onChange(next, true);
            }
          }}
          onBlur={() => {
            setTyped(null);
            onSeal();
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              setTyped(null);
              onSeal();
            } else if (event.key === 'Escape') {
              setTyped(null);
            } else if (event.key === 'ArrowUp' && size < SLIDE_MAX_FONT_SIZE) {
              event.preventDefault();
              step(getLargerFontSize(size));
            } else if (event.key === 'ArrowDown' && size > SLIDE_MIN_FONT_SIZE) {
              event.preventDefault();
              step(getSmallerFontSize(size));
            }
          }}
          className="h-11 w-12 rounded-lg border border-input bg-background text-center text-base tabular-nums outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
        />
        <span aria-hidden className="text-sm text-muted-foreground">
          pt
        </span>
      </label>
      <ToolbarButton
        label="Agrandir le texte"
        icon={Plus}
        aria-disabled={size >= SLIDE_MAX_FONT_SIZE || undefined}
        onClick={() => {
          if (size < SLIDE_MAX_FONT_SIZE) {
            step(getLargerFontSize(size));
          }
        }}
      />
    </div>
  );
}

type ColorFieldProps = {
  label: string;
  // Aperçu : un « A » de la couleur (texte), ou un carré qui en est rempli
  // (forme), sur le fond des diapositives.
  preview: 'text' | 'fill';
  value: string;
  onChange: (color: string) => void;
  onSeal: () => void;
};

// Couleur du texte ou d'une forme : l'aperçu, sur le fond des diapositives
// (lisible comme sur la diapositive, dans les deux thèmes), ouvre le choix de
// couleur du navigateur. Un choix (ouverture, curseur, fermeture) ne fait
// qu'une entrée de l'historique.
function ColorField({
  label,
  preview,
  value,
  onChange,
  onSeal,
}: ColorFieldProps) {
  return (
    <label
      title={label}
      className="relative inline-flex size-11 cursor-pointer items-center justify-center rounded-lg hover:bg-muted focus-within:ring-3 focus-within:ring-ring/50 dark:hover:bg-muted/50"
    >
      <span className="sr-only">{label}</span>
      <span
        aria-hidden
        className="flex size-7 items-center justify-center rounded-md bg-slide text-lg leading-none font-bold ring-1 ring-foreground/20"
        style={preview === 'text' ? { color: value } : undefined}
      >
        {preview === 'text' ? (
          'A'
        ) : (
          <span
            className="size-4 rounded-sm"
            style={{ backgroundColor: value }}
          />
        )}
      </span>
      <input
        type="color"
        value={value}
        onClick={onSeal}
        onBlur={onSeal}
        onChange={(event) => onChange(event.target.value)}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
      />
    </label>
  );
}
