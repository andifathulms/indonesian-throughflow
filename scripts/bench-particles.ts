import { seedParticles } from '../lib/advect/seed';
import { stepParticles } from '../lib/advect/step';
import { SEED_POINTS } from '../lib/advect/seedPoints';
import { GRID } from './lib/grid';
import { buildLandMask, buildVelocityLayer } from './lib/synthetic-field';

// CPU-only proxy for the particle budget: measures lib/advect throughput in
// Node, useful as a pipeline smoke test and a lower bound. It is NOT the
// mid-range-phone GPU benchmark CLAUDE.md requires before any UI ships —
// that must be run in a real browser on a real mid-range device once the
// WebGL2 particle renderer exists (M1). See CLAUDE.md "Benchmark particles
// at M1, before any UI".

const PARTICLE_BUDGET = 20_000;
const TARGET_STEPS_PER_SECOND = 60;
const DT_SECONDS = 3600;

function main(): void {
  const landMask = buildLandMask(GRID);
  const { uMps, vMps } = buildVelocityLayer(GRID, landMask, 1, 'neutral');
  const field = { bounds: GRID, uMps, vMps };
  const mask = { bounds: GRID, mask: landMask };

  let state = seedParticles(PARTICLE_BUDGET, SEED_POINTS, 1);

  const warmupSteps = 5;
  for (let i = 0; i < warmupSteps; i += 1) {
    state = stepParticles(state, field, mask, SEED_POINTS, DT_SECONDS);
  }

  const measuredSteps = 60;
  const start = process.hrtime.bigint();
  for (let i = 0; i < measuredSteps; i += 1) {
    state = stepParticles(state, field, mask, SEED_POINTS, DT_SECONDS);
  }
  const end = process.hrtime.bigint();

  const elapsedMs = Number(end - start) / 1e6;
  const msPerStep = elapsedMs / measuredSteps;
  const stepsPerSecond = 1000 / msPerStep;

  console.warn(
    `[bench:particles] ${PARTICLE_BUDGET} particles, ${measuredSteps} steps, ` +
      `${msPerStep.toFixed(3)} ms/step (CPU, Node) -> ${stepsPerSecond.toFixed(1)} steps/s`
  );

  if (stepsPerSecond < TARGET_STEPS_PER_SECOND) {
    console.warn(
      `[bench:particles] below the ${TARGET_STEPS_PER_SECOND} steps/s target on CPU alone. ` +
        'This is expected before the GPU path exists — advection ships on WebGL2, with this ' +
        'as the correctness/throughput floor, not the shipped frame-rate number.'
    );
  } else {
    console.warn(`[bench:particles] OK — meets the ${TARGET_STEPS_PER_SECOND} steps/s floor on CPU.`);
  }
}

main();
