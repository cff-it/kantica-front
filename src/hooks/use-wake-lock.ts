import { useEffect, useState } from 'react';

// Écran maintenu allumé tant que le composant est monté (KAN-111 : suivre la
// messe sur un téléphone), quand l'appareil le permet (API Screen Wake Lock) et
// que `enabled` le demande (rien à suivre : pas de verrou). Le navigateur
// relâche le verrou quand l'onglet passe en arrière-plan : il est repris au
// retour. Renvoie vrai quand l'écran est effectivement maintenu ; faux si
// l'appareil ne le permet pas, ou l'a refusé (économie d'énergie).
export function useWakeLock(enabled = true): boolean {
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!enabled || !('wakeLock' in navigator)) {
      return;
    }

    let sentinel: WakeLockSentinel | null = null;
    let stopped = false;
    // Une demande à la fois : au montage puis au retour sur l'onglet, deux
    // demandes rapprochées prendraient deux verrous, dont un jamais relâché.
    let requesting = false;

    const request = async () => {
      if (
        requesting ||
        document.visibilityState !== 'visible' ||
        (sentinel && !sentinel.released)
      ) {
        return;
      }

      requesting = true;

      try {
        const lock = await navigator.wakeLock.request('screen');

        if (stopped) {
          void lock.release();

          return;
        }

        sentinel = lock;
        setActive(true);
        lock.addEventListener('release', () => setActive(false));
      } catch {
        setActive(false);
      } finally {
        requesting = false;
      }
    };

    const onVisibilityChange = () => {
      void request();
    };

    void request();
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      stopped = true;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      void sentinel?.release();
      setActive(false);
    };
  }, [enabled]);

  return active;
}
