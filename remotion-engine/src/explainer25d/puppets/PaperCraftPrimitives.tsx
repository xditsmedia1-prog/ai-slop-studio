import React, { useId } from "react";
import { AE_CAMERA_EASINGS } from "./cameraCraft";
import { WARM_INK, clamp, popOvershoot } from "./puppetCraft";

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

/** Deterministic pseudo-random float in `[-1, 1]` derived purely from seed + index. */
function hashSigned(seed: number, index: number): number {
  const x = Math.sin(seed * 127.1 + index * 311.7) * 43758.5453123;
  return (x - Math.floor(x)) * 2 - 1;
}

/** Deterministic seeded PRNG (`mulberry32`) for in-memory procedural cardstock tile generation. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth cubic Hermite interpolation curve for seamless periodic noise lattices. */
function smoothstep01(t: number): number {
  return t * t * (3 - 2 * t);
}

/** Builds a small tileable float lattice (`size x size`) for seamless periodic value noise. */
function buildPeriodicLattice(size: number, rand: () => number): Float32Array {
  const grid = new Float32Array(size * size);
  for (let i = 0; i < grid.length; i++) {
    grid[i] = rand();
  }
  return grid;
}

/** Evaluates seamless wrapped bilinear-smoothstep noise in `[0, 1]` on a `512x512` tile. */
function samplePeriodicNoise(
  grid: Float32Array,
  period: number,
  u: number,
  v: number
): number {
  const gx = u * period;
  const gy = v * period;
  const x0 = Math.floor(gx);
  const y0 = Math.floor(gy);
  const fx = smoothstep01(gx - x0);
  const fy = smoothstep01(gy - y0);
  const ix0 = ((x0 % period) + period) % period;
  const iy0 = ((y0 % period) + period) % period;
  const ix1 = (ix0 + 1) % period;
  const iy1 = (iy0 + 1) % period;
  const v00 = grid[iy0 * period + ix0];
  const v10 = grid[iy0 * period + ix1];
  const v01 = grid[iy1 * period + ix0];
  const v11 = grid[iy1 * period + ix1];
  const top = v00 + (v10 - v00) * fx;
  const bot = v01 + (v11 - v01) * fx;
  return top + (bot - top) * fy;
}

const CARDSTOCK_TILE_SIZE = 512;
const cardstockTileCache = new Map<string, string>();

/**
 * Generates & caches ONE seamless deterministic `512x512` warm matte cardstock +
 * kraft-fiber PNG data URL in memory per Chromium worker (zero external files on disk).
 * Eliminates per-frame CPU SVG `<feTurbulence>` rasterization during `mode="html"` renders.
 */
export function getCachedCardstockTileDataUrl(
  grainOpacity: number,
  fiberOpacity: number,
  seed = 11
): string | null {
  if (typeof document === "undefined") return null;
  const safeGrain = clamp(grainOpacity, 0.03, 0.3);
  const safeFiber = clamp(fiberOpacity, 0, 0.24);
  const key = `${safeGrain.toFixed(3)}:${safeFiber.toFixed(3)}:${seed}`;
  const cached = cardstockTileCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement("canvas");
  canvas.width = CARDSTOCK_TILE_SIZE;
  canvas.height = CARDSTOCK_TILE_SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const rand = mulberry32((seed * 2654435761) >>> 0);
  const coarse = buildPeriodicLattice(8, rand);
  const medium = buildPeriodicLattice(24, rand);
  const fine = buildPeriodicLattice(64, rand);

  const img = ctx.createImageData(CARDSTOCK_TILE_SIZE, CARDSTOCK_TILE_SIZE);
  const data = img.data;
  const toothAlpha = clamp(Math.round(safeGrain * 255 * 0.72), 12, 92);

  // Seamless 3-octave warm matte construction-paper mottling & tooth matching v2.1 feTurbulence
  for (let y = 0; y < CARDSTOCK_TILE_SIZE; y++) {
    const v = y / CARDSTOCK_TILE_SIZE;
    for (let x = 0; x < CARDSTOCK_TILE_SIZE; x++) {
      const u = x / CARDSTOCK_TILE_SIZE;
      const n =
        samplePeriodicNoise(coarse, 8, u, v) * 0.34 +
        samplePeriodicNoise(medium, 24, u, v) * 0.4 +
        samplePeriodicNoise(fine, 64, u, v) * 0.26;
      // Soft velvety cardstock curve matching v2.1 soft-light look without speckling/crushing
      const centered = (n - 0.5) * 1.18;
      const val = clamp(Math.round(128 + centered * 96), 36, 224);
      const off = (y * CARDSTOCK_TILE_SIZE + x) * 4;
      data[off] = clamp(val + 3, 0, 255); // subtle warm paper bias
      data[off + 1] = val;
      data[off + 2] = clamp(val - 4, 0, 255);
      data[off + 3] = toothAlpha;
    }
  }
  ctx.putImageData(img, 0, 0);

  // Seamless wrapped organic kraft speckles & straight micro-fibers (subtle, matching v2.1)
  if (safeFiber > 0) {
    const fiberScale = safeFiber / 0.12;
    const drawWrapped = (fn: (ox: number, oy: number) => void) => {
      for (let oy = -CARDSTOCK_TILE_SIZE; oy <= CARDSTOCK_TILE_SIZE; oy += CARDSTOCK_TILE_SIZE) {
        for (let ox = -CARDSTOCK_TILE_SIZE; ox <= CARDSTOCK_TILE_SIZE; ox += CARDSTOCK_TILE_SIZE) {
          fn(ox, oy);
        }
      }
    };

    const speckCount = 86;
    for (let i = 0; i < speckCount; i++) {
      const sx = rand() * CARDSTOCK_TILE_SIZE;
      const sy = rand() * CARDSTOCK_TILE_SIZE;
      const sr = 0.65 + rand() * 0.95;
      const isLight = rand() > 0.48;
      const alpha = clamp((isLight ? 0.11 : 0.1) * fiberScale, 0.03, 0.22);
      ctx.fillStyle = isLight ? `rgba(246, 239, 224, ${alpha.toFixed(3)})` : `rgba(54, 40, 31, ${alpha.toFixed(3)})`;
      const nearEdge =
        sx < 4 || sx > CARDSTOCK_TILE_SIZE - 4 || sy < 4 || sy > CARDSTOCK_TILE_SIZE - 4;
      if (nearEdge) {
        drawWrapped((ox, oy) => {
          ctx.beginPath();
          ctx.arc(sx + ox, sy + oy, sr, 0, Math.PI * 2);
          ctx.fill();
        });
      } else {
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const fiberCount = 28;
    ctx.lineCap = "round";
    for (let i = 0; i < fiberCount; i++) {
      const fx = rand() * CARDSTOCK_TILE_SIZE;
      const fy = rand() * CARDSTOCK_TILE_SIZE;
      // Avoid near-horizontal bands so no horizontal streaks appear
      const rawAng = rand() * Math.PI * 2;
      const ang = Math.abs(Math.sin(rawAng)) < 0.28 ? rawAng + 0.55 : rawAng;
      const len = 4 + rand() * 7;
      const ex = fx + Math.cos(ang) * len;
      const ey = fy + Math.sin(ang) * len;
      const isLight = rand() > 0.5;
      const alpha = clamp((isLight ? 0.09 : 0.085) * fiberScale, 0.03, 0.18);
      ctx.strokeStyle = isLight ? `rgba(247, 240, 225, ${alpha.toFixed(3)})` : `rgba(58, 43, 32, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 0.7 + rand() * 0.4;
      const nearEdge =
        fx < 16 || fx > CARDSTOCK_TILE_SIZE - 16 || fy < 16 || fy > CARDSTOCK_TILE_SIZE - 16;
      if (nearEdge) {
        drawWrapped((ox, oy) => {
          ctx.beginPath();
          ctx.moveTo(fx + ox, fy + oy);
          ctx.lineTo(ex + ox, ey + oy);
          ctx.stroke();
        });
      } else {
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      }
    }
  }

  const dataUrl = canvas.toDataURL("image/png");
  cardstockTileCache.set(key, dataUrl);
  return dataUrl;
}

/* ============================================================================
 * 1. CURATED MUTED MATTE PASTEL PAPER-STOCK PALETTES
 * ============================================================================ */

export type PastelCraftPaletteId =
  | "sage_chess"
  | "twilight_rooftop"
  | "terracotta_street"
  | "sunset_bar"
  | "slate_battleworld"
  | "velvet_hivemind"
  | "parchment_book";

export interface PastelCraftPalette {
  id: PastelCraftPaletteId;
  label: string;
  skyTop: string;
  skyBottom: string;
  mid: string;
  midAccent: string;
  floor: string;
  floorAccent: string;
  ink: string;
  paperRim: string;
  accent: string;
  accentSecondary: string;
  shadowColor: string;
  highlight: string;
  grainOpacity: number;
  vignetteColor: string;
  vignetteOpacity: number;
}

export const PASTEL_CRAFT_PALETTES: Readonly<Record<PastelCraftPaletteId, PastelCraftPalette>> = {
  sage_chess: {
    id: "sage_chess",
    label: "Sage Chessboard Diorama",
    skyTop: "#364438",
    skyBottom: "#55644E",
    mid: "#6E7A61",
    midAccent: "#4E634D",
    floor: "#E7DFCA",
    floorAccent: "#36312D",
    ink: "#241E1C",
    paperRim: "#F3EDE0",
    accent: "#D9B35F",
    accentSecondary: "#5F8D6A",
    shadowColor: "#1A1815",
    highlight: "#F7F1E1",
    grainOpacity: 0.085,
    vignetteColor: "#1A1B16",
    vignetteOpacity: 0.36,
  },
  twilight_rooftop: {
    id: "twilight_rooftop",
    label: "Twilight Rooftop Dusk",
    skyTop: "#27324E",
    skyBottom: "#465172",
    mid: "#39415D",
    midAccent: "#56496C",
    floor: "#3A3747",
    floorAccent: "#544B61",
    ink: WARM_INK,
    paperRim: "#F1ECE2",
    accent: "#C86D63",
    accentSecondary: "#7C9BB5",
    shadowColor: "#161422",
    highlight: "#E8E3D5",
    grainOpacity: 0.08,
    vignetteColor: "#151421",
    vignetteOpacity: 0.38,
  },
  terracotta_street: {
    id: "terracotta_street",
    label: "Terracotta Clay Street",
    skyTop: "#6F8894",
    skyBottom: "#C8B8A2",
    mid: "#B87A62",
    midAccent: "#926251",
    floor: "#7C746B",
    floorAccent: "#A69B8C",
    ink: "#2A1F1B",
    paperRim: "#F5EEE0",
    accent: "#6B8B7B",
    accentSecondary: "#DFAC68",
    shadowColor: "#261B16",
    highlight: "#F9F2E4",
    grainOpacity: 0.075,
    vignetteColor: "#2B201B",
    vignetteOpacity: 0.28,
  },
  sunset_bar: {
    id: "sunset_bar",
    label: "Sunset Lounge Booth",
    skyTop: "#8B5E68",
    skyBottom: "#DDA27E",
    mid: "#785354",
    midAccent: "#556E72",
    floor: "#5C4034",
    floorAccent: "#7A5847",
    ink: "#261A1D",
    paperRim: "#F5EDE0",
    accent: "#E3B26C",
    accentSecondary: "#7EA8A6",
    shadowColor: "#1F1316",
    highlight: "#FBEBD3",
    grainOpacity: 0.08,
    vignetteColor: "#201316",
    vignetteOpacity: 0.32,
  },
  slate_battleworld: {
    id: "slate_battleworld",
    label: "Weathered Slate Street",
    skyTop: "#44524E",
    skyBottom: "#67726E",
    mid: "#596361",
    midAccent: "#77A188",
    floor: "#404646",
    floorAccent: "#58605F",
    ink: "#222423",
    paperRim: "#EFEADF",
    accent: "#83BA99",
    accentSecondary: "#D7A96D",
    shadowColor: "#181C1B",
    highlight: "#E6E9E1",
    grainOpacity: 0.09,
    vignetteColor: "#181D1B",
    vignetteOpacity: 0.36,
  },
  velvet_hivemind: {
    id: "velvet_hivemind",
    label: "Velvet Hivemind Void",
    skyTop: "#281F38",
    skyBottom: "#4A3A63",
    mid: "#3D3052",
    midAccent: "#6E5888",
    floor: "#231E2E",
    floorAccent: "#383047",
    ink: "#1E1626",
    paperRim: "#F1E9E2",
    accent: "#D99A6C",
    accentSecondary: "#9E89C2",
    shadowColor: "#120D1A",
    highlight: "#EADFF2",
    grainOpacity: 0.085,
    vignetteColor: "#130D1B",
    vignetteOpacity: 0.42,
  },
  parchment_book: {
    id: "parchment_book",
    label: "Aged Parchment Spread",
    skyTop: "#433C31",
    skyBottom: "#5D5342",
    mid: "#EAE1C9",
    midAccent: "#C8B692",
    floor: "#593F2E",
    floorAccent: "#8B6E4E",
    ink: "#2D231C",
    paperRim: "#F7F2E7",
    accent: "#B85343",
    accentSecondary: "#C9A159",
    shadowColor: "#241B14",
    highlight: "#FBF6EA",
    grainOpacity: 0.095,
    vignetteColor: "#231C14",
    vignetteOpacity: 0.34,
  },
};

/* ============================================================================
 * 2. FULL-FRAME SUBTLE MATTE PAPER GRAIN + RADIAL VIGNETTE
 * ============================================================================ */

export interface PaperGrainOverlayProps {
  /** Logical SVG width (default `1080`). */
  width?: number;
  /** Logical SVG height (default `1920`). */
  height?: number;
  /** Layer A matte construction-paper tooth opacity (v2.1 default `0.18`, clamped to `[0.03, 0.30]`). */
  grainOpacity?: number;
  /** Layer B kraft fiber & micro-fleck overlay opacity (v2.1 default `0.12`, clamped to `[0, 0.24]`). */
  fiberOpacity?: number;
  /** Soft edge vignette opacity (`0..0.65`, default `0.34`). */
  vignetteOpacity?: number;
  /** Edge vignette tint color (defaults to warm charcoal). */
  vignetteColor?: string;
  /** Turbulence spatial frequency (string or number; v2.1 default `"0.032 0.042"` for H.264-surviving paper tooth). */
  baseFrequency?: number | string;
  /** Fractal noise octaves (default `3`). */
  numOctaves?: number;
  /** Static deterministic turbulence seed (never animates / zero modulo frame strobing). */
  seed?: number;
  /** Optional timeline frame driving subtle stepped `6fps` (`Math.floor(frame / 5)`) kraft-fiber offset boil. */
  frame?: number;
  /** `"html"` renders an absolute overlay div; `"svg"` renders a `<g>` inside an existing `<svg>`. */
  mode?: "html" | "svg";
  zIndex?: number;
}

/**
 * v2.1 H.264-surviving two-layer pure-SVG matte cardstock texture + soft radial edge
 * vignette. Strictly `useId()`-scoped, zero external PNGs, zero modulo strobing:
 * - Layer A (Paper Tooth / Mottling): medium-scale `feTurbulence` (`0.032 0.042`, `soft-light`)
 *   at `0.16–0.20` opacity so olive walls, parchment pages, and skies retain visible paper tooth.
 * - Layer B (Tactile Kraft Fibers & Micro-Flecks): deterministic SVG fiber/speck tile at
 *   `0.10–0.14` opacity gently stepped on `Math.floor(frame / 5)` (`6fps` offset boil only).
 */
export const PaperGrainOverlay: React.FC<PaperGrainOverlayProps> = ({
  width = 1080,
  height = 1920,
  grainOpacity = 0.18,
  fiberOpacity = 0.12,
  vignetteOpacity = 0.34,
  vignetteColor = "#1B1618",
  baseFrequency = "0.032 0.042",
  numOctaves = 3,
  seed = 11,
  frame = 0,
  mode = "html",
  zIndex = 36,
}) => {
  const uid = sanitizeSvgId(useId());
  const noiseFilterId = `pg-noise-${uid}`;
  const fiberPatId = `pg-fiber-${uid}`;
  const vigGradId = `pg-vig-${uid}`;
  const safeGrain = clamp(grainOpacity, 0.03, 0.3);
  const safeFiber = clamp(fiberOpacity, 0, 0.24);
  const safeVig = clamp(vignetteOpacity, 0, 0.65);

  // Stepped 6fps organic kraft-fiber offset boil (position only — never opacity flashing!)
  const boilStep = Math.floor(frame / 5);
  const boilDx = Math.sin(boilStep * 1.73 + seed * 0.9) * 14;
  const boilDy = Math.cos(boilStep * 2.11 + seed * 1.3) * 12;

  const innerSvgContent = (
    <g pointerEvents="none">
      <defs>
        <filter
          id={noiseFilterId}
          x="0%"
          y="0%"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency={baseFrequency}
            numOctaves={numOctaves}
            seed={seed}
            stitchTiles="stitch"
            result="rawNoise"
          />
          <feColorMatrix type="saturate" values="0" in="rawNoise" result="monoNoise" />
          <feComponentTransfer in="monoNoise" result="softPaper">
            <feFuncR type="linear" slope="1.25" intercept="-0.12" />
            <feFuncG type="linear" slope="1.25" intercept="-0.12" />
            <feFuncB type="linear" slope="1.25" intercept="-0.12" />
          </feComponentTransfer>
        </filter>
        <pattern
          id={fiberPatId}
          width={384}
          height={384}
          patternUnits="userSpaceOnUse"
          patternTransform={`translate(${boilDx.toFixed(1)} ${boilDy.toFixed(1)})`}
        >
          {/* Irregular organic cardstock speckles & subtle straight short micro-fibers (zero repeating curved horizontal arcs!) */}
          <circle cx={29} cy={41} r={1.3} fill="#3C2D22" opacity={0.42} />
          <circle cx={73} cy={19} r={0.9} fill="#F6EFE0" opacity={0.44} />
          <circle cx={118} cy={67} r={1.6} fill="#36281F" opacity={0.38} />
          <circle cx={164} cy={31} r={1.1} fill="#F7F0E1" opacity={0.42} />
          <circle cx={211} cy={58} r={1.4} fill="#3A2B20" opacity={0.36} />
          <circle cx={263} cy={22} r={1.0} fill="#F6EFE0" opacity={0.46} />
          <circle cx={319} cy={49} r={1.5} fill="#3C2D22" opacity={0.40} />
          <circle cx={361} cy={17} r={1.1} fill="#F7F0E1" opacity={0.41} />
          <circle cx={47} cy={104} r={1.5} fill="#36281F" opacity={0.39} />
          <circle cx={96} cy={138} r={1.0} fill="#F6EFE0" opacity={0.43} />
          <circle cx={143} cy={112} r={1.2} fill="#3A2B20" opacity={0.41} />
          <circle cx={189} cy={156} r={1.7} fill="#3C2D22" opacity={0.35} />
          <circle cx={247} cy={121} r={1.1} fill="#F7F0E1" opacity={0.45} />
          <circle cx={298} cy={148} r={1.4} fill="#36281F" opacity={0.37} />
          <circle cx={348} cy={97} r={0.9} fill="#F6EFE0" opacity={0.44} />
          <circle cx={371} cy={134} r={1.3} fill="#3A2B20" opacity={0.39} />
          <circle cx={19} cy={198} r={1.1} fill="#F7F0E1" opacity={0.42} />
          <circle cx={68} cy={214} r={1.6} fill="#3C2D22" opacity={0.38} />
          <circle cx={127} cy={187} r={1.0} fill="#F6EFE0" opacity={0.46} />
          <circle cx={176} cy={229} r={1.4} fill="#36281F" opacity={0.40} />
          <circle cx={229} cy={196} r={1.2} fill="#F7F0E1" opacity={0.43} />
          <circle cx={277} cy={238} r={1.5} fill="#3A2B20" opacity={0.36} />
          <circle cx={334} cy={207} r={1.0} fill="#F6EFE0" opacity={0.41} />
          <circle cx={359} cy={251} r={1.7} fill="#3C2D22" opacity={0.35} />
          <circle cx={37} cy={286} r={1.3} fill="#3A2B20" opacity={0.39} />
          <circle cx={88} cy={312} r={1.0} fill="#F7F0E1" opacity={0.44} />
          <circle cx={151} cy={279} r={1.5} fill="#3C2D22" opacity={0.41} />
          <circle cx={204} cy={306} r={1.1} fill="#F6EFE0" opacity={0.45} />
          <circle cx={256} cy={288} r={1.6} fill="#36281F" opacity={0.37} />
          <circle cx={309} cy={317} r={1.2} fill="#F7F0E1" opacity={0.42} />
          <circle cx={366} cy={294} r={1.0} fill="#3A2B20" opacity={0.40} />
          <circle cx={24} cy={358} r={1.4} fill="#F6EFE0" opacity={0.43} />
          <circle cx={112} cy={369} r={1.2} fill="#3C2D22" opacity={0.39} />
          <circle cx={182} cy={351} r={0.9} fill="#F7F0E1" opacity={0.44} />
          <circle cx={241} cy={364} r={1.5} fill="#36281F" opacity={0.38} />
          <circle cx={326} cy={359} r={1.3} fill="#F6EFE0" opacity={0.41} />
          {/* Sparse randomly oriented tiny straight fiber flecks (non-horizontal, non-arc!) */}
          <line x1={54} y1={72} x2={61} y2={81} stroke="#3C2D22" strokeWidth={0.9} strokeLinecap="round" opacity={0.34} />
          <line x1={194} y1={84} x2={189} y2={94} stroke="#F6EFE0" strokeWidth={0.85} strokeLinecap="round" opacity={0.38} />
          <line x1={302} y1={63} x2={310} y2={56} stroke="#3A2B20" strokeWidth={0.85} strokeLinecap="round" opacity={0.32} />
          <line x1={81} y1={171} x2={75} y2={180} stroke="#36281F" strokeWidth={0.9} strokeLinecap="round" opacity={0.34} />
          <line x1={264} y1={177} x2={273} y2={184} stroke="#F7F0E1" strokeWidth={0.85} strokeLinecap="round" opacity={0.37} />
          <line x1={134} y1={248} x2={141} y2={239} stroke="#3C2D22" strokeWidth={0.9} strokeLinecap="round" opacity={0.31} />
          <line x1={291} y1={261} x2={284} y2={270} stroke="#F6EFE0" strokeWidth={0.8} strokeLinecap="round" opacity={0.36} />
          <line x1={59} y1={338} x2={68} y2={333} stroke="#3A2B20" strokeWidth={0.85} strokeLinecap="round" opacity={0.33} />
          <line x1={219} y1={336} x2={224} y2={346} stroke="#F7F0E1" strokeWidth={0.85} strokeLinecap="round" opacity={0.35} />
          <line x1={347} y1={182} x2={355} y2={175} stroke="#3C2D22" strokeWidth={0.8} strokeLinecap="round" opacity={0.32} />
          <line x1={157} y1={136} x2={162} y2={146} stroke="#F6EFE0" strokeWidth={0.85} strokeLinecap="round" opacity={0.34} />
          <line x1={19} y1={139} x2={26} y2={146} stroke="#3A2B20" strokeWidth={0.85} strokeLinecap="round" opacity={0.33} />
        </pattern>
        <radialGradient id={vigGradId} cx="50%" cy="46%" r="72%">
          <stop offset="52%" stopColor={vignetteColor} stopOpacity={0} />
          <stop offset="100%" stopColor={vignetteColor} stopOpacity={safeVig} />
        </radialGradient>
      </defs>
      {/* Layer A: H.264-surviving matte construction-paper mottling / tooth */}
      <rect
        x={0}
        y={0}
        width={width}
        height={height}
        filter={`url(#${noiseFilterId})`}
        opacity={safeGrain}
        style={{ mixBlendMode: "soft-light" }}
      />
      {/* Layer B: Tactile kraft fibers & micro-flecks */}
      {safeFiber > 0 ? (
        <rect
          x={0}
          y={0}
          width={width}
          height={height}
          fill={`url(#${fiberPatId})`}
          opacity={safeFiber}
          style={{ mixBlendMode: "soft-light" }}
        />
      ) : null}
      {safeVig > 0 ? (
        <rect x={0} y={0} width={width} height={height} fill={`url(#${vigGradId})`} />
      ) : null}
    </g>
  );

  if (mode === "svg") return innerSvgContent;

  const tileUrl = getCachedCardstockTileDataUrl(safeGrain, safeFiber, seed);
  if (tileUrl) {
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `url(${tileUrl})`,
            backgroundRepeat: "repeat",
            backgroundSize: `${CARDSTOCK_TILE_SIZE}px ${CARDSTOCK_TILE_SIZE}px`,
            backgroundPosition: `${boilDx.toFixed(1)}px ${boilDy.toFixed(1)}px`,
            mixBlendMode: "soft-light",
            pointerEvents: "none",
          }}
        />
        {safeVig > 0 ? (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `radial-gradient(ellipse 72% 72% at 50% 46%, rgba(0, 0, 0, 0) 52%, ${vignetteColor} 100%)`,
              opacity: safeVig,
              pointerEvents: "none",
            }}
          />
        ) : null}
      </div>
    );
  }

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex,
      }}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        style={{ width: "100%", height: "100%", display: "block" }}
      >
        {innerSvgContent}
      </svg>
    </div>
  );
};

/* ============================================================================
 * 3. TACTILE PAPER-CUT DIE-CUT RIM + 2.5D DROP SHADOW WRAPPER
 * ============================================================================ */

export interface PaperCutoutGroupProps {
  /** Enables crisp `1.5–2px` warm off-white cutout rim around children. */
  enableRim?: boolean;
  /** Enables soft 2.5D layer drop shadow behind cutout. */
  enableShadow?: boolean;
  /** Cutout border width in user units (default `1.8`). */
  rimWidth?: number;
  /** Warm off-white paper rim color (default `"#F3EDE0"`). */
  rimColor?: string;
  rimOpacity?: number;
  shadowDx?: number;
  shadowDy?: number;
  shadowBlur?: number;
  shadowColor?: string;
  shadowOpacity?: number;
  /** Filter region overscan percentage (default `25` -> `-25%..150%`). */
  filterPaddingPct?: number;
  transform?: string;
  opacity?: number;
  children: React.ReactNode;
}

/**
 * Wraps any pure-SVG puppet or prop with a crisp warm off-white die-cut paper
 * rim and soft 2.5D drop shadow (`useId()`-scoped filter) so characters visibly
 * float above diorama backgrounds.
 */
export const PaperCutoutGroup: React.FC<PaperCutoutGroupProps> = ({
  enableRim = true,
  enableShadow = true,
  rimWidth = 1.8,
  rimColor = "#F3EDE0",
  rimOpacity = 0.96,
  shadowDx = 4,
  shadowDy = 7,
  shadowBlur = 4.5,
  shadowColor = "#1A1418",
  shadowOpacity = 0.42,
  filterPaddingPct = 25,
  transform,
  opacity,
  children,
}) => {
  const uid = sanitizeSvgId(useId());
  const filterId = `pc-cutout-${uid}`;

  if (!enableRim && !enableShadow) {
    return (
      <g transform={transform} opacity={opacity}>
        {children}
      </g>
    );
  }

  const pad = Math.max(10, filterPaddingPct);
  const extent = 100 + pad * 2;
  const safeRimWidth = clamp(rimWidth, 0.5, 6);

  return (
    <g transform={transform} opacity={opacity}>
      <defs>
        <filter
          id={filterId}
          x={`-${pad}%`}
          y={`-${pad}%`}
          width={`${extent}%`}
          height={`${extent}%`}
          colorInterpolationFilters="sRGB"
        >
          {enableRim ? (
            <feMorphology
              in="SourceAlpha"
              operator="dilate"
              radius={safeRimWidth}
              result="cutoutAlpha"
            />
          ) : null}
          {enableShadow ? (
            <>
              <feGaussianBlur
                in={enableRim ? "cutoutAlpha" : "SourceAlpha"}
                stdDeviation={shadowBlur}
                result="shadowBlurred"
              />
              <feOffset
                in="shadowBlurred"
                dx={shadowDx}
                dy={shadowDy}
                result="shadowOffset"
              />
              <feFlood
                floodColor={shadowColor}
                floodOpacity={clamp(shadowOpacity, 0, 1)}
                result="shadowFlood"
              />
              <feComposite
                in="shadowFlood"
                in2="shadowOffset"
                operator="in"
                result="shadowLayer"
              />
            </>
          ) : null}
          {enableRim ? (
            <>
              <feFlood
                floodColor={rimColor}
                floodOpacity={clamp(rimOpacity, 0, 1)}
                result="rimFlood"
              />
              <feComposite
                in="rimFlood"
                in2="cutoutAlpha"
                operator="in"
                result="rimLayer"
              />
            </>
          ) : null}
          <feMerge>
            {enableShadow ? <feMergeNode in="shadowLayer" /> : null}
            {enableRim ? <feMergeNode in="rimLayer" /> : null}
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#${filterId})`}>{children}</g>
    </g>
  );
};

/* ============================================================================
 * 4. TORN-EDGE DECKLED POLAROID / MEMORY SCRAP CARD
 * ============================================================================ */

export interface DeckledEdgeOptions {
  jaggedness?: number;
  segmentPx?: number;
}

/**
 * Deterministic SVG path generator for a torn, deckled-edge paper rectangle.
 */
export const buildDeckledRectPath = (
  x: number,
  y: number,
  width: number,
  height: number,
  seed: number,
  options?: DeckledEdgeOptions
): string => {
  const jag = options?.jaggedness ?? 5.5;
  const segPx = Math.max(12, options?.segmentPx ?? 24);
  const topSteps = Math.max(4, Math.round(width / segPx));
  const sideSteps = Math.max(4, Math.round(height / segPx));

  const pts: Array<{ px: number; py: number }> = [];
  let idx = 0;

  // Top edge (left -> right)
  for (let i = 0; i <= topSteps; i++) {
    const t = i / topSteps;
    const jitterY = i === 0 || i === topSteps ? hashSigned(seed, idx) * jag * 0.45 : hashSigned(seed, idx) * jag;
    pts.push({ px: x + width * t, py: y + jitterY });
    idx++;
  }
  // Right edge (top -> bottom)
  for (let i = 1; i <= sideSteps; i++) {
    const t = i / sideSteps;
    const jitterX = i === sideSteps ? hashSigned(seed, idx) * jag * 0.45 : hashSigned(seed, idx) * jag;
    pts.push({ px: x + width + jitterX, py: y + height * t });
    idx++;
  }
  // Bottom edge (right -> left)
  for (let i = 1; i <= topSteps; i++) {
    const t = 1 - i / topSteps;
    const jitterY = i === topSteps ? hashSigned(seed, idx) * jag * 0.45 : hashSigned(seed, idx) * jag;
    pts.push({ px: x + width * t, py: y + height + jitterY });
    idx++;
  }
  // Left edge (bottom -> top)
  for (let i = 1; i < sideSteps; i++) {
    const t = 1 - i / sideSteps;
    const jitterX = hashSigned(seed, idx) * jag;
    pts.push({ px: x + jitterX, py: y + height * t });
    idx++;
  }

  return (
    pts
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.px.toFixed(1)} ${p.py.toFixed(1)}`)
      .join(" ") + " Z"
  );
};

export interface TornPaperMemoryCardProps {
  /** Center X in SVG world space. */
  x: number;
  /** Center Y in SVG world space. */
  y: number;
  width?: number;
  height?: number;
  /** Deterministic deckle & sway seed. */
  seed?: number;
  /** Base tilt angle in degrees (default `-3`). */
  rotationDeg?: number;
  /** Frame used for gentle float sway and `popOvershoot` reveal. */
  frame?: number;
  /** Frame when the memory card pops into view. */
  enterFrame?: number;
  enterDurationFrames?: number;
  paperColor?: string;
  innerBgColor?: string;
  borderPx?: number;
  /** Optional larger bottom lip resembling a torn Polaroid photo strip. */
  polaroidLipPx?: number;
  jaggedness?: number;
  swayDeg?: number;
  swayY?: number;
  caption?: string;
  captionColor?: string;
  children?: React.ReactNode;
}

/**
 * Procedural jagged deckled-edge Polaroid / memory scrap container with
 * `useId()`-scoped artwork clipping, soft paper shadow, gentle float sway,
 * and `popOvershoot` entrance reveal.
 */
export const TornPaperMemoryCard: React.FC<TornPaperMemoryCardProps> = ({
  x,
  y,
  width = 230,
  height = 176,
  seed = 3,
  rotationDeg = -3,
  frame = 0,
  enterFrame,
  enterDurationFrames = 14,
  paperColor = "#F2EBDC",
  innerBgColor = "#DFC7A0",
  borderPx = 14,
  polaroidLipPx = 10,
  jaggedness = 5.5,
  swayDeg = 1.6,
  swayY = 4.5,
  caption,
  captionColor = "#2E241E",
  children,
}) => {
  const uid = sanitizeSvgId(useId());
  const clipId = `tmc-clip-${uid}`;
  const shadowId = `tmc-sh-${uid}`;
  const washId = `tmc-wash-${uid}`;

  const hw = width * 0.5;
  const hh = height * 0.5;
  const outerPath = buildDeckledRectPath(-hw, -hh, width, height, seed, { jaggedness });

  const innerX = -hw + borderPx;
  const innerY = -hh + borderPx;
  const innerW = Math.max(20, width - borderPx * 2);
  const innerH = Math.max(20, height - borderPx * 2 - polaroidLipPx);

  const revealScale =
    enterFrame === undefined
      ? 1
      : frame < enterFrame
        ? 0
        : popOvershoot(frame, enterFrame, enterDurationFrames);
  const revealOpacity =
    enterFrame === undefined ? 1 : frame < enterFrame ? 0 : clamp((frame - enterFrame) / 5, 0, 1);

  if (revealOpacity <= 0.005 || revealScale <= 0.005) return null;

  const phase = seed * 1.37;
  const floatRot = rotationDeg + Math.sin(frame * 0.032 + phase) * swayDeg;
  const floatY = Math.cos(frame * 0.028 + phase * 0.7) * swayY;

  return (
    <g
      transform={`translate(${x.toFixed(1)} ${(y + floatY).toFixed(1)}) rotate(${floatRot.toFixed(2)}) scale(${revealScale.toFixed(3)})`}
      opacity={revealOpacity}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x={innerX} y={innerY} width={innerW} height={innerH} rx={3} />
        </clipPath>
        <linearGradient id={washId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
          <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#5C4932" stopOpacity="0.14" />
        </linearGradient>
        <filter id={shadowId} x="-20%" y="-20%" width="140%" height="145%">
          <feDropShadow dx="4" dy="8" stdDeviation="6" floodColor="#181216" floodOpacity="0.42" />
        </filter>
      </defs>

      {/* Deckled torn paper base + subtle cardstock edge bevel/crease thickness */}
      <path
        d={outerPath}
        fill={paperColor}
        stroke="#C8B99D"
        strokeWidth={2.4}
        strokeLinejoin="round"
        filter={`url(#${shadowId})`}
      />
      <path
        d={outerPath}
        fill={`url(#${washId})`}
        stroke="#FFFFFF"
        strokeOpacity={0.42}
        strokeWidth={1.1}
        transform="translate(-0.8 -0.8)"
        pointerEvents="none"
      />
      {/* Subtle diagonal paper fold crease highlight/shadow */}
      <line
        x1={-hw + 12}
        y1={hh - 14}
        x2={hw - 16}
        y2={-hh + 12}
        stroke="#FFFFFF"
        strokeOpacity={0.18}
        strokeWidth={2}
        pointerEvents="none"
      />
      <line
        x1={-hw + 14}
        y1={hh - 12}
        x2={hw - 14}
        y2={-hh + 14}
        stroke="#6B563E"
        strokeOpacity={0.1}
        strokeWidth={1.6}
        pointerEvents="none"
      />

      {/* Artwork window */}
      <rect x={innerX} y={innerY} width={innerW} height={innerH} rx={3} fill={innerBgColor} />
      {children ? <g clipPath={`url(#${clipId})`}>{children}</g> : null}
      <rect
        x={innerX}
        y={innerY}
        width={innerW}
        height={innerH}
        rx={3}
        fill="none"
        stroke="#2E241E"
        strokeOpacity={0.14}
        strokeWidth={1.5}
      />

      {/* Optional handwritten caption inside the bottom Polaroid lip */}
      {caption ? (
        <text
          x={0}
          y={hh - Math.max(8, polaroidLipPx * 0.65)}
          textAnchor="middle"
          fontSize={Math.max(13, Math.round(borderPx * 0.95))}
          fontWeight={700}
          letterSpacing="0.06em"
          fill={captionColor}
          opacity={0.86}
        >
          {caption}
        </text>
      ) : null}
    </g>
  );
};

/* ============================================================================
 * 5. WORLD-SPACE HAND-DRAWN MARKER CALLOUT (STROKE-DASHOFFSET DRAW-ON)
 * ============================================================================ */

/**
 * Generates an organic hand-drawn imperfect marker ellipse/circle path with
 * subtle wobble and slight felt-tip overlap tail.
 */
export const buildImperfectCirclePath = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  seed = 1,
  wobble = 0.065
): string => {
  const steps = 28;
  const startAngle = -0.35;
  const totalSweep = Math.PI * 2 + 0.28; // slight authentic marker loop overlap
  const pts: Array<{ x: number; y: number }> = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = startAngle + totalSweep * t;
    const radialJitter =
      1 +
      Math.sin(angle * 2 + seed * 1.9) * wobble * 0.55 +
      hashSigned(seed, i) * wobble * 0.65;
    pts.push({
      x: cx + Math.cos(angle) * rx * radialJitter,
      y: cy + Math.sin(angle) * ry * radialJitter,
    });
  }

  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const mx = (prev.x + curr.x) * 0.5;
    const my = (prev.y + curr.y) * 0.5;
    d += ` Q ${prev.x.toFixed(1)} ${prev.y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
  }
  const end = pts[pts.length - 1];
  d += ` L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
  return d;
};

export interface MarkerArrowPaths {
  shaft: string;
  head: string;
  shaftLength: number;
  headLength: number;
}

/**
 * Generates an organic curved hand-drawn marker arrow + arrowhead wings along
 * with deterministic arc-length estimates for `stroke-dashoffset` draw-on.
 */
export const buildCurvedMarkerArrowPath = (
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  curveOffset = 38,
  headSize = 22
): MarkerArrowPaths => {
  const dx = toX - fromX;
  const dy = toY - fromY;
  const chord = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / chord;
  const ny = dx / chord;

  const ctrlX = (fromX + toX) * 0.5 + nx * curveOffset;
  const ctrlY = (fromY + toY) * 0.5 + ny * curveOffset;

  // Tangent at end of quadratic bezier points along (to - ctrl).
  const tx = toX - ctrlX;
  const ty = toY - ctrlY;
  const tangentLen = Math.max(1, Math.hypot(tx, ty));
  const ux = tx / tangentLen;
  const uy = ty / tangentLen;
  const px = -uy;
  const py = ux;

  const wing1X = toX - ux * headSize + px * (headSize * 0.56);
  const wing1Y = toY - uy * headSize + py * (headSize * 0.56);
  const wing2X = toX - ux * headSize - px * (headSize * 0.56);
  const wing2Y = toY - uy * headSize - py * (headSize * 0.56);

  // Sample quadratic curve at 12 segments for accurate deterministic arc length.
  let shaftLength = 0;
  let prevX = fromX;
  let prevY = fromY;
  const samples = 12;
  for (let i = 1; i <= samples; i++) {
    const t = i / samples;
    const inv = 1 - t;
    const sx = inv * inv * fromX + 2 * inv * t * ctrlX + t * t * toX;
    const sy = inv * inv * fromY + 2 * inv * t * ctrlY + t * t * toY;
    shaftLength += Math.hypot(sx - prevX, sy - prevY);
    prevX = sx;
    prevY = sy;
  }

  const headLength =
    Math.hypot(toX - wing1X, toY - wing1Y) + Math.hypot(toX - wing2X, toY - wing2Y);

  return {
    shaft: `M ${fromX.toFixed(1)} ${fromY.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${toX.toFixed(1)} ${toY.toFixed(1)}`,
    head: `M ${wing1X.toFixed(1)} ${wing1Y.toFixed(1)} L ${toX.toFixed(1)} ${toY.toFixed(1)} L ${wing2X.toFixed(1)} ${wing2Y.toFixed(1)}`,
    shaftLength: Number((shaftLength + 12).toFixed(1)),
    headLength: Number((headLength + 8).toFixed(1)),
  };
};

export interface MarkerCircleTarget {
  cx: number;
  cy: number;
  rx: number;
  ry?: number;
  wobble?: number;
}

export interface MarkerArrowTarget {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  curveOffset?: number;
  headSize?: number;
}

export interface DrawOnMarkerCalloutProps {
  frame: number;
  startFrame: number;
  drawDurationFrames?: number;
  circle?: MarkerCircleTarget;
  arrow?: MarkerArrowTarget;
  color?: string;
  strokeWidth?: number;
  /** Optional dark-warm outline backing for crisp legibility over bright paper stock. */
  backingColor?: string;
  seed?: number;
}

/**
 * World-space animated hand-drawn marker circle and curved arrow using
 * `stroke-dashoffset` draw-on synced directly to the active SVG camera plane.
 */
export const DrawOnMarkerCallout: React.FC<DrawOnMarkerCalloutProps> = ({
  frame,
  startFrame,
  drawDurationFrames = 18,
  circle,
  arrow,
  color = "#E5B94C",
  strokeWidth = 7.5,
  backingColor = "#241726",
  seed = 7,
}) => {
  const dur = Math.max(4, drawDurationFrames);
  const rawT = clamp((frame - startFrame) / dur, 0, 1);
  if (rawT <= 0.002) return null;

  const eased = AE_CAMERA_EASINGS.aeSmoothGlide(rawT);
  const circleProg = arrow && circle ? clamp(eased / 0.62, 0, 1) : eased;
  const shaftProg = arrow && circle ? clamp((eased - 0.36) / 0.44, 0, 1) : clamp(eased / 0.78, 0, 1);
  const headProg = arrow && circle ? clamp((eased - 0.76) / 0.24, 0, 1) : clamp((eased - 0.7) / 0.3, 0, 1);

  const circleData = circle
    ? {
        d: buildImperfectCirclePath(
          circle.cx,
          circle.cy,
          circle.rx,
          circle.ry ?? circle.rx,
          seed,
          circle.wobble ?? 0.065
        ),
        len: Number((Math.PI * (circle.rx + (circle.ry ?? circle.rx)) * 1.25 + 24).toFixed(1)),
      }
    : null;

  const arrowData = arrow
    ? buildCurvedMarkerArrowPath(
        arrow.fromX,
        arrow.fromY,
        arrow.toX,
        arrow.toY,
        arrow.curveOffset ?? 38,
        arrow.headSize ?? 22
      )
    : null;

  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" pointerEvents="none">
      {circleData && circleProg > 0.01 ? (
        <>
          <path
            d={circleData.d}
            stroke={backingColor}
            strokeWidth={strokeWidth + 4}
            strokeOpacity={0.32}
            strokeDasharray={circleData.len}
            strokeDashoffset={circleData.len * (1 - circleProg)}
          />
          <path
            d={circleData.d}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circleData.len}
            strokeDashoffset={circleData.len * (1 - circleProg)}
          />
        </>
      ) : null}

      {arrowData && shaftProg > 0.01 ? (
        <>
          <path
            d={arrowData.shaft}
            stroke={backingColor}
            strokeWidth={strokeWidth + 4}
            strokeOpacity={0.32}
            strokeDasharray={arrowData.shaftLength}
            strokeDashoffset={arrowData.shaftLength * (1 - shaftProg)}
          />
          <path
            d={arrowData.shaft}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={arrowData.shaftLength}
            strokeDashoffset={arrowData.shaftLength * (1 - shaftProg)}
          />
        </>
      ) : null}

      {arrowData && headProg > 0.01 ? (
        <>
          <path
            d={arrowData.head}
            stroke={backingColor}
            strokeWidth={strokeWidth + 4}
            strokeOpacity={0.32}
            strokeDasharray={arrowData.headLength}
            strokeDashoffset={arrowData.headLength * (1 - headProg)}
          />
          <path
            d={arrowData.head}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={arrowData.headLength}
            strokeDashoffset={arrowData.headLength * (1 - headProg)}
          />
        </>
      ) : null}
    </g>
  );
};

/* ============================================================================
 * 6. TACTILE MARIONETTE SPLIT-PIN BRAD JOINT DETAIL
 * ============================================================================ */

export type SplitPinVariant = "brass" | "pewter" | "copper" | "ivory";

const SPLIT_PIN_COLORS: Readonly<
  Record<SplitPinVariant, { rim: string; light: string; mid: string; dark: string }>
> = {
  brass: { rim: "#2B2014", light: "#F2DFA0", mid: "#C6A052", dark: "#7D5E24" },
  pewter: { rim: "#1F2224", light: "#E0E4E6", mid: "#9AA2A7", dark: "#565D62" },
  copper: { rim: "#2A1812", light: "#EBB89D", mid: "#B97352", dark: "#6D3B26" },
  ivory: { rim: "#3B3227", light: "#F8F3E8", mid: "#DFD4BD", dark: "#A99B81" },
};

export interface SplitPinJointProps {
  cx: number;
  cy: number;
  radius?: number;
  variant?: SplitPinVariant;
  showSlot?: boolean;
  rotationDeg?: number;
  opacity?: number;
}

/**
 * Subtle metallic split-pin brad fastener for optional tactile marionette
 * joints on puppet shoulders, elbows, hips, and knees.
 */
export const SplitPinJoint: React.FC<SplitPinJointProps> = ({
  cx,
  cy,
  radius = 4.8,
  variant = "brass",
  showSlot = false,
  rotationDeg = -22,
  opacity = 0.94,
}) => {
  const uid = sanitizeSvgId(useId());
  const gradId = `sp-grad-${uid}`;
  const palette = SPLIT_PIN_COLORS[variant];
  const r = Math.max(2, radius);

  return (
    <g
      transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${rotationDeg.toFixed(1)})`}
      opacity={opacity}
      pointerEvents="none"
    >
      <defs>
        <radialGradient id={gradId} cx="35%" cy="32%" r="72%">
          <stop offset="0%" stopColor={palette.light} />
          <stop offset="52%" stopColor={palette.mid} />
          <stop offset="100%" stopColor={palette.dark} />
        </radialGradient>
      </defs>
      <circle cx={0} cy={0.9} r={r + 1.2} fill={palette.rim} opacity={0.48} />
      <circle
        cx={0}
        cy={0}
        r={r}
        fill={`url(#${gradId})`}
        stroke={palette.rim}
        strokeWidth={Math.max(1.1, r * 0.24)}
      />
      {showSlot ? (
        <line
          x1={-r * 0.62}
          y1={0}
          x2={r * 0.62}
          y2={0}
          stroke={palette.rim}
          strokeWidth={Math.max(0.9, r * 0.18)}
          strokeLinecap="round"
          opacity={0.62}
        />
      ) : null}
      <path
        d={`M ${(-r * 0.45).toFixed(1)} ${(-r * 0.22).toFixed(1)} A ${(r * 0.52).toFixed(1)} ${(r * 0.52).toFixed(1)} 0 0 1 ${(r * 0.18).toFixed(1)} ${(-r * 0.48).toFixed(1)}`}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={Math.max(0.9, r * 0.2)}
        strokeLinecap="round"
        opacity={0.68}
      />
    </g>
  );
};
