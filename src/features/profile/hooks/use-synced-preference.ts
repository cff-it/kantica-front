import { useEffect, useRef } from 'react';

type SyncedPreferenceOptions<T> = {
  // Valeur du compte : null s'il n'en a pas encore, undefined tant qu'elle
  // n'est pas lue.
  account: T | null | undefined;
  // Valeur choisie dans ce navigateur : null si personne n'y a rien choisi
  // (thème « système », taille par défaut).
  local: T | null;
  // Applique une valeur du compte dans ce navigateur.
  apply: (value: T) => void;
  // Envoie un choix de ce navigateur au compte.
  send: (value: T) => void;
  // Oublie le choix de ce navigateur (retour à la valeur par défaut).
  reset: () => void;
  // Les choix de ce navigateur appartiennent-ils au compte connecté ?
  mayAdoptLocal: () => boolean;
};

// Une préférence que le compte garde pour ce navigateur (KAN-103 : thème,
// taille du texte des paroles).
//
// À la première lecture, la valeur du compte s'applique ici. S'il n'en a pas,
// le choix fait dans ce navigateur lui est envoyé, rien s'il n'y en a pas : une
// valeur par défaut envoyée passerait pour un choix et écraserait, sur un autre
// appareil, un vrai réglage (revue de la PR). Un choix laissé par un autre
// compte (appareil partagé, `mayAdoptLocal`) n'est pas envoyé mais oublié : les
// préférences sont propres à chacun (revue de la PR).
//
// Ensuite, seul un nouveau choix fait ici part au compte : la valeur locale est
// comparée à la dernière vue et à la dernière connue du compte, jamais au
// cache. Ainsi, le rendu intermédiaire qui précède l'application d'une valeur
// du compte ne la renvoie pas, et un envoi en échec (cache relu) ne repart pas
// en boucle.
export function useSyncedPreference<T>({
  account,
  local,
  apply,
  send,
  reset,
  mayAdoptLocal,
}: SyncedPreferenceOptions<T>) {
  const state = useRef<{ account: T | null; seen: T | null } | null>(null);

  useEffect(() => {
    if (account === undefined) {
      return;
    }

    const current = state.current;

    if (current === null) {
      if (account !== null) {
        state.current = { account, seen: local };

        if (account !== local) {
          apply(account);
        }
      } else if (local !== null && mayAdoptLocal()) {
        state.current = { account: local, seen: local };
        send(local);
      } else {
        state.current = { account: null, seen: local };

        if (local !== null) {
          reset();
        }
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
  }, [account, local, apply, send, reset, mayAdoptLocal]);
}
