import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useRef } from 'react';

import { VoiceDot } from '@/components/common/voice-badge';
import { Button } from '@/components/ui/button';
import { findVoice } from '@/lib/voices';

import type { VoiceGroupTypes, VoiceType } from '../types';
import { getMembersCountLabel } from '../utils';

// Chaque bouton passe l'élément cliqué : la page lui rend le focus à la
// fermeture de sa fenêtre (`useReturnFocus`). La suppression passe aussi
// « Ajouter un type » de la carte, qui reçoit le focus une fois le type parti.
type VoiceGroupTypesCardProps = {
  group: VoiceGroupTypes;
  onAdd: (opener: HTMLElement) => void;
  onRename: (voiceType: VoiceType, opener: HTMLElement) => void;
  onDelete: (
    voiceType: VoiceType,
    opener: HTMLElement,
    fallback: HTMLElement | null,
  ) => void;
};

// « Aucun type », « 1 type », « 3 types ».
function getTypesCountLabel(count: number): string {
  if (count === 0) {
    return 'Aucun type';
  }

  return count === 1 ? '1 type' : `${count} types`;
}

// Un pupitre de l'écran « Types de voix » (KAN-116) : ses types dans l'ordre de
// la liste proposée sur la fiche, le nombre de membres de chacun, « Renommer »,
// « Supprimer » et « Ajouter un type ». Sous `sm`, les boutons d'une ligne ne
// montrent que leur icône (leur nom reste lu par les lecteurs d'écran).
export function VoiceGroupTypesCard({
  group,
  onAdd,
  onRename,
  onDelete,
}: VoiceGroupTypesCardProps) {
  const addRef = useRef<HTMLButtonElement>(null);
  const voiceLabel = findVoice(group.voice_group)?.label ?? group.voice_group;

  return (
    <li className="flex flex-col gap-3 rounded-2xl border bg-card p-4 lg:p-5">
      <div className="flex items-center gap-3">
        <VoiceDot voice={group.voice_group} />
        <div className="min-w-0">
          <h2 className="text-2xl">{voiceLabel}</h2>
          <p className="text-muted-foreground">
            {getTypesCountLabel(group.types.length)}
          </p>
        </div>
      </div>
      {group.types.length > 0 ? (
        <ul className="divide-y border-y">
          {group.types.map((voiceType) => (
            <li
              key={voiceType.id}
              className="flex min-h-14 items-center justify-between gap-2 py-2"
            >
              <div className="min-w-0">
                <p className="font-semibold wrap-anywhere">{voiceType.name}</p>
                <p className="text-muted-foreground">
                  {getMembersCountLabel(voiceType.members_count)}
                </p>
              </div>
              <div className="flex shrink-0 gap-1">
                <Button
                  variant="ghost"
                  className="h-11 min-w-11 gap-2 rounded-xl px-3 text-base font-semibold text-link hover:text-link"
                  onClick={(event) => onRename(voiceType, event.currentTarget)}
                >
                  <Pencil aria-hidden className="size-5" />
                  <span className="sr-only sm:not-sr-only">Renommer</span>
                  <span className="sr-only">{` « ${voiceType.name} »`}</span>
                </Button>
                <Button
                  variant="ghost"
                  className="h-11 min-w-11 gap-2 rounded-xl px-3 text-base font-semibold text-muted-foreground hover:text-destructive"
                  onClick={(event) =>
                    onDelete(voiceType, event.currentTarget, addRef.current)
                  }
                >
                  <Trash2 aria-hidden className="size-5" />
                  <span className="sr-only sm:not-sr-only">Supprimer</span>
                  <span className="sr-only">{` « ${voiceType.name} »`}</span>
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground">
          Aucun type pour ce pupitre : la fiche ne proposera que « Non
          précisé ».
        </p>
      )}
      <Button
        ref={addRef}
        variant="outline"
        className="mt-auto h-11 gap-2 self-start rounded-xl px-4 text-base font-semibold text-link hover:text-link"
        onClick={(event) => onAdd(event.currentTarget)}
      >
        <Plus aria-hidden className="size-5" />
        Ajouter un type
        <span className="sr-only">{` au pupitre ${voiceLabel}`}</span>
      </Button>
    </li>
  );
}
