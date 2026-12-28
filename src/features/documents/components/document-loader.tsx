import type { ReactNode } from 'react';

import { isForbiddenError, isNotFoundError } from '@/lib/api-errors';

import { useDocument } from '../hooks/use-document';
import type { DocumentDetail } from '../types';
import { DocumentMessage } from './document-message';
import { DocumentNotFound } from './document-not-found';

type DocumentLoaderProps = {
  uuid: string;
  // Attend la version du back au lieu d'afficher celle du cache : l'éditeur
  // partirait sinon d'un texte dépassé.
  fresh?: boolean;
  children: (document: DocumentDetail) => ReactNode;
};

// Charge un document et gère ce qui précède son affichage : chargement,
// introuvable, refus ou erreur avec « Réessayer ».
export function DocumentLoader({
  uuid,
  fresh = false,
  children,
}: DocumentLoaderProps) {
  const query = useDocument(uuid, fresh);

  if (query.isError && isNotFoundError(query.error)) {
    return <DocumentNotFound />;
  }

  if (query.data && (!fresh || query.isFetchedAfterMount)) {
    return children(query.data);
  }

  if (query.isError) {
    return isForbiddenError(query.error) ? (
      <DocumentMessage kind="error">
        Vous n&apos;avez pas accès à la documentation.
      </DocumentMessage>
    ) : (
      <DocumentMessage kind="error" onRetry={() => void query.refetch()}>
        Impossible de charger le document.
      </DocumentMessage>
    );
  }

  return <DocumentMessage kind="loading">Chargement du document…</DocumentMessage>;
}
