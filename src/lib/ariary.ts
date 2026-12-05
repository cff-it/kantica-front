// Montants en ariary (cotisations des événements, KAN-120) : des entiers, sans
// décimales. Même écriture que le back (`Ariary::format`) : « 10 000 Ar »,
// chiffres groupés par trois avec une espace fine insécable, puis une espace
// insécable avant « Ar » : un montant ne se coupe jamais en fin de ligne.
export function formatAriary(amount: number): string {
  const digits = String(Math.abs(Math.trunc(amount))).replace(
    /\B(?=(\d{3})+(?!\d))/g,
    '\u202f',
  );

  return `${amount < 0 ? '-' : ''}${digits}\u00a0Ar`;
}

// Montant saisi (« 10 000 », « 10000 ») : un entier une fois les espaces
// retirées, sinon `null` (virgule, point, signe, lettres).
export function parseAriary(value: string): number | null {
  const digits = value.replace(/\s/g, '');

  if (!/^\d+$/.test(digits)) {
    return null;
  }

  const amount = Number(digits);

  return Number.isSafeInteger(amount) ? amount : null;
}
