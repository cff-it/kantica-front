import { ChevronLeft } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { useReturnFocus } from '@/hooks/use-return-focus';
import { isForbiddenError } from '@/lib/api-errors';
import { paths } from '@/lib/paths';
import type { Voice } from '@/types';

import { DeleteVoiceTypeDialog } from '../components/delete-voice-type-dialog';
import { VoiceGroupTypesCard } from '../components/voice-group-types-card';
import { VoiceTypeFormDialog } from '../components/voice-type-form-dialog';
import { useVoiceTypes } from '../hooks/use-voice-types';
import type { VoiceType } from '../types';

// Fenêtre « Nouveau type de voix » ou « Renommer le type de voix ». À la
// fermeture, seul `open` change : le titre reste celui du type pendant
// l'animation de sortie.
type FormState = {
  open: boolean;
  voiceGroup?: Voice;
  voiceType?: VoiceType;
};

// « Types de voix » (KAN-116, admin ; aucune maquette, décisions du cadrage du
// lot 7), ouvert depuis la liste des membres : une carte par pupitre (S, A, T,
// B) avec ses types de voix, que l'admin complète et corrige. Ces listes sont
// celles que propose la fiche d'un membre (« Type de voix »).
export function VoiceTypesPage() {
  const voiceTypes = useVoiceTypes();
  // Après une suppression, le focus va à « Ajouter un type » de la carte du
  // type supprimé (le bouton « Supprimer » a disparu avec sa ligne).
  const fallbackRef = useRef<HTMLElement | null>(null);
  const returnFocus = useReturnFocus(fallbackRef);
  const [form, setForm] = useState<FormState>({ open: false });
  // Type de la fenêtre « Supprimer », relu dans la liste à jour : un type
  // supprimé entre-temps ferme sa fenêtre.
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const groups = voiceTypes.data ?? [];
  const deletingGroup = groups.find((group) =>
    group.types.some((voiceType) => voiceType.id === deletingId),
  );
  const deleting =
    deletingGroup?.types.find((voiceType) => voiceType.id === deletingId) ??
    null;

  return (
    <>
      <header className="space-y-2 pb-6">
        <Link
          to={paths.members}
          aria-label="Retour à la liste des membres"
          className="-ml-2 inline-flex h-11 items-center gap-1 rounded-lg px-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ChevronLeft
            aria-hidden
            className="size-6 text-foreground lg:size-5 lg:text-link"
          />
          <span className="hidden lg:inline">Membres</span>
        </Link>
        <h1 className="text-4xl lg:text-5xl">Types de voix</h1>
        <p className="max-w-3xl text-lg text-muted-foreground">
          Les types de voix de chaque pupitre, proposés sur la fiche d'un
          membre. Un nom n'existe qu'une fois par pupitre.
        </p>
      </header>

      {voiceTypes.isPending ? (
        <p role="status" className="py-12 text-center text-muted-foreground">
          Chargement des types de voix…
        </p>
      ) : voiceTypes.isLoadingError ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 py-12 text-center"
        >
          <p className="text-destructive">
            {isForbiddenError(voiceTypes.error)
              ? "Vous n'avez pas le droit de voir les types de voix."
              : 'Impossible de charger les types de voix.'}
          </p>
          {isForbiddenError(voiceTypes.error) ? null : (
            <Button
              variant="outline"
              className="h-12 rounded-xl px-5 text-base font-semibold"
              onClick={() => void voiceTypes.refetch()}
            >
              Réessayer
            </Button>
          )}
        </div>
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {groups.map((group) => (
            <VoiceGroupTypesCard
              key={group.voice_group}
              group={group}
              onAdd={(opener) => {
                returnFocus.remember(opener);
                setForm({ open: true, voiceGroup: group.voice_group });
              }}
              onRename={(voiceType, opener) => {
                returnFocus.remember(opener);
                setForm({
                  open: true,
                  voiceGroup: group.voice_group,
                  voiceType,
                });
              }}
              onDelete={(voiceType, opener, fallback) => {
                returnFocus.remember(opener);
                fallbackRef.current = fallback;
                setDeletingId(voiceType.id);
              }}
            />
          ))}
        </ul>
      )}

      <VoiceTypeFormDialog
        open={form.open}
        onOpenChange={(open) => {
          if (!open) {
            setForm((current) => ({ ...current, open: false }));
          }
        }}
        voiceGroup={form.voiceGroup}
        voiceType={form.voiceType}
        onCloseAutoFocus={returnFocus.onCloseAutoFocus}
      />
      <DeleteVoiceTypeDialog
        voiceType={deleting}
        voiceGroup={deletingGroup?.voice_group}
        onClose={() => setDeletingId(null)}
        onCloseAutoFocus={returnFocus.onCloseAutoFocus}
      />
    </>
  );
}
