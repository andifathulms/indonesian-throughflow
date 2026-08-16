'use client';

import type { EnsoState } from '../../lib/manifest';

// Three discrete states, not a dial and not a slider — ENSO phase is
// categorical, not a position on a loop or a line. DESIGN.md §7.
export function EnsoSwitch({
  value,
  onChange,
  label,
  labels,
}: {
  value: EnsoState;
  onChange: (state: EnsoState) => void;
  label: string;
  labels: { elNino: string; neutral: string; laNina: string };
}) {
  const options: { state: EnsoState; text: string }[] = [
    { state: 'el-nino', text: labels.elNino },
    { state: 'neutral', text: labels.neutral },
    { state: 'la-nina', text: labels.laNina },
  ];

  return (
    <div role="radiogroup" aria-label={label} className="flex flex-col gap-1">
      {options.map((option) => {
        const active = option.state === value;
        return (
          <button
            key={option.state}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.state)}
            className={`px-3 py-1 text-14 font-mono text-left rounded border transition-colors duration-state ${
              active ? 'border-mooring text-mooring' : 'border-contour text-shelf'
            }`}
          >
            {option.text}
          </button>
        );
      })}
    </div>
  );
}
