import type { AttendanceExternal, FoundExternal } from '../types';
import { AttendanceExternalRow } from './attendance-external-row';
import { AttendanceListSection } from './attendance-list-section';
import { AttendancePersonSearch } from './attendance-person-search';

type AttendanceExternalsSectionProps = {
  // Invités des inscriptions en cours, externes déjà présents, puis ceux
  // ajoutés par la recherche.
  externals: AttendanceExternal[];
  hostNames: ReadonlyMap<number, string>;
  present: ReadonlySet<number>;
  disabled: boolean;
  onToggle: (externalId: number, checked: boolean) => void;
  onPick: (external: FoundExternal) => string;
};

// Section « Externes » de la vue par pupitre (KAN-121), après les membres :
// famille, invités et musiciens, avec la recherche des externes pour en ajouter
// un. Leur présence est enregistrée, mais ne compte pas dans les classements.
export function AttendanceExternalsSection({
  externals,
  hostNames,
  present,
  disabled,
  onToggle,
  onPick,
}: AttendanceExternalsSectionProps) {
  const presentCount = externals.filter((external) =>
    present.has(external.id),
  ).length;

  return (
    <div className="lg:max-w-3xl">
      <AttendanceListSection
        title="Externes"
        aside={
          externals.length > 0 ? (
            <p className="text-base text-muted-foreground tabular-nums">
              {`${presentCount} / ${externals.length} présents`}
            </p>
          ) : null
        }
        description={
          <p className="text-base text-muted-foreground">
            Famille, invités, musiciens : leur présence est enregistrée, sans
            compter dans les classements.
          </p>
        }
        before={
          <AttendancePersonSearch
            label="Ajouter un externe"
            placeholder="Nom ou prénom"
            presentExternalIds={present}
            disabled={disabled}
            onPickExternal={onPick}
          />
        }
        isEmpty={externals.length === 0}
        empty="Aucun externe attendu ni présent."
      >
        {externals.map((external) => (
          <li key={external.id}>
            <AttendanceExternalRow
              external={external}
              hostName={
                external.guest_of === null
                  ? null
                  : (hostNames.get(external.guest_of) ?? null)
              }
              checked={present.has(external.id)}
              disabled={disabled}
              onChange={(checked) => onToggle(external.id, checked)}
            />
          </li>
        ))}
      </AttendanceListSection>
    </div>
  );
}
