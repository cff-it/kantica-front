import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { toast } from 'sonner';

import {
  isForbiddenError,
  isNotFoundError,
  isPayloadTooLargeError,
  isTooManyRequestsError,
} from '@/lib/api-errors';
import { getValidationMessage } from '@/lib/form-errors';

import { uploadMassSlideImage } from '../api/mass-slide-images';
import {
  createImageObject,
  getSlideImageRefusal,
  SLIDE_MAX_OBJECTS,
} from '../slide-editing';
import { useSlideEditor } from './use-slide-editor';
import { primeSlideImage } from './use-slide-image';

// Un refus remplace la notification du précédent au lieu de s'empiler.
const UPLOAD_TOAST_ID = 'slide-image';

function getUploadFailureMessage(error: unknown): string {
  // 413 d'un nginx, avant le back : sans corps JSON.
  if (isPayloadTooLargeError(error)) {
    return "L'image est trop lourde pour être envoyée : 10 Mo au plus.";
  }

  const validation = getValidationMessage(error, 'file');

  if (validation) {
    return validation;
  }

  if (isForbiddenError(error)) {
    return "Vous n'avez pas le droit de modifier cette messe.";
  }

  if (isNotFoundError(error)) {
    return "Cette messe n'existe plus.";
  }

  if (isTooManyRequestsError(error)) {
    return "Trop d'images envoyées en une minute : réessayez dans un instant.";
  }

  return "Impossible d'envoyer l'image. Réessayez.";
}

type UploadVariables = {
  file: File;
  onProgress: (progress: number) => void;
};

export type SlideImageUpload = {
  // Diapositive qui recevra l'image en cours d'envoi ; `null` sans envoi.
  slideUuid: string | null;
  // Avancement de l'envoi, en pour cent.
  progress: number;
  // Envoie `file`, puis pose l'image sur la diapositive : renvoie
  // l'identifiant de l'objet ajouté, ou `null` (fichier refusé, échec : une
  // notification le dit ; un envoi déjà en cours).
  start: (slideUuid: string, file: File) => Promise<string | null>;
};

// Ajout d'une image à une diapositive (KAN-127) : le fichier part d'abord
// (`POST …/slide-images`, une image à la fois, avec sa progression), puis
// l'objet qui le cite est posé au centre de la diapositive, comme une retouche
// (enregistré tout seul, annulable). Tenu par l'espace de travail : l'envoi
// continue si l'on passe à une autre diapositive, et l'image arrive sur celle
// où on l'a ajoutée. L'éditeur le suit (`track`) : quitter l'écran attend que
// l'image soit posée.
export function useSlideImageUpload(massUuid: string): SlideImageUpload {
  const queryClient = useQueryClient();
  const editor = useSlideEditor();
  const [current, setCurrent] = useState<{
    slideUuid: string;
    progress: number;
  } | null>(null);
  // Un envoi à la fois : la barre de progression n'en suit qu'un.
  const busyRef = useRef(false);
  const upload = useMutation({
    // Hors ligne, l'envoi est tenté quand même : son échec s'affiche au lieu
    // d'une attente sans fin.
    networkMode: 'always',
    mutationFn: ({ file, onProgress }: UploadVariables) =>
      uploadMassSlideImage(massUuid, file, onProgress),
  });

  const place = async (slideUuid: string, file: File) => {
    const image = await upload
      .mutateAsync({
        file,
        onProgress: (value) => {
          const progress = Math.round(value * 100);

          // Un rendu par pour cent au plus.
          setCurrent((previous) =>
            previous && previous.progress !== progress
              ? { ...previous, progress }
              : previous,
          );
        },
      })
      .catch((error: unknown) => {
        toast.error(getUploadFailureMessage(error), { id: UPLOAD_TOAST_ID });

        return null;
      });

    if (!image) {
      return null;
    }

    // Diapositive supprimée, ou remplie, pendant l'envoi : l'image reste
    // inutilisée, et le back la retire plus tard.
    const objects = editor.objectsOf(slideUuid);

    if (!objects) {
      toast.error("Image non ajoutée : la diapositive n'existe plus.", {
        id: UPLOAD_TOAST_ID,
      });

      return null;
    }

    if (objects.length >= SLIDE_MAX_OBJECTS) {
      toast.error(
        `Image non ajoutée : ${SLIDE_MAX_OBJECTS} objets au plus par diapositive.`,
        { id: UPLOAD_TOAST_ID },
      );

      return null;
    }

    primeSlideImage(queryClient, massUuid, image.uuid, file);

    const object = createImageObject(objects, image);

    editor.update(slideUuid, (items) => [...items, object]);

    return object.id;
  };

  const start = async (slideUuid: string, file: File) => {
    const refusal = getSlideImageRefusal(file);

    if (refusal) {
      toast.error(refusal, { id: UPLOAD_TOAST_ID });

      return null;
    }

    if (busyRef.current) {
      return null;
    }

    busyRef.current = true;
    setCurrent({ slideUuid, progress: 0 });

    try {
      return await editor.track(() => place(slideUuid, file));
    } finally {
      busyRef.current = false;
      setCurrent(null);
    }
  };

  return {
    slideUuid: current?.slideUuid ?? null,
    progress: current?.progress ?? 0,
    start,
  };
}
