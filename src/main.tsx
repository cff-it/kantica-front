import '@fontsource-variable/source-sans-3';
import '@fontsource/cormorant-garamond/600.css';
// Italique des classements (« Merci pour votre fidélité ! », KAN-3) : le fichier
// n'est téléchargé que par un écran qui l'affiche.
import '@fontsource/cormorant-garamond/600-italic.css';
import './index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { Providers } from '@/app/providers';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Providers />
  </StrictMode>,
);
