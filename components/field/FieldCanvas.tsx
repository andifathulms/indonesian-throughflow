'use client';

import { useEffect, useRef, useState } from 'react';
import { fetchManifest, loadGrayscalePixels } from './loadAssets';
import { bathymetryColor, particleColor } from './color';
import { decodeVelocityField, dequantize } from '../../lib/field/decode';
import { integrateStreamline } from '../../lib/field/streamline';
import { seedParticles } from '../../lib/advect/seed';
import { stepParticles } from '../../lib/advect/step';
import { SEED_POINTS } from '../../lib/advect/seedPoints';
import type { Manifest, EnsoState } from '../../lib/manifest';
import type { GridBounds, LandMask, LonLat, VelocityField } from '../../lib/field/types';
import type { ParticleState } from '../../lib/advect/types';

const PARTICLE_COUNT = 1200;
const TRAIL_LENGTH = 8;
const DT_SECONDS = 1800; // simulated seconds advected per animation frame
const RNG_SEED = 20260817;

type BathymetryLayer = {
  readonly bounds: GridBounds;
  readonly mask: LandMask;
  readonly depthM: Float32Array;
};

async function loadBathymetry(manifest: Manifest, basePath: string): Promise<BathymetryLayer> {
  const { widthPx, heightPx } = manifest.grid;
  const [depthBytes, maskBytes] = await Promise.all([
    loadGrayscalePixels(`${basePath}/data/${manifest.bathymetry.depthFile}`, widthPx, heightPx),
    loadGrayscalePixels(`${basePath}/data/${manifest.bathymetry.landMaskFile}`, widthPx, heightPx),
  ]);

  const depthM = new Float32Array(widthPx * heightPx);
  const landMask = new Uint8Array(widthPx * heightPx);
  for (let i = 0; i < depthM.length; i += 1) {
    depthM[i] = dequantize(depthBytes[i] ?? 0, manifest.bathymetry.depthScale);
    landMask[i] = (maskBytes[i] ?? 0) > 127 ? 1 : 0;
  }

  return { bounds: manifest.grid, mask: { bounds: manifest.grid, mask: landMask }, depthM };
}

async function loadVelocityLayer(
  manifest: Manifest,
  basePath: string,
  month: number,
  enso: EnsoState
): Promise<VelocityField | null> {
  const layer = manifest.layers.find((l) => l.month === month && l.enso === enso);
  if (!layer) return null;
  const { widthPx, heightPx } = manifest.grid;
  const [uBytes, vBytes] = await Promise.all([
    loadGrayscalePixels(`${basePath}/data/${layer.uFile}`, widthPx, heightPx),
    loadGrayscalePixels(`${basePath}/data/${layer.vFile}`, widthPx, heightPx),
  ]);
  return decodeVelocityField({ uBytes, vBytes }, manifest.grid, manifest.scale.u, manifest.scale.v);
}

function paintBathymetry(ctx: CanvasRenderingContext2D, bathymetry: BathymetryLayer): void {
  const { bounds, mask, depthM } = bathymetry;
  const image = ctx.createImageData(bounds.widthPx, bounds.heightPx);
  for (let i = 0; i < bounds.widthPx * bounds.heightPx; i += 1) {
    const hex = mask.mask[i] === 1 ? '#1A1F1E' : bathymetryColor(depthM[i] ?? 0);
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    image.data[i * 4] = r;
    image.data[i * 4 + 1] = g;
    image.data[i * 4 + 2] = b;
    image.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(query.matches);
    const onChange = () => setReduced(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

export function FieldCanvas({ month, enso }: { month: number; enso: EnsoState }) {
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const particleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bathymetryRef = useRef<BathymetryLayer | null>(null);
  const fieldRef = useRef<VelocityField | null>(null);
  const particlesRef = useRef<ParticleState | null>(null);
  const trailRef = useRef<Float32Array | null>(null); // ring buffer: [particle][trailStep][lon,lat]
  const trailCursorRef = useRef(0);
  const animationFrameRef = useRef<number | null>(null);

  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dataReady, setDataReady] = useState(0);
  const reducedMotion = useReducedMotion();

  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

  useEffect(() => {
    let cancelled = false;
    fetchManifest(basePath)
      .then((m) => {
        if (!cancelled) setManifest(m);
      })
      .catch((error: unknown) => {
        if (!cancelled) setLoadError(error instanceof Error ? error.message : String(error));
      });
    return () => {
      cancelled = true;
    };
  }, [basePath]);

  useEffect(() => {
    if (!manifest) return;
    let cancelled = false;
    loadBathymetry(manifest, basePath)
      .then((b) => {
        if (cancelled) return;
        bathymetryRef.current = b;
        const canvas = bgCanvasRef.current;
        if (canvas) {
          canvas.width = b.bounds.widthPx;
          canvas.height = b.bounds.heightPx;
          const ctx = canvas.getContext('2d');
          if (ctx) paintBathymetry(ctx, b);
        }
        setDataReady((v) => v + 1);
      })
      .catch((error: unknown) => setLoadError(error instanceof Error ? error.message : String(error)));
    return () => {
      cancelled = true;
    };
  }, [manifest, basePath]);

  useEffect(() => {
    if (!manifest) return;
    let cancelled = false;
    loadVelocityLayer(manifest, basePath, month, enso)
      .then((field) => {
        if (cancelled || !field) return;
        fieldRef.current = field;
        if (!particlesRef.current) {
          particlesRef.current = seedParticles(PARTICLE_COUNT, SEED_POINTS, RNG_SEED);
          trailRef.current = new Float32Array(PARTICLE_COUNT * TRAIL_LENGTH * 2).fill(NaN);
        }
        setDataReady((v) => v + 1);
      })
      .catch((error: unknown) => setLoadError(error instanceof Error ? error.message : String(error)));
    return () => {
      cancelled = true;
    };
  }, [manifest, basePath, month, enso]);

  useEffect(() => {
    if (!manifest || reducedMotion) return;
    const canvas = particleCanvasRef.current;
    if (!canvas) return;
    canvas.width = manifest.grid.widthPx;
    canvas.height = manifest.grid.heightPx;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const grid = manifest.grid;

    function tick() {
      const field = fieldRef.current;
      const bathymetry = bathymetryRef.current;
      const particles = particlesRef.current;
      const trail = trailRef.current;
      if (field && bathymetry && particles && trail && ctx) {
        const next = stepParticles(particles, field, bathymetry.mask, SEED_POINTS, DT_SECONDS);
        particlesRef.current = next;

        const cursor = trailCursorRef.current;
        for (let i = 0; i < next.count; i += 1) {
          const base = i * TRAIL_LENGTH * 2 + cursor * 2;
          trail[base] = next.lonDeg[i] ?? NaN;
          trail[base + 1] = next.latDeg[i] ?? NaN;
        }
        trailCursorRef.current = (cursor + 1) % TRAIL_LENGTH;

        ctx.clearRect(0, 0, canvasWidth, canvasHeight);
        const bounds = grid;
        for (let i = 0; i < next.count; i += 1) {
          for (let step = 0; step < TRAIL_LENGTH; step += 1) {
            const slot = (trailCursorRef.current + step) % TRAIL_LENGTH;
            const base = i * TRAIL_LENGTH * 2 + slot * 2;
            const lonDeg = trail[base];
            const latDeg = trail[base + 1];
            if (lonDeg === undefined || latDeg === undefined || Number.isNaN(lonDeg)) continue;
            const x = ((lonDeg - bounds.lonMinDeg) / (bounds.lonMaxDeg - bounds.lonMinDeg)) * canvasWidth;
            const y = ((bounds.latMaxDeg - latDeg) / (bounds.latMaxDeg - bounds.latMinDeg)) * canvasHeight;
            const age = step / TRAIL_LENGTH;
            const origin = (next.origin[i] ?? 0) as 0 | 1;
            ctx.fillStyle = particleColor(origin, { lonDeg, latDeg });
            ctx.globalAlpha = age;
            ctx.fillRect(x, y, 1, 1);
          }
        }
        ctx.globalAlpha = 1;
      }
      animationFrameRef.current = requestAnimationFrame(tick);
    }

    animationFrameRef.current = requestAnimationFrame(tick);
    return () => {
      if (animationFrameRef.current !== null) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [manifest, reducedMotion]);

  const [streamlines, setStreamlines] = useState<readonly LonLat[][] | null>(null);

  useEffect(() => {
    if (!reducedMotion || !manifest) return;
    const field = fieldRef.current;
    const bathymetry = bathymetryRef.current;
    if (!field || !bathymetry) return;
    const lines = SEED_POINTS.flatMap((seed) =>
      Array.from({ length: 5 }, (_, i) =>
        integrateStreamline(
          field,
          bathymetry.mask,
          { lonDeg: seed.lonDeg + i * 0.4, latDeg: seed.latDeg + i * 0.2 },
          { stepSeconds: 21600, maxSteps: 60 }
        )
      )
    );
    setStreamlines(lines);
  }, [reducedMotion, manifest, dataReady]);

  if (loadError) {
    return (
      <div className="p-4 font-mono text-14 text-shelf" role="alert">
        Field data failed to load: {loadError}
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <canvas ref={bgCanvasRef} className="absolute inset-0 w-full h-full" aria-hidden />
      {reducedMotion ? (
        <svg className="absolute inset-0 w-full h-full" aria-hidden viewBox="0 0 200 100" preserveAspectRatio="none">
          {manifest &&
            streamlines?.map((line, i) => (
              <polyline
                key={i}
                fill="none"
                stroke="#E8B44A"
                strokeWidth={0.3}
                opacity={0.7}
                points={line
                  .map((p) => {
                    const bounds = manifest.grid;
                    const x = ((p.lonDeg - bounds.lonMinDeg) / (bounds.lonMaxDeg - bounds.lonMinDeg)) * 200;
                    const y = ((bounds.latMaxDeg - p.latDeg) / (bounds.latMaxDeg - bounds.latMinDeg)) * 100;
                    return `${x},${y}`;
                  })
                  .join(' ')}
              />
            ))}
        </svg>
      ) : (
        <canvas ref={particleCanvasRef} className="absolute inset-0 w-full h-full" aria-hidden />
      )}
    </div>
  );
}
