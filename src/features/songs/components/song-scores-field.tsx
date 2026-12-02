import { FileImage, FileText, Trash2, Upload } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { toast } from 'sonner';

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
import {
  isForbiddenError,
  isNotFoundError,
  isPayloadTooLargeError,
} from '@/lib/api-errors';
import { getValidationMessage } from '@/lib/form-errors';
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
} from '../links';
import type { SongScore } from '../types';

type SongScoresFieldProps = {
  // Chant enregistré ; absent (nouveau chant), les partitions s'ajoutent après
  // son premier enregistrement.
  songId?: number;
  // Partitions du chant à l'ouverture du formulaire (toutes : l'admin voit les
  // masquées).
  initialScores: SongScore[];
};

// Bloc « Partitions » du formulaire d'un chant (KAN-100, admin) : chaque
// partition s'ouvre dans un nouvel onglet, se masque (seul l'admin la voit
// alors) ou se retire (avec confirmation). « Ajouter une partition » envoie
// aussitôt un PDF, un JPEG ou un PNG de 10 Mo au plus, avec sa progression :
// les partitions ne partent pas avec « Enregistrer le chant », elles ont leurs
// propres routes. Un nouveau chant doit d'abord être enregistré. Pendant un
// envoi, les commandes sont `aria-disabled` et non `disabled` : désactivées,
// elles perdraient le focus du clavier ; après un retrait, le focus passe à
// « Ajouter une partition » (le bouton qui l'a demandé n'existe plus).
export function SongScoresField({ songId, initialScores }: SongScoresFieldProps) {
  const titleId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  // Vrai entre un retrait réussi et la fermeture de sa confirmation.
  const removedRef = useRef(false);
  const [scores, setScores] = useState(initialScores);
  const [progress, setProgress] = useState<number | null>(null);
  const [refusal, setRefusal] = useState('');
  const [removing, setRemoving] = useState<SongScore | null>(null);
  const upload = useUploadSongScore();
  const update = useUpdateSongScore();
  const remove = useDeleteSongScore();

  const notifyError = (error: unknown, fallback: string) => {
    if (isForbiddenError(error)) {
      toast.error('Vous n\'avez pas le droit de modifier les partitions.');
    } else if (isNotFoundError(error)) {
      toast.error('Ce chant ou cette partition n\'existe plus.');
    } else if (isPayloadTooLargeError(error)) {
      toast.error('La partition est trop lourde pour être envoyée : 10 Mo au plus.');
    } else {
      toast.error(getValidationMessage(error, 'file') ?? fallback);
    }
  };

  const send = (file: File) => {
    if (songId === undefined) {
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
      {
        onSuccess: (score) => {
          setScores((current) => [...current, score]);
          toast.success(`Partition « ${score.name} » ajoutée.`);
        },
        onError: (error) =>
          notifyError(error, 'Impossible d\'envoyer la partition. Réessayez.'),
        onSettled: () => setProgress(null),
      },
    );
  };

  const toggleMask = (score: SongScore) => {
    if (songId === undefined) {
      return;
    }

    update.mutate(
      { songId, scoreId: score.id, isMasked: !score.is_masked },
      {
        onSuccess: (saved) =>
          setScores((current) =>
            current.map((item) => (item.id === saved.id ? saved : item)),
          ),
        onError: (error) =>
          notifyError(error, 'Impossible de modifier la partition. Réessayez.'),
      },
    );
  };

  const confirmRemove = () => {
    if (songId === undefined || !removing) {
      return;
    }

    remove.mutate(
      { songId, scoreId: removing.id },
      {
        onSuccess: () => {
          setScores((current) =>
            current.filter((item) => item.id !== removing.id),
          );
          toast.success('Partition retirée.');
          removedRef.current = true;
          setRemoving(null);
        },
        onError: (error) => {
          notifyError(error, 'Impossible de retirer la partition. Réessayez.');
          setRemoving(null);
        },
      },
    );
  };

  return (
    <section aria-labelledby={titleId} className="space-y-3">
      <h3 id={titleId} className="font-sans text-base font-semibold">
        Partitions
        <span className="font-normal text-muted-foreground"> (facultatif)</span>
      </h3>

      {songId === undefined ? (
        <p className="text-muted-foreground">
          Les partitions s'ajoutent une fois le chant enregistré.
        </p>
      ) : (
        <>
          {scores.length > 0 ? (
            <ul className="space-y-2">
              {scores.map((score) => (
                <li
                  key={score.id}
                  className={cn(
                    'flex items-center gap-3 rounded-xl border px-3 py-2',
                    score.is_masked && 'bg-muted/50',
                  )}
                >
                  {score.mime === 'application/pdf' ? (
                    <FileText aria-hidden className="size-5 shrink-0 text-muted-foreground" />
                  ) : (
                    <FileImage aria-hidden className="size-5 shrink-0 text-muted-foreground" />
                  )}
                  <span className="min-w-0 flex-1">
                    <a
                      href={score.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block font-semibold wrap-anywhere text-link underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {score.name}
                      <span className="sr-only"> (s'ouvre dans un nouvel onglet)</span>
                    </a>
                    <span className="block text-sm text-muted-foreground">
                      {getFileSizeLabel(score.size)}
                      {score.is_masked ? ' · Masquée : seul l\'admin la voit' : ''}
                    </span>
                  </span>
                  <label className="flex min-h-11 shrink-0 cursor-pointer items-center gap-2 text-base">
                    <input
                      type="checkbox"
                      role="switch"
                      checked={score.is_masked}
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
                    size="icon"
                    aria-label={`Retirer la partition « ${score.name} »`}
                    onClick={() => setRemoving(score)}
                    className="size-11 shrink-0 rounded-xl text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 aria-hidden className="size-5" />
                  </Button>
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
            PDF, JPEG ou PNG, 10 Mo au plus. Envoyée aussitôt, sans attendre
            « Enregistrer le chant ».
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
              <p className="text-sm text-muted-foreground">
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
