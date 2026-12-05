// Pages des messes chargées à part (découpage du JavaScript, cadrage du lot 9) :
// le routeur les importe par `lazy`, à la première visite. Ne pas les
// réexporter dans `index.ts`, sinon elles rejoindraient le paquet principal.

// Diapositives enregistrées d'une messe (KAN-124), puis leur éditeur (KAN-125 à
// KAN-127).
export { MassSlidesPage } from './pages/mass-slides-page';
