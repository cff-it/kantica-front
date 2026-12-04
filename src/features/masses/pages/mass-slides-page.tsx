import { useParams } from 'react-router';

import { MassLoader } from '../components/mass-loader';
import { MassNotFound } from '../components/mass-not-found';
import { MassSlides } from '../components/mass-slides';
import { parseMassUuid } from '../reading';

// Diapositives enregistrées d'une messe (KAN-124, `/masses/:uuid/slides`),
// ouvertes par « Diapositives » de la modification, avec le droit « modifier
// les messes ». Chargée à part du reste de l'application (`lazy.ts`). `key` :
// une autre messe repart d'un état propre (diapositive choisie).
export function MassSlidesPage() {
  const { uuid: value } = useParams();
  const uuid = parseMassUuid(value);

  if (uuid === null) {
    return <MassNotFound />;
  }

  return (
    <MassLoader key={uuid} uuid={uuid}>
      {(mass) => <MassSlides mass={mass} />}
    </MassLoader>
  );
}
