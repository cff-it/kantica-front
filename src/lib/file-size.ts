// « 1,2 Mo », « 340 Ko » : taille d'une partition ou d'un document.
export function getFileSizeLabel(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} Mo`;
  }

  return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
}
