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

// Adresse d'un lien posable dans un `href` (KAN-100) : https seulement, comme
// la règle du back et du formulaire. Défense en profondeur : une adresse
// `javascript:` restée en base (import, ancienne donnée) s'exécuterait au clic
// dans l'origine de l'appli, où vit le jeton (revue de la PR).
export function isSafeLinkUrl(url: string): boolean {
  return /^https:\/\//i.test(url);
}

// Adresse d'une partition posable dans un `href` : relative à l'appli (l'adresse
// signée du back, `/api/scores/12/file?…`, mais ni `//autre-site` ni
// `/\autre-site`, qu'un navigateur lit de la même façon) ou https. Même défense
// en profondeur que pour les liens (revues de la PR).
export function isSafeScoreUrl(url: string): boolean {
  return /^\/(?![/\\])/.test(url) || isSafeLinkUrl(url);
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
// de 10 Mo au plus, reconnu à son extension ou au type annoncé par le
// navigateur (une partition téléchargée sans extension, « partition (1) »,
// revue de la PR). Le back lit le contenu : c'est lui qui tranche.
export const SCORE_MAX_BYTES = 10 * 1024 * 1024;
const SCORE_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
export const SCORE_ACCEPT = '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png';

export function getScoreFileRefusal(file: File): string | null {
  if (!/\.(pdf|jpe?g|png)$/i.test(file.name) && !SCORE_TYPES.includes(file.type)) {
    return 'La partition doit être un PDF, un JPEG ou un PNG.';
  }

  if (file.size > SCORE_MAX_BYTES) {
    return 'La partition ne peut pas dépasser 10 Mo.';
  }

  return null;
}
