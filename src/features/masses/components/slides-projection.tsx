import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { useWakeLock } from '@/hooks/use-wake-lock';
import { exitPageFullscreen, isPageFullscreen } from '@/lib/fullscreen';
import { cn } from '@/lib/utils';

import { useSlideSelection } from '../hooks/use-slide-selection';
import { getSlideTitle } from '../slides';
import type { MassSlide } from '../types';
import { SlideView } from './slide-view';

type SlidesProjectionProps = {
  // Messe des diapositives : leurs images se lisent par elle (KAN-127).
  massUuid: string;
  slides: MassSlide[];
  startIndex: number;
  // Fin de la projection, avec la place de la dernière diapositive affichée.
  onClose: (index: number) => void;
  onCloseAutoFocus?: (event: Event) => void;
};

// Temps sans mouvement de la souris avant que les commandes et le pointeur
// disparaissent.
const CONTROLS_DELAY_MS = 2500;

// Glissement du doigt, en pixels, au-delà duquel le geste change de diapositive.
const SWIPE_MIN_PX = 40;

// Projection des diapositives enregistrées (KAN-128, Q31) : une diapositive à
// la fois, aussi grande que l'écran le permet, sur le fond des diapositives.
// L'appelant a demandé le plein écran au clic (`requestPageFullscreen`) ; en
// sortir (Échap, geste ou menu du navigateur) met fin à la projection. Sans
// plein écran (iPhone, refus), la projection occupe toute la fenêtre et Échap
// la ferme. Changer de diapositive : flèches, Page précédente et Page suivante
// (télécommandes de présentation), Espace, Entrée, Retour arrière, Début, Fin ;
// clic ou toucher (tiers gauche : la précédente), glissement du doigt. Les
// commandes (précédente, place, suivante, « Quitter ») apparaissent quand la
// souris bouge, au toucher (le premier ne fait que les montrer) ou au focus du
// clavier (Tab), puis s'effacent avec le pointeur. L'écran reste allumé pendant
// la projection (`useWakeLock`).
export function SlidesProjection({
  massUuid,
  slides,
  startIndex,
  onClose,
  onCloseAutoFocus,
}: SlidesProjectionProps) {
  const current = useSlideSelection(slides, startIndex);
  const slide = slides[current.index];
  const [controlsShown, setControlsShown] = useState(true);
  const hideTimer = useRef<number | undefined>(undefined);
  const overControls = useRef(false);
  const pointerStart = useRef<{
    id: number;
    x: number;
    y: number;
    // Toucher sur des commandes effacées : il ne fait que les montrer.
    revealOnly: boolean;
  } | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useWakeLock(true);

  const close = () => {
    exitPageFullscreen();
    onClose(current.index);
  };

  // Sortie du plein écran : la projection s'arrête avec lui.
  const onFullscreenExit = useEffectEvent(() => {
    onClose(current.index);
  });

  useEffect(() => {
    let entered = isPageFullscreen();

    const onChange = () => {
      if (isPageFullscreen()) {
        entered = true;
      } else if (entered) {
        onFullscreenExit();
      }
    };

    document.addEventListener('fullscreenchange', onChange);

    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      // Projection arrêtée sans « Quitter » (écran quitté, liste vidée) : la
      // page ne reste pas en plein écran.
      exitPageFullscreen();
    };
  }, []);

  const scheduleHide = () => {
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      if (!overControls.current) {
        setControlsShown(false);
      }
    }, CONTROLS_DELAY_MS);
  };

  const revealControls = () => {
    setControlsShown(true);
    scheduleHide();
  };

  // Les commandes se montrent à l'ouverture, le temps de les découvrir.
  useEffect(() => {
    hideTimer.current = window.setTimeout(
      () => setControlsShown(false),
      CONTROLS_DELAY_MS,
    );

    return () => window.clearTimeout(hideTimer.current);
  }, []);

  const go = (target: number) => {
    const next = Math.min(Math.max(target, 0), slides.length - 1);

    if (next !== current.index) {
      current.select(slides[next].uuid, next);
    }
  };

  // Précédente ou suivante depuis les commandes. Après un clic de souris, le
  // focus revient à la projection : sinon Espace, qu'on presse ensuite pour
  // avancer, actionnerait le bouton cliqué (« Précédente »). Au clavier
  // (`detail` à 0), le focus reste sur le bouton.
  const step = (event: MouseEvent<HTMLButtonElement>, delta: number) => {
    go(current.index + delta);

    if (event.detail > 0) {
      contentRef.current?.focus();
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
      case 'PageDown':
        go(current.index + 1);
        break;
      case ' ':
      case 'Enter':
        // Sur une commande, Espace et Entrée l'actionnent.
        if (
          event.target instanceof Element &&
          event.target.closest('button') !== null
        ) {
          return;
        }

        go(current.index + 1);
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
      case 'PageUp':
      case 'Backspace':
        go(current.index - 1);
        break;
      case 'Home':
        go(0);
        break;
      case 'End':
        go(slides.length - 1);
        break;
      default:
        return;
    }

    event.preventDefault();
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const touch = event.pointerType !== 'mouse';

    pointerStart.current =
      event.isPrimary && event.button === 0
        ? {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            revealOnly: touch && !controlsShown,
          }
        : null;

    if (touch) {
      revealControls();
    }
  };

  // Un glissement horizontal change de diapositive (vers la gauche : la
  // suivante) ; un clic ou un toucher sans mouvement aussi, selon sa place,
  // sauf le toucher qui fait apparaître les commandes (pour atteindre
  // « Quitter » sans changer de diapositive).
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = pointerStart.current;
    pointerStart.current = null;

    if (!start || start.id !== event.pointerId) {
      return;
    }

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;

    if (Math.abs(dx) >= SWIPE_MIN_PX && Math.abs(dx) > Math.abs(dy)) {
      go(current.index + (dx < 0 ? 1 : -1));
    } else if (!start.revealOnly && Math.abs(dx) < 10 && Math.abs(dy) < 10) {
      const { left, width } = event.currentTarget.getBoundingClientRect();
      go(current.index + (event.clientX - left < width / 3 ? -1 : 1));
    }
  };

  const first = current.index <= 0;
  const last = current.index >= slides.length - 1;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          close();
        }
      }}
    >
      <DialogContent
        ref={contentRef}
        showCloseButton={false}
        onOpenAutoFocus={(event) => {
          // Le focus sur la projection et non sur une commande : les flèches
          // changent de diapositive, les commandes restent effacées.
          event.preventDefault();
          contentRef.current?.focus();
        }}
        onCloseAutoFocus={onCloseAutoFocus}
        onKeyDown={onKeyDown}
        className={cn(
          'inset-0 block w-auto max-w-none translate-x-0 translate-y-0 overflow-hidden rounded-none bg-slide p-0 text-slide-foreground ring-0 sm:max-w-none',
          'data-open:zoom-in-100 data-closed:zoom-out-100',
          controlsShown ? null : 'cursor-none',
        )}
      >
        <DialogTitle className="sr-only">Projection des diapositives</DialogTitle>
        <DialogDescription className="sr-only">
          Flèches, Espace, clic ou glissement du doigt pour changer de
          diapositive ; Échap ou « Quitter » pour arrêter.
        </DialogDescription>
        <div
          className="absolute inset-0 flex touch-none items-center justify-center select-none"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            pointerStart.current = null;
          }}
          onPointerMove={(event) => {
            if (event.pointerType === 'mouse') {
              revealControls();
            }
          }}
        >
          {slide ? (
            <SlideView
              slide={slide}
              massUuid={massUuid}
              className="w-[min(100vw,calc(100dvh*16/9))]"
            />
          ) : null}
        </div>
        <p aria-live="polite" className="sr-only">
          {slide
            ? `Diapositive ${current.index + 1} sur ${slides.length} : ` +
              getSlideTitle(slide)
            : ''}
        </p>
        <div
          data-shown={controlsShown}
          className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center p-4 opacity-0 transition-opacity duration-200 has-[:focus-visible]:pointer-events-auto has-[:focus-visible]:opacity-100 data-[shown=true]:pointer-events-auto data-[shown=true]:opacity-100"
        >
          <div
            className="flex items-center gap-1 rounded-full bg-background/90 p-1 text-foreground shadow-lg"
            onPointerEnter={() => {
              overControls.current = true;
              setControlsShown(true);
            }}
            onPointerLeave={() => {
              overControls.current = false;
              scheduleHide();
            }}
          >
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Diapositive précédente"
              aria-disabled={first || undefined}
              onClick={(event) => step(event, -1)}
              className="size-11 rounded-full aria-disabled:opacity-50"
            >
              <ChevronLeft aria-hidden className="size-6" />
            </Button>
            <span className="min-w-16 text-center text-base tabular-nums">
              {current.index + 1} / {slides.length}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Diapositive suivante"
              aria-disabled={last || undefined}
              onClick={(event) => step(event, 1)}
              className="size-11 rounded-full aria-disabled:opacity-50"
            >
              <ChevronRight aria-hidden className="size-6" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={close}
              className="h-11 gap-2 rounded-full px-4 text-base font-semibold"
            >
              <X aria-hidden className="size-5" />
              Quitter
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
