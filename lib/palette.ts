// Single source of truth for DESIGN.md §4's colour tokens — imported by
// tailwind.config.ts for class names and by canvas-drawing components that
// can't use Tailwind classes. Never duplicate these hex values elsewhere.
export const PALETTE = {
  abyssal: '#0A1A24',
  deep: '#12303F',
  slope: '#1C4757',
  shelf: '#2A6270',
  land: '#1A1F1E',
  contour: '#2E4A56',
  northPacific: '#E8B44A',
  southPacific: '#C4614A',
  mooring: '#7FD4C1',
} as const;
