import { X } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';

import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog';
import { getMassEditPath } from '@/lib/paths';
import { cn } from '@/lib/utils';

import type { Mass } from '../types';
import { DuplicateMassForm } from './duplicate-mass-form';

// Feuille collée en bas sous `lg` (maquette mobile 05-Duplication-messe), avec
// sa poignée ; fenêtre centrée de 560 px dès `lg`, comme « Nouvelle messe »
// (maquette web). Enveloppe le DialogContent shadcn, intact dans
// `components/ui/`.
const CONTENT_CLASS_NAME = cn(
  'top-auto bottom-0 left-0 max-h-[calc(100dvh-1rem)] max-w-none translate-x-0 translate-y-0 gap-0 overflow-y-auto',
  'rounded-t-3xl rounded-b-none px-5 pt-3 pb-[max(2rem,env(safe-area-inset-bottom))] text-base ring-0 sm:max-w-none',
  'data-open:slide-in-from-bottom-full data-open:zoom-in-100',
  'data-closed:slide-out-to-bottom-full data-closed:zoom-out-100',
  'lg:top-1/2 lg:bottom-auto lg:left-1/2 lg:max-h-[calc(100dvh-2rem)] lg:max-w-140',
  'lg:-translate-x-1/2 lg:-translate-y-1/2 lg:rounded-3xl lg:p-7 lg:ring-1',
  'lg:data-open:slide-in-from-bottom-0 lg:data-open:zoom-in-95',
  'lg:data-closed:slide-out-to-bottom-0 lg:data-closed:zoom-out-95',
);

type DuplicateMassDialogProps = {
  // Messe à dupliquer ; gardée quand la fenêtre se ferme, pour que son contenu
  // reste visible pendant l'animation de fermeture.
  source: Mass | null;
  open: boolean;
  onClose: () => void;
};

// Fenêtre « Dupliquer la messe » (KAN-24), ouverte par l'icône de duplication
// d'une messe de la liste. Après la duplication, elle se ferme et la
// modification de la copie s'ouvre (KAN-105). Pendant l'envoi, elle ne se ferme pas
// (Échap, clic à côté, « Annuler », croix), comme « Nouvelle messe ».
export function DuplicateMassDialog({
  source,
  open,
  onClose,
}: DuplicateMassDialogProps) {
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const changeOpen = (next: boolean) => {
    if (!next && !busy) {
      onClose();
    }
  };

  const openEdit = (copy: Mass) => {
    setBusy(false);
    onClose();
    void navigate(getMassEditPath(copy.uuid));
  };

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent showCloseButton={false} className={CONTENT_CLASS_NAME}>
        <div
          aria-hidden
          className="mx-auto mb-4 h-1.5 w-10 shrink-0 rounded-full bg-border lg:hidden"
        />
        {source ? (
          <DuplicateMassForm
            source={source}
            busy={busy}
            onBusyChange={setBusy}
            onDuplicated={openEdit}
            onSourceGone={onClose}
          />
        ) : null}
        <DialogClose asChild>
          <Button
            variant="ghost"
            size="icon"
            disabled={busy}
            className="absolute top-6 right-6 hidden size-11 rounded-full lg:inline-flex"
          >
            <X aria-hidden className="size-5" />
            <span className="sr-only">Fermer</span>
          </Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
