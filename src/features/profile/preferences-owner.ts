// Compte à qui appartiennent le thème et la taille du texte choisis dans ce
// navigateur (KAN-103) : son identifiant, rangé à la première lecture des
// préférences de chaque connexion, une fois les choix d'un autre compte
// oubliés (`useSyncedPreference`). Sur un appareil partagé, les choix laissés
// par une personne ne partent donc pas au compte de la suivante (revue de la
// PR). Rien de rangé (avant KAN-103, ou stockage indisponible) : les choix du
// navigateur sont repris par le premier compte qui se connecte.
const OWNER_KEY = 'kantica-preferences-owner';

export function readPreferencesOwner(): string | null {
  try {
    return localStorage.getItem(OWNER_KEY);
  } catch {
    return null;
  }
}

export function savePreferencesOwner(userId: number): void {
  try {
    localStorage.setItem(OWNER_KEY, String(userId));
  } catch {
    // Stockage indisponible : rien à retenir.
  }
}

// Les choix de ce navigateur peuvent-ils partir au compte `userId` ?
export function mayAdoptLocalPreferences(userId: number): boolean {
  const owner = readPreferencesOwner();

  return owner === null || owner === String(userId);
}
