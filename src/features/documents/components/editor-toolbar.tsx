import { useEditorState, type Editor } from '@tiptap/react';
import {
  Baseline,
  Bold,
  Ellipsis,
  Highlighter,
  Italic,
  Link as LinkIcon,
  List,
  ListIndentDecrease,
  ListIndentIncrease,
  ListOrdered,
  Minus,
  Redo2,
  RemoveFormatting,
  SquareSplitVertical,
  Strikethrough,
  Table,
  TextAlignCenter,
  TextAlignEnd,
  TextAlignJustify,
  TextAlignStart,
  TextQuote,
  Underline,
  Undo2,
  type LucideIcon,
} from 'lucide-react';
import { useId, useState } from 'react';

import { cn } from '@/lib/utils';

import {
  BODY_FONT_SIZE,
  FONT_SIZES,
  HIGHLIGHT_COLORS,
  parsePoints,
  TEXT_COLORS,
  type ColorOption,
} from '../editor-styles';
import { LinkDialog } from './link-dialog';
import { ToolbarMenu } from './toolbar-menu';

type ToolbarButtonProps = {
  icon: LucideIcon;
  label: string;
  // Absent : une action, sans état enfoncé.
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
};

// `mousedown` annulé : le curseur reste dans le texte, et le clavier du
// téléphone ouvert. `aria-disabled` et non `disabled` : désactivé pendant qu'il
// a le focus (« Annuler » jusqu'au bout), le bouton le perdrait.
function ToolbarButton({
  icon: Icon,
  label,
  active,
  disabled = false,
  onClick,
}: ToolbarButtonProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      aria-disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => {
        if (!disabled) {
          onClick();
        }
      }}
      className={cn(
        'flex size-11 shrink-0 items-center justify-center rounded-lg outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 aria-disabled:opacity-40',
        active && 'bg-secondary text-link hover:bg-secondary',
      )}
    >
      <Icon aria-hidden className="size-5" />
    </button>
  );
}

type ColorPanelProps = {
  options: ColorOption[];
  value: string | null;
  clearLabel: string;
  onChange: (value: string | null) => void;
};

function ColorPanel({ options, value, clearLabel, onChange }: ColorPanelProps) {
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap gap-1">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            title={option.label}
            aria-label={option.label}
            aria-pressed={option.value === value}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onChange(option.value)}
            className="flex size-11 items-center justify-center rounded-lg outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:bg-secondary"
          >
            <span
              aria-hidden
              className="size-7 rounded-full border"
              style={{ backgroundColor: option.value }}
            />
          </button>
        ))}
      </div>
      <PanelButton label={clearLabel} onClick={() => onChange(null)} />
    </div>
  );
}

type PanelButtonProps = {
  label: string;
  disabled?: boolean;
  destructive?: boolean;
  onClick: () => void;
};

function PanelButton({
  label,
  disabled,
  destructive,
  onClick,
}: PanelButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={cn(
        'flex min-h-11 w-full items-center rounded-lg px-3 text-left text-base outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-40',
        destructive && 'text-destructive',
      )}
    >
      {label}
    </button>
  );
}

const SELECT_CLASS =
  'h-11 shrink-0 cursor-pointer rounded-lg border border-input bg-transparent px-2 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30 dark:scheme-dark';

const SEPARATOR = (
  <span aria-hidden className="mx-1 hidden h-6 w-px bg-border lg:block" />
);

const ALIGNMENTS = [
  { value: 'left', label: 'Aligner à gauche', icon: TextAlignStart },
  { value: 'center', label: 'Centrer', icon: TextAlignCenter },
  { value: 'right', label: 'Aligner à droite', icon: TextAlignEnd },
  { value: 'justify', label: 'Justifier', icon: TextAlignJustify },
];

function getAlignment(editor: Editor): string {
  const value: unknown =
    editor.getAttributes('heading').textAlign ??
    editor.getAttributes('paragraph').textAlign;

  return typeof value === 'string' ? value : 'left';
}

function getHeadingLevel(editor: Editor): 0 | 1 | 2 | 3 {
  return ([1, 2, 3] as const).find((level) =>
    editor.isActive('heading', { level }),
  ) ?? 0;
}

// Barre d'outils de l'éditeur, proche de celle d'un traitement de texte : style
// et taille du texte, mise en forme, couleurs, listes, alignement, lien,
// tableau, saut de page. Dès `lg`, tout est à l'écran ; en dessous, l'essentiel
// tient sur une ligne et « Plus d'outils » ouvre le reste.
export function EditorToolbar({ editor }: { editor: Editor }) {
  const moreId = useId();
  const [moreOpen, setMoreOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      level: getHeadingLevel(current),
      fontSize: parsePoints(current.getAttributes('textStyle').fontSize),
      color: (current.getAttributes('textStyle').color as string) ?? null,
      highlight: (current.getAttributes('highlight').color as string) ?? null,
      bold: current.isActive('bold'),
      italic: current.isActive('italic'),
      underline: current.isActive('underline'),
      strike: current.isActive('strike'),
      link: current.isActive('link'),
      bulletList: current.isActive('bulletList'),
      orderedList: current.isActive('orderedList'),
      blockquote: current.isActive('blockquote'),
      table: current.isActive('table'),
      align: getAlignment(current),
      canUndo: current.can().undo(),
      canRedo: current.can().redo(),
      canSink: current.can().sinkListItem('listItem'),
      canLift: current.can().liftListItem('listItem'),
      canMerge: current.can().mergeCells(),
      canSplit: current.can().splitCell(),
    }),
  });
  const chain = () => editor.chain().focus();
  // Une taille collée d'ailleurs, absente de la liste, y est ajoutée.
  const size = state.fontSize ?? BODY_FONT_SIZE;
  const sizes = FONT_SIZES.includes(size)
    ? FONT_SIZES
    : [...FONT_SIZES, size].sort((a, b) => a - b);

  return (
    <div
      role="toolbar"
      aria-label="Mise en forme"
      className="relative flex flex-wrap items-center gap-0.5 px-2 py-1"
    >
      <select
        aria-label="Style du paragraphe"
        value={state.level}
        onChange={(event) => {
          const level = Number(event.target.value) as 0 | 1 | 2 | 3;

          if (level === 0) {
            chain().setParagraph().run();
          } else {
            chain().setHeading({ level }).run();
          }
        }}
        className={cn(SELECT_CLASS, 'max-lg:w-28')}
      >
        <option value={0}>Texte</option>
        <option value={1}>Titre 1</option>
        <option value={2}>Titre 2</option>
        <option value={3}>Titre 3</option>
      </select>
      <ToolbarButton
        icon={Bold}
        label="Gras"
        active={state.bold}
        onClick={() => chain().toggleBold().run()}
      />
      <ToolbarButton
        icon={Italic}
        label="Italique"
        active={state.italic}
        onClick={() => chain().toggleItalic().run()}
      />
      <ToolbarButton
        icon={List}
        label="Liste à puces"
        active={state.bulletList}
        onClick={() => chain().toggleBulletList().run()}
      />
      <button
        type="button"
        aria-label="Plus d'outils"
        aria-expanded={moreOpen}
        aria-controls={moreId}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => setMoreOpen((value) => !value)}
        className="ml-auto flex size-11 shrink-0 items-center justify-center rounded-lg outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 aria-expanded:bg-secondary aria-expanded:text-link lg:hidden"
      >
        <Ellipsis aria-hidden className="size-5" />
      </button>

      {/* `contents` dès `lg` : ces outils suivent les premiers sur la même
          ligne. */}
      <div
        id={moreId}
        className={cn(
          'w-full flex-wrap items-center gap-0.5 lg:contents',
          moreOpen ? 'flex' : 'hidden',
        )}
      >
        <ToolbarButton
          icon={Underline}
          label="Souligné"
          active={state.underline}
          onClick={() => chain().toggleUnderline().run()}
        />
        <ToolbarButton
          icon={Strikethrough}
          label="Barré"
          active={state.strike}
          onClick={() => chain().toggleStrike().run()}
        />
        <select
          aria-label="Taille du texte"
          value={size}
          onChange={(event) => {
            const value = Number(event.target.value);

            if (value === BODY_FONT_SIZE) {
              chain().unsetFontSize().run();
            } else {
              chain().setFontSize(`${value}pt`).run();
            }
          }}
          className={SELECT_CLASS}
        >
          {sizes.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
        <ToolbarMenu
          label="Couleur du texte"
          active={state.color !== null}
          icon={<Baseline aria-hidden className="size-5" />}
        >
          {(close) => (
            <ColorPanel
              options={TEXT_COLORS}
              value={state.color}
              clearLabel="Couleur normale"
              onChange={(value) => {
                if (value) {
                  chain().setColor(value).run();
                } else {
                  chain().unsetColor().run();
                }

                close();
              }}
            />
          )}
        </ToolbarMenu>
        <ToolbarMenu
          label="Surlignage"
          active={state.highlight !== null}
          icon={<Highlighter aria-hidden className="size-5" />}
        >
          {(close) => (
            <ColorPanel
              options={HIGHLIGHT_COLORS}
              value={state.highlight}
              clearLabel="Sans surlignage"
              onChange={(value) => {
                if (value) {
                  chain().setHighlight({ color: value }).run();
                } else {
                  chain().unsetHighlight().run();
                }

                close();
              }}
            />
          )}
        </ToolbarMenu>
        {SEPARATOR}
        <ToolbarButton
          icon={ListOrdered}
          label="Liste numérotée"
          active={state.orderedList}
          onClick={() => chain().toggleOrderedList().run()}
        />
        <ToolbarButton
          icon={ListIndentIncrease}
          label="Augmenter le retrait"
          disabled={!state.canSink}
          onClick={() => chain().sinkListItem('listItem').run()}
        />
        <ToolbarButton
          icon={ListIndentDecrease}
          label="Diminuer le retrait"
          disabled={!state.canLift}
          onClick={() => chain().liftListItem('listItem').run()}
        />
        {SEPARATOR}
        {ALIGNMENTS.map(({ value, label, icon }) => (
          <ToolbarButton
            key={value}
            icon={icon}
            label={label}
            active={state.align === value}
            onClick={() => chain().setTextAlign(value).run()}
          />
        ))}
        {SEPARATOR}
        <ToolbarButton
          icon={LinkIcon}
          label="Lien"
          active={state.link}
          onClick={() => setLinkOpen(true)}
        />
        <ToolbarButton
          icon={TextQuote}
          label="Citation"
          active={state.blockquote}
          onClick={() => chain().toggleBlockquote().run()}
        />
        <ToolbarMenu
          label="Tableau"
          active={state.table}
          icon={<Table aria-hidden className="size-5" />}
        >
          {(close) => {
            const run = (command: () => void) => () => {
              command();
              close();
            };

            return state.table ? (
              <div className="grid grid-cols-2 gap-x-1 lg:grid-cols-1">
                <PanelButton
                  label="Ligne au-dessus"
                  onClick={run(() => chain().addRowBefore().run())}
                />
                <PanelButton
                  label="Ligne en dessous"
                  onClick={run(() => chain().addRowAfter().run())}
                />
                <PanelButton
                  label="Colonne à gauche"
                  onClick={run(() => chain().addColumnBefore().run())}
                />
                <PanelButton
                  label="Colonne à droite"
                  onClick={run(() => chain().addColumnAfter().run())}
                />
                <PanelButton
                  label="Fusionner les cellules"
                  disabled={!state.canMerge}
                  onClick={run(() => chain().mergeCells().run())}
                />
                <PanelButton
                  label="Séparer la cellule"
                  disabled={!state.canSplit}
                  onClick={run(() => chain().splitCell().run())}
                />
                <PanelButton
                  label="Ligne d'en-tête"
                  onClick={run(() => chain().toggleHeaderRow().run())}
                />
                <PanelButton
                  label="Supprimer la ligne"
                  onClick={run(() => chain().deleteRow().run())}
                />
                <PanelButton
                  label="Supprimer la colonne"
                  onClick={run(() => chain().deleteColumn().run())}
                />
                <PanelButton
                  label="Supprimer le tableau"
                  destructive
                  onClick={run(() => chain().deleteTable().run())}
                />
              </div>
            ) : (
              <div>
                {[2, 3, 4].map((cols) => (
                  <PanelButton
                    key={cols}
                    label={`Tableau de ${cols} colonnes`}
                    onClick={run(() =>
                      chain()
                        .insertTable({ rows: 3, cols, withHeaderRow: true })
                        .run(),
                    )}
                  />
                ))}
              </div>
            );
          }}
        </ToolbarMenu>
        <ToolbarButton
          icon={Minus}
          label="Ligne de séparation"
          onClick={() => chain().setHorizontalRule().run()}
        />
        <ToolbarButton
          icon={SquareSplitVertical}
          label="Saut de page"
          onClick={() => chain().setPageBreak().run()}
        />
        {SEPARATOR}
        <ToolbarButton
          icon={RemoveFormatting}
          label="Effacer la mise en forme"
          onClick={() => chain().unsetAllMarks().unsetTextAlign().run()}
        />
        <ToolbarButton
          icon={Undo2}
          label="Annuler"
          disabled={!state.canUndo}
          onClick={() => chain().undo().run()}
        />
        <ToolbarButton
          icon={Redo2}
          label="Rétablir"
          disabled={!state.canRedo}
          onClick={() => chain().redo().run()}
        />
      </div>
      <LinkDialog
        editor={editor}
        open={linkOpen}
        onClose={() => setLinkOpen(false)}
      />
    </div>
  );
}
