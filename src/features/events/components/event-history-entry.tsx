import { useId, useState } from 'react';

import {
  HISTORY_LINES_FOLD_ABOVE,
  HISTORY_LINES_VISIBLE,
  formatEventHistoryMoment,
  getEventHistoryTitle,
} from '../history';
import type { EventHistoryEntry, EventHistoryLine } from '../types';

// Une valeur : « Motif : Sans motif → Concert », ou « Montant : 5 000 Ar » pour
// une valeur qui n'existait pas. La flèche se lit « devient » ; elle reste
// collée à l'ancienne valeur en fin de ligne. Les retours à la ligne d'un
// message sont gardés.
function HistoryLine({ line }: { line: EventHistoryLine }) {
  return (
    <li className="wrap-anywhere">
      <span className="font-semibold">{`${line.label}\u00a0:`}</span>{' '}
      {line.old !== null ? (
        <>
          <span className="whitespace-pre-line text-muted-foreground">
            {line.old}
          </span>
          <span aria-hidden>{'\u00a0→ '}</span>
          <span className="sr-only">{' devient '}</span>
        </>
      ) : null}
      <span className="whitespace-pre-line">{line.new}</span>
    </li>
  );
}

type EventHistoryEntryItemProps = {
  entry: EventHistoryEntry;
};

// Une ligne de l'historique d'un événement (KAN-123) : ce qui a changé et pour
// qui, quand et par qui, puis chaque valeur avant et après. Une longue liste de
// valeurs (saisie des présences de toute la chorale) se replie sur les 5
// premières ; le bouton reste à sa place une fois la liste dépliée (« Afficher
// moins »), le focus aussi. Une première saisie sans présent le dit. La ligne
// peut recevoir le focus par programme (`tabIndex={-1}`, `data-history-row`) :
// après « Afficher les modifications précédentes » au clavier, il passe à la
// première ligne chargée (`useFirstNewRowFocus`). Ses coins ne s'arrondissent
// qu'au focus : arrondie, sa bordure de séparation (`divide-y`) se relevait
// aux deux bouts.
export function EventHistoryEntryItem({ entry }: EventHistoryEntryItemProps) {
  const linesId = useId();
  const [expanded, setExpanded] = useState(false);
  const folded = entry.lines.length > HISTORY_LINES_FOLD_ABOVE;
  const lines =
    folded && !expanded
      ? entry.lines.slice(0, HISTORY_LINES_VISIBLE)
      : entry.lines;

  return (
    <li
      data-history-row={entry.id}
      tabIndex={-1}
      className="space-y-2 py-4 outline-none first:pt-0 last:pb-0 focus-visible:rounded-md focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <div>
        <p className="text-base font-semibold wrap-anywhere">
          {getEventHistoryTitle(entry)}
        </p>
        <p className="text-base text-muted-foreground wrap-anywhere">
          <time dateTime={entry.created_at}>
            {formatEventHistoryMoment(entry.created_at)}
          </time>
          {` · par ${entry.author}`}
        </p>
      </div>
      {lines.length > 0 ? (
        <ul
          id={linesId}
          className="space-y-1 rounded-xl bg-muted/50 px-3 py-2 text-base"
        >
          {lines.map((line, index) => (
            <HistoryLine key={index} line={line} />
          ))}
        </ul>
      ) : entry.type === 'attendances_recorded' ? (
        <p className="text-base">Aucun présent.</p>
      ) : null}
      {folded ? (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={linesId}
          onClick={() => setExpanded((value) => !value)}
          className="-ml-1 inline-flex min-h-11 items-center rounded-lg px-1 text-base font-semibold text-link outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {expanded
            ? 'Afficher moins'
            : `Afficher les ${entry.lines.length - HISTORY_LINES_VISIBLE} autres`}
        </button>
      ) : null}
    </li>
  );
}
