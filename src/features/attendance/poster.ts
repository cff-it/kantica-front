import cormorantSemiBold from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2';

import logo from '@/assets/brand/logo-cff.png';
import { downloadBlob } from '@/lib/download-file';

import {
  formatRankingSince,
  getRankingFirstName,
  getRankingLastName,
} from './rankings';
import type { RankingEntry } from './types';

// Affiche d'un classement (KAN-16, maquette 04-Presence-et-classements/mobile/
// 04-Affiche-classement-4x5) : une image PNG au format 4:5, dessinée dans le
// navigateur (option A du ticket, aucun code back) puis partagée ou
// téléchargée. Les positions sont celles de la maquette (1620 × 2025 px),
// relevées au pixel ; l'image est rendue en 1080 × 1350 px, le format 4:5 des
// réseaux sociaux.

export type PosterType = 'attendance' | 'animation';

const SOURCE_WIDTH = 1620;
export const POSTER_WIDTH = 1080;
export const POSTER_HEIGHT = 1350;

// Couleurs de l'image, relevées sur la maquette. Comme la diapositive du PPTX,
// ce sont celles du fichier : elles ne suivent pas le thème clair ou sombre de
// l'application. Le fond, le texte et le doré sont ceux des tokens `slide`,
// `slide-foreground` et `slide-label` de `src/index.css`, lus au moment du
// dessin (`readSlideColors`, revue de la PR) ; les valeurs ci-dessous ne
// servent que si la page ne les déclare pas. Les autres couleurs sont propres
// à l'affiche (exception à la règle des tokens, voir CLAUDE.md).
const COLORS = {
  background: '#172b52',
  text: '#ffffff',
  chorale: '#e6ebf5',
  gold: '#e7c766',
  total: '#c9d7f2',
  rank: '#c9d7f2',
  medalText: '#313e54',
  separator: '#334467',
  medals: ['#e7c766', '#c6ccd6', '#d9a06b'],
};

const HEADING = '"Cormorant Garamond", Georgia, serif';
const SANS = '"Source Sans 3 Variable", "Source Sans 3", system-ui, sans-serif';

// Mise en page, en pixels de la maquette : marges de 132 px, lignes espacées de
// 141 px, la première centrée à 713,5 px.
const LEFT = 135;
const RIGHT = 1487;
const ROW_TOP = 713.5;
const ROW_PITCH = 141;

const POSTER_TEXT: Record<
  PosterType,
  { title: string; thanks: string; fileName: string }
> = {
  attendance: {
    // Les répétitions seulement depuis KAN-122 ; même longueur que l'ancien
    // « Top 7 de la présence », et même forme que « Top 3 de l'animation ».
    title: 'Top 7 des répétitions',
    thanks: 'Merci pour votre fidélité !',
    fileName: 'classement-repetitions-top-7.png',
  },
  animation: {
    title: "Top 3 de l'animation",
    thanks: 'Merci pour votre engagement !',
    fileName: 'classement-animation-top-3.png',
  },
};

export function getPosterTitle(type: PosterType): string {
  return POSTER_TEXT[type].title;
}

export function getPosterFileName(type: PosterType): string {
  return POSTER_TEXT[type].fileName;
}

// Charge les polices de l'affiche avant de dessiner : un canvas ne les attend
// pas, il dessinerait sinon avec la police de secours. `document.fonts.load` ne
// rejette pas quand aucune police déclarée ne correspond (liste vide) : ce cas
// lève une erreur, pour que l'aperçu affiche « Impossible de créer l'affiche. »
// au lieu de garder une affiche dégradée (revue de la PR).
async function loadPosterFonts(): Promise<void> {
  const loaded = await Promise.all([
    document.fonts.load(`600 156px ${HEADING}`, 'Top 7 des répétitions'),
    document.fonts.load(`italic 600 68px ${HEADING}`, 'Merci pour votre'),
    document.fonts.load(`700 56px ${SANS}`, 'DEPUIS JANVIER'),
    document.fonts.load(`400 56px ${SANS}`, 'Rakotoarisoa'),
  ]);

  if (loaded.some((faces) => faces.length === 0)) {
    throw new Error("Polices de l'affiche indisponibles.");
  }
}

// Fond, texte et doré de l'affiche : les tokens `slide` de la page, que le
// canvas ne lit pas lui-même (pas de classes CSS dans un dessin).
function readSlideColors(): Pick<typeof COLORS, 'background' | 'text' | 'gold'> {
  const styles = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: string) =>
    styles.getPropertyValue(name).trim() || fallback;

  return {
    background: read('--slide', COLORS.background),
    text: read('--slide-foreground', COLORS.text),
    gold: read('--slide-label', COLORS.gold),
  };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Image de l'affiche illisible."));
    image.src = src;
  });
}

// Chiffres alignés de Cormorant Garamond (« Top 7 », rangs) : la police dessine
// par défaut des chiffres elzéviriens (le 7 descend sous la ligne), et un
// canvas ne sait pas choisir les chiffres alignés (`lining-nums`). Ces textes
// passent donc par un calque SVG, posé sur le canvas, qui embarque la police
// (une image SVG ne voit pas les polices de la page).
let serifFontFace: Promise<string> | undefined;

function getSerifFontFace(): Promise<string> {
  serifFontFace ??= fetch(cormorantSemiBold)
    .then((response) => {
      // Une erreur du serveur (404) ne doit pas être encodée comme la police
      if (!response.ok) {
        throw new Error("Police de l'affiche introuvable.");
      }

      return response.arrayBuffer();
    })
    .then((buffer) => {
      let binary = '';

      for (const byte of new Uint8Array(buffer)) {
        binary += String.fromCharCode(byte);
      }

      return `@font-face{font-family:PosterSerif;font-weight:600;src:url(data:font/woff2;base64,${btoa(binary)}) format("woff2");}`;
    })
    .catch((error: unknown) => {
      // Un échec passager (réseau) ne doit pas bloquer les dessins suivants :
      // la police sera de nouveau demandée (revue de la PR)
      serifFontFace = undefined;
      throw error;
    });

  return serifFontFace;
}

type SerifText = {
  text: string;
  x: number;
  // Ligne de base, en pixels de la maquette.
  y: number;
  size: number;
  color: string;
  anchor: 'start' | 'middle';
};

// Texte ou valeur d'attribut du calque SVG : les guillemets aussi, la valeur
// d'un attribut étant entre guillemets (revue de la PR).
function escapeXml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

async function drawSerifTexts(
  context: CanvasRenderingContext2D,
  texts: SerifText[],
) {
  const fontFace = await getSerifFontFace();
  const height = SOURCE_WIDTH * 1.25;
  const elements = texts
    .map(
      ({ text, x, y, size, color, anchor }) =>
        `<text x="${x}" y="${y}" font-size="${size}" fill="${escapeXml(color)}" text-anchor="${anchor}">${escapeXml(text)}</text>`,
    )
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SOURCE_WIDTH}" height="${height}" viewBox="0 0 ${SOURCE_WIDTH} ${height}"><style>${fontFace}text{font-family:PosterSerif;font-weight:600;font-variant-numeric:lining-nums;}</style>${elements}</svg>`;
  const image = await loadImage(
    `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
  );

  context.drawImage(image, 0, 0, SOURCE_WIDTH, height);
}

// Texte en capitales espacées (« DEPUIS JANVIER 2023 ») : lettre par lettre,
// `letterSpacing` du canvas n'étant pas lu par tous les navigateurs.
function fillSpacedText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  spacing: number,
) {
  let cursor = x;

  for (const letter of text) {
    context.fillText(letter, cursor, y);
    cursor += context.measureText(letter).width + spacing;
  }
}

// Coupe un texte trop long avec « … » pour qu'il tienne dans `maxWidth`.
function fitText(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string {
  if (context.measureText(text).width <= maxWidth) {
    return text;
  }

  let fitted = text;

  while (fitted.length > 1 && context.measureText(`${fitted}…`).width > maxWidth) {
    fitted = fitted.slice(0, -1);
  }

  return `${fitted.trimEnd()}…`;
}

// Une ligne du classement. Le chiffre du rang est renvoyé au calque SVG
// (chiffres alignés) : sur une pastille or, argent ou bronze pour le podium,
// seul ensuite.
function drawRow(
  context: CanvasRenderingContext2D,
  entry: RankingEntry,
  index: number,
  palette: typeof COLORS,
): SerifText {
  const center = ROW_TOP + index * ROW_PITCH;
  const medal = palette.medals[entry.rank - 1];
  context.textBaseline = 'alphabetic';

  if (medal) {
    context.fillStyle = medal;
    context.beginPath();
    context.arc(182.5, center, 50.5, 0, Math.PI * 2);
    context.fill();
  }

  // Total à droite, puis le nom dans la place qui reste
  context.textAlign = 'right';
  context.fillStyle = palette.total;
  context.font = `600 46px ${SANS}`;
  const total = String(entry.total);
  context.fillText(total, RIGHT - 2, center + 15.5);
  const nameWidth = RIGHT - 2 - context.measureText(total).width - 48 - 281;

  context.textAlign = 'left';
  context.fillStyle = palette.text;
  const firstName = getRankingFirstName(entry);
  const lastName = getRankingLastName(entry);
  context.font = `700 56px ${SANS}`;
  const first = fitText(context, firstName, nameWidth);
  context.fillText(first, 281, center + 18.5);
  const firstWidth = context.measureText(`${first} `).width;

  if (lastName && first === firstName) {
    context.font = `400 56px ${SANS}`;
    context.fillText(
      fitText(context, lastName, nameWidth - firstWidth),
      281 + firstWidth,
      center + 18.5,
    );
  }

  // Filet sous la ligne
  context.fillStyle = palette.separator;
  context.fillRect(132, center + 69, RIGHT - 132, 3);

  return medal
    ? {
        text: String(entry.rank),
        x: 182.5,
        y: center + 20.5,
        size: 63,
        color: palette.medalText,
        anchor: 'middle',
      }
    : {
        text: String(entry.rank),
        x: 181,
        y: center + 21,
        size: 65,
        color: palette.rank,
        anchor: 'middle',
      };
}

// L'affiche dessinée : son classement, le fichier PNG (partage,
// téléchargement) et son adresse `data:` pour l'aperçu. Une adresse `data:`
// n'a pas à être libérée, contrairement à `URL.createObjectURL` (revue de la
// PR : sous `StrictMode`, l'adresse libérée par un effet rejoué cassait
// l'aperçu).
export type RenderedPoster = {
  type: PosterType;
  blob: Blob;
  previewUrl: string;
};

// Dessine l'affiche d'un classement.
export async function renderRankingPoster({
  type,
  entries,
  since,
}: {
  type: PosterType;
  entries: RankingEntry[];
  // Début de la période (`meta.since`) : « DEPUIS JANVIER 2023 ».
  since: string;
}): Promise<RenderedPoster> {
  const [image] = await Promise.all([loadImage(logo), loadPosterFonts()]);
  const canvas = document.createElement('canvas');
  canvas.width = POSTER_WIDTH;
  canvas.height = POSTER_HEIGHT;
  const context = canvas.getContext('2d');

  if (!context) {
    throw new Error("Le navigateur ne peut pas dessiner l'affiche.");
  }

  const text = POSTER_TEXT[type];
  const palette = { ...COLORS, ...readSlideColors() };
  const scale = POSTER_WIDTH / SOURCE_WIDTH;
  const logoRatio = image.naturalWidth / image.naturalHeight;
  context.scale(scale, scale);

  context.fillStyle = palette.background;
  context.fillRect(0, 0, SOURCE_WIDTH, SOURCE_WIDTH * 1.25);

  // Monogramme en filigrane, en bas à droite, coupé par les bords
  context.globalAlpha = 0.14;
  context.drawImage(image, 640, 1010, 1160, 1160 / logoRatio);
  context.globalAlpha = 1;

  // Logo et nom de la chorale
  context.drawImage(image, 130, 133, 140 * logoRatio, 140);
  context.fillStyle = palette.chorale;
  context.font = `600 55px ${HEADING}`;
  context.textAlign = 'left';
  context.textBaseline = 'alphabetic';
  context.fillText('Chorale Francophone Faravohitra', 369, 212.5);

  // Période, titre, lignes du classement
  context.fillStyle = palette.gold;
  context.font = `700 42px ${SANS}`;
  fillSpacedText(
    context,
    `DEPUIS ${formatRankingSince(since).toUpperCase()}`,
    LEFT,
    396,
    7.5,
  );

  context.font = `600 156px ${HEADING}`;
  const title = fitText(context, text.title, RIGHT - LEFT);
  const ranks = entries.map((entry, index) =>
    drawRow(context, entry, index, palette),
  );
  await drawSerifTexts(context, [
    {
      text: title,
      x: LEFT,
      y: 549,
      size: 156,
      color: palette.text,
      anchor: 'start',
    },
    ...ranks,
  ]);

  context.fillStyle = palette.gold;
  context.font = `italic 600 68px ${HEADING}`;
  context.fillText(text.thanks, LEFT, 1910.5);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) =>
        result
          ? resolve(result)
          : reject(new Error("L'affiche n'a pas pu être créée.")),
      'image/png',
    );
  });

  return { type, blob, previewUrl: canvas.toDataURL('image/png') };
}

// Partage l'image par la feuille de partage de l'appareil quand elle accepte
// les fichiers (téléphones, quelques navigateurs de bureau), sinon la
// télécharge. À appeler pendant le geste de l'utilisateur, l'image déjà prête :
// iOS refuse la feuille de partage après une attente.
export async function shareOrDownloadPoster(
  blob: Blob,
  type: PosterType,
): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const fileName = getPosterFileName(type);
  const file = new File([blob], fileName, { type: 'image/png' });

  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: getPosterTitle(type) });

      return 'shared';
    } catch (error) {
      // Feuille fermée sans choisir d'application : rien à faire.
      if (error instanceof DOMException && error.name === 'AbortError') {
        return 'cancelled';
      }
      // Partage refusé (geste perdu, autorisation) : repli en téléchargement.
    }
  }

  downloadBlob(blob, fileName);

  return 'downloaded';
}

// Partage possible par la feuille de l'appareil : « Partager » s'affiche à
// côté de « Télécharger ».
export function canSharePosterFile(): boolean {
  const file = new File([new Blob()], 'affiche.png', { type: 'image/png' });

  return navigator.canShare?.({ files: [file] }) ?? false;
}
