// Plein écran de toute la page (API Fullscreen), pour projeter (KAN-128). À
// demander pendant le geste qui le déclenche (clic, touche) : le navigateur
// refuse sinon. Sans l'API (Safari sur iPhone) ou après un refus, rien ne se
// passe : l'appelant occupe alors toute la fenêtre, sans plein écran.
export function requestPageFullscreen(): void {
  const root = document.documentElement;

  if (
    document.fullscreenElement ||
    typeof root.requestFullscreen !== 'function'
  ) {
    return;
  }

  root.requestFullscreen({ navigationUI: 'hide' }).catch(() => undefined);
}

export function exitPageFullscreen(): void {
  if (!document.fullscreenElement) {
    return;
  }

  document.exitFullscreen().catch(() => undefined);
}

export function isPageFullscreen(): boolean {
  return document.fullscreenElement !== null;
}
