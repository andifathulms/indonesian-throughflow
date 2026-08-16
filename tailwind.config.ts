import type { Config } from 'tailwindcss';

// Tokens sourced verbatim from DESIGN.md §1 (house layer) and §4 (colour).
// Never use raw hex in components — reference these tokens instead.
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        abyssal: '#0A1A24',
        deep: '#12303F',
        slope: '#1C4757',
        shelf: '#2A6270',
        land: '#1A1F1E',
        contour: '#2E4A56',
        'north-pacific': '#E8B44A',
        'south-pacific': '#C4614A',
        mooring: '#7FD4C1',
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
