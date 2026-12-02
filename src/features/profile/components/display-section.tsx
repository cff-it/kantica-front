import { useId } from 'react';

import { TextSizeButtons } from '@/components/common/text-size-buttons';
import { ThemeSwitch } from '@/components/common/theme-switch';
import { useLyricsSize } from '@/hooks/use-lyrics-size';

import { getLyricsStepLabel } from '../preferences';
import { ProfileControlRow, ProfileSection } from './profile-section';

// « Affichage » de « Préférences » (KAN-103) : le thème et la taille du texte
// des paroles, les mêmes réglages que la barre latérale, le Profil et la fiche
// d'un chant. Ils sont gardés par le navigateur et suivis par le compte
// (`usePreferencesSync`, monté par `AppLayout`).
export function DisplaySection() {
  const themeLabelId = useId();
  const sizeLabelId = useId();
  const size = useLyricsSize();

  return (
    <ProfileSection
      title="Affichage"
      description="Enregistrés sur votre compte : vous les retrouvez sur chaque appareil."
    >
      <ProfileControlRow label="Mode sombre" labelId={themeLabelId}>
        <ThemeSwitch labelId={themeLabelId} />
      </ProfileControlRow>
      <li className="flex min-h-16 items-center justify-between gap-4 px-6 py-3">
        <div className="min-w-0">
          <p id={sizeLabelId} className="text-lg font-semibold">
            Taille du texte des paroles
          </p>
          {/* Annoncé après chaque appui sur « A− » ou « A+ ». */}
          <p aria-live="polite" className="text-muted-foreground">
            {getLyricsStepLabel(size.step)}
          </p>
        </div>
        <div
          role="group"
          aria-labelledby={sizeLabelId}
          className="flex shrink-0 gap-2"
        >
          <TextSizeButtons
            size={size}
            className="border border-border bg-background aria-disabled:hover:bg-background dark:aria-disabled:hover:bg-background"
          />
        </div>
      </li>
    </ProfileSection>
  );
}
