import { Outlet } from 'react-router';

import { useScrollPositions } from '@/hooks/use-scroll-positions';

// Racine de toutes les routes : un nouvel écran s'ouvre en haut de la page, le
// retour arrière ou avant retrouve la position où l'écran avait été quitté, et
// une navigation qui ne change que les paramètres de l'adresse du même écran
// ne déplace pas la page (`useScrollPositions`).
export function RootLayout() {
  useScrollPositions();

  return <Outlet />;
}
