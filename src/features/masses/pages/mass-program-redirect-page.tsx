import { Navigate, useParams } from 'react-router';

import { getMassEditPath } from '@/lib/paths';

import { MassNotFound } from '../components/mass-not-found';
import { parseMassUuid } from '../reading';

// Ancienne adresse du programme (KAN-5, `/masses/:uuid/program`) : depuis
// KAN-105, l'aperçu est une vue de la modification.
export function MassProgramRedirectPage() {
  const { uuid: value } = useParams();
  const uuid = parseMassUuid(value);

  if (uuid === null) {
    return <MassNotFound />;
  }

  return <Navigate replace to={getMassEditPath(uuid, 'preview')} />;
}
