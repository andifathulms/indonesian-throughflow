import type { Config } from 'tailwindcss';
import { PALETTE } from './lib/palette';

// Tokens sourced verbatim from DESIGN.md §1 (house layer) and §4 (colour).
// Never use raw hex in components — reference these tokens instead.
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        abyssal: PALETTE.abyssal,
        deep: PALETTE.deep,
        slope: PALETTE.slope,
        shelf: PALETTE.shelf,
        land: PALETTE.land,
        contour: PALETTE.contour,
        'north-pacific': PALETTE.northPacific,
        'south-pacific': PALETTE.southPacific,
        mooring: PALETTE.mooring,
      },
      fontFamily: {
        display: ['var(--font-bitter)', 'serif'],
        body: ['var(--font-karla)', 'sans-serif'],
        mono: ['var(--font-plex-mono)', 'monospace'],
      },
      fontSize: {
        14: ['14px', { lineHeight: '1.4' }],
        16: ['16px', { lineHeight: '1.5' }],
        18: ['18px', { lineHeight: '1.5' }],
        22: ['22px', { lineHeight: '1.4' }],
        28: ['28px', { lineHeight: '1.3' }],
        36: ['36px', { lineHeight: '1.2' }],
        46: ['46px', { lineHeight: '1.1' }],
      },
      spacing: {
        1: '4px',
        2: '8px',
        3: '12px',
        4: '16px',
        6: '24px',
        8: '32px',
        12: '48px',
        16: '64px',
        24: '96px',
        32: '128px',
      },
      borderRadius: {
        DEFAULT: '2px',
      },
      borderWidth: {
        hairline: '0.5px',
      },
      transitionDuration: {
        fast: '120ms',
        state: '240ms',
        field: '600ms',
      },
      transitionTimingFunction: {
        orchestrated: 'cubic-bezier(0.2, 0, 0, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
