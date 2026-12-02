import { useId } from 'react';

import { SONG_LIST_COLUMN_OPTIONS } from '../preferences';
import type { SongListColumn } from '../types';
import { ProfileSection } from './profile-section';

type SongListColumnsSectionProps = {
  columns: readonly SongListColumn[];
  // Chaque case s'enregistre aussitôt.
  onToggle: (column: SongListColumn, shown: boolean) => void;
};

// « Liste du répertoire » de « Préférences » (KAN-103) : les informations
// montrées pour chaque chant, en plus du titre, de la page du livret et des
// boutons « Écouter » et « Partition », toujours là. Une case par information,
// toute la ligne la coche ; la case porte le nom de l'information, sa phrase en
// description (sans quoi le lecteur d'écran lirait tout d'un bloc).
export function SongListColumnsSection({
  columns,
  onToggle,
}: SongListColumnsSectionProps) {
  const baseId = useId();

  return (
    <ProfileSection
      title="Liste du répertoire"
      description="Le titre, la page du livret et les boutons « Écouter » et « Partition » sont toujours affichés. Choisissez les autres informations de chaque chant."
    >
      {SONG_LIST_COLUMN_OPTIONS.map(({ value, label, description }) => (
        <li key={value}>
          <label className="flex min-h-16 cursor-pointer items-center gap-4 px-6 py-3 transition-colors hover:bg-muted/50 has-focus-visible:bg-muted/50">
            <input
              type="checkbox"
              aria-labelledby={`${baseId}-${value}`}
              aria-describedby={
                description ? `${baseId}-${value}-description` : undefined
              }
              checked={columns.includes(value)}
              onChange={(event) => onToggle(value, event.target.checked)}
              className="size-5 shrink-0 cursor-pointer accent-primary"
            />
            <span className="min-w-0">
              <span
                id={`${baseId}-${value}`}
                className="block text-lg font-semibold"
              >
                {label}
              </span>
              {description ? (
                <span
                  id={`${baseId}-${value}-description`}
                  className="block text-muted-foreground"
                >
                  {description}
                </span>
              ) : null}
            </span>
          </label>
        </li>
      ))}
    </ProfileSection>
  );
}
