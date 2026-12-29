import {
  useMutation,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';

import { downloadBlob } from '@/lib/download-file';

import { createDocument } from '../api/create-document';
import { deleteDocument } from '../api/delete-document';
import { downloadDocumentPdf } from '../api/download-document-pdf';
import { replaceDocumentFile } from '../api/replace-document-file';
import { setDocumentPublication } from '../api/set-document-publication';
import { updateDocumentContent } from '../api/update-document-content';
import { updateDocumentInfo } from '../api/update-document-info';
import { convertDocument } from '../convert-document';
import { getDocumentErrorMessage, isConflictError } from '../errors';
import { documentKeys } from '../keys';
import type { DocumentDetail } from '../types';

// Document renvoyé par le back : sa page est à jour aussitôt ; les listes et les
// catégories (leur nombre de documents) sont relues.
function refreshDocument(queryClient: QueryClient, document: DocumentDetail) {
  queryClient.setQueryData(documentKeys.detail(document.uuid), document);
  void queryClient.invalidateQueries({ queryKey: documentKeys.lists() });
  void queryClient.invalidateQueries({ queryKey: documentKeys.categories() });
}

// Échec d'une action de la page. Modifié entre-temps (409) : la dernière version
// est relue, sinon l'action échouerait tant que la page reste ouverte.
function showActionError(
  queryClient: QueryClient,
  uuid: string,
  error: unknown,
  fallback: string,
) {
  if (isConflictError(error)) {
    void queryClient.invalidateQueries({ queryKey: documentKeys.detail(uuid) });
    toast.error(
      'Ce document vient d\'être modifié par quelqu\'un d\'autre. Vérifiez sa dernière version, puis recommencez.',
    );
  } else {
    toast.error(getDocumentErrorMessage(error, fallback));
  }
}

// `networkMode: 'always'` : hors ligne, l'échec s'affiche tout de suite. Les
// notifications posées ici s'affichent même si l'écran est quitté pendant
// l'envoi ; celles d'un formulaire (erreurs sous les champs) restent chez lui.
export function useCreateDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createDocument,
    networkMode: 'always',
    onSuccess: (document) => refreshDocument(queryClient, document),
  });
}

export function useUpdateDocumentInfo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateDocumentInfo,
    networkMode: 'always',
    onSuccess: (document) => refreshDocument(queryClient, document),
  });
}

export function useUpdateDocumentContent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateDocumentContent,
    networkMode: 'always',
    onSuccess: (document) => refreshDocument(queryClient, document),
  });
}

export function useReplaceDocumentFile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: replaceDocumentFile,
    networkMode: 'always',
    onSuccess: (document) => {
      refreshDocument(queryClient, document);
      toast.success('PDF remplacé.');
    },
    onError: (error, { uuid }) =>
      showActionError(
        queryClient,
        uuid,
        error,
        'Impossible de remplacer le PDF. Réessayez.',
      ),
  });
}

export function useSetDocumentPublication() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: setDocumentPublication,
    networkMode: 'always',
    onSuccess: (document) => {
      refreshDocument(queryClient, document);
      toast.success(
        document.published_at
          ? 'Document publié : tous les membres le voient.'
          : 'Document repassé en brouillon : les membres ne le voient plus.',
      );
    },
    onError: (error, { uuid }) =>
      showActionError(
        queryClient,
        uuid,
        error,
        'Impossible de changer la publication. Réessayez.',
      ),
  });
}

// La page du document supprimé quitte le cache : la garder afficherait un
// document qui n'existe plus.
export function useDeleteDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteDocument,
    networkMode: 'always',
    onSuccess: (_, uuid) => {
      toast.success('Document supprimé.');
      queryClient.removeQueries({ queryKey: documentKeys.detail(uuid) });
      void queryClient.invalidateQueries({ queryKey: documentKeys.lists() });
      void queryClient.invalidateQueries({
        queryKey: documentKeys.categories(),
      });
    },
    onError: (error) =>
      toast.error(
        getDocumentErrorMessage(
          error,
          'Impossible de supprimer le document. Réessayez.',
        ),
      ),
  });
}

export function useDownloadDocumentPdf() {
  return useMutation({
    mutationFn: downloadDocumentPdf,
    networkMode: 'always',
    onSuccess: ({ blob, filename }) => {
      downloadBlob(blob, filename);
      toast.success('PDF téléchargé.');
    },
    onError: (error) =>
      toast.error(
        getDocumentErrorMessage(
          error,
          'Impossible de télécharger le PDF. Réessayez.',
        ),
      ),
  });
}

// « Créer une version modifiable » d'un PDF importé.
export function useConvertDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: convertDocument,
    networkMode: 'always',
    onSuccess: (document) => {
      refreshDocument(queryClient, document);
      toast.success(
        'Version modifiable créée, en brouillon. Relisez-la : la mise en page du PDF n\'est pas reprise.',
      );
    },
    onError: (error) =>
      toast.error(
        getDocumentErrorMessage(
          error,
          'Impossible de reprendre le texte de ce PDF. Réessayez.',
        ),
      ),
  });
}
