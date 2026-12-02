// « Aucun chant », « 1 chant », « 4 chants » : chants d'une messe chantée
// (KAN-99, écran « Messes chantées », confirmation de la suppression).
export function getMassSettingSongsLabel(count: number): string {
  if (count === 0) {
    return 'Aucun chant';
  }

  return `${count} chant${count > 1 ? 's' : ''}`;
}

// Sous-titre de l'écran : « 3 messes chantées ».
export function getMassSettingsCountLabel(count: number): string {
  return `${count} messe${count > 1 ? 's' : ''} chantée${count > 1 ? 's' : ''}`;
}
