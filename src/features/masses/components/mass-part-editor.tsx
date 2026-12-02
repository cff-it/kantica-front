import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { FormField } from '@/components/common/form-field';
import { FormTextarea } from '@/components/common/form-textarea';
import { Button } from '@/components/ui/button';

import {
  getCompositionErrorMessage,
  getPartEditorValues,
  isPartDraftChanged,
} from '../composition';
import { useMassPartDrafts } from '../hooks/use-mass-part-drafts';
import { useUpdateMassPart } from '../hooks/use-mass-parts';
import type { MassPart, UpdateMassPartInput } from '../types';

type MassPartEditorProps = {
  massUuid: string;
  part: MassPart;
};

// Libellé et texte d'un élément de la messe (KAN-107) : le libellé de tout
// élément, et le texte d'un élément qui en porte (prière, annonce, lecture… ;
// un chant récité comme le Credo). « Enregistrer » n'envoie que ce qui a
// changé ; un texte vidé (ou fait de seuls espaces et retours à la ligne) est
// retiré. Libellé et texte sont comparés et envoyés sans les blancs autour,
// comme le back les range (revue de la PR). À monter avec une clé qui change
// avec les valeurs enregistrées (`MassPartDetails`) : les champs repartent de
// la réponse du back, sauf une saisie non enregistrée qui en diffère encore.
// Celle-ci est gardée hors de l'éditeur (`useMassPartDrafts`) : changer
// d'élément, replier la carte ou passer à l'aperçu ne la perd pas, et quitter
// l'écran demande confirmation (revue de la PR).
export function MassPartEditor({ massUuid, part }: MassPartEditorProps) {
  const update = useUpdateMassPart(massUuid);
  const drafts = useMassPartDrafts();
  const [label, setLabel] = useState(
    () => getPartEditorValues(part, drafts.get(part.id)).label,
  );
  const [text, setText] = useState(
    () => getPartEditorValues(part, drafts.get(part.id)).text,
  );
  const trimmedText = text.trim();
  const labelChanged = label.trim() !== part.label;
  const textChanged = part.allows_text && trimmedText !== (part.text ?? '');
  const labelError = label.trim() === '' ? 'Le libellé est obligatoire.' : undefined;
  // Un libellé vide est signalé sous son champ : le bouton reste grisé (revue
  // de la PR). Pendant un envoi, les champs sont en lecture seule : la réponse
  // remonte l'éditeur et effacerait une saisie faite entre-temps.
  const canSave = (labelChanged || textChanged) && !labelError;
  const changed = isPartDraftChanged(part, { label, text });

  // La saisie qui diffère de ce qui est enregistré est gardée ; enregistrée ou
  // revenue à l'identique, elle est oubliée. Relancé à chaque nouvelle version
  // de l'élément : un éditeur qui n'a pas été remonté (valeurs enregistrées
  // inchangées) garde sa saisie même si elle a été oubliée entre-temps
  // (récupération des lectures, KAN-109).
  useEffect(() => {
    drafts.set(part.id, changed ? { label, text } : null);
  }, [drafts, part, changed, label, text]);

  const save = () => {
    if (labelError || update.isPending) {
      return;
    }

    const input: UpdateMassPartInput = {};

    if (labelChanged) {
      input.label = label.trim();
    }

    if (textChanged) {
      input.text = trimmedText === '' ? null : trimmedText;
    }

    update.mutate(
      { partId: part.id, input },
      {
        onSuccess: () => toast.success('Élément enregistré.'),
        onError: (error) =>
          toast.error(
            getCompositionErrorMessage(
              error,
              'label',
              "Impossible d'enregistrer l'élément. Réessayez.",
            ),
          ),
      },
    );
  };

  return (
    <div className="space-y-4">
      <FormField
        label="Libellé"
        value={label}
        maxLength={100}
        error={labelError}
        readOnly={update.isPending}
        onChange={(event) => setLabel(event.target.value)}
      />
      {part.allows_text ? (
        <FormTextarea
          label="Texte"
          optional
          value={text}
          rows={6}
          maxLength={20000}
          readOnly={update.isPending}
          hint={
            <p className="text-sm text-muted-foreground">
              Prière, annonce, lecture… tel qu'il sera lu.
            </p>
          }
          onChange={(event) => setText(event.target.value)}
        />
      ) : null}
      <Button
        type="button"
        variant="outline"
        aria-disabled={!canSave || update.isPending || undefined}
        onClick={() => {
          if (canSave) {
            save();
          }
        }}
        className="h-11 rounded-xl px-5 text-base font-semibold text-link aria-disabled:opacity-60"
      >
        {update.isPending ? 'Enregistrement…' : "Enregistrer l'élément"}
      </Button>
    </div>
  );
}
