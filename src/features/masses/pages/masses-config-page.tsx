import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router';

import { paths } from '@/lib/paths';

import { AelfZoneSetting } from '../components/aelf-zone-setting';
import { MassStructureForm } from '../components/mass-structure-form';
import { MassStructureLoader } from '../components/mass-structure-loader';
import { MassTimeSetting } from '../components/mass-time-setting';

// « Réglages des messes » (KAN-107, droit « régler les messes »), ouvert par
// « Réglages » de la liste des messes : l'heure habituelle des messes
// (KAN-106), le calendrier des lectures du jour (KAN-109), puis la structure
// des messes de la chorale.
export function MassesConfigPage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <Link
        to={paths.masses}
        className="-mt-3 -ml-2 inline-flex h-11 items-center gap-1 rounded-lg px-2 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:-mt-3.5"
      >
        <ChevronLeft aria-hidden className="size-6 lg:size-5" />
        Messes
      </Link>
      <h1 className="mt-1 mb-5 text-4xl lg:mb-6">Réglages des messes</h1>
      <MassTimeSetting />
      <AelfZoneSetting />
      <MassStructureLoader>
        {(structure, categories) => (
          <MassStructureForm structure={structure} categories={categories} />
        )}
      </MassStructureLoader>
    </div>
  );
}
