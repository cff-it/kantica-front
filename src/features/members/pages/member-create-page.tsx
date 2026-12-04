import { MemberCreate } from '../components/member-create';

// « Ajouter un membre » (droit « gérer les membres », KAN-114) : la page de
// modification de la fiche, en mode création. Le droit est contrôlé par
// `RequireRight` dans le routeur ; la vraie barrière reste la Policy du back
// (403).
export function MemberCreatePage() {
  return <MemberCreate />;
}
