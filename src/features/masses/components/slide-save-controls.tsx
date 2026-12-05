import {
  Cloud,
  CloudAlert,
  CloudCheck,
  LoaderCircle,
  Redo2,
  Undo2,
  type LucideIcon,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import {
  useSlideEditor,
  useSlideEditorSnapshot,
} from '../hooks/use-slide-editor';
import type { SlideSaveStatus } from '../slide-editor-store';

type SlideSaveControlsProps = {
  onUndo: () => void;
  onRedo: () => void;
};

const STATUSES: Record<
  SlideSaveStatus,
  { label: string; icon: LucideIcon; className?: string }
> = {
  idle: { label: 'Enregistrement automatique', icon: Cloud },
  saving: { label: 'Enregistrement…', icon: LoaderCircle, className: 'animate-spin' },
  saved: { label: 'Enregistré', icon: CloudCheck },
  failed: { label: 'Non enregistré', icon: CloudAlert },
};

// Raccourcis de l'historique, écrits comme sur le clavier du poste.
const isApple =
  typeof navigator !== 'undefined' &&
  /Mac|iPhone|iPad/.test(navigator.userAgent);
const UNDO_SHORTCUT = isApple ? '⌘Z' : 'Ctrl+Z';
const REDO_SHORTCUT = isApple ? '⇧⌘Z' : 'Ctrl+Y';

// En-tête de l'éditeur des diapositives (KAN-125, grand écran) : état de
// l'enregistrement automatique (« Réessayer » après un échec), « Annuler » et
// « Rétablir ». Un bouton sans rien à faire reste à sa place, `aria-disabled`,
// sans perdre le focus.
export function SlideSaveControls({ onUndo, onRedo }: SlideSaveControlsProps) {
  const editor = useSlideEditor();
  const { status, canUndo, canRedo } = useSlideEditorSnapshot(editor);
  const { label, icon: Icon, className } = STATUSES[status];

  return (
    <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-2">
      <p
        className={cn(
          'flex items-center gap-2 text-base',
          status === 'failed'
            ? 'font-semibold text-destructive'
            : 'text-muted-foreground',
        )}
      >
        <Icon aria-hidden className={cn('size-5', className)} />
        {label}
      </p>
      {status === 'failed' ? (
        <Button
          type="button"
          variant="outline"
          onClick={editor.retry}
          className="h-11 rounded-lg px-3 text-base font-semibold"
        >
          Réessayer
        </Button>
      ) : null}
      <div className="flex gap-1">
        <Button
          type="button"
          variant="ghost"
          aria-disabled={!canUndo || undefined}
          aria-keyshortcuts="Control+Z Meta+Z"
          title={`Annuler (${UNDO_SHORTCUT})`}
          onClick={() => {
            if (canUndo) {
              onUndo();
            }
          }}
          className="h-11 gap-2 rounded-lg px-3 text-base font-semibold aria-disabled:opacity-50"
        >
          <Undo2 aria-hidden className="size-5" />
          Annuler
        </Button>
        <Button
          type="button"
          variant="ghost"
          aria-disabled={!canRedo || undefined}
          aria-keyshortcuts="Control+Shift+Z Meta+Shift+Z Control+Y"
          title={`Rétablir (${REDO_SHORTCUT})`}
          onClick={() => {
            if (canRedo) {
              onRedo();
            }
          }}
          className="h-11 gap-2 rounded-lg px-3 text-base font-semibold aria-disabled:opacity-50"
        >
          <Redo2 aria-hidden className="size-5" />
          Rétablir
        </Button>
      </div>
    </div>
  );
}
