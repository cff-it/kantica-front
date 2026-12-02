import { useEffect, useRef } from 'react';

// Une préférence que le compte garde pour ce navigateur (KAN-103 : thème,
// taille du texte des paroles). `account` : la valeur du compte, null s'il n'en
// a pas encore, undefined tant qu'elle n'est pas lue ; `local` : celle de ce
// navigateur, undefined tant qu'elle n'est pas connue.
//
// À la première lecture, la valeur du compte s'applique ici (`apply`) ; s'il
// n'en a pas, celle du navigateur lui est envoyée (`send`). Ensuite, seul un
// changement fait ici part au compte : la valeur locale est comparée à la
// dernière vue et à la dernière connue du compte, jamais au cache. Ainsi, le
// rendu intermédiaire qui précède l'application d'une valeur du compte ne la
// renvoie pas, et un envoi en échec (cache relu) ne repart pas en boucle.
export function useSyncedPreference<T>(
  account: T | null | undefined,
  local: T | undefined,
  apply: (value: T) => void,
  send: (value: T) => void,
) {
  const state = useRef<{ account: T; seen: T } | null>(null);

  useEffect(() => {
    if (account === undefined || local === undefined) {
      return;
    }

    const current = state.current;

    if (current === null) {
      if (account === null) {
        state.current = { account: local, seen: local };
        send(local);
      } else {
        state.current = { account, seen: local };

        if (account !== local) {
          apply(account);
        }
      }

      return;
    }

    if (local === current.seen) {
      return;
    }

    current.seen = local;

    if (local !== current.account) {
      current.account = local;
      send(local);
    }
  }, [account, local, apply, send]);
}
