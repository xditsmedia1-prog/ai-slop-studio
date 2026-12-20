import React, { useId } from "react";
import { useCurrentFrame } from "remotion";
import {
  NOIR_INK_CONTOUR,
  NOIR_SAFE_ZONES,
  computeDepthPlaneOffset,
  type NoirRimKeySide,
  type NoirRimTone,
  type Point2D,
} from "./noirMotionV2";
import { clamp } from "./puppetCraft";

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

const LIGHT_TONE_HEX: Readonly<Record<NoirRimTone, string>> = Object.freeze({
  amber: "#FFAE42",
  cyan: "#38E8FF",
  emerald: "#2EE59D",
  electricBlue: "#3B82FF",
  crimson: "#FF3355",
});

/* ============================================================================
 * 1. HYBRID "ON 2s" STEPPED FRAME & ANTICIPATION ENVELOPE
 * ============================================================================ */

/**
 * Posterizes character acting onto 2s (`Math.floor(frame / step) * step`,
 * default `step = 2` -> 15fps acting over smooth 30fps cameras/parallax/embers).
 */
export function computeSteppedFrame(frame: number, step = 2): number {
  const safeFrame = Number.isFinite(frame) ? frame : 0;
  const safeStep = Number.isFinite(step) && step >= 1 ? Math.floor(step) : 2;
  return Math.floor(safeFrame / safeStep) * safeStep;
}

export interface AnticipationOptions {
  /** Frames of backward wind-up (default `3`). */
  anticipationFrames?: number;
  /** Frames of explosive snap from pullback to peak overshoot (default `4`). */
  attackFrames?: number;
  /** Frames of damped settle from overshoot back to `1.0` (default `6`). */
  settleFrames?: number;
  /** Magnitude of negative anticipation pullback (default `0.22`). */
  pullback?: number;
  /** Magnitude of overshoot above `1.0` at snap peak (default `0.14`). */
  overshoot?: number;
}

/**
 * Deterministic `0 -> -pullback -> (1 + overshoot) -> 1.0` anticipation curve
 * for punches, leaps, sword swings, and sudden turns.
 */
export function computeAnticipationEnvelope(
  frame: number,
  triggerFrame: number,
  options?: AnticipationOptions,
): number {
  const elapsed = frame - triggerFrame;
  if (!Number.isFinite(elapsed) || elapsed < 0) {
    return 0;
  }

  const antF = Math.max(1, Math.round(options?.anticipationFrames ?? 3));
  const atkF = Math.max(1, Math.round(options?.attackFrames ?? 4));
  const setF = Math.max(1, Math.round(options?.settleFrames ?? 6));
  const pullback = Math.max(0, Math.abs(options?.pullback ?? 0.22));
  const overshoot = Math.max(0, Math.abs(options?.overshoot ?? 0.14));

  if (elapsed < antF) {
    const u = clamp(elapsed / antF, 0, 1);
    const eased = Math.sin((u * Math.PI) / 2);
    return Number((-pullback * eased).toFixed(5));
  }

  const afterAnt = elapsed - antF;
  if (afterAnt < atkF) {
    const u = clamp(afterAnt / atkF, 0, 1);
    const eased = 1 - Math.pow(1 - u, 3);
    return Number((-pullback + (1 + overshoot + pullback) * eased).toFixed(5));
  }

  const afterAtk = afterAnt - atkF;
  if (afterAtk < setF) {
    const u = clamp(afterAtk / setF, 0, 1);
    const eased = 1 - Math.pow(1 - u, 2);
    return Number((1 + overshoot * (1 - eased)).toFixed(5));
  }

  return 1;
}

/* ============================================================================
 * 2. ANALYTICAL 2-BONE IK SOLVER (NaN-SAFE)
 * ============================================================================ */

export interface TwoBoneIKResult {
  shoulder: Point2D;
  elbow: Point2D;
  hand: Point2D;
  upperAngleDeg: number;
  lowerAngleDeg: number;
  clamped: boolean;
}

function safeFinite(v: number, fallback = 0): number {
  return Number.isFinite(v) ? v : fallback;
}

/**
 * Analytical 2-bone planar IK solver returning exact joint coordinates,
 * segment angles in degrees, and whether the target was clamped to reach.
 */
export function solveTwoBoneIK(
  shoulder: Point2D,
  target: Point2D,
  upperLen: number,
  lowerLen: number,
  bendDir: 1 | -1 = 1,
): TwoBoneIKResult {
  const sx = safeFinite(shoulder.x, 0);
  const sy = safeFinite(shoulder.y, 0);
  const tx = safeFinite(target.x, sx + 1);
  const ty = safeFinite(target.y, sy);

  const l1 = Math.max(0.001, Math.abs(safeFinite(upperLen, 60)));
  const l2 = Math.max(0.001, Math.abs(safeFinite(lowerLen, 50)));
  const dir: 1 | -1 = bendDir < 0 ? -1 : 1;

  const dx = tx - sx;
  const dy = ty - sy;
  const rawDist = Math.hypot(dx, dy);
  const baseAngle = rawDist > 1e-6 ? Math.atan2(dy, dx) : 0;

  const maxReach = l1 + l2;
  const minReach = Math.abs(l1 - l2);

  let clamped = false;
  let dist = rawDist;
  if (rawDist > maxReach) {
    dist = maxReach;
    clamped = true;
  } else if (rawDist < minReach) {
    dist = minReach;
    clamped = true;
  }

  let cosShoulder = 1;
  if (dist > 1e-6) {
    const num = l1 * l1 + dist * dist - l2 * l2;
    const den = 2 * l1 * dist;
    cosShoulder = clamp(num / den, -1, 1);
  }

  const shoulderOffset = Math.acos(cosShoulder) * dir;
  const upperAngle = baseAngle + shoulderOffset;

  const ex = sx + Math.cos(upperAngle) * l1;
  const ey = sy + Math.sin(upperAngle) * l1;

  const hx = sx + Math.cos(baseAngle) * dist;
  const hy = sy + Math.sin(baseAngle) * dist;

  const lowerAngle = Math.atan2(hy - ey, hx - ex);

  return {
    shoulder: { x: Number(sx.toFixed(3)), y: Number(sy.toFixed(3)) },
    elbow: { x: Number(ex.toFixed(3)), y: Number(ey.toFixed(3)) },
    hand: { x: Number(hx.toFixed(3)), y: Number(hy.toFixed(3)) },
    upperAngleDeg: Number(((upperAngle * 180) / Math.PI).toFixed(3)),
    lowerAngleDeg: Number(((lowerAngle * 180) / Math.PI).toFixed(3)),
    clamped,
  };
}

/* ============================================================================
 * 3. 9-SHAPE PRESTON BLAIR / RHUBARB VISEME LIP-SYNC ENGINE
 * ============================================================================ */

export type VisemeId = "X" | "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H";

export interface TimedSpokenWord {
  word: string;
  startFrame: number;
  endFrame: number;
  start?: number;
  end?: number;
}

export interface VisemeSpan {
  viseme: VisemeId;
  startFrame: number;
  endFrame: number;
}

function classifyPhonemeCluster(word: string): VisemeId[] {
  const clean = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!clean) {
    return ["X"];
  }

  const shapes: VisemeId[] = [];
  let i = 0;
  while (i < clean.length) {
    const two = clean.slice(i, i + 2);
    const ch = clean[i];
    let v: VisemeId = "B";

    if (two === "th") {
      v = "H";
      i += 2;
    } else if (two === "oo" || two === "ou" || two === "ow") {
      v = "F";
      i += 2;
    } else if (two === "ee" || two === "ea" || two === "ie") {
      v = "C";
      i += 2;
    } else if (two === "ah" || two === "au" || two === "aw") {
      v = "D";
      i += 2;
    } else if (two === "ch" || two === "sh") {
      v = "B";
      i += 2;
    } else {
      i += 1;
      if (ch === "m" || ch === "b" || ch === "p") {
        v = "A";
      } else if (ch === "f" || ch === "v") {
        v = "G";
      } else if (ch === "l") {
        v = "H";
      } else if (ch === "o") {
        v = "E";
      } else if (ch === "u" || ch === "w") {
        v = "F";
      } else if (ch === "a") {
        v = "D";
      } else if (ch === "e") {
        v = "C";
      } else {
        v = "B";
      }
    }

    if (shapes.length === 0 || shapes[shapes.length - 1] !== v) {
      shapes.push(v);
    }
  }

  return shapes.length > 0 ? shapes : ["B"];
}

/**
 * Maps a single spoken word across `[startFrame, endFrame)` into Rhubarb/Preston Blair
 * viseme spans with enforced `minHoldFrames` (default `2f`).
 */
export function mapWordToVisemes(
  word: string,
  startFrame: number,
  endFrame: number,
  minHoldFrames = 2,
): VisemeSpan[] {
  const s = Math.round(safeFinite(startFrame, 0));
  const e = Math.round(safeFinite(endFrame, s));
  const total = Math.max(0, e - s);
  if (total === 0) {
    return [];
  }

  const minHold = Math.max(1, Math.round(safeFinite(minHoldFrames, 2)));
  const rawShapes = classifyPhonemeCluster(word);
  const maxSlots = Math.max(1, Math.floor(total / minHold));

  let chosen: VisemeId[];
  if (rawShapes.length <= maxSlots) {
    chosen = rawShapes;
  } else {
    chosen = [];
    for (let i = 0; i < maxSlots; i++) {
      const idx = Math.min(
        rawShapes.length - 1,
        Math.floor((i * rawShapes.length) / maxSlots),
      );
      chosen.push(rawShapes[idx]);
    }
  }

  const spans: VisemeSpan[] = [];
  const baseDur = Math.floor(total / chosen.length);
  const remainder = total - baseDur * chosen.length;
  let cursor = s;

  for (let i = 0; i < chosen.length; i++) {
    const dur = baseDur + (i < remainder ? 1 : 0);
    spans.push({
      viseme: chosen[i],
      startFrame: cursor,
      endFrame: cursor + dur,
    });
    cursor += dur;
  }

  return spans;
}

/**
 * Returns the active viseme at `frame` with optional `leadFrames` audio anticipation
 * (default `1` frame early so mouth opens tightly on plosives), or `"X"` at rest.
 */
export function getActiveViseme(
  words: readonly TimedSpokenWord[],
  frame: number,
  leadFrames = 1,
): VisemeId {
  if (!words || words.length === 0 || !Number.isFinite(frame)) {
    return "X";
  }

  const lookup = frame + safeFinite(leadFrames, 1);
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (lookup >= w.startFrame && lookup < w.endFrame) {
      const spans = mapWordToVisemes(w.word, w.startFrame, w.endFrame, 2);
      for (let j = 0; j < spans.length; j++) {
        if (lookup >= spans[j].startFrame && lookup < spans[j].endFrame) {
          return spans[j].viseme;
        }
      }
      return spans.length > 0 ? spans[0].viseme : "B";
    }
  }

  return "X";
}

/**
 * O(log N) binary-search lookup over pre-baked sorted non-overlapping `VisemeSpan[]`
 * emitted by `pipeline/sync_short_core.py` (`build_viseme_timeline`).
 * Returns `"X"` outside active spans.
 */
export function lookupPrebakedViseme(
  spans: readonly VisemeSpan[] | undefined,
  frame: number,
): VisemeId {
  if (!spans || spans.length === 0 || !Number.isFinite(frame)) {
    return "X";
  }

  let lo = 0;
  let hi = spans.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const span = spans[mid];
    if (frame < span.startFrame) {
      hi = mid - 1;
    } else if (frame >= span.endFrame) {
      lo = mid + 1;
    } else {
      return span.viseme;
    }
  }
  return "X";
}

export interface AudioEnergyProfile {
  fps: number;
  totalFrames: number;
  rms: readonly number[];
  bass: readonly number[];
  presence: readonly number[];
  activeMoodByFrame?: readonly string[];
}

export interface AudioEnergySample {
  rms: number;
  bass: number;
  presence: number;
}

/**
 * Safe clamped `[0..1]` per-frame sampler for `audio_energy.json` emitted by
 * `pipeline/bgm_director.py`. Falls back to `{ rms: 0, bass: 0, presence: 0 }`.
 */
export function sampleAudioEnergy(
  profile: AudioEnergyProfile | undefined,
  frame: number,
): AudioEnergySample {
  if (!profile || !Number.isFinite(frame)) {
    return { rms: 0, bass: 0, presence: 0 };
  }
  const idx = Math.floor(frame);
  if (idx < 0) {
    return { rms: 0, bass: 0, presence: 0 };
  }
  const safeAt = (arr: readonly number[] | undefined): number => {
    if (!arr || idx >= arr.length) return 0;
    const v = arr[idx];
    return Number.isFinite(v) ? clamp(v, 0, 1) : 0;
  };
  return {
    rms: safeAt(profile.rms),
    bass: safeAt(profile.bass),
    presence: safeAt(profile.presence),
  };
}

export type NoirMouthMood = "neutral" | "stern" | "furious" | "shocked" | "smirk";

export interface NoirVisemeMouthProps {
  viseme: VisemeId;
  mood?: NoirMouthMood;
  scale?: number;
  inkColor?: string;
}

/**
 * Grounded graphic-novel viseme mouth centered at `(0, 0)`.
 */
export const NoirVisemeMouth: React.FC<NoirVisemeMouthProps> = ({
  viseme,
  mood = "stern",
  scale = 1,
  inkColor = NOIR_INK_CONTOUR,
}) => {
  const s = Math.max(0.2, safeFinite(scale, 1));
  const moodTilt =
    mood === "smirk" ? -4 : mood === "stern" || mood === "furious" ? 2 : 0;

  const renderShape = (): React.ReactNode => {
    switch (viseme) {
      case "A":
        // Pressed closed lips (M, B, P)
        return (
          <g>
            <path
              d="M -26 0 Q -6 -3 0 -1 Q 8 -3 26 0 Q 6 4 0 3 Q -8 4 -26 0 Z"
              fill="#2A161F"
              stroke={inkColor}
              strokeWidth={3.8}
              strokeLinejoin="round"
            />
          </g>
        );
      case "B":
        // Clenched teeth / crisp consonant slit (K, S, T, D, N, Z, R)
        return (
          <g>
            <path
              d="M -27 -5 Q 0 -7 27 -5 L 25 6 Q 0 9 -25 6 Z"
              fill="#EAE6DF"
              stroke={inkColor}
              strokeWidth={3.8}
              strokeLinejoin="round"
            />
            <line x1={-22} y1={0.5} x2={22} y2={0.5} stroke="#5B4649" strokeWidth={2.2} />
          </g>
        );
      case "C":
        // Wide mid-open vowel (E, EH, AE)
        return (
          <g>
            <path
              d="M -29 -7 Q 0 -10 29 -7 L 26 9 Q 0 15 -26 9 Z"
              fill="#3F1522"
              stroke={inkColor}
              strokeWidth={4}
              strokeLinejoin="round"
            />
            <path d="M -24 -6 L 24 -6 L 22 0 Q 0 2 -22 0 Z" fill="#F1EDE6" />
          </g>
        );
      case "D":
        // Full open dramatic vowel (AH, AA)
        return (
          <g>
            <path
              d="M -28 -9 Q 0 -12 28 -9 L 23 16 Q 0 24 -23 16 Z"
              fill="#2B0E17"
              stroke={inkColor}
              strokeWidth={4.2}
              strokeLinejoin="round"
            />
            <path d="M -23 -8 L 23 -8 L 21 -1 Q 0 1 -21 -1 Z" fill="#F4F0E8" />
            <path d="M -14 14 Q 0 7 14 14 Q 0 21 -14 14 Z" fill="#9E3B4A" />
          </g>
        );
      case "E":
        // Rounded mid O vowel
        return (
          <g>
            <ellipse
              cx={0}
              cy={2}
              rx={16}
              ry={12}
              fill="#2B0E17"
              stroke={inkColor}
              strokeWidth={4}
            />
            <path d="M -10 -7 Q 0 -4 10 -7" stroke="#EDE8E0" strokeWidth={3} strokeLinecap="round" />
          </g>
        );
      case "F":
        // Tight puckered OO / W / U
        return (
          <g>
            <ellipse
              cx={0}
              cy={1}
              rx={10.5}
              ry={8.5}
              fill="#260D15"
              stroke={inkColor}
              strokeWidth={3.8}
            />
            <path d="M -14 -4 Q -10 1 -14 6 M 14 -4 Q 10 1 14 6" stroke={inkColor} strokeWidth={2.2} strokeLinecap="round" fill="none" />
          </g>
        );
      case "G":
        // Upper teeth pressed against lower lip (F, V)
        return (
          <g>
            <path
              d="M -24 -4 Q 0 -6 24 -4 Q 18 8 0 9 Q -18 8 -24 -4 Z"
              fill="#3B1A24"
              stroke={inkColor}
              strokeWidth={3.8}
            />
            <path d="M -18 -3 L 18 -3 L 15 3 L -15 3 Z" fill="#F4F0E8" />
          </g>
        );
      case "H":
        // Tongue-tip raised (L, TH)
        return (
          <g>
            <path
              d="M -25 -6 Q 0 -8 25 -6 L 22 10 Q 0 15 -22 10 Z"
              fill="#2D0F18"
              stroke={inkColor}
              strokeWidth={4}
            />
            <path d="M -20 -5 L 20 -5 L 18 0 L -18 0 Z" fill="#F2EDE6" />
            <path d="M -10 10 Q 0 -1 10 10 Z" fill="#B54957" />
          </g>
        );
      case "X":
      default: {
        // Rest / quiet mood-driven line (never smiley cartoon U)
        if (mood === "furious") {
          return (
            <path
              d="M -26 5 Q 0 -4 26 5"
              fill="none"
              stroke={inkColor}
              strokeWidth={4.5}
              strokeLinecap="round"
            />
          );
        }
        if (mood === "shocked") {
          return (
            <ellipse
              cx={0}
              cy={2}
              rx={13}
              ry={7.5}
              fill="#240D16"
              stroke={inkColor}
              strokeWidth={3.8}
            />
          );
        }
        if (mood === "smirk") {
          return (
            <path
              d="M -24 2 Q 2 4 26 -6"
              fill="none"
              stroke={inkColor}
              strokeWidth={4.2}
              strokeLinecap="round"
            />
          );
        }
        return (
          <path
            d="M -26 2 Q -2 -1 26 3"
            fill="none"
            stroke={inkColor}
            strokeWidth={4.2}
            strokeLinecap="round"
          />
        );
      }
    }
  };

  return (
    <g transform={`scale(${s.toFixed(3)}) rotate(${moodTilt.toFixed(1)})`}>
      {renderShape()}
    </g>
  );
};

/* ============================================================================
 * 4. SINGLE-SOURCE DYNAMIC LIGHT VECTOR
 * ============================================================================ */

export interface NoirLightRig {
  x: number;
  y: number;
  tone?: NoirRimTone;
  intensity?: number;
}

export interface ComputedLightVector {
  rimSide: NoirRimKeySide;
  catchlightDx: number;
  catchlightDy: number;
  shadowSkewX: number;
  accentHex: string;
  angleDeg: number;
  dx: number;
  dy: number;
  intensity: number;
}

/**
 * Derives consistent directional rim side, eye catchlight offset, ground shadow skew,
 * and accent hex from one scene light source relative to the hero subject.
 */
export function computeDynamicLightVector(
  rig: NoirLightRig,
  subjectX: number,
  subjectY: number,
): ComputedLightVector {
  const dx = safeFinite(rig.x, 540) - safeFinite(subjectX, 540);
  const dy = safeFinite(rig.y, 0) - safeFinite(subjectY, 960);
  const dist = Math.max(1, Math.hypot(dx, dy));
  const ux = dx / dist;
  const uy = dy / dist;

  const rimSide: NoirRimKeySide =
    Math.abs(dy) > Math.abs(dx) * 1.1 && dy < 0
      ? "top"
      : dx < 0
        ? "left"
        : "right";

  const tone: NoirRimTone = rig.tone ?? "amber";
  const accentHex = LIGHT_TONE_HEX[tone];
  const intensity = clamp(safeFinite(rig.intensity ?? 1, 1), 0, 1.5);

  return {
    rimSide,
    catchlightDx: Number((ux * 3.8).toFixed(2)),
    catchlightDy: Number((uy * 2.8).toFixed(2)),
    shadowSkewX: Number((-ux * 22).toFixed(2)),
    accentHex,
    angleDeg: Number(((Math.atan2(dy, dx) * 180) / Math.PI).toFixed(2)),
    dx: Number(dx.toFixed(2)),
    dy: Number(dy.toFixed(2)),
    intensity,
  };
}

/* ============================================================================
 * 5. DIAGONAL 2-PANEL COMIC SPLIT (`NoirComicSplitPanel`)
 * ============================================================================ */

export interface NoirComicSplitPanelProps {
  topPanel: React.ReactNode;
  bottomPanel: React.ReactNode;
  /** Left-edge split Y coordinate on 1080x1920 (default `1080`). */
  splitLeftY?: number;
  /** Right-edge split Y coordinate on 1080x1920 (default `780`). */
  splitRightY?: number;
  /** Heavy dark comic gutter width in px (default `26`). */
  gutterWidth?: number;
  /** Glowing slash seam accent color (default `#FDE047`). */
  accentColor?: string;
  /** Optional explicit frame for seam pulse. */
  frame?: number;
}

/**
 * Diagonal 2-panel graphic-novel split (Part 2 00:28 style) with unique `useId()`
 * clipPaths, heavy `#0D1015` comic gutter, and animated glowing accent slash seam.
 */
export const NoirComicSplitPanel: React.FC<NoirComicSplitPanelProps> = ({
  topPanel,
  bottomPanel,
  splitLeftY = 1080,
  splitRightY = 780,
  gutterWidth = 26,
  accentColor = "#FDE047",
  frame: frameProp,
}) => {
  const uid = sanitizeSvgId(useId());
  const hookFrame = useCurrentFrame();
  const activeFrame = frameProp ?? hookFrame;
  const seamPulse = 0.72 + 0.28 * Math.sin(activeFrame * 0.35);

  const topClipId = `noir-split-top-${uid}`;
  const botClipId = `noir-split-bot-${uid}`;
  const glowId = `noir-split-glow-${uid}`;

  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        display: "block",
        overflow: "hidden",
      }}
    >
      <defs>
        <clipPath id={topClipId}>
          <polygon points={`-200,-220 1280,-220 1280,${splitRightY} -200,${splitLeftY}`} />
        </clipPath>
        <clipPath id={botClipId}>
          <polygon points={`-200,${splitLeftY} 1280,${splitRightY} 1280,2140 -200,2140`} />
        </clipPath>
        <filter id={glowId} x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation="5.5" />
        </filter>
      </defs>

      <g clipPath={`url(#${topClipId})`}>{topPanel}</g>
      <g clipPath={`url(#${botClipId})`}>{bottomPanel}</g>

      {/* Heavy graphic-novel #0D1015 gutter */}
      <line
        x1={-200}
        y1={splitLeftY}
        x2={1280}
        y2={splitRightY}
        stroke="#0D1015"
        strokeWidth={gutterWidth}
      />
      {/* Animated glowing accent slash seam */}
      <line
        x1={-200}
        y1={splitLeftY}
        x2={1280}
        y2={splitRightY}
        stroke={accentColor}
        strokeWidth={Math.max(4, gutterWidth * 0.38)}
        opacity={seamPulse}
        filter={`url(#${glowId})`}
      />
      <line
        x1={-200}
        y1={splitLeftY}
        x2={1280}
        y2={splitRightY}
        stroke="#FFFFFF"
        strokeWidth={2.5}
        opacity={0.92}
      />
    </svg>
  );
};

/* ============================================================================
 * 6. FLASH-SAFE IMPACT FLASH (HARD-CLAMPED <= 2 FRAMES)
 * ============================================================================ */

export interface NoirImpactFlashProps {
  /** Optional explicit frame; defaults to Remotion `useCurrentFrame()`. */
  frame?: number;
  triggerFrame: number;
  /** Strictly clamped to `1 | 2` frames for flash-persistence QA safety. */
  durationFrames?: 1 | 2;
  /** Center X of graphic-novel starburst (default `540`). */
  cx?: number;
  /** Center Y of graphic-novel starburst (default `900`). */
  cy?: number;
  /** Rim-bleed accent hex (default `#45D8FF`). */
  color?: string;
  opacity?: number;
}

/**
 * Graphic-novel impact flash + starburst strictly clamped to `<= 2` frames.
 * Returns `null` outside its active `[triggerFrame, triggerFrame + clampedDur)` window.
 */
export const NoirImpactFlash: React.FC<NoirImpactFlashProps> = ({
  frame: frameProp,
  triggerFrame,
  durationFrames = 2,
  cx = 540,
  cy = 900,
  color = "#45D8FF",
  opacity = 0.88,
}) => {
  const uid = sanitizeSvgId(useId());
  const hookFrame = useCurrentFrame();
  const activeFrame = frameProp ?? hookFrame;
  const clampedDur = Math.max(1, Math.min(2, Math.round(durationFrames)));
  const elapsed = activeFrame - triggerFrame;

  if (elapsed < 0 || elapsed >= clampedDur) {
    return null;
  }

  const isAfterimage = elapsed >= 1;
  const gradId = `noir-flash-${uid}`;
  const rays = 14;
  const points: string[] = [];
  for (let i = 0; i < rays * 2; i++) {
    const r = i % 2 === 0 ? (isAfterimage ? 440 : 560) : (isAfterimage ? 130 : 190);
    const a = (i * Math.PI) / rays + (isAfterimage ? 0.14 : 0);
    points.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
  }

  return (
    <svg
      viewBox="0 0 1080 1920"
      aria-hidden={true}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        opacity: clamp(isAfterimage ? opacity * 0.52 : opacity, 0, 1),
      }}
    >
      <defs>
        <radialGradient id={gradId} cx={`${(cx / 1080) * 100}%`} cy={`${(cy / 1920) * 100}%`} r="62%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={isAfterimage ? 0.55 : 0.92} />
          <stop offset="38%" stopColor={color} stopOpacity={isAfterimage ? 0.36 : 0.6} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={1920} fill={`url(#${gradId})`} />
      <polygon
        points={points.join(" ")}
        fill={isAfterimage ? color : "#FFFFFF"}
        opacity={isAfterimage ? 0.38 : 0.72}
      />
    </svg>
  );
};

/* ============================================================================
 * 7. 3-PLANE PARALLAX CITY / RIFT SILHOUETTE BACKDROPS (>= 180px OVERSCAN)
 * ============================================================================ */

export type NoirBackdropPreset =
  | "ruined_citadel"
  | "stark_hangar"
  | "battleworld_rift"
  | "noir_alley";

export interface NoirCitySilhouetteBackdropProps {
  preset: NoirBackdropPreset;
  cameraX?: number;
  cameraY?: number;
  /** Horizon ground line on 1080x1920 (default `1430`). */
  horizonY?: number;
  /** Override rim accent hex. */
  accentColor?: string;
}

const BACKDROP_PALETTES: Readonly<
  Record<NoirBackdropPreset, { skyTop: string; skyBot: string; far: string; mid: string; fg: string; accent: string }>
> = Object.freeze({
  ruined_citadel: {
    skyTop: "#0B1618",
    skyBot: "#1B1226",
    far: "#142228",
    mid: "#0E1320",
    fg: "#07080F",
    accent: "#2EE59D",
  },
  stark_hangar: {
    skyTop: "#08121E",
    skyBot: "#1E1614",
    far: "#132030",
    mid: "#0D131D",
    fg: "#06080D",
    accent: "#38E8FF",
  },
  battleworld_rift: {
    skyTop: "#140A1E",
    skyBot: "#3A141E",
    far: "#241024",
    mid: "#150B1C",
    fg: "#08050D",
    accent: "#FFAE42",
  },
  noir_alley: {
    skyTop: "#090D18",
    skyBot: "#181426",
    far: "#13192A",
    mid: "#0D101B",
    fg: "#06070C",
    accent: "#3B82FF",
  },
});

/**
 * Reusable 3-plane parallax backdrop (`0.45x` far, `0.75x` mid + rim horizon,
 * `1.30x` blurred foreground framing) with `>= 180px` overscan bleed on every edge.
 */
export const NoirCitySilhouetteBackdrop: React.FC<NoirCitySilhouetteBackdropProps> = ({
  preset,
  cameraX = 0,
  cameraY = 0,
  horizonY = 1430,
  accentColor,
}) => {
  const uid = sanitizeSvgId(useId());
  const pal = BACKDROP_PALETTES[preset];
  const accent = accentColor ?? pal.accent;

  const far = computeDepthPlaneOffset(cameraX, cameraY, "far");
  const mid = computeDepthPlaneOffset(cameraX, cameraY, "mid");
  const fg = computeDepthPlaneOffset(cameraX, cameraY, "foreground");

  const skyGradId = `noir-bd-sky-${uid}`;
  const fgBlurId = `noir-bd-fgblur-${uid}`;

  const farPath =
    preset === "ruined_citadel"
      ? `M -220 ${horizonY} L -140 760 L -20 820 L 80 580 L 180 620 L 230 910 L 420 680 L 540 490 L 660 690 L 840 590 L 960 880 L 1120 640 L 1300 780 L 1300 ${horizonY} Z`
      : preset === "stark_hangar"
        ? `M -220 ${horizonY} L -220 440 L 1300 440 L 1300 ${horizonY} Z`
        : preset === "battleworld_rift"
          ? `M -220 ${horizonY} L -120 920 L 40 780 L 210 1010 L 420 710 L 640 960 L 850 660 L 1060 920 L 1300 760 L 1300 ${horizonY} Z`
          : `M -220 ${horizonY} L -160 520 L 80 520 L 80 790 L 240 620 L 390 620 L 390 880 L 700 880 L 700 580 L 890 580 L 890 760 L 1080 540 L 1300 540 L 1300 ${horizonY} Z`;

  const midPath =
    preset === "ruined_citadel"
      ? `M -220 ${horizonY} L -160 960 L 20 880 L 120 1060 L 290 920 L 340 1160 L 740 1160 L 810 890 L 970 1020 L 1140 860 L 1300 980 L 1300 ${horizonY} Z`
      : preset === "stark_hangar"
        ? `M -220 ${horizonY} L -220 340 L -10 340 L -10 ${horizonY} M 1090 ${horizonY} L 1090 340 L 1300 340 L 1300 ${horizonY}`
        : preset === "battleworld_rift"
          ? `M -220 ${horizonY} L -140 1140 L 90 1020 L 260 1200 L 540 1090 L 790 1220 L 980 990 L 1300 1140 L 1300 ${horizonY} Z`
          : `M -220 ${horizonY} L -120 760 L 150 760 L 150 ${horizonY} M 920 ${horizonY} L 920 720 L 1300 720 L 1300 ${horizonY}`;

  return (
    <g>
      <defs>
        <linearGradient id={skyGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={pal.skyTop} />
          <stop offset="100%" stopColor={pal.skyBot} />
        </linearGradient>
        <filter id={fgBlurId} x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation={fg.blurPx} />
        </filter>
      </defs>

      {/* >=180px overscan sky bleed */}
      <rect x={-220} y={-220} width={1520} height={2360} fill={`url(#${skyGradId})`} />

      {/* Far parallax plane (0.45x) */}
      <g transform={`translate(${far.x} ${far.y})`}>
        <path d={farPath} fill={pal.far} opacity={0.86} />
        {preset === "stark_hangar" && (
          <g stroke={accent} strokeWidth={3} opacity={0.28}>
            <line x1={-160} y1={580} x2={1240} y2={580} />
            <line x1={-160} y1={780} x2={1240} y2={780} />
            <line x1={-160} y1={980} x2={1240} y2={980} />
            {[180, 420, 660, 900].map((lx) => (
              <line key={lx} x1={lx} y1={440} x2={lx} y2={horizonY} />
            ))}
          </g>
        )}
        {preset === "battleworld_rift" && (
          <path
            d="M 520 -200 L 560 280 L 490 540 L 610 860 L 540 1160"
            fill="none"
            stroke={accent}
            strokeWidth={7}
            strokeLinecap="round"
            opacity={0.48}
          />
        )}
      </g>

      {/* Mid parallax plane (0.75x) + crisp rim horizon */}
      <g transform={`translate(${mid.x} ${mid.y})`}>
        <path d={midPath} fill={pal.mid} stroke={NOIR_INK_CONTOUR} strokeWidth={4} />
        <rect x={-220} y={horizonY} width={1520} height={740} fill={pal.fg} />
        <line
          x1={-220}
          y1={horizonY}
          x2={1300}
          y2={horizonY}
          stroke={accent}
          strokeWidth={4}
          opacity={0.62}
        />
      </g>

      {/* Foreground framing silhouettes (1.30x + optical blur) */}
      <g transform={`translate(${fg.x} ${fg.y})`} filter={`url(#${fgBlurId})`} opacity={0.72}>
        <polygon points={`-240,2140 -240,1260 -10,1480 65,2140`} fill={pal.fg} />
        <polygon points={`1320,2140 1320,1220 1090,1460 1015,2140`} fill={pal.fg} />
      </g>
    </g>
  );
};

/* ============================================================================
 * 8. CAPTION SCRIM (y >= 1200) & AUTO-CLAMPED COMIC STAMP (x <= 910)
 * ============================================================================ */

export interface NoirCaptionScrimProps {
  /** Top fade start Y coordinate on 1080x1920 (default `1200`). */
  startY?: number;
  maxOpacity?: number;
}

/**
 * Smooth bottom readability scrim starting at `y = 1200` behind captions (`y = 1320..1410`).
 */
export const NoirCaptionScrim: React.FC<NoirCaptionScrimProps> = ({
  startY = 1200,
  maxOpacity = 0.88,
}) => {
  const uid = sanitizeSvgId(useId());
  const safeStartY = Math.max(1200, safeFinite(startY, 1200));
  const topPct = `${((safeStartY / 1920) * 100).toFixed(2)}%`;

  return (
    <div
      aria-hidden={true}
      data-noir-scrim-id={uid}
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        pointerEvents: "none",
        background: `linear-gradient(180deg, rgba(7,8,13,0) ${topPct}, rgba(7,8,13,${clamp(maxOpacity * 0.55, 0, 1).toFixed(2)}) 73%, rgba(7,8,13,${clamp(maxOpacity, 0, 1).toFixed(2)}) 100%)`,
      }}
    />
  );
};

export interface NoirComicStampProps {
  text: string;
  x?: number;
  y?: number;
  rotationDeg?: number;
  accentColor?: string;
  width?: number;
  opacity?: number;
}

/**
 * Single angled graphic-novel stamp auto-clamped strictly inside right-rail safe zone (`x <= 910`).
 */
export const NoirComicStamp: React.FC<NoirComicStampProps> = ({
  text,
  x = 64,
  y = 220,
  rotationDeg = -2.5,
  accentColor = "#FFAE42",
  width = 380,
  opacity = 1,
}) => {
  const safeWidth = Math.min(width, NOIR_SAFE_ZONES.rightRailMaxX - 48);
  const maxLeft = Math.max(48, NOIR_SAFE_ZONES.rightRailMaxX - safeWidth);
  const clampedLeft = Math.min(Math.max(48, safeFinite(x, 64)), maxLeft);

  return (
    <div
      style={{
        position: "absolute",
        top: Math.max(160, safeFinite(y, 220)),
        left: clampedLeft,
        width: safeWidth,
        padding: "10px 20px",
        borderRadius: 6,
        background: "rgba(10, 10, 18, 0.88)",
        border: `3px solid ${accentColor}`,
        boxShadow: `0 6px 18px rgba(7,8,13,0.75), 0 0 14px ${accentColor}44`,
        transform: `rotate(${rotationDeg.toFixed(2)}deg)`,
        transformOrigin: "left center",
        color: "#F8FAFC",
        fontFamily: "Impact, 'Arial Black', sans-serif",
        fontSize: 30,
        fontWeight: 900,
        letterSpacing: 2,
        textTransform: "uppercase",
        textAlign: "center",
        pointerEvents: "none",
        opacity: clamp(opacity, 0, 1),
      }}
    >
      {text}
    </div>
  );
};
