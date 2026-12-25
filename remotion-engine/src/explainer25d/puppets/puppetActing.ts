import {
  type BrowExpression,
  type FaceExpression,
  clamp,
  isBlinking,
  lerp,
} from "./puppetCraft";

/* ============================================================================
 * flat-vector-puppet-studio v2.2.0 — Mid-Sentence Micro-Acting & Comedic Timing
 * Pure deterministic TypeScript math: zero Math.random(), zero NaN, zero strobes.
 * ============================================================================ */

export type ActingExpression =
  | "neutral"
  | "smug"
  | "worried"
  | "stern"
  | "confident"
  | "shocked"
  | "deadpan"
  | "suspicious";

export type GestureType =
  | "point"
  | "palmUpShrug"
  | "airQuotes"
  | "fingerWag"
  | "chinRub"
  | "facepalm"
  | "thumbsUpClear"
  | "propGrip"
  | "openExplain"
  | "dramaticStop";

export interface ActingCue {
  atFrame: number;
  expression: ActingExpression;
  gazeX?: number;
  gazeY?: number;
  pupilScale?: number;
  squint?: number;
  browLift?: number;
  headTiltDeg?: number;
  shoulderLift?: number;
  torsoLeanDeg?: number;
  sweatDrop?: boolean;
  deadpanFreeze?: boolean;
  gesture?: GestureType;
  transitionFrames?: number;
}

export interface ActingExpressionPreset {
  gazeX: number;
  gazeY: number;
  pupilScale: number;
  squint: number;
  upperLidSquint: number;
  lowerLidSquint: number;
  browLift: number;
  browTiltLeftDeg: number;
  browTiltRightDeg: number;
  headTiltDeg: number;
  shoulderLift: number;
  torsoLeanDeg: number;
  mouthOpen: number;
  mouthSkew: number;
  sweatDropSuggested: boolean;
  energyTier: "calm" | "elevated" | "alarm" | "dry";
}

export const ACTING_EXPRESSION_PRESETS: Readonly<
  Record<ActingExpression, ActingExpressionPreset>
> = {
  neutral: {
    gazeX: 0,
    gazeY: 0,
    pupilScale: 1.0,
    squint: 0.0,
    upperLidSquint: 0.02,
    lowerLidSquint: 0.0,
    browLift: 0,
    browTiltLeftDeg: 0,
    browTiltRightDeg: 0,
    headTiltDeg: 0,
    shoulderLift: 0,
    torsoLeanDeg: 0,
    mouthOpen: 0.0,
    mouthSkew: 0.0,
    sweatDropSuggested: false,
    energyTier: "calm",
  },
  smug: {
    gazeX: 2.2,
    gazeY: -0.6,
    pupilScale: 0.94,
    squint: 0.24,
    upperLidSquint: 0.34,
    lowerLidSquint: 0.14,
    browLift: -2.0,
    browTiltLeftDeg: -10,
    browTiltRightDeg: 6,
    headTiltDeg: -4.5,
    shoulderLift: -2.5,
    torsoLeanDeg: -3.0,
    mouthOpen: 0.0,
    mouthSkew: 0.85,
    sweatDropSuggested: false,
    energyTier: "elevated",
  },
  worried: {
    gazeX: -1.8,
    gazeY: 0.9,
    pupilScale: 0.72,
    squint: 0.1,
    upperLidSquint: 0.12,
    lowerLidSquint: 0.18,
    browLift: -4.0,
    browTiltLeftDeg: -17,
    browTiltRightDeg: 17,
    headTiltDeg: 3.8,
    shoulderLift: -9.5,
    torsoLeanDeg: 4.0,
    mouthOpen: 0.12,
    mouthSkew: -0.55,
    sweatDropSuggested: true,
    energyTier: "alarm",
  },
  stern: {
    gazeX: 0.4,
    gazeY: 0.4,
    pupilScale: 0.88,
    squint: 0.32,
    upperLidSquint: 0.38,
    lowerLidSquint: 0.18,
    browLift: 4.2,
    browTiltLeftDeg: 16,
    browTiltRightDeg: -16,
    headTiltDeg: -1.5,
    shoulderLift: -3.0,
    torsoLeanDeg: 3.2,
    mouthOpen: 0.0,
    mouthSkew: -0.3,
    sweatDropSuggested: false,
    energyTier: "elevated",
  },
  confident: {
    gazeX: 1.0,
    gazeY: -0.5,
    pupilScale: 1.02,
    squint: 0.14,
    upperLidSquint: 0.18,
    lowerLidSquint: 0.2,
    browLift: -3.2,
    browTiltLeftDeg: -7,
    browTiltRightDeg: -2,
    headTiltDeg: -3.0,
    shoulderLift: -1.0,
    torsoLeanDeg: -2.4,
    mouthOpen: 0.06,
    mouthSkew: 0.7,
    sweatDropSuggested: false,
    energyTier: "elevated",
  },
  shocked: {
    gazeX: 0,
    gazeY: -0.8,
    pupilScale: 0.56,
    squint: 0.0,
    upperLidSquint: 0.0,
    lowerLidSquint: 0.0,
    browLift: -11.5,
    browTiltLeftDeg: -11,
    browTiltRightDeg: 11,
    headTiltDeg: -2.8,
    shoulderLift: -14.0,
    torsoLeanDeg: -5.5,
    mouthOpen: 0.88,
    mouthSkew: 0.0,
    sweatDropSuggested: true,
    energyTier: "alarm",
  },
  deadpan: {
    gazeX: 3.0,
    gazeY: 0.0,
    pupilScale: 0.86,
    squint: 0.44,
    upperLidSquint: 0.48,
    lowerLidSquint: 0.28,
    browLift: 1.8,
    browTiltLeftDeg: 0,
    browTiltRightDeg: 0,
    headTiltDeg: 0,
    shoulderLift: 2.0,
    torsoLeanDeg: 0,
    mouthOpen: 0.0,
    mouthSkew: 0.0,
    sweatDropSuggested: false,
    energyTier: "dry",
  },
  suspicious: {
    gazeX: 4.2,
    gazeY: -0.2,
    pupilScale: 0.8,
    squint: 0.5,
    upperLidSquint: 0.52,
    lowerLidSquint: 0.34,
    browLift: 0.5,
    browTiltLeftDeg: 14,
    browTiltRightDeg: -6,
    headTiltDeg: 5.5,
    shoulderLift: -4.0,
    torsoLeanDeg: 5.2,
    mouthOpen: 0.0,
    mouthSkew: -0.42,
    sweatDropSuggested: false,
    energyTier: "dry",
  },
};

const safeFinite = (v: number | undefined, fallback: number): number =>
  typeof v === "number" && Number.isFinite(v) ? v : fallback;

/**
 * Detects abrupt contrasting expression flips that deserve an automatic
 * 3-frame blink bridge (e.g., `smug -> shocked`, `confident -> worried`).
 */
export const isContrastingExpressionFlip = (
  from: ActingExpression,
  to: ActingExpression
): boolean => {
  if (from === to) return false;
  const a = ACTING_EXPRESSION_PRESETS[from];
  const b = ACTING_EXPRESSION_PRESETS[to];
  if (a.energyTier !== b.energyTier) return true;
  const pupilDelta = Math.abs(a.pupilScale - b.pupilScale);
  const squintDelta = Math.abs(a.squint - b.squint);
  const browDelta = Math.abs(a.browLift - b.browLift);
  return pupilDelta >= 0.24 || squintDelta >= 0.28 || browDelta >= 6.0;
};

/**
 * Smooth damped spring overshoot/settle curve mapping `t ∈ [0, 1]` -> `0 -> ~1.12 -> 0.97 -> 1.0`.
 * Deterministic, finite, and settles exactly to `1.0` at `t = 1`.
 */
export const dampedSpringProgress = (t: number): number => {
  const u = clamp(safeFinite(t, 0), 0, 1);
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  // Blend an underdamped oscillation that fades cleanly to 0 at u = 1.
  const decay = Math.exp(-4.8 * u) * (1 - u);
  const osc = Math.cos(u * Math.PI * 2.15) * decay;
  return 1 - osc;
};

/**
 * Maps any v2.2 `ActingExpression` cleanly onto legacy v1.x `BrowExpression`.
 */
export const mapActingToBrowExpression = (expr: ActingExpression): BrowExpression => {
  switch (expr) {
    case "smug":
    case "confident":
      return "confident";
    case "worried":
      return "worried";
    case "stern":
    case "suspicious":
      return "stern";
    case "shocked":
      return "shocked";
    case "deadpan":
    case "neutral":
    default:
      return "neutral";
  }
};

/**
 * Maps any v2.2 `ActingExpression` cleanly onto v2.0 `FaceExpression`.
 */
export const mapActingToFaceExpression = (expr: ActingExpression): FaceExpression => {
  switch (expr) {
    case "smug":
      return "scheming";
    case "confident":
      return "proud_smile";
    case "worried":
      return "worried";
    case "stern":
    case "suspicious":
      return "scheming";
    case "shocked":
      return "shocked_o";
    case "deadpan":
      return "neutral";
    case "neutral":
    default:
      return "neutral";
  }
};

export interface ResolvedActingState {
  expression: ActingExpression;
  previousExpression: ActingExpression;
  cueIndex: number;
  transitionProgress: number;
  springProgress: number;
  gazeX: number;
  gazeY: number;
  pupilScale: number;
  squint: number;
  upperLidSquint: number;
  lowerLidSquint: number;
  browLift: number;
  browTiltLeftDeg: number;
  browTiltRightDeg: number;
  headTiltDeg: number;
  headBobY: number;
  shoulderLift: number;
  torsoLeanDeg: number;
  /** v2.3 volume-preserving full-body horizontal squash factor (`squashX * squashY ≈ 1.0`). */
  squashX: number;
  /** v2.3 volume-preserving full-body vertical stretch factor (`squashX * squashY ≈ 1.0`). */
  squashY: number;
  /** v2.3 organic horizontal weight shift in px (strictly `0` during `deadpanFreeze`). */
  bodyShiftX: number;
  /** v2.3 organic vertical hip anticipation/settle bounce in px (strictly `0` during `deadpanFreeze`). */
  hipBounceY: number;
  breathing: number;
  mouthOpen: number;
  mouthSkew: number;
  sweatDrop: boolean;
  deadpanFreeze: boolean;
  handMotionScale: number;
  gesture?: GestureType;
  previousGesture?: GestureType;
  gestureTriggerFrame: number;
  blink: boolean;
  blinkBridgeActive: boolean;
  delayedFreezeBlinkActive: boolean;
  idleBlinkActive: boolean;
  popScaleX: number;
  popScaleY: number;
}

const resolveCueTarget = (cue: ActingCue): ActingExpressionPreset & {
  sweatDrop: boolean;
  deadpanFreeze: boolean;
} => {
  const base = ACTING_EXPRESSION_PRESETS[cue.expression];
  return {
    gazeX: safeFinite(cue.gazeX, base.gazeX),
    gazeY: safeFinite(cue.gazeY, base.gazeY),
    pupilScale: clamp(safeFinite(cue.pupilScale, base.pupilScale), 0.42, 1.35),
    squint: clamp(safeFinite(cue.squint, base.squint), -0.1, 0.8),
    upperLidSquint: clamp(
      cue.squint !== undefined ? safeFinite(cue.squint, base.upperLidSquint) : base.upperLidSquint,
      0,
      0.85
    ),
    lowerLidSquint: clamp(
      cue.squint !== undefined
        ? safeFinite(cue.squint, base.lowerLidSquint) * 0.65
        : base.lowerLidSquint,
      0,
      0.75
    ),
    browLift: safeFinite(cue.browLift, base.browLift),
    browTiltLeftDeg: base.browTiltLeftDeg,
    browTiltRightDeg: base.browTiltRightDeg,
    headTiltDeg: clamp(safeFinite(cue.headTiltDeg, base.headTiltDeg), -24, 24),
    shoulderLift: clamp(safeFinite(cue.shoulderLift, base.shoulderLift), -26, 18),
    torsoLeanDeg: clamp(safeFinite(cue.torsoLeanDeg, base.torsoLeanDeg), -18, 18),
    mouthOpen: base.mouthOpen,
    mouthSkew: base.mouthSkew,
    sweatDropSuggested: base.sweatDropSuggested,
    energyTier: base.energyTier,
    sweatDrop: cue.sweatDrop ?? base.sweatDropSuggested,
    deadpanFreeze: cue.deadpanFreeze === true,
  };
};

const DEFAULT_NEUTRAL_CUE: ActingCue = {
  atFrame: 0,
  expression: "neutral",
  transitionFrames: 8,
};

/**
 * Resolves full mid-sentence micro-acting state at any `frame`:
 * - Smoothly interpolates cue transitions with damped spring overshoot/settle
 * - Injects an automatic 3-frame blink bridge on abrupt contrasting expression flips
 * - Layers organic speech-accented head-bob anticipation & shoulder settle
 * - Freezes torso breathing, head-bob, and hand motion under `deadpanFreeze: true`
 *   while keeping a slow comedic eye-dart + single delayed 3-frame blink alive
 */
export const resolveActingState = (
  frame: number,
  cues: readonly ActingCue[],
  seed = 1
): ResolvedActingState => {
  const safeFrame = safeFinite(frame, 0);
  const safeSeed = Math.abs(Math.trunc(safeFinite(seed, 1)));

  const sorted =
    cues.length > 0
      ? [...cues].sort((a, b) => safeFinite(a.atFrame, 0) - safeFinite(b.atFrame, 0))
      : [DEFAULT_NEUTRAL_CUE];

  // Find latest active cue with atFrame <= safeFrame.
  let activeIdx = 0;
  if (safeFrame < safeFinite(sorted[0].atFrame, 0)) {
    activeIdx = 0;
  } else {
    for (let i = 0; i < sorted.length; i++) {
      if (safeFinite(sorted[i].atFrame, 0) <= safeFrame) {
        activeIdx = i;
      } else {
        break;
      }
    }
  }

  const currCue = sorted[activeIdx];
  const prevCue = activeIdx > 0 ? sorted[activeIdx - 1] : currCue;
  const currTarget = resolveCueTarget(currCue);
  const prevTarget = resolveCueTarget(prevCue);

  const currStart = safeFinite(currCue.atFrame, 0);
  const dur = Math.max(1, Math.round(safeFinite(currCue.transitionFrames, 9)));
  const elapsed = safeFrame - currStart;
  const hasPriorFlip = activeIdx > 0 && elapsed >= 0;

  const transitionProgress = hasPriorFlip ? clamp(elapsed / dur, 0, 1) : 1;
  const springProgress = hasPriorFlip ? dampedSpringProgress(transitionProgress) : 1;

  // Automatic 3-frame blink bridge on abrupt contrasting expression flips.
  const contrastingFlip =
    activeIdx > 0 && isContrastingExpressionFlip(prevCue.expression, currCue.expression);
  const blinkBridgeActive = contrastingFlip && elapsed >= 0 && elapsed < 3;

  // Deadpan freeze freezes torso/head/hands while keeping a slow eye-dart + 1 delayed blink.
  const deadpanFreeze = currTarget.deadpanFreeze;
  const freezePhase = Math.max(0, elapsed);
  const delayedBlinkOffset = 22 + ((safeSeed * 3) % 7); // 22..28f after freeze entry
  const delayedFreezeBlinkActive =
    deadpanFreeze &&
    freezePhase >= delayedBlinkOffset &&
    freezePhase < delayedBlinkOffset + 3;

  const idleBlinkActive = !deadpanFreeze && isBlinking(safeFrame, safeSeed + 17);
  const blink = blinkBridgeActive || delayedFreezeBlinkActive || idleBlinkActive;

  // Speech-accented head-bob anticipation & shoulder settle (zero during deadpanFreeze).
  const phase = safeSeed * 1.17;
  const headBobY = deadpanFreeze
    ? 0
    : Math.sin(safeFrame * 0.24 + phase) * 2.1 +
      Math.sin(safeFrame * 0.11 + phase * 0.6) * 1.1;
  const headBobDeg = deadpanFreeze
    ? 0
    : Math.sin(safeFrame * 0.13 + phase * 0.8) * 1.15;
  const shoulderSettle = deadpanFreeze
    ? 0
    : Math.sin(safeFrame * 0.24 + phase - 0.55) * 1.8;
  const breathing = deadpanFreeze
    ? 0
    : Math.sin(safeFrame * 0.065 + phase * 0.5) * 0.014;

  // Subtle slow comedic eye-dart preserved during deadpanFreeze.
  const dartWave = Math.sin(freezePhase * 0.075 + phase * 0.4);
  const deadpanDartX = deadpanFreeze
    ? clamp(currTarget.gazeX + (dartWave > 0.35 ? 2.4 : dartWave < -0.55 ? -2.2 : 0.4), -6, 6)
    : 0;
  const deadpanDartY = deadpanFreeze
    ? clamp(currTarget.gazeY + Math.cos(freezePhase * 0.05 + phase) * 0.45, -3.5, 3.5)
    : 0;

  const mix = (a: number, b: number) => lerp(a, b, springProgress);
  const mixClamped = (a: number, b: number, lo: number, hi: number) =>
    clamp(lerp(a, b, springProgress), lo, hi);

  const gazeX = deadpanFreeze
    ? Number(deadpanDartX.toFixed(3))
    : Number(clamp(mix(prevTarget.gazeX, currTarget.gazeX), -7, 7).toFixed(3));
  const gazeY = deadpanFreeze
    ? Number(deadpanDartY.toFixed(3))
    : Number(clamp(mix(prevTarget.gazeY, currTarget.gazeY), -5, 5).toFixed(3));

  const pupilScale = Number(mixClamped(prevTarget.pupilScale, currTarget.pupilScale, 0.42, 1.35).toFixed(3));
  const squint = Number(mixClamped(prevTarget.squint, currTarget.squint, -0.1, 0.8).toFixed(3));
  const upperLidSquint = Number(
    mixClamped(prevTarget.upperLidSquint, currTarget.upperLidSquint, 0, 0.85).toFixed(3)
  );
  const lowerLidSquint = Number(
    mixClamped(prevTarget.lowerLidSquint, currTarget.lowerLidSquint, 0, 0.75).toFixed(3)
  );
  const browLift = Number(mixClamped(prevTarget.browLift, currTarget.browLift, -16, 10).toFixed(3));
  const browTiltLeftDeg = Number(
    mixClamped(prevTarget.browTiltLeftDeg, currTarget.browTiltLeftDeg, -24, 24).toFixed(3)
  );
  const browTiltRightDeg = Number(
    mixClamped(prevTarget.browTiltRightDeg, currTarget.browTiltRightDeg, -24, 24).toFixed(3)
  );

  // During deadpanFreeze snap head/shoulders/torso strictly static (zero breathing or bob).
  const headTiltDeg = deadpanFreeze
    ? Number(currTarget.headTiltDeg.toFixed(3))
    : Number(
        clamp(mix(prevTarget.headTiltDeg, currTarget.headTiltDeg) + headBobDeg, -26, 26).toFixed(3)
      );
  const shoulderLift = deadpanFreeze
    ? Number(currTarget.shoulderLift.toFixed(3))
    : Number(
        clamp(
          mix(prevTarget.shoulderLift, currTarget.shoulderLift) + shoulderSettle,
          -28,
          20
        ).toFixed(3)
      );
  // v2.3 full-body torsoLeanDeg clamped tightly to [-8, +8] and frozen to 0 on deadpanFreeze.
  const torsoLeanDeg = deadpanFreeze
    ? 0
    : Number(clamp(mix(prevTarget.torsoLeanDeg, currTarget.torsoLeanDeg), -8, 8).toFixed(3));

  const mouthOpen = Number(
    mixClamped(prevTarget.mouthOpen, currTarget.mouthOpen, 0, 1).toFixed(3)
  );
  const mouthSkew = Number(
    mixClamped(prevTarget.mouthSkew, currTarget.mouthSkew, -1, 1).toFixed(3)
  );

  // Volume-preserving micro squash-and-stretch pop on cue change (frozen on deadpanFreeze).
  let popScaleX = 1;
  let popScaleY = 1;
  if (!deadpanFreeze && hasPriorFlip && elapsed < 10) {
    const pt = clamp(elapsed / 10, 0, 1);
    const stretch =
      Math.sin(pt * Math.PI * 2.2) *
      Math.exp(-pt * 4.0) *
      (1 - pt) *
      (contrastingFlip ? 0.095 : 0.048);
    popScaleY = Number(clamp(1 + stretch, 0.9, 1.14).toFixed(4));
    popScaleX = Number(clamp(1 / popScaleY, 0.88, 1.12).toFixed(4));
  }

  // v2.3 full-body squash-and-stretch, weight transfer shift, and hip bounce.
  // Strictly locked to neutral (1, 1, 0, 0) during deadpanFreeze.
  let squashX = 1;
  let squashY = 1;
  let bodyShiftX = 0;
  let hipBounceY = 0;
  if (!deadpanFreeze) {
    if (hasPriorFlip && elapsed < 14) {
      const bt = clamp(elapsed / 14, 0, 1);
      const bounceAmp = contrastingFlip ? 0.068 : 0.042;
      const wave = -Math.sin(bt * Math.PI * 2.4) * Math.exp(-bt * 3.8) * (1 - bt);
      squashX = Number(clamp(1 + wave * bounceAmp, 0.93, 1.08).toFixed(4));
      squashY = Number((1 / squashX).toFixed(4));
      hipBounceY = Number((Math.sin(bt * Math.PI * 2.2) * Math.exp(-bt * 3.5) * (contrastingFlip ? -12 : -7)).toFixed(3));
    }
    const idleBob = Math.sin(safeFrame * 0.12 + phase * 0.7) * 2.4;
    hipBounceY = Number((hipBounceY + idleBob).toFixed(3));
    bodyShiftX = Number(
      clamp(torsoLeanDeg * 1.15 + Math.sin(safeFrame * 0.075 + phase * 0.9) * 3.2, -16, 16).toFixed(3)
    );
  }

  // Carry forward latest specified gesture from cues up to activeIdx.
  let gesture: GestureType | undefined = undefined;
  let previousGesture: GestureType | undefined = undefined;
  let gestureTriggerFrame = 0;
  for (let i = 0; i <= activeIdx; i++) {
    const g = sorted[i].gesture;
    if (g !== undefined) {
      if (gesture !== undefined && g !== gesture) {
        previousGesture = gesture;
      }
      if (g !== gesture || i === activeIdx) {
        gesture = g;
        gestureTriggerFrame = safeFinite(sorted[i].atFrame, 0);
      }
    }
  }

  return {
    expression: currCue.expression,
    previousExpression: prevCue.expression,
    cueIndex: activeIdx,
    transitionProgress: Number(transitionProgress.toFixed(4)),
    springProgress: Number(springProgress.toFixed(4)),
    gazeX,
    gazeY,
    pupilScale,
    squint,
    upperLidSquint,
    lowerLidSquint,
    browLift,
    browTiltLeftDeg,
    browTiltRightDeg,
    headTiltDeg,
    headBobY: Number(headBobY.toFixed(3)),
    shoulderLift,
    torsoLeanDeg,
    squashX,
    squashY,
    bodyShiftX,
    hipBounceY,
    breathing: Number(breathing.toFixed(5)),
    mouthOpen,
    mouthSkew,
    sweatDrop: currTarget.sweatDrop,
    deadpanFreeze,
    handMotionScale: deadpanFreeze ? 0 : 1,
    gesture,
    previousGesture,
    gestureTriggerFrame,
    blink,
    blinkBridgeActive,
    delayedFreezeBlinkActive,
    idleBlinkActive,
    popScaleX,
    popScaleY,
  };
};

/* ============================================================================
 * COMEDIC BEAT CAMERA PUSH (`awkwardCreep` | `punchlineSnap`)
 * Compatible directly with `<VirtualCamera25D>` (`zoom: baseZoom * push.scale`).
 * ============================================================================ */

export type ComedicBeatPushMode = "awkwardCreep" | "punchlineSnap";

export interface ComedicBeatPushResult {
  mode: ComedicBeatPushMode;
  active: boolean;
  progress: number;
  scale: number;
  zoomDelta: number;
  transform: string;
}

/**
 * Computes deterministic comedic camera push scaling:
 * - `"awkwardCreep"`: smooth monotonic slow zoom `1.0 -> 1.09` for deadpan silence holds
 *   (pairs cleanly with `bgmEnabled: false` no-BGM comedic beats).
 * - `"punchlineSnap"`: fast 5-frame pop `1.0 -> 1.13` followed by a smooth damped settle
 *   resting at `1.07` (strictly `>= 1.0`, zero harsh snap-back).
 */
export const computeComedicBeatPush = (
  frame: number,
  triggerFrame: number,
  durationFrames: number,
  mode: ComedicBeatPushMode
): ComedicBeatPushResult => {
  const safeFrame = safeFinite(frame, 0);
  const safeTrigger = safeFinite(triggerFrame, 0);
  const safeDur = Math.max(6, Math.round(safeFinite(durationFrames, 30)));
  const elapsed = safeFrame - safeTrigger;

  if (elapsed <= 0) {
    return {
      mode,
      active: false,
      progress: 0,
      scale: 1,
      zoomDelta: 0,
      transform: "scale(1.0000)",
    };
  }

  const progress = clamp(elapsed / safeDur, 0, 1);

  if (mode === "awkwardCreep") {
    // Monotonic smooth ease-in-out sine creep 1.0 -> 1.09.
    const eased = 0.5 - 0.5 * Math.cos(progress * Math.PI);
    const scale = Number((1 + 0.09 * eased).toFixed(5));
    return {
      mode,
      active: elapsed < safeDur,
      progress: Number(progress.toFixed(4)),
      scale,
      zoomDelta: Number((scale - 1).toFixed(5)),
      transform: `scale(${scale.toFixed(4)})`,
    };
  }

  // punchlineSnap: 5-frame fast monotonic pop 1.0 -> 1.13, then smooth damped settle to 1.07.
  const popFrames = 5;
  let scale: number;
  if (elapsed <= popFrames) {
    const t = clamp(elapsed / popFrames, 0, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    scale = 1 + 0.13 * eased;
  } else {
    const settleSpan = Math.max(1, safeDur - popFrames);
    const st = clamp((elapsed - popFrames) / settleSpan, 0, 1);
    const decayed = Math.exp(-3.4 * st) * (1 - st);
    scale = 1.07 + 0.06 * decayed;
  }

  const clampedScale = Number(clamp(scale, 1.0, 1.13).toFixed(5));
  return {
    mode,
    active: elapsed < safeDur,
    progress: Number(progress.toFixed(4)),
    scale: clampedScale,
    zoomDelta: Number((clampedScale - 1).toFixed(5)),
    transform: `scale(${clampedScale.toFixed(4)})`,
  };
};
