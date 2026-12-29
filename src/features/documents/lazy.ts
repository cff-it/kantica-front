// Éditeur chargé à part (découpage du JavaScript) : le routeur l'importe par
// `lazy`, à la première visite. Ne pas le réexporter dans `index.ts`, sinon il
// rejoindrait le paquet principal.
export { DocumentEditPage } from './pages/document-edit-page';
