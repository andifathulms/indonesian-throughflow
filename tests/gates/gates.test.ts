import { describe, expect, it } from 'vitest';
import { GATES } from '../../lib/gates/gates';
import { cellsAcross, isUnderResolved } from '../../lib/gates/resolution';

describe('gate citation completeness', () => {
  it.each(GATES)('$id carries a non-empty mooring citation', (gate) => {
    expect(gate.citation.authors.length).toBeGreaterThan(0);
    expect(gate.citation.title.length).toBeGreaterThan(0);
    expect(gate.citation.programme.length).toBeGreaterThan(0);
    expect(gate.citation.year).toBeGreaterThan(1990);
  });

  it('every gate transport figure is a finite number, never NaN', () => {
    for (const gate of GATES) {
      expect(Number.isFinite(gate.transportSv)).toBe(true);
    }
  });
});

describe('under-resolved flag', () => {
  it('flags every gate narrower than two OSCAR cells (~55.66 km)', () => {
    for (const gate of GATES) {
      const expected = cellsAcross(gate.widthKm) < 2;
      expect(gate.underResolved).toBe(expected);
    }
  });

  it('flags the named narrow straits from PRD.md §1', () => {
    const bySlug = Object.fromEntries(GATES.map((g) => [g.id, g]));
    expect(bySlug.labani?.underResolved).toBe(true);
    expect(bySlug.lombok?.underResolved).toBe(true);
  });

  it('does not flag a strait clearly wider than two cells', () => {
    expect(isUnderResolved(150)).toBe(false);
  });

  it('flags a strait clearly narrower than two cells', () => {
    expect(isUnderResolved(20)).toBe(true);
  });
});

describe('gate ids', () => {
  it('matches the six passages named in CLAUDE.md, stable and URL-safe', () => {
    const ids = GATES.map((g) => g.id).sort();
    expect(ids).toEqual(['labani', 'lifamatola', 'lombok', 'makassar', 'ombai', 'timor']);
    for (const id of ids) {
      expect(id).toMatch(/^[a-z]+$/);
    }
  });
});
