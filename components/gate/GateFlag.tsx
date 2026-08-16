// Invariant 8: every gate narrower than two grid cells renders a visible
// under-resolved flag. Carries text, not just a marker — colour is never
// the only channel (DESIGN.md §10).
export function GateFlag({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1 text-14 font-mono text-shelf border border-hairline border-mooring/60 rounded px-1.5 py-0.5">
      <span aria-hidden>⚠</span>
      {label}
    </span>
  );
}
