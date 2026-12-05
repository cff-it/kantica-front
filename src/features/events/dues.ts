import { formatAriary } from '@/lib/ariary';
import { toChoirDateInput } from '@/lib/choir-time';

import type { DuesPaymentFormInput, DuesPaymentFormValues } from './schemas';
import type { DuesPaymentInput, DuesSituation, EventDuesRow } from './types';
import { formatGuestsCount } from './utils';

// Cotisations des événements (KAN-120) : libellés et mise en forme partagés
// par la fiche, le tableau des cotisations et « Mes cotisations ».

// Ce qu'une situation dit en un mot : il reste à payer, tout est payé, il y a
// un trop-perçu à rendre (inscription ou événement annulés après un
// paiement), ou rien n'est dû.
export type DuesState = 'owing' | 'settled' | 'overpaid' | 'none';

export function getDuesState(situation: DuesSituation): DuesState {
  if (situation.overpaid > 0) {
    return 'overpaid';
  }

  if (situation.remaining > 0) {
    return 'owing';
  }

  return situation.due > 0 ? 'settled' : 'none';
}

// Libellé du badge d'une situation : « Reste 15 000 Ar », « Tout payé »,
// « À rendre 8 000 Ar » (« À vous rendre » pour le compte connecté), « Rien à
// payer ».
export function getDuesStateLabel(
  situation: DuesSituation,
  own = false,
): string {
  switch (getDuesState(situation)) {
    case 'owing':
      return `Reste ${formatAriary(situation.remaining)}`;
    case 'settled':
      return 'Tout payé';
    case 'overpaid':
      return `${own ? 'À vous rendre' : 'À rendre'} ${formatAriary(situation.overpaid)}`;
    case 'none':
      return 'Rien à payer';
  }
}

const paidOnFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

// Jour d'un paiement (« 2026-12-01 », sans heure) : « 1er décembre 2026 »,
// « 5 décembre 2026 ». Lu en UTC : le fuseau de l'appareil ne change pas le
// jour.
export function formatPaidOn(value: string): string {
  return paidOnFormatter
    .formatToParts(new Date(`${value}T00:00:00Z`))
    .map(({ type, value: part }) =>
      type === 'day' && part === '1' ? '1er' : part,
    )
    .join('');
}

// Pour qui la cotisation est due : « pour vous », « pour vous et 1 invité »
// (compte connecté) ; « sans invité », « avec 2 invités » (tableau).
export function formatDuesPeople(guestsCount: number, own = false): string {
  if (own) {
    return guestsCount > 0
      ? `pour vous et ${formatGuestsCount(guestsCount)}`
      : 'pour vous';
  }

  return guestsCount > 0 ? `avec ${formatGuestsCount(guestsCount)}` : 'sans invité';
}

// Rappel de la fenêtre d'inscription : « Cotisation : 10 000 Ar par personne,
// soit 20 000 Ar pour vous et 1 invité. », suivi des invités choisis.
export function formatSubscriptionDues(
  duesAmount: number,
  guestsCount: number,
): string {
  const total = duesAmount * (guestsCount + 1);

  return `Cotisation : ${formatAriary(duesAmount)} par personne, soit ${formatAriary(total)} ${formatDuesPeople(guestsCount, true)}.`;
}

// Rappel de la fenêtre d'annulation : un inscrit qui annule ne doit plus rien,
// et ce qu'il a payé est à lui rendre. Null quand la cotisation ne le concerne
// pas (aucun dû, aucun paiement).
export function getCancelDuesNotice(
  situation: DuesSituation | null | undefined,
): string | null {
  if (!situation) {
    return null;
  }

  if (situation.paid > 0) {
    return `Vous ne devrez plus la cotisation ; les ${formatAriary(situation.paid)} déjà payés seront à vous rendre.`;
  }

  return situation.due > 0 ? 'Vous ne devrez plus la cotisation.' : null;
}

// Invités comptés dans un dû : le dû est le montant par personne pour
// l'inscrit et chacun de ses invités. Null sans dû (inscription ou événement
// annulés) ou sans montant. La division est exacte : le back ne range aucun
// dû, il le calcule dans la même réponse avec le montant du moment
// (`DuesSituation`), même après un changement de ce montant.
export function getDuesGuestsCount(
  due: number,
  duesAmount: number | null,
): number | null {
  if (!duesAmount || due <= 0) {
    return null;
  }

  return Math.max(0, Math.round(due / duesAmount) - 1);
}

// « 2 inscrits doivent encore », « 1 inscrit a tout payé » : totaux du
// tableau (une ligne par inscrit, qui paie aussi pour ses invités).
export function formatOwingCount(count: number): string {
  return count > 1
    ? `${count} inscrits doivent encore`
    : `${count} inscrit doit encore`;
}

export function formatSettledCount(count: number): string {
  return count > 1
    ? `${count} inscrits ont tout payé`
    : `${count} inscrit a tout payé`;
}

// Un paiement se saisit pour une inscription en cours qui doit encore, sur un
// événement qui n'est pas annulé (le back refuse le reste).
export function canRecordDuesPayment(
  row: EventDuesRow,
  eventCancelled: boolean,
): boolean {
  return (
    !eventCancelled && row.subscription.cancelled_at === null && row.remaining > 0
  );
}

// Pourquoi « Enregistrer un paiement » n'a plus rien à enregistrer, ou `null` :
// la ligne relue dans le tableau a changé pendant que la fenêtre était ouverte
// (paiement saisi ailleurs, inscription ou événement annulés).
export function getDuesPaymentClosedReason(
  row: EventDuesRow,
  eventCancelled: boolean,
): string | null {
  if (canRecordDuesPayment(row, eventCancelled)) {
    return null;
  }

  if (eventCancelled) {
    return "L'événement a été annulé : il ne prend plus de paiement.";
  }

  return row.subscription.cancelled_at !== null
    ? "Cette inscription a été annulée : plus rien n'est dû."
    : 'Tout est payé : plus rien à enregistrer.';
}

// Identifiant d'une ligne du tableau des cotisations : le focus y revient
// quand le bouton qui avait ouvert une fenêtre a disparu.
export function getDuesRowId(memberId: number): string {
  return `dues-row-${memberId}`;
}

// « Enregistrer un paiement » : le reste à payer proposé (le plus courant :
// tout payer d'un coup), le jour même.
export function getDuesPaymentDefaults(
  remaining: number,
): DuesPaymentFormInput {
  return {
    amount: String(remaining),
    paid_on: toChoirDateInput(),
    comment: '',
  };
}

// Corps de l'envoi, à partir des valeurs validées : le montant y est déjà un
// nombre, le commentaire nettoyé.
export function toDuesPaymentInput(
  memberId: number,
  values: DuesPaymentFormValues,
): DuesPaymentInput {
  return {
    member_id: memberId,
    amount: values.amount,
    paid_on: values.paid_on,
    comment: values.comment === '' ? null : values.comment,
  };
}
