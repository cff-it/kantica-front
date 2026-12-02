import { Plus, X } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { getMassEditPath } from '@/lib/paths';
import { cn } from '@/lib/utils';

import { useChoirSettings } from '../hooks/use-choir-settings';
import { useSundayOnlyLabels } from '../hooks/use-mass-structure';
import type { Mass } from '../types';
import { getSundayOnlyHint } from '../utils';
import { CreateMassForm } from './create-mass-form';

// Écran plein sous `lg` (maquette mobile 02-Creation-messe), fenêtre centrée de
// 560 px dès `lg` (maquette web). Enveloppe le DialogContent shadcn, qui reste
// intact dans `components/ui/`.
const CONTENT_CLASS_NAME = cn(
  'inset-0 flex h-dvh max-w-none translate-x-0 translate-y-0 flex-col gap-0',
  'rounded-none p-0 text-base ring-0 sm:max-w-none',
  'data-open:zoom-in-100 data-closed:zoom-out-100',
  'lg:inset-auto lg:top-1/2 lg:left-1/2 lg:h-auto lg:max-h-[calc(100dvh-2rem)]',
  'lg:max-w-140 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:overflow-y-auto',
  'lg:rounded-3xl lg:p-7 lg:ring-1',
  'lg:data-open:zoom-in-95 lg:data-closed:zoom-out-95',
);

// Bouton « Nouvelle messe » et fenêtre qu'il ouvre (KAN-21, tous les rôles).
// Après la création, la fenêtre se ferme et la modification de la messe s'ouvre
// (« Créer et modifier », KAN-105 ; « Créer et composer » avant).
//
// Pendant l'envoi, la fenêtre ne se ferme pas (Échap, clic à côté, « Annuler »,
// croix) : fermée, elle démonterait le formulaire, et la réponse se perdrait
// (messe créée sans toast ni modification, erreurs invisibles). Relevé par la
// revue de la PR. `busy` est posé par le formulaire dès l'envoi, avant sa
// validation (asynchrone) : un Échap juste après Entrée est donc ignoré lui
// aussi.
//
// Heure habituelle (KAN-106) : les réglages de la chorale sont lus dès l'écran
// de la liste, bouton fermé, pour que la fenêtre s'ouvre avec l'heure déjà
// connue. Le formulaire attend la fin de cette lecture (il ne lit ses valeurs
// qu'au montage) ; en échec, il s'ouvre sans heure, et le back mettra l'heure
// habituelle si le champ reste vide. La phrase sous « Messe dominicale » cite
// les éléments du dimanche de la structure, lue à l'ouverture de la fenêtre.
export function CreateMassDialog() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const settings = useChoirSettings();
  const sundayOnly = useSundayOnlyLabels({ enabled: open });

  const changeOpen = (next: boolean) => {
    if (!next && busy) {
      return;
    }

    setOpen(next);
  };

  const openEdit = (mass: Mass) => {
    setBusy(false);
    setOpen(false);
    void navigate(getMassEditPath(mass.uuid));
  };

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button className="h-11 shrink-0 gap-2 rounded-xl px-4 text-base font-semibold">
          <Plus aria-hidden className="size-4" />
          Nouvelle messe
        </Button>
      </DialogTrigger>
      <DialogContent showCloseButton={false} className={CONTENT_CLASS_NAME}>
        {settings.isPending ? (
          <div className="flex flex-1 flex-col items-center justify-center p-6 lg:py-10">
            <DialogTitle className="sr-only">Nouvelle messe</DialogTitle>
            <p role="status" className="text-muted-foreground">
              Chargement…
            </p>
          </div>
        ) : (
          <CreateMassForm
            busy={busy}
            onBusyChange={setBusy}
            onCreated={openEdit}
            usualTime={settings.data?.mass_time ?? null}
            usualTimeKnown={settings.isSuccess}
            sundayHint={getSundayOnlyHint(sundayOnly.data ?? [])}
          />
        )}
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
