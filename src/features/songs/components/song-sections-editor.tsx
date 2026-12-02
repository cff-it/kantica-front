import { Plus } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { useFieldArray, useWatch } from 'react-hook-form';

import { SortableList } from '@/components/common/sortable-list';
import { Button } from '@/components/ui/button';

import { useSectionLabels } from '../hooks/use-section-labels';
import { useSongForm } from '../hooks/use-song-form';
import {
  SECTION_TYPE_LABELS,
  createEmptySection,
  getDisplayNumbers,
  getFirstLine,
  getSectionCountLabel,
  getSectionTitles,
} from '../sections';
import { SongSectionCard } from './song-section-card';

const TEXT = 'textarea';

// Hauteur minimale de 48 px : sur un écran très étroit (320 px), le libellé
// passe à la ligne au lieu de déborder du bouton (revue de la PR).
const ADD_BUTTON_CLASS =
  'h-auto min-h-12 gap-2 py-2 whitespace-normal rounded-2xl border-dashed border-primary/40 bg-transparent text-base font-semibold text-link hover:bg-secondary dark:bg-transparent dark:hover:bg-secondary';

// Liste des strophes d'un chant (maquette 03-Repertoire-et-voix, « Édition
// cantique ») : une carte par strophe dans la liste triable commune (KAN-93 :
// glisser-déposer par la poignée, flèches haut / bas, avec leur annonce et le
// retour du focus), ajout en bas de liste et suppression avec confirmation.
// Chaque carte porte le titre de sa strophe (« Couplet 2 », « Refrain 2 »,
// « Pont », KAN-97), calculé ici sur toute la liste comme le back : il suit la
// saisie des types, numéros et libellés. L'ordre affiché est
// l'ordre envoyé à l'API (voir `toSectionsPayload`). Un cantique a au moins une
// section : le refus (liste vide, côté client ou 422 du back) s'affiche sous
// l'en-tête, au-dessus des cartes. À poser dans le `FormProvider` du cantique,
// dont le schéma contient `songSectionsSchema`.
export function SongSectionsEditor() {
  const {
    control,
    formState: { errors, submitCount },
  } = useSongForm();
  // Erreur de la liste elle-même : `root` pour le schéma Zod (React Hook Form
  // range ainsi l'erreur d'un tableau), le champ `sections` pour une 422 posée
  // par `applyServerErrors`.
  const listError = errors.sections?.root?.message ?? errors.sections?.message;
  // La liste est seule en erreur : aucun champ n'a de référence que React Hook
  // Form puisse focaliser, c'est à l'éditeur de montrer le message.
  const onlyListInvalid =
    Boolean(listError) &&
    Object.keys(errors).every((field) => field === 'sections');
  const { fields, append, move, remove } = useFieldArray({
    control,
    name: 'sections',
  });
  // Strophes saisies, pour nommer chaque carte sans son rang : « Section 2 »
  // ne désignerait plus la même carte après un déplacement (revue de la PR).
  const sections = useWatch({ control, name: 'sections' });
  const titles = getSectionTitles(sections ?? []);
  const displayNumbers = getDisplayNumbers(sections ?? []);
  const { data: labelSuggestions = [] } = useSectionLabels();
  const titleId = useId();
  const labelListId = useId();
  const errorRef = useRef<HTMLParagraphElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  // Élément à focaliser une fois la liste redessinée : supprimer une carte
  // laisserait le focus sur le corps de la page. Après un déplacement, la liste
  // triable rend elle-même le focus à la flèche utilisée.
  const focusAfterRender = useRef<(() => HTMLElement | null) | null>(null);
  // Phrase lue par les lecteurs d'écran après une action sur la liste. `tick`
  // compte les annonces : deux phrases identiques de suite (« Section déplacée
  // en position 3 sur 4 » pour deux cartes différentes) ne changeraient pas le
  // texte de la zone, et la seconde ne serait pas relue.
  const [announcement, setAnnouncement] = useState({ text: '', tick: 0 });

  const announce = (text: string) =>
    setAnnouncement((previous) => ({ text, tick: previous.tick + 1 }));

  // Le focus est rendu quand la liste change (`fields`), une fois la carte
  // cible dans le DOM, et la demande n'est vidée qu'une fois l'élément trouvé :
  // un rendu intermédiaire (annonce, validation) ne la consomme pas trop tôt.
  useEffect(() => {
    const element = focusAfterRender.current?.();

    if (element) {
      focusAfterRender.current = null;
      element.focus();
    }
  }, [fields]);

  // Un refus de la liste (aucune section, 422 du back) n'a aucun champ à
  // focaliser : sans cela, « Enregistrer » semble ne rien faire quand le message
  // est hors écran (longue liste, mobile). Le focus ne bouge que si la liste est
  // seule en erreur, sinon React Hook Form a déjà focalisé le premier champ
  // fautif. `submitCount` relance l'effet à chaque essai refusé, même quand le
  // message ne change pas.
  useEffect(() => {
    if (onlyListInvalid) {
      errorRef.current?.focus();
    }
  }, [onlyListInvalid, listError, submitCount]);

  // Premier élément trouvé dans la carte, selon l'ordre des sélecteurs.
  const findInCard = (fieldKey: string, selectors: string[]) => {
    const card = listRef.current?.querySelector(
      `[data-section-key="${CSS.escape(fieldKey)}"]`,
    );

    for (const selector of selectors) {
      const element = card?.querySelector<HTMLElement>(selector);

      if (element) {
        return element;
      }
    }

    return null;
  };

  // Ajout : React Hook Form donne le focus au texte de la nouvelle section.
  const addSection = (type: 'couplet' | 'refrain') => {
    append(createEmptySection(type));
    announce(
      `${SECTION_TYPE_LABELS[type]} ajouté en position ${fields.length + 1}.`,
    );
  };

  // Le focus passe au texte de la section voisine, ou à « + Couplet » quand
  // la liste devient vide.
  const removeSection = (index: number) => {
    const neighbor = fields[index + 1] ?? fields[index - 1];

    focusAfterRender.current = neighbor
      ? () => findInCard(neighbor.id, [TEXT])
      : () => addButtonRef.current;
    remove(index);
    announce(
      `Strophe « ${titles[index]} » supprimée. ${getSectionCountLabel(fields.length - 1)}.`,
    );
  };

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2
          id={titleId}
          className="text-3xl lg:font-sans lg:text-xs lg:font-bold lg:tracking-wider lg:text-muted-foreground lg:uppercase"
        >
          Paroles
        </h2>
        <p className="text-base text-muted-foreground lg:text-sm">
          {getSectionCountLabel(fields.length)}
        </p>
      </div>
      {listError ? (
        <p
          ref={errorRef}
          // Focalisé quand la liste est seule en erreur : le lecteur d'écran
          // le lit au focus, `role="alert"` l'annoncerait une seconde fois.
          role={onlyListInvalid ? undefined : 'alert'}
          tabIndex={-1}
          className="text-sm text-destructive"
        >
          {listError}
        </p>
      ) : null}
      {fields.length > 0 ? (
        <div ref={listRef}>
          <SortableList
            items={fields}
            getId={(field) => field.id}
            getLabel={(field, index) =>
              titles[index] ?? SECTION_TYPE_LABELS[field.type]
            }
            onMove={move}
            aria-labelledby={titleId}
            className="flex flex-col gap-3.5"
            itemClassName={() => 'rounded-2xl border bg-card p-3.5 lg:p-4'}
            previewClassName="rounded-2xl"
            // Copie qui suit le pointeur : le titre et le premier vers, sans
            // les champs (elle est posée hors du formulaire).
            renderPreview={(field) => {
              const index = fields.findIndex(({ id }) => id === field.id);

              return (
                <span className="flex min-w-0 flex-col gap-1 px-5 py-4">
                  <span className="font-heading text-xl font-semibold lining-nums">
                    {titles[index] ?? SECTION_TYPE_LABELS[field.type]}
                  </span>
                  <span className="truncate text-muted-foreground">
                    {getFirstLine(sections?.[index]?.text ?? '')}
                  </span>
                </span>
              );
            }}
            renderItem={(field, { index, handle, arrows }) => (
              <SongSectionCard
                fieldKey={field.id}
                index={index}
                title={titles[index] ?? SECTION_TYPE_LABELS[field.type]}
                displayNumber={displayNumbers[index] ?? null}
                labelListId={labelListId}
                handle={handle}
                arrows={arrows}
                onRemove={removeSection}
              />
            )}
          />
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed p-6 text-center text-base text-muted-foreground">
          Aucune strophe. Ajoutez un couplet ou un refrain.
        </p>
      )}
      {/* Libellés déjà utilisés, proposés par le champ « Libellé » de chaque
          strophe « autre » (une seule liste pour toutes les cartes). */}
      <datalist id={labelListId}>
        {labelSuggestions.map((label) => (
          <option key={label} value={label} />
        ))}
      </datalist>
      <div className="grid grid-cols-2 gap-3">
        <Button
          ref={addButtonRef}
          type="button"
          variant="outline"
          onClick={() => addSection('couplet')}
          className={ADD_BUTTON_CLASS}
        >
          <Plus aria-hidden className="size-5" />
          Ajouter un couplet
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => addSection('refrain')}
          className={ADD_BUTTON_CLASS}
        >
          <Plus aria-hidden className="size-5" />
          Ajouter un refrain
        </Button>
      </div>
      <p role="status" className="sr-only">
        {announcement.text}
        {/* Espace insécable une annonce sur deux : le texte change même quand
            la phrase est la même, la zone est relue. */}
        {announcement.tick % 2 === 0 ? '' : ' '}
      </p>
    </section>
  );
}
