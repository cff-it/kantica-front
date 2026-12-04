import type { UseQueryResult } from '@tanstack/react-query';
import { Download, Share } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { SegmentedControl } from '@/components/common/segmented-control';
import { SheetDialogContent } from '@/components/common/sheet-dialog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { downloadBlob } from '@/lib/download-file';
import { cn } from '@/lib/utils';

import { useRankingPoster } from '../hooks/use-ranking-poster';
import {
  canSharePosterFile,
  getPosterFileName,
  getPosterTitle,
  shareOrDownloadPoster,
  type PosterType,
} from '../poster';
import type { Ranking } from '../types';

const POSTER_OPTIONS = [
  { value: 'attendance', label: 'Répétitions · Top 7' },
  { value: 'animation', label: 'Animation · Top 3' },
] as const;

type SharePosterDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Affiche choisie à l'ouverture : l'onglet affiché sous `lg`, la présence
  // dès `lg`.
  initialType: PosterType;
  // Les deux classements de l'écran, avec leur état : l'aperçu distingue un
  // classement en chargement ou indisponible du dessin en cours (revue de la
  // PR).
  rankings: Record<PosterType, UseQueryResult<Ranking>>;
};

// « Partager l'affiche » (KAN-16) : feuille en bas sur mobile, fenêtre centrée
// dès `md`. Une affiche par classement (décision du cadrage du 1er décembre
// 2026), choisie en haut ; aperçu de l'image au format 4:5 (maquette
// 04-Affiche-classement-4x5), puis « Partager » (feuille de partage de
// l'appareil, quand il accepte les fichiers) et « Télécharger ».
export function SharePosterDialog({
  open,
  onOpenChange,
  initialType,
  rankings,
}: SharePosterDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <SheetDialogContent className="flex max-h-[94dvh] flex-col gap-4 overflow-y-auto md:max-w-lg">
        <DialogHeader className="gap-1 text-left md:pr-12">
          <DialogTitle className="text-2xl font-semibold md:text-3xl">
            Partager l&apos;affiche
          </DialogTitle>
          <DialogDescription className="text-base text-muted-foreground">
            Une image au format 4:5, pour les réseaux sociaux et WhatsApp.
          </DialogDescription>
        </DialogHeader>
        {open ? (
          <SharePosterContent initialType={initialType} rankings={rankings} />
        ) : null}
      </SheetDialogContent>
    </Dialog>
  );
}

// Monté à l'ouverture : chaque ouverture repart de l'affiche demandée.
function SharePosterContent({
  initialType,
  rankings,
}: Pick<SharePosterDialogProps, 'initialType' | 'rankings'>) {
  const [type, setType] = useState<PosterType>(initialType);
  const [canShare] = useState(canSharePosterFile);
  const [sharing, setSharing] = useState(false);
  const query = rankings[type];
  const ranking = query.data;
  const poster = useRankingPoster(type, ranking);
  const title = getPosterTitle(type);
  // Pendant un nouveau dessin du même classement, l'image précédente reste à
  // l'écran, estompée, mais ne se partage pas : elle ne correspond plus au
  // classement chargé (revue de la PR).
  const stale = poster.isPlaceholderData;
  const blob = stale ? undefined : poster.data?.blob;

  // Le partage et son repli en téléchargement peuvent échouer (fichier refusé
  // par l'appareil, navigateur) : un message plutôt qu'un rejet silencieux
  // (revue de la PR).
  const share = async () => {
    if (!blob) {
      return;
    }

    setSharing(true);

    try {
      const result = await shareOrDownloadPoster(blob, type);

      if (result === 'downloaded') {
        toast.success('Affiche téléchargée.');
      }
    } catch {
      toast.error("Impossible de partager l'affiche.");
    } finally {
      setSharing(false);
    }
  };

  const download = () => {
    if (!blob) {
      return;
    }

    try {
      downloadBlob(blob, getPosterFileName(type));
      toast.success('Affiche téléchargée.');
    } catch {
      toast.error("Impossible de télécharger l'affiche.");
    }
  };

  // Message de l'aperçu tant que l'image n'est pas là : classement en
  // chargement, indisponible ou vide, dessin en cours ou en échec.
  const status = ranking
    ? ranking.data.length === 0
      ? "Aucun membre classé : pas d'affiche à partager."
      : poster.isError
        ? "Impossible de créer l'affiche."
        : "Création de l'affiche…"
    : query.isError
      ? "Classement indisponible : réessayez depuis l'écran des classements."
      : 'Chargement du classement…';
  const failed = poster.isError || (!ranking && query.isError);
  // Une seule région `status`, toujours montée, dont le texte change : une
  // région qui apparaît déjà remplie n'est souvent pas annoncée par les
  // lecteurs d'écran (revue de la PR). Visible tant que l'image n'est pas là ;
  // un échec passe par une alerte.
  const statusText = failed
    ? ''
    : poster.data
      ? stale
        ? "Création de l'affiche…"
        : ''
      : status;

  return (
    <>
      <SegmentedControl
        name="poster-type"
        legend="Affiche à partager"
        options={POSTER_OPTIONS}
        value={type}
        onChange={setType}
      />
      <div className="mx-auto flex aspect-4/5 w-full max-w-72 items-center justify-center overflow-hidden rounded-xl bg-slide text-center md:max-w-80">
        {poster.data ? (
          <img
            src={poster.data.previewUrl}
            alt={`Affiche : ${title}`}
            className={cn(
              'size-full object-cover transition-opacity',
              stale && 'opacity-50',
            )}
          />
        ) : null}
        {failed ? (
          <p role="alert" className="px-6 text-slide-foreground">
            {status}
          </p>
        ) : null}
        <p
          role="status"
          className={
            poster.data || failed ? 'sr-only' : 'px-6 text-slide-foreground'
          }
        >
          {statusText}
        </p>
      </div>
      <div className="flex flex-col gap-3 md:flex-row-reverse">
        {canShare ? (
          <Button
            type="button"
            disabled={!blob || sharing}
            aria-busy={sharing || undefined}
            onClick={() => void share()}
            className="h-12 gap-2 rounded-xl px-5 text-base font-semibold md:flex-1"
          >
            <Share aria-hidden className="size-5" />
            Partager
          </Button>
        ) : null}
        <Button
          type="button"
          variant={canShare ? 'outline' : 'default'}
          disabled={!blob}
          onClick={download}
          className="h-12 gap-2 rounded-xl px-5 text-base font-semibold md:flex-1"
        >
          <Download aria-hidden className="size-5" />
          Télécharger
        </Button>
      </div>
    </>
  );
}
