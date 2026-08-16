'use client';

import Link from 'next/link';
import type { Gate } from '../../lib/gates/types';
import type { GridBounds } from '../../lib/field/types';
import { projectToFraction } from '../field/project';

// Cool, bright cyan against the warm particle flow — DESIGN.md §4:
// "warm means modelled field, cool-bright means measured instrument."
export function GateMarker({
  gate,
  bounds,
  locale,
  openLabel,
}: {
  gate: Gate;
  bounds: GridBounds;
  locale: 'id' | 'en';
  openLabel: string;
}) {
  const { xFrac, yFrac } = projectToFraction({ lonDeg: gate.lonDeg, latDeg: gate.latDeg }, bounds);

  return (
    <Link
      href={`/${locale}/gerbang/${gate.id}`}
      title={openLabel}
      aria-label={`${locale === 'id' ? gate.nameId : gate.nameEn} — ${openLabel}`}
      className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
      style={{ left: `${xFrac * 100}%`, top: `${yFrac * 100}%` }}
    >
      <span
        className={`block w-2.5 h-2.5 rounded-full border border-mooring ${
          gate.underResolved ? 'bg-transparent' : 'bg-mooring'
        }`}
      />
    </Link>
  );
}
