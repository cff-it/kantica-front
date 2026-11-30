import { Outlet } from 'react-router';

import { Watermark } from '@/components/common/watermark';
import { useRouteTitle } from '@/hooks/use-route-title';

// Layout des pages ouvertes par un lien public, sans connexion (programme d'une
// messe partagée, KAN-11, maquettes 05-Messes-et-PPTX/{mobile,web}/06-
// Programme-public) : ni barre d'onglets ni barre latérale, contenu centré,
// filigrane de la chorale en bas à droite. Accessible avec ou sans compte : un
// membre connecté voit la même page.
export function PublicLayout() {
  useRouteTitle();

  return (
    <div className="relative min-h-dvh overflow-hidden bg-background">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <Watermark className="absolute -right-[30%] -bottom-[6%] w-[110%] lg:-right-[8%] lg:-bottom-[22%] lg:w-[52%]" />
      </div>
      <main className="relative mx-auto w-full max-w-190 px-5 pt-6.5 pb-8 lg:px-0 lg:pt-12.5 lg:pb-14">
        <Outlet />
      </main>
    </div>
  );
}
