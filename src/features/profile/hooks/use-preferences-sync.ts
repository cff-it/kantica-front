import { useTheme } from 'next-themes';
import { useCallback, useEffect, useSyncExternalStore } from 'react';

import { useCurrentUser } from '@/features/auth';
import {
  clearLyricsStep,
  readChosenLyricsStep,
  saveLyricsStep,
  subscribeLyricsStep,
} from '@/lib/lyrics-size';

import {
  mayAdoptLocalPreferences,
  savePreferencesOwner,
} from '../preferences-owner';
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
// l'appareil ne passe pas pour un choix. Les choix laissés par un autre compte
// (appareil partagé) ne sont pas repris mais oubliés : le navigateur retient le
// compte à qui ils appartiennent (`preferences-owner.ts`).
export function usePreferencesSync() {
  const { data } = usePreferences();
  const { data: user } = useCurrentUser();
  const userId = user?.id;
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
  const resetTheme = useCallback(() => setTheme('system'), [setTheme]);

  // Lu à la première lecture des préférences, avant que le compte connecté ne
  // soit retenu comme propriétaire (effet suivant, même passage). Rien ne se
  // synchronise tant que ce compte n'est pas connu : un choix du navigateur
  // serait sinon oublié à tort.
  const mayAdoptLocal = useCallback(
    () => userId !== undefined && mayAdoptLocalPreferences(userId),
    [userId],
  );
  const loaded = data !== undefined && userId !== undefined;

  useSyncedPreference({
    account: loaded ? data.theme : undefined,
    local: theme,
    apply: setTheme,
    send: sendTheme,
    reset: resetTheme,
    mayAdoptLocal,
  });
  useSyncedPreference({
    account: loaded ? data.lyrics_size : undefined,
    local: lyricsStep,
    apply: saveLyricsStep,
    send: sendLyricsStep,
    reset: clearLyricsStep,
    mayAdoptLocal,
  });

  useEffect(() => {
    if (loaded) {
      savePreferencesOwner(userId);
    }
  }, [loaded, userId]);
}
