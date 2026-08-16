import type { Dictionary } from '../../lib/i18n/dictionary';

// The honesty contract — never optional, never collapsed by default.
// DESIGN.md §9: what the field is, the active state, the resolution
// caveat, and the dataset version/DOI.
export function Legend({
  dictionary,
  monthLabel,
  ensoLabel,
  datasetVersion,
  doi,
}: {
  dictionary: Dictionary;
  monthLabel: string;
  ensoLabel: string;
  datasetVersion: string;
  doi: string;
}) {
  return (
    <aside
      aria-label={dictionary.legend.title}
      className="font-mono text-14 text-shelf bg-abyssal/90 border border-hairline border-contour p-4 space-y-2 max-w-sm"
    >
      <h2 className="text-16 font-display text-shelf">{dictionary.legend.title}</h2>
      <p>{dictionary.legend.derivation}</p>
      <p className="tabular-nums">{dictionary.legend.activeState(monthLabel, ensoLabel)}</p>
      <p>{dictionary.legend.resolutionCaveat}</p>
      <p className="text-mooring">{dictionary.legend.datasetVersion(datasetVersion, doi)}</p>
    </aside>
  );
}
