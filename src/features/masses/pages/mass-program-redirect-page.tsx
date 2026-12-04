import { Navigate, useParams } from 'react-router';

import { useCurrentUser } from '@/features/auth';
import { getMassEditPath, getMassPath } from '@/lib/paths';
import { hasRight } from '@/lib/rights';

import { MassNotFound } from '../components/mass-not-found';
import { parseMassUuid } from '../reading';

// Ancienne adresse du programme (KAN-5, `/masses/:uuid/program`) : depuis
// KAN-105, l'aperçu est une vue de la modification, réservée au droit
// « modifier les messes » (KAN-114). Sans ce droit, la lecture du programme,
// ouverte à tous : la garde de la modification renverrait au répertoire
// (revue de la PR).
export function MassProgramRedirectPage() {
  const { uuid: value } = useParams();
  const { data: user } = useCurrentUser();
  const uuid = parseMassUuid(value);

  if (uuid === null) {
    return <MassNotFound />;
  }

  return (
    <Navigate
      replace
      to={
        hasRight(user, 'edit_masses')
          ? getMassEditPath(uuid, 'preview')
          : getMassPath(uuid)
      }
    />
  );
}
