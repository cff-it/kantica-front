import {
  useLayoutEffect,
  useRef,
  type KeyboardEvent,
  type Ref,
} from 'react';

import { cn } from '@/lib/utils';

import {
  getTextBoxName,
  getTextOffsetAt,
  SLIDE_TEXT_MAX_LENGTH,
} from '../slide-editing';
import {
  getSlideBoxStyle,
  getSlideTextStyle,
  SLIDE_TEXT_CLASS,
} from '../slides';
import type { MassSlide, SlideTextObject } from '../types';
import { SlideFrame } from './slide-view';

// Place du curseur à l'ouverture du texte : un décalage dans le texte, la fin,
// ou tout le texte choisi (nouvelle zone : la frappe remplace « Texte »).
export type TextCaret = number | 'end' | 'all';

export type TextStyleToggle = 'bold' | 'italic';

type SlideEditorCanvasProps = {
  slide: MassSlide;
  selectedId: string | null;
  editing: { id: string; caret: TextCaret } | null;
  // Consigne des zones pour un lecteur d'écran (`aria-describedby`).
  hintId: string;
  canvasRef: Ref<HTMLDivElement>;
  onSelect: (id: string | null) => void;
  onStartEditing: (id: string, caret: TextCaret) => void;
  onChangeText: (id: string, text: string) => void;
  onStopEditing: (id: string, refocus: boolean) => void;
  onRemove: (id: string) => void;
  onToggle: (id: string, style: TextStyleToggle) => void;
};

// Gras ou italique au clavier (Ctrl ou ⌘ + B, I), sur une zone choisie ou
// pendant la frappe.
function getStyleShortcut(event: KeyboardEvent): TextStyleToggle | null {
  if (event.altKey || event.shiftKey || !(event.metaKey || event.ctrlKey)) {
    return null;
  }

  const key = event.key.toLowerCase();

  return key === 'b' ? 'bold' : key === 'i' ? 'italic' : null;
}

// Diapositive choisie dans l'éditeur (KAN-125), dessinée comme `SlideView`
// (mêmes mesures, mêmes styles) : chaque zone de texte se choisit (clic,
// Tab), puis s'ouvre (second clic au point touché, Entrée) pour modifier son
// texte sur place. Un clic à côté des zones retire le choix.
export function SlideEditorCanvas({
  slide,
  selectedId,
  editing,
  hintId,
  canvasRef,
  onSelect,
  onStartEditing,
  onChangeText,
  onStopEditing,
  onRemove,
  onToggle,
}: SlideEditorCanvasProps) {
  return (
    <SlideFrame
      ref={canvasRef}
      role="group"
      aria-label="Objets de la diapositive"
      tabIndex={-1}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) {
          onSelect(null);
        }
      }}
      className="rounded-xl shadow-lg shadow-slide/25 outline-none select-none"
    >
      {slide.objects.map((object, index) =>
        editing?.id === object.id ? (
          <SlideTextField
            key={object.id}
            object={object}
            caret={editing.caret}
            onChange={(text) => onChangeText(object.id, text)}
            onDone={(refocus) => onStopEditing(object.id, refocus)}
            onToggle={(style) => onToggle(object.id, style)}
          />
        ) : (
          <SlideTextBox
            key={object.id}
            object={object}
            position={index + 1}
            selected={object.id === selectedId}
            hintId={hintId}
            onSelect={() => onSelect(object.id)}
            onDeselect={() => onSelect(null)}
            onEdit={(caret) => onStartEditing(object.id, caret)}
            onRemove={() => onRemove(object.id)}
            onToggle={(style) => onToggle(object.id, style)}
          />
        ),
      )}
    </SlideFrame>
  );
}

type SlideTextBoxProps = {
  object: SlideTextObject;
  position: number;
  selected: boolean;
  hintId: string;
  onSelect: () => void;
  onDeselect: () => void;
  onEdit: (caret: TextCaret) => void;
  onRemove: () => void;
  onToggle: (style: TextStyleToggle) => void;
};

// Zone de texte dessinée, qu'on choisit : un premier clic (ou le focus du
// clavier) la choisit, un clic sur la zone déjà choisie ouvre son texte au
// point touché. Au clavier : Entrée ou F2 ouvre le texte, Suppr ou Retour
// arrière retire la zone, Échap retire le choix.
function SlideTextBox({
  object,
  position,
  selected,
  hintId,
  onSelect,
  onDeselect,
  onEdit,
  onRemove,
  onToggle,
}: SlideTextBoxProps) {
  // Choisie avant ce clic ? Le focus pris à l'appui la choisit déjà : sans ce
  // relevé, le premier clic ouvrirait le texte.
  const selectedOnPress = useRef(false);

  return (
    <div
      role="button"
      tabIndex={0}
      data-object-id={object.id}
      aria-label={`Zone de texte ${position} : ${getTextBoxName(object)}`}
      aria-current={selected || undefined}
      aria-describedby={hintId}
      onPointerDown={() => {
        selectedOnPress.current = selected;
      }}
      onFocus={onSelect}
      onClick={(event) => {
        if (!selectedOnPress.current) {
          onSelect();
          return;
        }

        onEdit(
          getTextOffsetAt(event.currentTarget, event.clientX, event.clientY) ??
            'end',
        );
      }}
      onKeyDown={(event) => {
        const style = getStyleShortcut(event);

        if (style) {
          event.preventDefault();
          onToggle(style);
        } else if (event.key === 'Enter' || event.key === 'F2') {
          event.preventDefault();
          onEdit('end');
        } else if (event.key === 'Delete' || event.key === 'Backspace') {
          event.preventDefault();
          onRemove();
        } else if (event.key === 'Escape' && selected) {
          event.preventDefault();
          onDeselect();
        }
      }}
      className={cn(
        'absolute cursor-default outline-offset-2',
        SLIDE_TEXT_CLASS,
        selected
          ? 'cursor-text outline-2 outline-slide-label'
          : 'hover:outline-1 hover:outline-white/60 hover:outline-dashed',
      )}
      style={{ ...getSlideBoxStyle(object), ...getSlideTextStyle(object) }}
    >
      {object.text}
    </div>
  );
}

type SlideTextFieldProps = {
  object: SlideTextObject;
  caret: TextCaret;
  onChange: (text: string) => void;
  // `refocus` : rendre le focus à la zone (Échap) ; un clic ailleurs le garde
  // là où il est allé.
  onDone: (refocus: boolean) => void;
  onToggle: (style: TextStyleToggle) => void;
};

// Texte d'une zone ouvert pour la frappe : un champ à la place de la zone, au
// même style, qui s'agrandit avec son texte comme la zone dessinée (une copie
// invisible du texte lui donne sa hauteur). Entrée passe à la ligne ; Échap ou
// le focus parti ailleurs referment le texte.
function SlideTextField({
  object,
  caret,
  onChange,
  onDone,
  onToggle,
}: SlideTextFieldProps) {
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const doneRef = useRef(false);
  const box = getSlideBoxStyle(object);
  const textStyle = getSlideTextStyle(object);

  useLayoutEffect(() => {
    const field = fieldRef.current;

    if (!field) {
      return;
    }

    field.focus({ preventScroll: true });

    if (caret === 'all') {
      field.select();
    } else {
      const at =
        caret === 'end' ? field.value.length : Math.min(caret, field.value.length);
      field.setSelectionRange(at, at);
    }
  }, [caret]);

  const finish = (refocus: boolean) => {
    if (!doneRef.current) {
      doneRef.current = true;
      onDone(refocus);
    }
  };

  return (
    <div
      className="absolute grid outline-2 outline-offset-2 outline-slide-label"
      style={{
        left: box.left,
        top: box.top,
        width: box.width,
        minHeight: box.height,
      }}
    >
      <div
        aria-hidden
        className={cn('invisible col-start-1 row-start-1', SLIDE_TEXT_CLASS)}
        style={textStyle}
      >
        {`${object.text} `}
      </div>
      <textarea
        ref={fieldRef}
        rows={1}
        value={object.text}
        maxLength={SLIDE_TEXT_MAX_LENGTH}
        aria-label="Texte de la zone"
        onChange={(event) => onChange(event.target.value)}
        onBlur={() => finish(false)}
        onKeyDown={(event) => {
          const style = getStyleShortcut(event);

          if (style) {
            event.preventDefault();
            onToggle(style);
          } else if (event.key === 'Escape') {
            event.preventDefault();
            finish(true);
          }
        }}
        className={cn(
          'col-start-1 row-start-1 m-0 block size-full min-h-0 min-w-0 resize-none self-stretch overflow-hidden rounded-none border-0 bg-transparent p-0 outline-none',
          SLIDE_TEXT_CLASS,
        )}
        style={textStyle}
      />
    </div>
  );
}
