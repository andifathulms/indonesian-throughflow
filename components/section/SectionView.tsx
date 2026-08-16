import type { Gate } from '../../lib/gates/types';

const REFERENCE_DEPTH_M = 2200; // scales every section to the same vertical axis
const VIEW_WIDTH = 320;
const VIEW_HEIGHT = 160;
const REFERENCE_WIDTH_KM = 160; // widest gate in GATES, for a shared horizontal scale

// Cross-channel depth profile, width and sill to scale — DESIGN.md §5.5.
// This is bathymetric, not velocity: it answers "why does only a fraction
// of the flow pass through here" with geometry, not with a measurement.
export function SectionView({ gate }: { gate: Gate }) {
  const widthPx = Math.max(24, (gate.widthKm / REFERENCE_WIDTH_KM) * VIEW_WIDTH);
  const depthPx = Math.max(8, (gate.sillDepthM / REFERENCE_DEPTH_M) * (VIEW_HEIGHT - 20));
  const xOffset = (VIEW_WIDTH - widthPx) / 2;

  return (
    <svg
      viewBox={`0 -14 ${VIEW_WIDTH} ${VIEW_HEIGHT + 14}`}
      className="w-full max-w-md"
      role="img"
      aria-label={`${gate.nameEn}: ${gate.widthKm} km wide, ${gate.sillDepthM} m sill depth`}
    >
      <line x1={0} y1={10} x2={VIEW_WIDTH} y2={10} stroke="#2E4A56" strokeWidth={1} />
      <path
        d={`M ${xOffset} 10 L ${xOffset} ${10 + depthPx * 0.3} Q ${xOffset} ${10 + depthPx} ${xOffset + widthPx / 2} ${10 + depthPx} Q ${xOffset + widthPx} ${10 + depthPx} ${xOffset + widthPx} ${10 + depthPx * 0.3} L ${xOffset + widthPx} 10 Z`}
        fill="#1C4757"
        stroke="#2A6270"
        strokeWidth={1}
      />
      <line
        x1={xOffset}
        y1={4}
        x2={xOffset + widthPx}
        y2={4}
        stroke="#7FD4C1"
        strokeWidth={1}
      />
      <text x={xOffset + widthPx / 2} y={0} textAnchor="middle" fontSize={10} fill="#7FD4C1" className="font-mono tabular-nums">
        {gate.widthKm} km
      </text>
      <text
        x={xOffset + widthPx / 2}
        y={10 + depthPx + 14}
        textAnchor="middle"
        fontSize={10}
        fill="#2A6270"
        className="font-mono tabular-nums"
      >
        {gate.sillDepthM} m
      </text>
    </svg>
  );
}
