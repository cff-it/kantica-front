// Tailles et couleurs proposées par l'éditeur. Ce sont des données du document
// (elles partent dans son contenu et dans son PDF), pas des styles de l'écran.

// Taille du texte courant d'un document, en points : celle du PDF.
export const BODY_FONT_SIZE = 11;

export const FONT_SIZES = [9, 10, 11, 12, 14, 16, 18, 24, 32];

export type ColorOption = { value: string; label: string };

export const TEXT_COLORS: ColorOption[] = [
  { value: '#5f6675', label: 'Gris' },
  { value: '#1d3566', label: 'Bleu nuit' },
  { value: '#2f5dae', label: 'Bleu' },
  { value: '#1e6545', label: 'Vert' },
  { value: '#8a5a00', label: 'Ocre' },
  { value: '#c2410c', label: 'Orange' },
  { value: '#c81e1e', label: 'Rouge' },
  { value: '#6b3fa0', label: 'Violet' },
];

export const HIGHLIGHT_COLORS: ColorOption[] = [
  { value: '#fef08a', label: 'Jaune' },
  { value: '#bbf7d0', label: 'Vert' },
  { value: '#bfdbfe', label: 'Bleu' },
  { value: '#fbcfe8', label: 'Rose' },
  { value: '#fed7aa', label: 'Orange' },
  { value: '#e5e7eb', label: 'Gris' },
];

// « 14pt » : 14. `null` pour toute autre valeur.
export function parsePoints(value: unknown): number | null {
  const match =
    typeof value === 'string' ? /^(\d+(?:\.\d+)?)pt$/.exec(value) : null;

  return match ? Number(match[1]) : null;
}

// Taille à l'écran : le texte courant (11 points) y fait 16 px, lisible au
// téléphone ; les autres tailles suivent la même échelle.
export function getScreenFontSize(value: unknown): string | undefined {
  const points = parsePoints(value);

  return points === null
    ? undefined
    : `${Number((points / BODY_FONT_SIZE).toFixed(3))}rem`;
}

// Taille d'un texte collé, en points : « 12pt » (Word, Google Docs), « 16px »,
// ou « 1.273rem » (copié depuis l'éditeur). La taille du texte courant n'est pas
// gardée.
export function readPastedFontSize(value: string): string | null {
  const match = /^(\d+(?:\.\d+)?)(pt|px|rem)$/.exec(value.trim());

  if (!match) {
    return null;
  }

  const amount = Number(match[1]);
  const factor = { pt: 1, px: 0.75, rem: BODY_FONT_SIZE }[match[2]] ?? 1;
  const points = Math.round(amount * factor * 2) / 2;

  return points < 8 || points > 72 || points === BODY_FONT_SIZE
    ? null
    : `${points}pt`;
}

// Couleur d'un texte collé, en `#rrggbb`. Le noir des autres logiciels n'est pas
// gardé : c'est la couleur du texte courant ; le transparent non plus.
export function readPastedColor(value: string): string | null {
  const text = value.trim().toLowerCase();
  const rgb = /^rgb\((\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3})\)$/.exec(text);
  const color = rgb
    ? `#${rgb
        .slice(1)
        .map((part) => Math.min(255, Number(part)).toString(16).padStart(2, '0'))
        .join('')}`
    : text;

  return /^#[0-9a-f]{6}$/.test(color) && color !== '#000000' ? color : null;
}
