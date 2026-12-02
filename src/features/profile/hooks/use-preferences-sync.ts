import { useTheme } from 'next-themes';
import { useCallback, useSyncExternalStore } from 'react';

import {
  readChosenLyricsStep,
  saveLyricsStep,
  subscribeLyricsStep,
} from '@/lib/lyrics-size';

import { usePreferences } from './use-preferences';
import { useSyncedPreference } from './use-synced-preference';
import { useUpdatePreferences } from './use-update-preferences';

type Theme = 'light' | 'dark';

// Thème et taille du texte des paroles suivis par le compte (KAN-103), monté
// une fois par `AppLayout`. À la première lecture des préférences, une valeur
// que le compte n'a pas encore est prise dans ce navigateur, si elle y a été
// choisie, et enregistrée ; une valeur qu'il a s'applique ici (autre appareil,
// nouvelle connexion). Ensuite, chaque choix fait dans ce navigateur (barre
// latérale, Profil, fiche d'un chant, « Préférences ») part au compte. Le
// thème « système » (rien de choisi) n'est jamais envoyé : un changement de
// l'appareil ne passe pas pour un choix.
export function usePreferencesSync() {
  const { data } = usePreferences();
  const { mutate } = useUpdatePreferences();
  const { theme: chosenTheme, setTheme } = useTheme();
  const lyricsStep = useSyncExternalStore(
    subscribeLyricsStep,
    readChosenLyricsStep,
  );
  const theme: Theme | null =
    chosenTheme === 'light' || chosenTheme === 'dark' ? chosenTheme : null;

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
