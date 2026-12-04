import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';

import { ActionButton } from '@/components/common/action-button';
import { SheetDialogContent } from '@/components/common/sheet-dialog';
import { VoicePicker } from '@/components/common/voice-picker';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { isForbiddenError } from '@/lib/api-errors';
import { getValidationMessage } from '@/lib/form-errors';
import { toVoice } from '@/lib/voices';
import type { User, Voice } from '@/types';

import { useAssignMemberVoice } from '../hooks/use-assign-member-voice';
import { VoiceTypeSelect } from './voice-type-select';

type ChangeVoiceDialogProps = {
  member: User;
  fullName: string;
};

// Lien « Changer » de la ligne Pupitre et feuille « Attribuer le pupitre »
// qu'il ouvre (maquettes 03-Repertoire-et-voix/Attribution-voix) : feuille en
// bas sur mobile, fenêtre centrée dès `md`. Le pupitre et, depuis KAN-116, le
// type de voix dans ce pupitre (facultatif) : seuls ces deux champs sont
// envoyés (`PUT /members/{uuid}/voice`), une fiche incomplète se change aussi.
export function ChangeVoiceDialog({
  member,
  fullName,
}: ChangeVoiceDialogProps) {
  const currentVoice = toVoice(member.profile?.voice_group);
  const currentType = member.profile?.voice ?? null;
  const [open, setOpen] = useState(false);
  const [voice, setVoice] = useState<Voice | undefined>(currentVoice);
  const [type, setType] = useState<string | null>(currentType);
  const assignVoice = useAssignMemberVoice();

  // La feuille s'ouvre toujours sur le pupitre et le type actuels, même après
  // une annulation.
  const onOpenChange = (next: boolean) => {
    if (next) {
      setVoice(currentVoice);
      setType(currentType);
    }

    setOpen(next);
  };

  // Un type n'appartient qu'à son pupitre : changer de pupitre le retire.
  const onVoiceChange = (next: Voice) => {
    if (next !== voice) {
      setType(null);
    }

    setVoice(next);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!voice || (voice === currentVoice && type === currentType)) {
      setOpen(false);

      return;
    }

    assignVoice.mutate(
      { uuid: member.uuid, voice, type },
      {
        onSuccess: () => {
          setOpen(false);
          toast.success(
            voice === currentVoice
              ? 'Type de voix modifié.'
              : 'Pupitre modifié.',
          );
        },
        // 422 (membre sans fiche, type retiré entre-temps) : la raison du
        // back, car un nouvel essai échouerait pareil. « Réessayez » reste
        // pour le réseau et les erreurs serveur.
        onError: (error) => {
          toast.error(
            getValidationMessage(error, 'voice') ??
              (isForbiddenError(error)
                ? 'Vous n\'avez pas le droit de modifier le pupitre de ce membre.'
                : 'Impossible de modifier le pupitre. Réessayez.'),
          );
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          className="-mr-2 h-11 px-2 text-base font-semibold text-link"
        >
          Changer
          <span className="sr-only"> le pupitre de {fullName}</span>
        </Button>
      </DialogTrigger>
      <SheetDialogContent>
        <DialogHeader className="gap-2">
          <DialogTitle className="text-2xl font-semibold md:text-3xl">
            Attribuer le pupitre
          </DialogTitle>
          <DialogDescription className="text-base">
            {fullName}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="grid gap-6">
          <VoicePicker
            name="voice_group"
            layout="sheet"
            value={voice}
            onChange={onVoiceChange}
            disabled={assignVoice.isPending}
          />
          <VoiceTypeSelect
            name="type"
            voiceGroup={voice}
            value={type}
            onChange={setType}
            disabled={assignVoice.isPending}
            savedVoiceGroup={currentVoice}
            savedValue={currentType}
          />
          <DialogFooter className="gap-3 sm:items-center">
            <DialogClose asChild>
              <ActionButton
                type="button"
                variant="ghost"
                className="text-muted-foreground sm:w-auto"
              >
                Annuler
              </ActionButton>
            </DialogClose>
            <ActionButton
              type="submit"
              loading={assignVoice.isPending}
              disabled={!voice}
              className="sm:w-auto"
            >
              Enregistrer
            </ActionButton>
          </DialogFooter>
        </form>
      </SheetDialogContent>
    </Dialog>
  );
}
