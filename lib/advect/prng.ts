// mulberry32, expressed functionally: state in, {value, nextState} out.
// No module-level mutable state — the caller carries rngState explicitly,
// which is what makes advection reproducible from a seed.
export type RandomDraw = {
  readonly value: number; // [0, 1)
  readonly nextState: number;
};

export function nextRandom(state: number): RandomDraw {
  const a = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return { value, nextState: a };
}
