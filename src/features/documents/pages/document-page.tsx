import { useLocation, useParams } from 'react-router';

import { parseUuid } from '@/lib/uuid';

import { DocumentDetailView } from '../components/document-detail-view';
import { DocumentLoader } from '../components/document-loader';
import { DocumentNotFound } from '../components/document-not-found';
import { readDocumentsReturnPath } from '../utils';

// Page d'un document (`/documents/:uuid`), pour tous les membres : son texte et
// son PDF, ou le PDF importé.
export function DocumentPage() {
  const uuid = parseUuid(useParams().uuid);
  const returnPath = readDocumentsReturnPath(useLocation().state);

  if (uuid === null) {
    return <DocumentNotFound />;
  }

  return (
    <DocumentLoader key={uuid} uuid={uuid}>
      {(document) => (
        <DocumentDetailView document={document} returnPath={returnPath} />
      )}
    </DocumentLoader>
  );
}
