import { useEffect, useRef } from 'react';

// Une préférence que le compte garde pour ce navigateur (KAN-103 : thème,
// taille du texte des paroles). `account` : la valeur du compte, null s'il n'en
// a pas encore, undefined tant qu'elle n'est pas lue ; `local` : la valeur
// choisie dans ce navigateur, null si personne n'y a rien choisi (thème
// « système », taille par défaut).
//
// À la première lecture, la valeur du compte s'applique ici (`apply`) ; s'il
// n'en a pas, celle choisie dans le navigateur lui est envoyée (`send`), et
// rien si elle n'a pas été choisie : une valeur par défaut envoyée passerait
// pour un choix et écraserait, sur un autre appareil, un vrai réglage (revue de
// la PR). Ensuite, seul un nouveau choix fait ici part au compte : la valeur
// locale est comparée à la dernière vue et à la dernière connue du compte,
// jamais au cache. Ainsi, le rendu intermédiaire qui précède l'application
// d'une valeur du compte ne la renvoie pas, et un envoi en échec (cache relu)
// ne repart pas en boucle.
export function useSyncedPreference<T>(
  account: T | null | undefined,
  local: T | null,
  apply: (value: T) => void,
  send: (value: T) => void,
) {
  const state = useRef<{ account: T | null; seen: T | null } | null>(null);

  useEffect(() => {
    if (account === undefined) {
      return;
    }

    const current = state.current;

    if (current === null) {
      state.current = { account: account ?? local, seen: local };

      if (account === null) {
        if (local !== null) {
          send(local);
        }
      } else if (account !== local) {
        apply(account);
      }

      return;
    }

    if (local === current.seen) {
      return;
    }

    current.seen = local;

    if (local !== null && local !== current.account) {
      current.account = local;
      send(local);
    }
  }, [account, local, apply, send]);
}
