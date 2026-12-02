import { Plus, X } from 'lucide-react';
import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { useController } from 'react-hook-form';

import { FieldLabel } from '@/components/common/field-label';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import { useSongForm } from '../hooks/use-song-form';
import { ALIAS_MAX_LENGTH, ALIASES_MAX } from '../schemas';
import { getAliasKey } from '../utils';

// Champ « Noms usuels » du formulaire d'un chant (KAN-98) : les noms sous
// lesquels la chorale connaît aussi le chant (« Cantique de Noël » pour
// « Minuit, chrétiens »). Saisie à étiquettes : Entrée (ou « Ajouter ») ajoute
// le nom tapé, la croix d'une étiquette le retire. Un nom vide, déjà dans la
// liste (sans tenir compte de la casse ni des accents, comme le back) ou au-delà
// de dix n'est pas ajouté : un message dit pourquoi, sous le champ. Ni le champ
// ni « Ajouter » ne sont désactivés à dix : désactivés, ils perdraient le focus
// au dixième ajout (revue de la PR) ; l'ajout est refusé avec la raison. Entrée
// n'envoie jamais le formulaire du chant depuis ce champ ; un nom tapé est
// aussi ajouté quand le champ perd le focus.
export function SongAliasesField() {
  const { control } = useSongForm();
  const { field, fieldState } = useController({ control, name: 'aliases' });
  const inputId = useId();
  const hintId = `${inputId}-hint`;
  const messageId = `${inputId}-message`;
  const errorId = `${inputId}-error`;
  // Refus de la liste elle-même : schéma (plus de dix) ou 422 du back sur
  // `aliases`, posée par `applyServerErrors` (revue de la PR). Les refus d'un
  // nom précis (`aliases.0`) partent en notification.
  const listError = fieldState.error?.message ?? fieldState.error?.root?.message;
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState('');
  const [message, setMessage] = useState('');
  const aliases = field.value;
  const full = aliases.length >= ALIASES_MAX;

  const add = () => {
    const alias = draft.trim();

    if (alias === '') {
      setMessage('');

      return;
    }

    if (full) {
      setMessage(
        `${ALIASES_MAX} noms usuels au plus : retirez-en un pour en ajouter un autre.`,
      );

      return;
    }

    if (aliases.some((taken) => getAliasKey(taken) === getAliasKey(alias))) {
      setMessage(`« ${alias} » est déjà dans la liste.`);

      return;
    }

    field.onChange([...aliases, alias]);
    setDraft('');
    setMessage('');
  };

  const remove = (index: number) => {
    field.onChange(aliases.filter((_, aliasIndex) => aliasIndex !== index));
    setMessage('');
    // Le bouton retiré disparaît : le focus revient au champ de saisie.
    inputRef.current?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      add();
    }
  };

  return (
    <div className="space-y-2">
      <FieldLabel htmlFor={inputId} optional>
        Noms usuels
      </FieldLabel>
      {aliases.length > 0 ? (
        <ul aria-label="Noms usuels du chant" className="flex flex-wrap gap-2">
          {aliases.map((alias, index) => (
            <li
              key={alias}
              className="inline-flex min-h-11 max-w-full items-center gap-1 rounded-full border bg-secondary py-1 pr-1 pl-4 text-base font-semibold"
            >
              <span className="min-w-0 wrap-anywhere">{alias}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Retirer « ${alias} »`}
                onClick={() => remove(index)}
                className="size-9 shrink-0 rounded-full text-muted-foreground hover:text-foreground"
              >
                <X aria-hidden className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="flex gap-2">
        <Input
          ref={(node) => {
            inputRef.current = node;
            // Référence du champ `aliases` : un refus y amène le focus.
            field.ref(node);
          }}
          id={inputId}
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            setMessage('');
          }}
          onKeyDown={onKeyDown}
          // Un nom tapé sans Entrée n'est pas perdu : il est ajouté quand le
          // champ perd le focus, par exemple sur « Enregistrer le chant ».
          onBlur={() => {
            if (draft.trim() !== '') {
              add();
            }

            field.onBlur();
          }}
          maxLength={ALIAS_MAX_LENGTH}
          autoComplete="off"
          placeholder={full ? undefined : 'Un autre nom du chant'}
          aria-invalid={listError ? true : undefined}
          aria-describedby={[
            hintId,
            message ? messageId : null,
            listError ? errorId : null,
          ]
            .filter(Boolean)
            .join(' ')}
          className="h-12 min-w-0 flex-1 rounded-xl px-4 text-base md:text-base"
        />
        <Button
          type="button"
          variant="outline"
          onClick={add}
          className="h-12 shrink-0 gap-2 rounded-xl px-4 text-base font-semibold"
        >
          <Plus aria-hidden className="size-5" />
          Ajouter
        </Button>
      </div>
      <p id={hintId} className="text-sm text-muted-foreground">
        {full
          ? `${ALIASES_MAX} noms usuels au plus : retirez-en un pour en ajouter un autre.`
          : 'Touchez « Ajouter » (ou Entrée au clavier) : la recherche du répertoire trouvera le chant sous ce nom.'}
      </p>
      {message ? (
        <p id={messageId} role="alert" className="text-sm text-destructive">
          {message}
        </p>
      ) : null}
      {listError ? (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {listError}
        </p>
      ) : null}
    </div>
  );
}
