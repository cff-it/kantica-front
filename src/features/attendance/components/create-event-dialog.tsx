import { Plus } from 'lucide-react';
import { useState } from 'react';

import { SheetDialogContent } from '@/components/common/sheet-dialog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

import { CreateEventForm } from './create-event-form';

// Bouton « Nouvel événement » et feuille qu'il ouvre (maquettes
// 04-Presence-et-classements/{mobile,web}/06 et 05-Creation-evenement) : feuille
// en bas sur mobile, fenêtre centrée dès `md`, plus large que les autres
// feuilles pour tenir les quatre types sur une ligne. Le formulaire n'est monté
// que feuille ouverte.
export function CreateEventDialog() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="h-12 gap-2 rounded-xl px-5 text-base font-semibold">
          <Plus aria-hidden className="size-5" />
          Nouvel événement
        </Button>
      </DialogTrigger>
      <SheetDialogContent className="max-h-[92dvh] overflow-y-auto md:max-w-2xl">
        <DialogHeader className="gap-2">
          <DialogTitle className="text-2xl font-semibold md:text-3xl">
            Nouvel événement
          </DialogTitle>
          <DialogDescription className="sr-only">
            Choisissez le type, l'intitulé, la date et l'heure de l'événement.
          </DialogDescription>
        </DialogHeader>
        <CreateEventForm onCreated={() => setOpen(false)} />
      </SheetDialogContent>
    </Dialog>
  );
}
