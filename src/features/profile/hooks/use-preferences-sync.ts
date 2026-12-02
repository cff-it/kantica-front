import { useTheme } from 'next-themes';
import { useCallback, useSyncExternalStore } from 'react';

import {
  readLyricsStep,
  saveLyricsStep,
  subscribeLyricsStep,
} from '@/lib/lyrics-size';

import { usePreferences } from './use-preferences';
import { useSyncedPreference } from './use-synced-preference';
import { useUpdatePreferences } from './use-update-preferences';

type Theme = 'light' | 'dark';

// Thème et taille du texte des paroles suivis par le compte (KAN-103), monté
// une fois par `AppLayout`. À la première lecture des préférences, une valeur
// que le compte n'a pas encore est prise dans ce navigateur et enregistrée ;
// une valeur qu'il a s'applique ici (autre appareil, nouvelle connexion).
// Ensuite, chaque changement fait dans ce navigateur (barre latérale, Profil,
// fiche d'un chant, « Préférences ») part au compte. Le thème suivi est celui
// affiché : en mode « système », un changement de l'appareil part aussi.
export function usePreferencesSync() {
  const { data } = usePreferences();
  const { mutate } = useUpdatePreferences();
  const { resolvedTheme, setTheme } = useTheme();
  const lyricsStep = useSyncExternalStore(subscribeLyricsStep, readLyricsStep);
  const theme: Theme | undefined =
    resolvedTheme === 'light' || resolvedTheme === 'dark'
      ? resolvedTheme
      : undefined;

  const sendTheme = useCallback(
    (value: Theme) => mutate({ theme: value }),
    [mutate],
  );
  const sendLyricsStep = useCallback(
    (value: number) => mutate({ lyrics_size: value }),
    [mutate],
  );

  useSyncedPreference(data?.theme, theme, setTheme, sendTheme);
  useSyncedPreference(
    data?.lyrics_size,
    lyricsStep,
    saveLyricsStep,
    sendLyricsStep,
  );
}
