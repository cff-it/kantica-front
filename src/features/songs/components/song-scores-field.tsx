import { Trash2, Upload } from 'lucide-react';
import { useId, useRef, useState } from 'react';

import { ActionButton } from '@/components/common/action-button';
import { SheetDialogContent } from '@/components/common/sheet-dialog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

import {
  useDeleteSongScore,
  useUpdateSongScore,
  useUploadSongScore,
} from '../hooks/use-song-score-mutations';
import {
  SCORE_ACCEPT,
  getFileSizeLabel,
  getScoreFileRefusal,
  isSafeScoreUrl,
} from '../links';
import type { SongScore } from '../types';
import { ScoreIcon } from './score-icon';

type SongScoresFieldProps = {
  // Chant enregistré ; absent (nouveau chant), les partitions s'ajoutent après
  // son premier enregistrement.
  songId?: number;
  // Partitions du chant, lues dans son cache (toutes : qui peut déposer des
  // partitions voit les masquées). Chaque envoi, masquage ou retrait recharge
  // le chant : la liste et ses adresses signées suivent, sans copie locale
  // (revue de la PR).
  scores: SongScore[];
  // Écran « Partitions du chant » (KAN-114) : titre de niveau 2, sans
  // « (facultatif) » ni « Enregistrer le chant », qui ne valent que dans le
  // formulaire.
  standalone?: boolean;
};

// Bloc « Partitions » du formulaire d'un chant et de « Partitions du chant »
// (KAN-100 ; droit « déposer des partitions », KAN-114) : chaque partition
// s'ouvre dans un nouvel onglet, se masque (seuls la voient alors les comptes
// qui ont ce droit) ou se retire (avec confirmation). « Ajouter une
// partition » envoie aussitôt un PDF, un JPEG ou un PNG de 10 Mo au plus, avec
// sa progression : les partitions ne partent pas avec « Enregistrer le
// chant », elles ont leurs propres routes. Un nouveau chant doit d'abord être enregistré. Pendant un
// envoi, les commandes sont `aria-disabled` et non `disabled` : désactivées,
// elles perdraient le focus du clavier ; après un retrait, le focus passe à
// « Ajouter une partition » (le bouton qui l'a demandé n'existe plus). Les
// notifications sont posées par les hooks (`use-song-score-mutations.ts`) :
// elles s'affichent même si le formulaire est quitté pendant un envoi.
export function SongScoresField({
  songId,
  scores,
  standalone = false,
}: SongScoresFieldProps) {
  const titleId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  // Vrai entre un retrait réussi et la fermeture de sa confirmation.
  const removedRef = useRef(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [refusal, setRefusal] = useState('');
  const [removing, setRemoving] = useState<SongScore | null>(null);
  const upload = useUploadSongScore();
  const update = useUpdateSongScore();
  const remove = useDeleteSongScore();

  const send = (file: File) => {
    // Un envoi à la fois : un second laisserait la barre de progression
    // disparaître à la fin du premier (revue de la PR).
    if (songId === undefined || upload.isPending) {
      return;
    }

    const refused = getScoreFileRefusal(file);
    setRefusal(refused ?? '');

    if (refused) {
      return;
    }

    setProgress(0);
    upload.mutate(
      { songId, file, onProgress: setProgress },
      { onSettled: () => setProgress(null) },
    );
  };

  const toggleMask = (score: SongScore) => {
    if (songId === undefined) {
      return;
    }

    update.mutate({ songId, scoreId: score.id, isMasked: !score.is_masked });
  };

  const confirmRemove = () => {
    if (songId === undefined || !removing) {
      return;
    }

    remove.mutate(
      { songId, scoreId: removing.id },
      {
        // Appelé une fois le chant rechargé (le hook attend son rechargement) :
        // la partition a déjà quitté la liste.
        onSuccess: () => {
          removedRef.current = true;
          setRemoving(null);
        },
        onError: () => setRemoving(null),
      },
    );
  };

  return (
    <section aria-labelledby={titleId} className="space-y-3">
      {standalone ? (
        <h2 id={titleId} className="font-sans text-lg font-semibold">
          Partitions
        </h2>
      ) : (
        <h3 id={titleId} className="font-sans text-base font-semibold">
          Partitions
          <span className="font-normal text-muted-foreground">
            {' (facultatif)'}
          </span>
        </h3>
      )}

      {songId === undefined ? (
        <p className="text-muted-foreground">
          Les partitions s'ajoutent une fois le chant enregistré.
        </p>
      ) : (
        <>
          {scores.length > 0 ? (
            <ul className="space-y-2">
              {scores.map((score) => (
                // Deux rangées (revue de la PR) : le nom et sa taille, puis
                // « Masquer » et « Retirer », sous le nom ; sur une seule
                // rangée, la colonne étroite du formulaire écrasait le nom.
                <li
                  key={score.id}
                  className={cn(
                    'rounded-xl border px-3 pt-2 pb-1',
                    score.is_masked && 'bg-muted/50',
                  )}
                >
                  <div className="flex items-start gap-3">
                    <ScoreIcon mime={score.mime} className="mt-0.5 text-muted-foreground" />
                    <span className="min-w-0 flex-1">
                      {/* Adresse sûre seulement (`links.ts`) : sinon, le nom
                          sans lien. */}
                      {isSafeScoreUrl(score.url) ? (
                        <a
                          href={score.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block font-semibold wrap-anywhere text-link underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                        >
                          {score.name}
                          <span className="sr-only"> (s'ouvre dans un nouvel onglet)</span>
                        </a>
                      ) : (
                        <span className="block font-semibold wrap-anywhere">
                          {score.name}
                        </span>
                      )}
                      <span className="block text-muted-foreground">
                        {getFileSizeLabel(score.size)}
                        {score.is_masked
                          ? ' · Masquée : visible par qui dépose les partitions'
                          : ''}
                      </span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 pl-8">
                    <label className="flex min-h-11 cursor-pointer items-center gap-2 text-base">
                      <input
                        type="checkbox"
                        role="switch"
                        // Le choix s'affiche dès l'appui, sans attendre le
                        // rechargement du chant (revue de la PR). Un seul
                        // masquage à la fois : la mutation n'en suit qu'un.
                        checked={
                          update.isPending &&
                          update.variables.scoreId === score.id
                            ? update.variables.isMasked
                            : score.is_masked
                        }
                        aria-disabled={update.isPending}
                        onChange={() => {
                          if (!update.isPending) {
                            toggleMask(score);
                          }
                        }}
                        className="size-5 cursor-pointer accent-primary aria-disabled:opacity-50"
                      />
                      Masquer
                      <span className="sr-only">{` « ${score.name} »`}</span>
                    </label>
                    <Button
                      type="button"
                      variant="ghost"
                      aria-label={`Retirer la partition « ${score.name} »`}
                      onClick={() => setRemoving(score)}
                      className="-mr-2 h-11 gap-2 rounded-xl px-3 text-base text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 aria-hidden className="size-5" />
                      Retirer
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          ) : null}

          <input
            ref={inputRef}
            type="file"
            accept={SCORE_ACCEPT}
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              // Le même fichier pourra être choisi de nouveau
              event.target.value = '';

              if (file) {
                send(file);
              }
            }}
          />
          <Button
            ref={addRef}
            type="button"
            variant="outline"
            aria-disabled={upload.isPending}
            onClick={() => {
              if (!upload.isPending) {
                inputRef.current?.click();
              }
            }}
            className="h-11 gap-2 rounded-full border-dashed px-4 text-base font-semibold text-link hover:text-link aria-disabled:opacity-50"
          >
            <Upload aria-hidden className="size-5" />
            Ajouter une partition
          </Button>
          <p className="text-sm text-muted-foreground">
            {standalone
              ? 'PDF, JPEG ou PNG, 10 Mo au plus. Envoyée aussitôt.'
              : 'PDF, JPEG ou PNG, 10 Mo au plus. Envoyée aussitôt, sans attendre « Enregistrer le chant ».'}
          </p>
          {progress !== null ? (
            <div className="space-y-1">
              <div
                role="progressbar"
                aria-label="Envoi de la partition"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress * 100)}
                className="h-2 overflow-hidden rounded-full bg-muted"
              >
                <div
                  className="h-full rounded-full bg-primary transition-[width]"
                  style={{ width: `${Math.round(progress * 100)}%` }}
                />
              </div>
              <p className="text-muted-foreground">
                {`Envoi : ${Math.round(progress * 100)} %`}
              </p>
            </div>
          ) : null}
          {refusal ? (
            <p role="alert" className="text-sm text-destructive">
              {refusal}
            </p>
          ) : null}
        </>
      )}

      <Dialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open && !remove.isPending) {
            setRemoving(null);
          }
        }}
      >
        <SheetDialogContent
          closeDisabled={remove.isPending}
          onCloseAutoFocus={(event) => {
            if (removedRef.current) {
              removedRef.current = false;
              event.preventDefault();
              addRef.current?.focus();
            }
          }}
        >
          <DialogHeader className="gap-2">
            <DialogTitle className="text-2xl font-semibold md:text-3xl">
              Retirer la partition ?
            </DialogTitle>
            <DialogDescription className="text-base">
              {`« ${removing?.name ?? ''} » sera retirée du chant, fichier compris. Ce retrait est immédiat.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-3 sm:items-center">
            <ActionButton
              type="button"
              variant="ghost"
              disabled={remove.isPending}
              onClick={() => setRemoving(null)}
              className="text-muted-foreground sm:w-auto"
            >
              Annuler
            </ActionButton>
            <ActionButton
              type="button"
              loading={remove.isPending}
              onClick={confirmRemove}
              className="gap-2.5 bg-destructive text-destructive-foreground hover:bg-destructive/90 sm:w-auto"
            >
              <Trash2 aria-hidden className="size-5" />
              Retirer
            </ActionButton>
          </DialogFooter>
        </SheetDialogContent>
      </Dialog>
    </section>
  );
}
