// Coordonnées GPS d'un lieu (KAN-117), en degrés décimaux : collées depuis une
// carte (« -18.9137, 47.5361 », la forme que copie Google Maps), ou écrites à
// la française (« -18,9137 ; 47,5361 », « -18,9137 47,5361 »).
export type Coordinates = {
  latitude: number;
  longitude: number;
};

// Décimales à point : virgule, point-virgule ou espace entre les deux nombres.
const DOT_DECIMALS = /^(-?\d{1,3}(?:\.\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:\.\d+)?)$/;
// Décimales à virgule : point-virgule, espace ou « , » suivie d'une espace.
const COMMA_DECIMALS =
  /^(-?\d{1,3}(?:,\d+)?)\s*(?:[;\s]|,\s)\s*(-?\d{1,3}(?:,\d+)?)$/;

// Latitude et longitude lues dans le texte collé, ou null s'il ne se lit pas
// (forme inconnue, latitude hors de -90 à 90, longitude hors de -180 à 180).
export function parseCoordinates(text: string): Coordinates | null {
  const value = text.trim();
  const match = DOT_DECIMALS.exec(value) ?? COMMA_DECIMALS.exec(value);

  if (!match) {
    return null;
  }

  const latitude = Number(match[1].replace(',', '.'));
  const longitude = Number(match[2].replace(',', '.'));

  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    return null;
  }

  return { latitude, longitude };
}

// « -18.9137, 47.5361 » : coordonnées d'un lieu telles qu'on les recolle.
export function formatCoordinates(place: {
  latitude: number | null;
  longitude: number | null;
}): string {
  return place.latitude === null || place.longitude === null
    ? ''
    : `${place.latitude}, ${place.longitude}`;
}
