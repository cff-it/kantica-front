import { Link2, Plus, X } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';
import { useFieldArray, useWatch } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import { useSongForm } from '../hooks/use-song-form';
import { getLinkType } from '../links';
import { LINKS_MAX } from '../schemas';
import { YoutubeIcon } from './youtube-icon';

// Bloc « Liens » du formulaire d'un chant (KAN-100) : une adresse https par
// ligne (un enregistrement YouTube, une page de partitions…), 10 au plus. Le
// type (YouTube ou autre) est déduit de l'adresse, ici pour l'icône et par le
// back à l'enregistrement. Les liens partent avec le chant (PUT complet).
// Retirer un lien donne le focus au lien qui prend sa place (ou au précédent),
// sinon à « Ajouter un lien » : la croix disparaît avec sa ligne.
export function SongLinksField() {
  const {
    control,
    register,
    formState: { errors },
  } = useSongForm();
  const { fields, append, remove } = useFieldArray({ control, name: 'links' });
  const links = useWatch({ control, name: 'links' });
  const baseId = useId();
  const listError = errors.links?.message ?? errors.links?.root?.message;
  const listRef = useRef<HTMLUListElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  // Rang du lien retiré, en attendant que la liste soit rendue sans lui.
  const focusRequest = useRef<number | null>(null);

  useEffect(() => {
    const request = focusRequest.current;

    if (request === null) {
      return;
    }

    focusRequest.current = null;
    const inputs = listRef.current?.querySelectorAll('input') ?? [];
    (inputs[Math.min(request, inputs.length - 1)] ?? addRef.current)?.focus();
  }, [fields]);

  return (
    <fieldset className="min-w-0 space-y-3">
      <legend className="mb-2 text-base font-semibold">
        Liens
        <span className="font-normal text-muted-foreground"> (facultatif)</span>
      </legend>
      {fields.length > 0 ? (
        <ul ref={listRef} className="space-y-2">
          {fields.map((field, index) => {
            const inputId = `${baseId}-${field.id}`;
            const errorId = `${inputId}-error`;
            const error = errors.links?.[index]?.url?.message;
            const isYoutube = getLinkType(links?.[index]?.url ?? '') === 'youtube';

            return (
              <li key={field.id}>
                <div className="flex items-center gap-2">
                  {isYoutube ? (
                    <YoutubeIcon className="size-5 shrink-0 text-muted-foreground" />
                  ) : (
                    <Link2 aria-hidden className="size-5 shrink-0 text-muted-foreground" />
                  )}
                  <label htmlFor={inputId} className="sr-only">
                    {`Adresse du lien ${index + 1}`}
                  </label>
                  <Input
                    id={inputId}
                    type="url"
                    inputMode="url"
                    autoComplete="off"
                    placeholder="https://www.youtube.com/watch?v=…"
                    maxLength={2000}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? errorId : undefined}
                    className="h-12 min-w-0 flex-1 rounded-xl px-4 text-base md:text-base"
                    {...register(`links.${index}.url`)}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Retirer le lien ${index + 1}`}
                    onClick={() => {
                      focusRequest.current = index;
                      remove(index);
                    }}
                    className="size-11 shrink-0 rounded-xl text-muted-foreground hover:text-destructive"
                  >
                    <X aria-hidden className="size-5" />
                  </Button>
                </div>
                {error ? (
                  <p id={errorId} role="alert" className="mt-1 text-sm text-destructive">
                    {error}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
      {listError ? (
        <p role="alert" className="text-sm text-destructive">
          {listError}
        </p>
      ) : null}
      {fields.length < LINKS_MAX ? (
        <Button
          ref={addRef}
          type="button"
          variant="outline"
          className="h-11 gap-2 rounded-full border-dashed px-4 text-base font-semibold text-link hover:text-link"
          onClick={() => append({ url: '' })}
        >
          <Plus aria-hidden className="size-5" />
          Ajouter un lien
        </Button>
      ) : (
        <p className="text-sm text-muted-foreground">
          {`${LINKS_MAX} liens au plus : retirez-en un pour en ajouter un autre.`}
        </p>
      )}
    </fieldset>
  );
}
