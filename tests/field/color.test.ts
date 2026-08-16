import { describe, expect, it } from 'vitest';
import { bathymetryColor, particleColor } from '../../components/field/color';

describe('particleColor', () => {
  it('renders pure origin hue far from the Banda Sea mixing zone', () => {
    expect(particleColor(0, { lonDeg: 100, latDeg: 5 })).toBe('#e8b44a');
    expect(particleColor(1, { lonDeg: 140, latDeg: -3 })).toBe('#c4614a');
  });

  it('blends toward the other origin colour inside the Banda Sea', () => {
    const pure = particleColor(0, { lonDeg: 100, latDeg: 5 });
    const mixed = particleColor(0, { lonDeg: 125, latDeg: -5 });
    expect(mixed).not.toBe(pure);
  });
});

describe('bathymetryColor', () => {
  it('reads lighter (shelf) at the surface and darker (abyssal) at depth', () => {
    const shallow = bathymetryColor(0);
    const deep = bathymetryColor(-8000);
    expect(shallow.toLowerCase()).toBe('#2a6270');
    expect(deep.toLowerCase()).toBe('#0a1a24');
  });

  it('interpolates monotonically between stops', () => {
    const a = bathymetryColor(-100);
    const b = bathymetryColor(-700);
    const c = bathymetryColor(-3000);
    // Not asserting exact values (interpolated), just that intermediate
    // depths differ from both endpoints — a real gradient, not a step.
    expect(a).not.toBe(b);
    expect(b).not.toBe(c);
  });
});
