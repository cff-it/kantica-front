import { useEffect, useState } from 'react';

import { UnsavedChangesDialog } from '@/components/common/unsaved-changes-dialog';
import { useUnsavedChangesGuard } from '@/hooks/use-unsaved-changes-guard';

import {
  useSlideEditor,
  useSlideEditorSnapshot,
} from '../hooks/use-slide-editor';

// Sortie de l'écran des diapositives pendant l'enregistrement automatique
// (KAN-125). Tant qu'un changement n'est pas enregistré, quitter l'écran (lien,
// retour arrière) attend : ce qui attendait part tout de suite, puis la
// navigation reprend d'elle-même. Si l'enregistrement échoue, « Quitter sans
// enregistrer ? » laisse choisir. Fermer ou recharger l'onglet fait demander
// confirmation par le navigateur (`useUnsavedChangesGuard`). KAN-126 : un
// changement de la liste en route (ajout, déplacement, suppression) retient
// aussi la sortie, le temps de sa réponse. KAN-127 : une image en cours
// d'envoi aussi, jusqu'à sa pose sur la diapositive.
export function SlideSavesGuard() {
  const editor = useSlideEditor();
  const { drafts, busy, uploading } = useSlideEditorSnapshot(editor);
  const { blocker } = useUnsavedChangesGuard(
    drafts.size > 0 || busy || uploading,
  );
  // Navigation dont l'enregistrement a échoué (clé de son adresse).
  const [failedLeave, setFailedLeave] = useState<string | null>(null);

  useEffect(() => {
    if (blocker.state !== 'blocked') {
      return;
    }

    let active = true;
    const { key } = blocker.location;

    editor.flush().then(
      () => {
        if (active) {
          blocker.proceed();
        }
      },
      () => {
        if (active) {
          setFailedLeave(key);
        }
      },
    );

    return () => {
      active = false;
    };
  }, [blocker, editor]);

  return (
    <UnsavedChangesDialog
      blocker={blocker}
      open={
        blocker.state === 'blocked' && blocker.location.key === failedLeave
      }
    />
  );
}
