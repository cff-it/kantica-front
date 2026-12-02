// Programme introuvable, ouvert sans connexion : UUID inconnu ou mal formé,
// ancien lien de partage inconnu.
export function PublicNotFound() {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <h1 className="text-3xl">Programme introuvable</h1>
      <p className="max-w-md text-muted-foreground">
        Ce lien ne mène à aucun programme : vérifiez l'adresse reçue.
      </p>
    </div>
  );
}

// Brouillon ouvert sans connexion (KAN-105) : le back ne renvoie rien de la
// messe, seulement le code « pas encore publié ».
export function PublicNotPublished() {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <h1 className="text-3xl">Ce programme n'est pas encore publié</h1>
      <p className="max-w-md text-muted-foreground">
        La chorale le prépare : il se lira à cette adresse dès qu'il sera prêt.
      </p>
    </div>
  );
}
