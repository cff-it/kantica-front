import { useCallback, useRef, type RefObject } from 'react';

// Focus d'une fenêtre ouverte sans `DialogTrigger` (son état est tenu par la
// page) : Radix ne rend le focus qu'à un `DialogTrigger`, il tomberait sinon
// sur la page à la fermeture. `remember` note le bouton qui ouvre la fenêtre
// (l'élément du clic, pas `document.activeElement` : Safari ne donne pas le
// focus à un bouton cliqué) ; `onCloseAutoFocus`, posé sur le contenu de la
// fenêtre, le lui rend sans faire défiler la page. Si ce bouton a disparu
// (sa ligne vient d'être supprimée), le focus va à `fallbackRef`.
export function useReturnFocus(fallbackRef?: RefObject<HTMLElement | null>) {
  const openerRef = useRef<HTMLElement | null>(null);

  const remember = useCallback((opener: HTMLElement) => {
    openerRef.current = opener;
  }, []);

  const onCloseAutoFocus = useCallback(
    (event: Event) => {
      const opener = openerRef.current;
      const target = opener?.isConnected ? opener : fallbackRef?.current;
      openerRef.current = null;

      if (target) {
        event.preventDefault();
        target.focus({ preventScroll: true });
      }
    },
    [fallbackRef],
  );

  return { remember, onCloseAutoFocus };
}
