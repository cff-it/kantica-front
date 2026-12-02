import type { SongLinkType } from './types';

// Type d'un lien d'après son adresse (KAN-100), comme le back
// (`SongLinkKind::fromUrl`) : youtube.com, youtu.be, youtube-nocookie.com et
// leurs sous-domaines donnent « youtube ». Sert à l'icône d'un lien en cours de
// saisie, avant l'enregistrement.
export function getLinkType(url: string): SongLinkType {
  let host = '';

  try {
    host = new URL(url.trim()).hostname.toLowerCase();
  } catch {
    return 'autre';
  }

  return ['youtube.com', 'youtu.be', 'youtube-nocookie.com'].some(
    (youtube) => host === youtube || host.endsWith(`.${youtube}`),
  )
    ? 'youtube'
    : 'autre';
}

// Nom court d'un lien : « YouTube », ou le domaine (« partitions.fr »).
export function getLinkLabel(url: string, type: SongLinkType): string {
  if (type === 'youtube') {
    return 'YouTube';
  }

  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

// « 1,2 Mo », « 340 Ko » : taille d'une partition.
export function getFileSizeLabel(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} Mo`;
  }

  return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
}

// Partition acceptée avant l'envoi (KAN-100), comme le back : PDF, JPEG ou PNG
// de 10 Mo au plus. Le back vérifie aussi le contenu.
export const SCORE_MAX_BYTES = 10 * 1024 * 1024;
export const SCORE_ACCEPT = '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png';

export function getScoreFileRefusal(file: File): string | null {
  if (!/\.(pdf|jpe?g|png)$/i.test(file.name)) {
    return 'La partition doit être un PDF, un JPEG ou un PNG.';
  }

  if (file.size > SCORE_MAX_BYTES) {
    return 'La partition ne peut pas dépasser 10 Mo.';
  }

  return null;
}
