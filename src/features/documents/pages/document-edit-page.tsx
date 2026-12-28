import { useState } from 'react';
import { Navigate, useParams } from 'react-router';

import { getDocumentPath } from '@/lib/paths';
import { parseUuid } from '@/lib/uuid';

import { DocumentEditor } from '../components/document-editor';
import { DocumentLoader } from '../components/document-loader';
import { DocumentNotFound } from '../components/document-not-found';

// Éditeur d'un document (`/documents/:uuid/edit`, droit « gérer la
// documentation »), chargé à part (`lazy.ts`). Un PDF importé ne se modifie
// pas : sa page propose d'en créer une version modifiable. `opening` remonte
// l'éditeur sur la dernière version après un conflit.
export function DocumentEditPage() {
  const uuid = parseUuid(useParams().uuid);
  const [opening, setOpening] = useState(0);

  if (uuid === null) {
    return <DocumentNotFound />;
  }

  return (
    <DocumentLoader key={`${uuid}-${opening}`} uuid={uuid} fresh>
      {(document) =>
        document.kind === 'written' ? (
          <DocumentEditor
            document={document}
            onReload={() => setOpening((value) => value + 1)}
          />
        ) : (
          <Navigate to={getDocumentPath(uuid)} replace />
        )
      }
    </DocumentLoader>
  );
}
