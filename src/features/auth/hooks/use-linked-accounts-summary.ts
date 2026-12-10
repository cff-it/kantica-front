import { getSocialProvidersLabel } from '../social';
import { useSocialAccounts } from './use-social-accounts';

// Phrase de la ligne « Comptes liés » du Profil (KAN-2) : « Connexion avec
// Google ou Facebook », d'après les fournisseurs listés pour ce compte.
// `null` tant que la liste n'est pas lue, ou quand elle est vide (aucun
// fournisseur proposé) : la ligne n'est pas affichée.
export function useLinkedAccountsSummary(): string | null {
  const { data: accounts = [] } = useSocialAccounts();

  if (accounts.length === 0) {
    return null;
  }

  return `Connexion avec ${getSocialProvidersLabel(accounts.map((account) => account.provider))}`;
}
