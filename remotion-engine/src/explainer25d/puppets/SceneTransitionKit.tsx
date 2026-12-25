import React, { useId } from "react";
import { AbsoluteFill } from "remotion";
import { AE_CAMERA_EASINGS, type CameraKeyframe } from "./cameraCraft";
import { type ActingCue, type ActingExpression, type GestureType } from "./puppetActing";
import { WARM_INK, clamp } from "./puppetCraft";

/* ============================================================================
 * SceneTransitionKit.tsx — Pure-Code Paper-Cut Scene Transition Engine
 * - 100% pure-code SVG + deterministic Remotion math (zero <Img>, zero @keyframes,
 *   zero Math.random(), zero backdropFilter, zero Track 1 Noir imports).
 * - Every <clipPath> / <defs> / <filter> is `useId()`-scoped.
 * - ZERO opacity-crossfade ghosting: incoming & outgoing layers never double-expose.
 *   * `PaperWipeTransition`: torn deckled cardstock sweep via SVG clipPath.
 *   * `WhipSlideTransition`: side-by-side edge-to-edge push with SVG speed-streaks.
 *   * `ZoomDiveTransition`: exact midpoint hard-handoff match-zoom dive.
 *   * `SubBeatSequencer`: narration-synced sub-beat router + transition runner.
 * ============================================================================ */

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

function deterministicHash(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/** Builds a deterministic torn-paper vertical sweep polygon path in `width x height`. */
export function buildTornWipePath(
  progress: number,
  width: number,
  height: number,
  direction: "left" | "right" = "left",
  seed = 17,
  jagAmp = 42,
  segments = 18
): string {
  const p = clamp(progress, 0, 1);
  if (p <= 0) return "M 0 0 L 0 0 Z";
  if (p >= 1) return `M -8 -8 L ${width + 8} -8 L ${width + 8} ${height + 8} L -8 ${height + 8} Z`;

  const pad = jagAmp + 28;
  const edgeBase =
    direction === "left"
      ? width + pad - p * (width + pad * 2)
      : -pad + p * (width + pad * 2);

  const pts: string[] = [];
  if (direction === "left") {
    pts.push(`M ${width + pad} -16`);
    for (let i = 0; i <= segments; i++) {
      const y = (i / segments) * (height + 32) - 16;
      const noise = (deterministicHash(seed * 13 + i * 7.3) - 0.5) * 2;
      const x = edgeBase + noise * jagAmp;
      pts.push(`L ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    pts.push(`L ${width + pad} ${height + 16} Z`);
  } else {
    pts.push(`M ${-pad} -16`);
    for (let i = 0; i <= segments; i++) {
      const y = (i / segments) * (height + 32) - 16;
      const noise = (deterministicHash(seed * 13 + i * 7.3) - 0.5) * 2;
      const x = edgeBase + noise * jagAmp;
      pts.push(`L ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    pts.push(`L ${-pad} ${height + 16} Z`);
  }
  return pts.join(" ");
}

/** Builds just the torn leading edge stroke polyline for the thick cardstock bezel. */
function buildTornLeadingEdge(
  progress: number,
  width: number,
  height: number,
  direction: "left" | "right" = "left",
  seed = 17,
  jagAmp = 34,
  segments = 18
): string {
  const p = clamp(progress, 0, 1);
  const pad = jagAmp + 28;
  const edgeBase =
    direction === "left"
      ? width + pad - p * (width + pad * 2)
      : -pad + p * (width + pad * 2);
  const cmds: string[] = [];
  for (let i = 0; i <= segments; i++) {
    const y = (i / segments) * (height + 32) - 16;
    const noise = (deterministicHash(seed * 13 + i * 7.3) - 0.5) * 2;
    const x = edgeBase + noise * jagAmp;
    cmds.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return cmds.join(" ");
}

export interface PaperWipeTransitionProps {
  /** Normalized progress in `[0, 1]`. */
  progress: number;
  outgoing: React.ReactNode;
  incoming: React.ReactNode;
  direction?: "left" | "right";
  seed?: number;
  width?: number;
  height?: number;
  /** Warm paper lip color along the torn edge. */
  paperRimColor?: string;
}

/**
 * Pure-code SVG torn construction-paper wipe reveal.
 * ZERO opacity crossfade: `incoming` is hard-clipped by the deckled mask over `outgoing`.
 */
export const PaperWipeTransition: React.FC<PaperWipeTransitionProps> = ({
  progress,
  outgoing,
  incoming,
  direction = "left",
  seed = 17,
  width = 1920,
  height = 1080,
  paperRimColor = "#F3EDE0",
}) => {
  const uid = sanitizeSvgId(useId());
  const clipId = `pw-clip-${uid}`;
  const shadowId = `pw-sh-${uid}`;
  const p = clamp(AE_CAMERA_EASINGS.aeSmoothGlide(clamp(progress, 0, 1)), 0, 1);

  if (p <= 0.001) return <AbsoluteFill>{outgoing}</AbsoluteFill>;
  if (p >= 0.999) return <AbsoluteFill>{incoming}</AbsoluteFill>;

  const polyPath = buildTornWipePath(p, width, height, direction, seed);
  const edgePath = buildTornLeadingEdge(p, width, height, direction, seed);
  const shadowShift = direction === "left" ? -12 : 12;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ zIndex: 1 }}>{outgoing}</AbsoluteFill>

      {/* SVG clipPath applied cleanly to incoming HTML/SVG layer via clip-path url() */}
      <svg
        width={0}
        height={0}
        style={{ position: "absolute", width: 0, height: 0, pointerEvents: "none" }}
        aria-hidden
      >
        <defs>
          <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
            <path d={polyPath} />
          </clipPath>
          <filter id={shadowId} x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx={shadowShift} dy={0} stdDeviation={10} floodColor="#1A121C" floodOpacity={0.42} />
          </filter>
        </defs>
      </svg>

      <AbsoluteFill style={{ zIndex: 2, clipPath: `url(#${clipId})`, overflow: "hidden" }}>
        {incoming}
      </AbsoluteFill>

      {/* Crisp die-cut torn cardstock edge bezel + cast shadow strip */}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 3, pointerEvents: "none" }}
        aria-hidden
      >
        <path
          d={edgePath}
          fill="none"
          stroke={paperRimColor}
          strokeWidth={24}
          strokeLinejoin="round"
          strokeLinecap="round"
          filter={`url(#${shadowId})`}
        />
        <path
          d={edgePath}
          fill="none"
          stroke={WARM_INK}
          strokeWidth={6}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
    </AbsoluteFill>
  );
};

export interface WhipSlideTransitionProps {
  /** Normalized progress in `[0, 1]`. */
  progress: number;
  outgoing: React.ReactNode;
  incoming: React.ReactNode;
  direction?: "left" | "right" | "up" | "down";
  width?: number;
  height?: number;
  /** Optional subtle SVG motion streak lines during mid-whip velocity peak. */
  showStreaks?: boolean;
  seamColor?: string;
}

/**
 * Edge-to-edge AE `aeMatchDive` whip-slide transition with zero opacity overlap.
 * Outgoing slides off-screen in tandem with incoming snapping cleanly into place.
 */
export const WhipSlideTransition: React.FC<WhipSlideTransitionProps> = ({
  progress,
  outgoing,
  incoming,
  direction = "left",
  width = 1920,
  height = 1080,
  showStreaks = true,
  seamColor = "#F3EDE0",
}) => {
  const uid = sanitizeSvgId(useId());
  const rawP = clamp(progress, 0, 1);
  if (rawP <= 0.001) return <AbsoluteFill>{outgoing}</AbsoluteFill>;
  if (rawP >= 0.999) return <AbsoluteFill>{incoming}</AbsoluteFill>;

  const eased = clamp(AE_CAMERA_EASINGS.aeMatchDive(rawP), 0, 1);
  const bell = Math.sin(rawP * Math.PI);
  const isHoriz = direction === "left" || direction === "right";
  const sign = direction === "left" || direction === "up" ? -1 : 1;

  const outX = isHoriz ? sign * eased * width : 0;
  const outY = !isHoriz ? sign * eased * height : 0;
  const inX = isHoriz ? outX - sign * width : 0;
  const inY = !isHoriz ? outY - sign * height : 0;

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#1A151B" }}>
      <AbsoluteFill
        style={{
          zIndex: 1,
          transform: `translate3d(${outX.toFixed(2)}px, ${outY.toFixed(2)}px, 0)`,
          overflow: "hidden",
        }}
      >
        {outgoing}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          zIndex: 2,
          transform: `translate3d(${inX.toFixed(2)}px, ${inY.toFixed(2)}px, 0)`,
          overflow: "hidden",
        }}
      >
        {incoming}
      </AbsoluteFill>

      {/* Thin cardstock seam bar separating moving diorama boards */}
      {isHoriz ? (
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${(inX + (sign < 0 ? 0 : width) - 8).toFixed(1)}px`,
            width: 16,
            backgroundColor: seamColor,
            borderLeft: `4px solid ${WARM_INK}`,
            borderRight: `4px solid ${WARM_INK}`,
            zIndex: 3,
            pointerEvents: "none",
          }}
        />
      ) : (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: `${(inY + (sign < 0 ? 0 : height) - 8).toFixed(1)}px`,
            height: 16,
            backgroundColor: seamColor,
            borderTop: `4px solid ${WARM_INK}`,
            borderBottom: `4px solid ${WARM_INK}`,
            zIndex: 3,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Velocity-peak SVG directional speed-streaks */}
      {showStreaks && bell > 0.1 ? (
        <svg
          id={`ws-st-${uid}`}
          viewBox={`0 0 ${width} ${height}`}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            zIndex: 4,
            pointerEvents: "none",
            opacity: Number((bell * 0.58).toFixed(3)),
          }}
          aria-hidden
        >
          {isHoriz
            ? [140, 290, 460, 620, 790, 940].map((sy, i) => {
                const len = 260 + (i % 3) * 140;
                const xStart =
                  direction === "left"
                    ? width - rawP * (width + len) + (i % 2) * 180
                    : -len + rawP * (width + len) - (i % 2) * 180;
                return (
                  <line
                    key={`hl-${i}`}
                    x1={xStart.toFixed(1)}
                    y1={sy}
                    x2={(xStart + len).toFixed(1)}
                    y2={sy}
                    stroke="#F5EFE0"
                    strokeWidth={i % 2 === 0 ? 5 : 3}
                    strokeLinecap="round"
                  />
                );
              })
            : [240, 560, 880, 1220, 1520, 1740].map((sx, i) => {
                const len = 180 + (i % 3) * 100;
                const yStart =
                  direction === "up"
                    ? height - rawP * (height + len) + (i % 2) * 120
                    : -len + rawP * (height + len) - (i % 2) * 120;
                return (
                  <line
                    key={`vl-${i}`}
                    x1={sx}
                    y1={yStart.toFixed(1)}
                    x2={sx}
                    y2={(yStart + len).toFixed(1)}
                    stroke="#F5EFE0"
                    strokeWidth={i % 2 === 0 ? 5 : 3}
                    strokeLinecap="round"
                  />
                );
              })}
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

export interface ZoomDiveTransitionProps {
  /** Normalized progress in `[0, 1]`. Hard-handoff occurs strictly at `0.5`. */
  progress: number;
  outgoing: React.ReactNode;
  incoming: React.ReactNode;
  /** Zoom origin in percentages or CSS pixels (`"50% 50%"`). */
  origin?: string;
  peakScale?: number;
  width?: number;
  height?: number;
  /** Subtle warm flash frame ONLY on the exact hard-handoff peak (`0.46..0.54`). */
  accentRingColor?: string;
}

/**
 * Clean hard-handoff `aeMatchDive` zoom transition.
 * ZERO double-exposure opacity crossfade: `outgoing` zooms IN during `[0, 0.5)`,
 * then switches cleanly on the exact frame at `0.5` to `incoming` settling OUT `[0.5, 1]`.
 */
export const ZoomDiveTransition: React.FC<ZoomDiveTransitionProps> = ({
  progress,
  outgoing,
  incoming,
  origin = "50% 50%",
  peakScale = 1.72,
  width = 1920,
  height = 1080,
  accentRingColor = "#F3EDE0",
}) => {
  const uid = sanitizeSvgId(useId());
  const rawP = clamp(progress, 0, 1);
  if (rawP <= 0.001) return <AbsoluteFill>{outgoing}</AbsoluteFill>;
  if (rawP >= 0.999) return <AbsoluteFill>{incoming}</AbsoluteFill>;

  const isOutgoing = rawP < 0.5;
  const ringOpacity =
    rawP >= 0.42 && rawP <= 0.58
      ? Math.max(0, 1 - Math.abs(rawP - 0.5) / 0.08) * 0.45
      : 0;

  if (isOutgoing) {
    const t = clamp(rawP / 0.5, 0, 1);
    const e = clamp(AE_CAMERA_EASINGS.aeMatchDive(t), 0, 1);
    const scale = 1 + (peakScale - 1) * e;
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill
          style={{
            transformOrigin: origin,
            transform: `scale(${scale.toFixed(4)})`,
          }}
        >
          {outgoing}
        </AbsoluteFill>
        {ringOpacity > 0.02 ? (
          <svg
            id={`zd-out-${uid}`}
            viewBox={`0 0 ${width} ${height}`}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
            aria-hidden
          >
            <rect
              x={0}
              y={0}
              width={width}
              height={height}
              fill={accentRingColor}
              opacity={Number((ringOpacity * 0.55).toFixed(3))}
            />
          </svg>
        ) : null}
      </AbsoluteFill>
    );
  }

  const t = clamp((rawP - 0.5) / 0.5, 0, 1);
  const e = clamp(AE_CAMERA_EASINGS.aeSnapZoom(t), 0, 1);
  const settleScale = 1.07 - 0.07 * e;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transformOrigin: origin,
          transform: `scale(${settleScale.toFixed(4)})`,
        }}
      >
        {incoming}
      </AbsoluteFill>
      {ringOpacity > 0.02 ? (
        <svg
          id={`zd-in-${uid}`}
          viewBox={`0 0 ${width} ${height}`}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
          aria-hidden
        >
          <rect
            x={0}
            y={0}
            width={width}
            height={height}
            fill={accentRingColor}
            opacity={Number((ringOpacity * 0.55).toFixed(3))}
          />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SUB-BEAT SEQUENCER (narration-synced sub-scene orchestration)
 * ============================================================================ */

export type SubBeatTransitionKind =
  | "hard_cut"
  | "paper_wipe_left"
  | "paper_wipe_right"
  | "whip_left"
  | "whip_right"
  | "whip_up"
  | "zoom_dive";

export interface SubBeatRenderCtx {
  /** Frame relative to the start of this sub-beat (`0..beatDuration`). */
  beatFrame: number;
  /** Duration of this sub-beat in frames. */
  beatDuration: number;
  /** Index of this sub-beat inside its parent block. */
  beatIndex: number;
  /** Normalized progress within this sub-beat (`0..1`). */
  beatProgress: number;
}

export interface SubBeatSpec {
  id: string;
  /** Fractional or frame offset start within block — normalized to `[0, 1)` when using `SubBeatTimelineEntry`. */
  startFrac: number;
  endFrac: number;
  /** Transition INTO this sub-beat from the immediately preceding sub-beat. */
  transition?: SubBeatTransitionKind;
  /** Transition duration in frames (ignored for `hard_cut`). Default: `12f`. */
  transitionFrames?: number;
  /** Optional zoom origin for `zoom_dive`. */
  zoomOrigin?: string;
}

export interface ActiveSubBeatState {
  currentIndex: number;
  previousIndex: number | null;
  currentStart: number;
  currentEnd: number;
  beatFrame: number;
  beatDuration: number;
  inTransition: boolean;
  transitionKind: SubBeatTransitionKind;
  transitionProgress: number;
  prevBeatFrame: number;
  prevBeatDuration: number;
}

/**
 * Pure deterministic resolver mapping `localFrame` inside a block of `blockDuration`
 * frames to the active sub-beat index + optional transition progress.
 */
export function resolveActiveSubBeat(
  localFrame: number,
  blockDuration: number,
  beats: readonly SubBeatSpec[]
): ActiveSubBeatState {
  const safeDur = Math.max(1, blockDuration);
  const count = beats.length;
  if (count === 0) {
    return {
      currentIndex: 0,
      previousIndex: null,
      currentStart: 0,
      currentEnd: safeDur,
      beatFrame: clamp(localFrame, 0, safeDur),
      beatDuration: safeDur,
      inTransition: false,
      transitionKind: "hard_cut",
      transitionProgress: 1,
      prevBeatFrame: 0,
      prevBeatDuration: safeDur,
    };
  }

  const starts = beats.map((b, i) =>
    i === 0 ? 0 : Math.round(clamp(b.startFrac, 0, 1) * safeDur)
  );
  const ends = beats.map((b, i) =>
    i === count - 1 ? safeDur : Math.round(clamp(b.endFrac, 0, 1) * safeDur)
  );

  let idx = count - 1;
  for (let i = 0; i < count; i++) {
    if (localFrame >= starts[i] && localFrame < ends[i]) {
      idx = i;
      break;
    }
  }
  if (localFrame < 0) idx = 0;

  const curStart = starts[idx];
  const curEnd = Math.max(curStart + 1, ends[idx]);
  const beatDuration = Math.max(1, curEnd - curStart);
  const beatFrame = clamp(localFrame - curStart, 0, beatDuration);

  const curBeat = beats[idx];
  const kind: SubBeatTransitionKind = idx === 0 ? "hard_cut" : curBeat.transition ?? "hard_cut";
  const maxTrans = Math.max(0, Math.min(curBeat.transitionFrames ?? 12, Math.floor(beatDuration * 0.4)));
  const inTransition = idx > 0 && kind !== "hard_cut" && maxTrans >= 2 && beatFrame < maxTrans;

  if (!inTransition) {
    return {
      currentIndex: idx,
      previousIndex: null,
      currentStart: curStart,
      currentEnd: curEnd,
      beatFrame,
      beatDuration,
      inTransition: false,
      transitionKind: kind,
      transitionProgress: 1,
      prevBeatFrame: 0,
      prevBeatDuration: 1,
    };
  }

  const prevStart = starts[idx - 1];
  const prevEnd = Math.max(prevStart + 1, ends[idx - 1]);
  const prevDur = Math.max(1, prevEnd - prevStart);

  return {
    currentIndex: idx,
    previousIndex: idx - 1,
    currentStart: curStart,
    currentEnd: curEnd,
    beatFrame,
    beatDuration,
    inTransition: true,
    transitionKind: kind,
    transitionProgress: clamp((beatFrame + 1) / (maxTrans + 1), 0, 1),
    prevBeatFrame: clamp(prevDur - 1, 0, prevDur),
    prevBeatDuration: prevDur,
  };
}

export interface SubBeatSequencerProps {
  localFrame: number;
  blockDuration: number;
  beats: readonly SubBeatSpec[];
  renderBeat: (beat: SubBeatSpec, ctx: SubBeatRenderCtx) => React.ReactNode;
  width?: number;
  height?: number;
}

/**
 * Orchestrates a block's sub-beats with zero opacity-crossfade ghosting.
 * Active transition kinds: `paper_wipe_left`, `paper_wipe_right`, `whip_left`,
 * `whip_right`, `whip_up`, `zoom_dive`, and selective shock `hard_cut`.
 */
export const SubBeatSequencer: React.FC<SubBeatSequencerProps> = ({
  localFrame,
  blockDuration,
  beats,
  renderBeat,
  width = 1920,
  height = 1080,
}) => {
  const state = resolveActiveSubBeat(localFrame, blockDuration, beats);
  const curBeat = beats[state.currentIndex];
  if (!curBeat) return null;

  const incomingNode = renderBeat(curBeat, {
    beatFrame: state.beatFrame,
    beatDuration: state.beatDuration,
    beatIndex: state.currentIndex,
    beatProgress: clamp(state.beatFrame / Math.max(1, state.beatDuration), 0, 1),
  });

  if (!state.inTransition || state.previousIndex === null) {
    return <AbsoluteFill>{incomingNode}</AbsoluteFill>;
  }

  const prevBeat = beats[state.previousIndex];
  const outgoingNode = renderBeat(prevBeat, {
    beatFrame: state.prevBeatFrame,
    beatDuration: state.prevBeatDuration,
    beatIndex: state.previousIndex,
    beatProgress: 1,
  });

  switch (state.transitionKind) {
    case "paper_wipe_left":
      return (
        <PaperWipeTransition
          progress={state.transitionProgress}
          outgoing={outgoingNode}
          incoming={incomingNode}
          direction="left"
          seed={state.currentIndex * 19 + 7}
          width={width}
          height={height}
        />
      );
    case "paper_wipe_right":
      return (
        <PaperWipeTransition
          progress={state.transitionProgress}
          outgoing={outgoingNode}
          incoming={incomingNode}
          direction="right"
          seed={state.currentIndex * 23 + 11}
          width={width}
          height={height}
        />
      );
    case "whip_left":
      return (
        <WhipSlideTransition
          progress={state.transitionProgress}
          outgoing={outgoingNode}
          incoming={incomingNode}
          direction="left"
          width={width}
          height={height}
        />
      );
    case "whip_right":
      return (
        <WhipSlideTransition
          progress={state.transitionProgress}
          outgoing={outgoingNode}
          incoming={incomingNode}
          direction="right"
          width={width}
          height={height}
        />
      );
    case "whip_up":
      return (
        <WhipSlideTransition
          progress={state.transitionProgress}
          outgoing={outgoingNode}
          incoming={incomingNode}
          direction="up"
          width={width}
          height={height}
        />
      );
    case "zoom_dive":
      return (
        <ZoomDiveTransition
          progress={state.transitionProgress}
          outgoing={outgoingNode}
          incoming={incomingNode}
          origin={curBeat.zoomOrigin ?? "50% 45%"}
          width={width}
          height={height}
        />
      );
    case "hard_cut":
    default:
      return <AbsoluteFill>{incomingNode}</AbsoluteFill>;
  }
};

/* ============================================================================
 * v2.4.0 IMMERSIVE AE SHOT-FRAMING, IMPACT SHAKE & MULTI-CUE ACTING HELPERS
 * ============================================================================ */

export type ShotFramingPreset =
  | "establishingWide"
  | "tightCloseUp"
  | "dreadDutchCreep"
  | "macroPropSwoop"
  | "epicPullbackReveal";

export interface BuiltShotFraming {
  keyframes: CameraKeyframe[];
  bgBlurPx: number;
  overscanPx: number;
  vignetteBoost: number;
}

/**
 * Builds AE speed-graph camera keyframes enforcing real shot-size alternation:
 * - `establishingWide`: `1.00 -> 1.08`, lateral `dioramaTruck ±75px`
 * - `tightCloseUp`: `1.45 -> 1.68`, rack-focus `bgBlurPx: 2.8`
 * - `dreadDutchCreep`: `1.06 -> 1.24`, Dutch tilt `0° -> ±2.6°`, `bgBlurPx: 1.8`
 * - `macroPropSwoop`: `1.32 -> 1.50`, crisp angled swoop onto prop (`bgBlurPx: 2.2`)
 * - `epicPullbackReveal`: `1.28 -> 1.00`, grand diorama reveal
 */
export function buildShotFraming(
  preset: ShotFramingPreset,
  dur: number,
  options?: {
    focusX?: number;
    focusY?: number;
    truckDir?: 1 | -1;
    tiltSign?: 1 | -1;
  }
): BuiltShotFraming {
  const d = Math.max(24, Math.round(dur));
  const fx = options?.focusX ?? 0;
  const fy = options?.focusY ?? 0;
  const dir = options?.truckDir ?? 1;
  const tilt = options?.tiltSign ?? -1;

  switch (preset) {
    case "tightCloseUp":
      return {
        keyframes: [
          { frame: 0, x: fx * 0.72, y: fy * 0.72, zoom: 1.45, rotate: 0, easing: "aeSnapZoom" },
          { frame: d, x: fx, y: fy, zoom: 1.68, rotate: 0, easing: "aeMicroSettle" },
        ],
        bgBlurPx: 2.8,
        overscanPx: 320,
        vignetteBoost: 0.08,
      };
    case "dreadDutchCreep":
      return {
        keyframes: [
          { frame: 0, x: fx * 0.6, y: fy * 0.6, zoom: 1.06, rotate: 0, easing: "aeSmoothGlide" },
          { frame: d, x: fx, y: fy, zoom: 1.24, rotate: tilt * 2.6, easing: "aeSmoothGlide" },
        ],
        bgBlurPx: 2.0,
        overscanPx: 300,
        vignetteBoost: 0.14,
      };
    case "macroPropSwoop":
      return {
        keyframes: [
          { frame: 0, x: fx - dir * 68, y: fy + 18, zoom: 1.32, rotate: -tilt * 1.1, easing: "aeSnapZoom" },
          { frame: d, x: fx, y: fy, zoom: 1.5, rotate: 0, easing: "aeMicroSettle" },
        ],
        bgBlurPx: 2.3,
        overscanPx: 300,
        vignetteBoost: 0.08,
      };
    case "epicPullbackReveal":
      return {
        keyframes: [
          { frame: 0, x: fx, y: fy, zoom: 1.28, rotate: 0, easing: "aeEaseInOut" },
          { frame: d, x: 0, y: 0, zoom: 1.0, rotate: 0, easing: "aeMicroSettle" },
        ],
        bgBlurPx: 0.4,
        overscanPx: 280,
        vignetteBoost: 0.02,
      };
    case "establishingWide":
    default:
      return {
        keyframes: [
          { frame: 0, x: -dir * 75, y: 8, zoom: 1.0, rotate: 0, easing: "aeSmoothGlide" },
          { frame: d, x: dir * 75, y: -10, zoom: 1.08, rotate: 0, easing: "aeSmoothGlide" },
        ],
        bgBlurPx: 0.2,
        overscanPx: 280,
        vignetteBoost: 0,
      };
  }
}

export interface ImpactShakeResult {
  x: number;
  y: number;
  rotateDeg: number;
  active: boolean;
}

/**
 * Deterministic damped camera ground-rumble / impact shake (zero `Math.random()`).
 * Use on heavy marches (Ben Grimm), punches (Doom -> Thanos), blasts, and hull breaches.
 */
export function computeImpactShake(
  frame: number,
  triggerFrame: number,
  durationFrames = 18,
  intensity = 14
): ImpactShakeResult {
  const local = frame - triggerFrame;
  if (local < 0 || local >= durationFrames) {
    return { x: 0, y: 0, rotateDeg: 0, active: false };
  }
  const t = local / Math.max(1, durationFrames);
  const decay = (1 - t) * (1 - t);
  const x = Math.sin(local * 2.7) * intensity * decay;
  const y = Math.cos(local * 3.4 + 0.6) * intensity * 0.72 * decay;
  const rotateDeg = Math.sin(local * 2.1 + 1.1) * Math.min(2.4, intensity * 0.12) * decay;
  return {
    x: Number(x.toFixed(2)),
    y: Number(y.toFixed(2)),
    rotateDeg: Number(rotateDeg.toFixed(3)),
    active: true,
  };
}

/**
 * Generates 3 lively micro-acting `ActingCue` shifts spanning a 3–5.5s sub-beat
 * (every ~1.1–1.8s) so characters blink, dart eyes, shift brows, lean, and emote
 * naturally instead of holding a frozen mannequin pose.
 */
export function makeAliveCues(
  expressions: readonly [ActingExpression, ActingExpression, ActingExpression],
  gestures: readonly [GestureType, GestureType, GestureType],
  beatDuration: number,
  options?: {
    leans?: readonly [number, number, number];
    gazeXs?: readonly [number, number, number];
    sweatAt?: number;
    deadpanFreeze?: boolean;
  }
): ActingCue[] {
  if (options?.deadpanFreeze) {
    return [
      {
        atFrame: 0,
        expression: "deadpan",
        deadpanFreeze: true,
        torsoLeanDeg: 0,
        gesture: gestures[0],
        transitionFrames: 4,
      },
    ];
  }
  const d = Math.max(48, beatDuration);
  const c1 = Math.max(18, Math.round(d * 0.34));
  const c2 = Math.max(c1 + 18, Math.round(d * 0.68));
  const leans = options?.leans ?? [2.5, -3.2, 3.8];
  const gazes = options?.gazeXs ?? [1.8, -2.4, 2.2];
  return [
    {
      atFrame: 0,
      expression: expressions[0],
      gesture: gestures[0],
      torsoLeanDeg: leans[0],
      gazeX: gazes[0],
      sweatDrop: options?.sweatAt === 0,
      transitionFrames: 7,
    },
    {
      atFrame: c1,
      expression: expressions[1],
      gesture: gestures[1],
      torsoLeanDeg: leans[1],
      gazeX: gazes[1],
      sweatDrop: options?.sweatAt === 1,
      transitionFrames: 7,
    },
    {
      atFrame: c2,
      expression: expressions[2],
      gesture: gestures[2],
      torsoLeanDeg: leans[2],
      gazeX: gazes[2],
      sweatDrop: options?.sweatAt === 2,
      transitionFrames: 7,
    },
  ];
}
