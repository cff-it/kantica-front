// UUID lu dans une adresse (messes depuis KAN-105, membres depuis KAN-113), en
// minuscules comme le back les range ; sinon `null`, et la page affiche
// « introuvable » sans appeler le back. Un ancien numéro (`/members/42`) n'en
// est pas un.
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function parseUuid(value: string | undefined): string | null {
  return value && UUID_PATTERN.test(value) ? value.toLowerCase() : null;
}
