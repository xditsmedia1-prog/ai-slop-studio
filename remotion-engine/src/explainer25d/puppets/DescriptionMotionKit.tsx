import React, { useId } from "react";
import { SplitPinJoint } from "./PaperCraftPrimitives";
import {
  WARM_INK,
  clamp,
  popOvershoot,
} from "./puppetCraft";

/* ============================================================================
 * flat-vector-puppet-studio v2.3.0 — 3D Cardboard Standee & Description Motion Kit
 * Pure-code SVG + CSS 3D `perspective(1200px)` ONLY.
 * Zero <Img>, zero Math.random(), zero CSS @keyframes, zero backdropFilter.
 * ============================================================================ */

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

/* ============================================================================
 * 1. CARDBOARD STANDEE 3D (`CardboardStandee3D`)
 * CSS perspective(1200px) tabletop pop-up (`popUpX`) or 3D card turn (`flipY`)
 * with deterministic damped spring + dynamic expanding cast floor shadow.
 * ============================================================================ */

export type Standee3DMode = "popUpX" | "flipY";

export interface StandeeAngleState {
  rotateXDeg: number;
  rotateYDeg: number;
  progress: number;
  shadowScaleX: number;
  shadowScaleY: number;
  shadowOpacity: number;
  settled: boolean;
}

/**
 * Pure deterministic solver for `CardboardStandee3D`.
 * Settles cleanly to exact `0deg` once `frame >= triggerFrame + durationFrames`.
 */
export const computeStandeeAngles = (
  frame: number,
  triggerFrame: number,
  durationFrames = 18,
  mode: Standee3DMode = "popUpX",
  fromAngleDeg?: number
): StandeeAngleState => {
  const safeFrame = Number.isFinite(frame) ? frame : 0;
  const safeStart = Number.isFinite(triggerFrame) ? triggerFrame : 0;
  const dur = Math.max(4, Math.round(Number.isFinite(durationFrames) ? durationFrames : 18));
  const startDeg =
    fromAngleDeg !== undefined && Number.isFinite(fromAngleDeg)
      ? fromAngleDeg
      : mode === "popUpX"
        ? 86
        : -94;

  const elapsed = safeFrame - safeStart;
  if (elapsed <= 0) {
    return {
      rotateXDeg: mode === "popUpX" ? startDeg : 0,
      rotateYDeg: mode === "flipY" ? startDeg : 0,
      progress: 0,
      shadowScaleX: 0.42,
      shadowScaleY: 0.25,
      shadowOpacity: 0.08,
      settled: false,
    };
  }

  if (elapsed >= dur) {
    return {
      rotateXDeg: 0,
      rotateYDeg: 0,
      progress: 1,
      shadowScaleX: 1,
      shadowScaleY: 1,
      shadowOpacity: 0.36,
      settled: true,
    };
  }

  const t = clamp(elapsed / dur, 0, 1);
  // Crisp underdamped cardstock hinge bounce settling exactly to 0deg at t=1.
  const decay = Math.exp(-4.6 * t) * (1 - t);
  const eased = 1 - Math.cos(t * Math.PI * 2.15) * decay;
  const angle = Number((startDeg * (1 - eased)).toFixed(3));
  const upright = clamp(1 - Math.abs(angle) / Math.max(1, Math.abs(startDeg)), 0, 1);

  return {
    rotateXDeg: mode === "popUpX" ? angle : 0,
    rotateYDeg: mode === "flipY" ? angle : 0,
    progress: Number(t.toFixed(4)),
    shadowScaleX: Number((0.42 + 0.58 * upright).toFixed(3)),
    shadowScaleY: Number((0.25 + 0.75 * upright).toFixed(3)),
    shadowOpacity: Number((0.08 + 0.28 * upright).toFixed(3)),
    settled: false,
  };
};

export interface CardboardStandee3DProps {
  frame: number;
  triggerFrame: number;
  durationFrames?: number;
  mode?: Standee3DMode;
  fromAngleDeg?: number;
  perspectivePx?: number;
  /** Optional width/height of the positioned standee slot (for exact floor-shadow anchor). */
  width?: number;
  height?: number;
  left?: number;
  top?: number;
  showFloorShadow?: boolean;
  shadowColor?: string;
  /** Optional reverse cardstock face shown while `|rotateYDeg| > 82` during a `flipY` turn. */
  backFace?: React.ReactNode;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const CardboardStandee3D: React.FC<CardboardStandee3DProps> = ({
  frame,
  triggerFrame,
  durationFrames = 18,
  mode = "popUpX",
  fromAngleDeg,
  perspectivePx = 1200,
  width,
  height,
  left,
  top,
  showFloorShadow = true,
  shadowColor = "#1B121E",
  backFace,
  style,
  children,
}) => {
  const st = computeStandeeAngles(frame, triggerFrame, durationFrames, mode, fromAngleDeg);
  const origin = mode === "popUpX" ? "50% 88%" : "50% 50%";
  const showBack = mode === "flipY" && backFace !== undefined && Math.abs(st.rotateYDeg) > 80;

  return (
    <div
      style={{
        position: left !== undefined || top !== undefined ? "absolute" : "relative",
        left,
        top,
        width: width ?? "100%",
        height: height ?? "100%",
        perspective: `${perspectivePx}px`,
        perspectiveOrigin: "50% 55%",
        pointerEvents: "none",
        ...style,
      }}
    >
      {showFloorShadow ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: "10%",
            width: "56%",
            height: 36,
            borderRadius: "50%",
            backgroundColor: shadowColor,
            opacity: st.shadowOpacity,
            transform: `translate(-50%, 50%) scale(${st.shadowScaleX.toFixed(3)}, ${st.shadowScaleY.toFixed(3)})`,
            filter: "blur(6px)",
            pointerEvents: "none",
          }}
        />
      ) : null}
      <div
        style={{
          width: "100%",
          height: "100%",
          transformOrigin: origin,
          transformStyle: "preserve-3d",
          transform: `rotateX(${st.rotateXDeg.toFixed(2)}deg) rotateY(${st.rotateYDeg.toFixed(2)}deg)`,
          willChange: "transform",
        }}
      >
        {showBack ? backFace : children}
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. SELF-DRAWING ANNOTATION (`SelfDrawingAnnotation`)
 * Pure SVG strokeDashoffset progressive draw-on:
 * "arrow" | "circle" | "underline" | "bracket" | "curve"
 * ============================================================================ */

export type SelfDrawingAnnotationKind = "arrow" | "circle" | "underline" | "bracket" | "curve";

export interface DrawProgressState {
  progress: number;
  dashOffsetNormalized: number;
}

/**
 * Pure deterministic helper returning normalized progress (`0 -> 1`) and
 * `strokeDashoffset` factor (`1 -> 0`) synced to `startFrame` & `drawFrames`.
 */
export const computeDrawProgress = (
  frame: number,
  startFrame: number,
  drawFrames = 18
): DrawProgressState => {
  const safeF = Number.isFinite(frame) ? frame : 0;
  const safeS = Number.isFinite(startFrame) ? startFrame : 0;
  const dur = Math.max(1, Number.isFinite(drawFrames) ? drawFrames : 18);
  const raw = clamp((safeF - safeS) / dur, 0, 1);
  // Smooth ease-out cubic so felt-tip stroke accelerates gently and lands firmly.
  const eased = 1 - Math.pow(1 - raw, 3);
  return {
    progress: Number(eased.toFixed(4)),
    dashOffsetNormalized: Number((1 - eased).toFixed(4)),
  };
};

export interface SelfDrawingAnnotationProps {
  kind: SelfDrawingAnnotationKind;
  frame: number;
  startFrame: number;
  drawFrames?: number;
  color?: string;
  backingColor?: string;
  strokeWidth?: number;
  // Geometry options (used according to `kind`)
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  cx?: number;
  cy?: number;
  rx?: number;
  ry?: number;
  curveOffset?: number;
}

export const SelfDrawingAnnotation: React.FC<SelfDrawingAnnotationProps> = ({
  kind,
  frame,
  startFrame,
  drawFrames = 18,
  color = "#C83E37",
  backingColor = WARM_INK,
  strokeWidth = 7,
  x1 = 120,
  y1 = 300,
  x2 = 340,
  y2 = 240,
  cx = 240,
  cy = 240,
  rx = 88,
  ry = 52,
  curveOffset = -44,
}) => {
  const { progress, dashOffsetNormalized } = computeDrawProgress(frame, startFrame, drawFrames);
  if (progress <= 0.004) return null;

  let mainPath = "";
  let headPath: string | null = null;
  let estLen = 420;

  if (kind === "circle") {
    // Organic imperfect hand-drawn loop with slight felt-tip overlap tail.
    const pts: string[] = [];
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const a = -0.35 + (i / steps) * (Math.PI * 2 + 0.34);
      const wob = 1 + Math.sin(a * 3 + 0.7) * 0.045;
      const px = cx + Math.cos(a) * rx * wob;
      const py = cy + Math.sin(a) * ry * wob;
      pts.push(`${i === 0 ? "M" : "L"} ${px.toFixed(1)} ${py.toFixed(1)}`);
    }
    mainPath = pts.join(" ");
    estLen = Math.PI * (rx + ry) * 1.18 + 36;
  } else if (kind === "underline") {
    const midX = (x1 + x2) * 0.5;
    mainPath = `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${midX.toFixed(1)} ${(y1 - 6).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    estLen = Math.hypot(x2 - x1, y2 - y1) + 28;
  } else if (kind === "bracket") {
    const midY = (y1 + y2) * 0.5;
    const h = Math.abs(y2 - y1);
    const bulge = x2 >= x1 ? 22 : -22;
    mainPath = `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${(x1 + bulge).toFixed(1)} ${y1.toFixed(1)} ${(x1 + bulge * 0.75).toFixed(1)} ${(midY - h * 0.14).toFixed(1)} Q ${(x1 + bulge * 1.5).toFixed(1)} ${midY.toFixed(1)} ${(x1 + bulge * 0.75).toFixed(1)} ${(midY + h * 0.14).toFixed(1)} Q ${(x1 + bulge).toFixed(1)} ${y2.toFixed(1)} ${x1.toFixed(1)} ${y2.toFixed(1)}`;
    estLen = h * 1.6 + 40;
  } else if (kind === "curve") {
    const mx = (x1 + x2) * 0.5;
    const my = (y1 + y2) * 0.5;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len;
    const ny = dx / len;
    mainPath = `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${(mx + nx * curveOffset).toFixed(1)} ${(my + ny * curveOffset).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    estLen = len * 1.35 + 24;
  } else {
    // "arrow": curved shaft + arrowhead wings revealed smoothly near end of stroke
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len;
    const ny = dx / len;
    const ctrlX = (x1 + x2) * 0.5 + nx * curveOffset;
    const ctrlY = (y1 + y2) * 0.5 + ny * curveOffset;
    mainPath = `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;

    const tx = x2 - ctrlX;
    const ty = y2 - ctrlY;
    const tLen = Math.max(1, Math.hypot(tx, ty));
    const ux = tx / tLen;
    const uy = ty / tLen;
    const px = -uy;
    const py = ux;
    const hs = 22;
    headPath = `M ${(x2 - ux * hs + px * hs * 0.58).toFixed(1)} ${(y2 - uy * hs + py * hs * 0.58).toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} L ${(x2 - ux * hs - px * hs * 0.58).toFixed(1)} ${(y2 - uy * hs - py * hs * 0.58).toFixed(1)}`;
    estLen = len * 1.35 + 24;
  }

  const shaftOffset = estLen * dashOffsetNormalized;
  const headProg = clamp((progress - 0.72) / 0.28, 0, 1);

  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" pointerEvents="none">
      <path
        d={mainPath}
        stroke={backingColor}
        strokeWidth={strokeWidth + 4}
        strokeOpacity={0.28}
        strokeDasharray={estLen}
        strokeDashoffset={shaftOffset.toFixed(1)}
      />
      <path
        d={mainPath}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={estLen}
        strokeDashoffset={shaftOffset.toFixed(1)}
      />
      {headPath && headProg > 0.02 ? (
        <>
          <path
            d={headPath}
            stroke={backingColor}
            strokeWidth={strokeWidth + 4}
            strokeOpacity={0.28}
            strokeDasharray={68}
            strokeDashoffset={(68 * (1 - headProg)).toFixed(1)}
          />
          <path
            d={headPath}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={68}
            strokeDashoffset={(68 * (1 - headProg)).toFixed(1)}
          />
        </>
      ) : null}
    </g>
  );
};

/* ============================================================================
 * 3. EXPLAINER SPOTLIGHT DIMMER (`ExplainerSpotlightDimmer`)
 * Smoothly dims room/puppet (0 -> 0.42 warm vignette scrim) when camera glides
 * onto a description card, chart, or timeline (zero backdropFilter!).
 * ============================================================================ */

export interface ExplainerSpotlightDimmerProps {
  frame: number;
  enterFrame: number;
  exitFrame?: number;
  fadeFrames?: number;
  maxOpacity?: number;
  focusX?: number;
  focusY?: number;
  stageWidth?: number;
  stageHeight?: number;
  dimColor?: string;
}

export const ExplainerSpotlightDimmer: React.FC<ExplainerSpotlightDimmerProps> = ({
  frame,
  enterFrame,
  exitFrame,
  fadeFrames = 10,
  maxOpacity = 0.42,
  focusX = 540,
  focusY = 580,
  stageWidth = 1080,
  stageHeight = 1920,
  dimColor = "#1B121D",
}) => {
  const uid = sanitizeSvgId(useId());
  const gradId = `spot-dim-${uid}`;
  const safeFade = Math.max(1, fadeFrames);
  const fadeIn = clamp((frame - enterFrame) / safeFade, 0, 1);
  const fadeOut = exitFrame === undefined ? 1 : clamp((exitFrame - frame) / safeFade, 0, 1);
  const op = clamp(fadeIn * fadeOut * maxOpacity, 0, 0.72);
  if (op <= 0.005) return null;

  const fxPct = ((focusX / stageWidth) * 100).toFixed(1);
  const fyPct = ((focusY / stageHeight) * 100).toFixed(1);

  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id={gradId} cx={`${fxPct}%`} cy={`${fyPct}%`} r="58%">
          <stop offset="0%" stopColor={dimColor} stopOpacity={0.04} />
          <stop offset="48%" stopColor={dimColor} stopOpacity={0.55} />
          <stop offset="100%" stopColor={dimColor} stopOpacity={1} />
        </radialGradient>
      </defs>
      <rect
        x={-240}
        y={-240}
        width={stageWidth + 480}
        height={stageHeight + 480}
        fill={`url(#${gradId})`}
        opacity={op.toFixed(3)}
      />
    </g>
  );
};

/* ============================================================================
 * 4. ANIMATED STEP LIST CARD (`AnimatedStepListCard`)
 * Sequential popOvershoot paper-cut step rows + self-drawing spine connector.
 * ============================================================================ */

export interface StepListItem {
  label: string;
  detail?: string;
  accent?: string;
}

export interface AnimatedStepListCardProps {
  x: number;
  y: number;
  title: string;
  items: readonly StepListItem[];
  itemFrames: readonly number[];
  frame: number;
  enterFrame?: number;
  width?: number;
  rotationDeg?: number;
}

export const AnimatedStepListCard: React.FC<AnimatedStepListCardProps> = ({
  x,
  y,
  title,
  items,
  itemFrames,
  frame,
  enterFrame = 0,
  width = 430,
  rotationDeg = -1.2,
}) => {
  const uid = sanitizeSvgId(useId());
  const shadowId = `asl-sh-${uid}`;
  const cardScale = frame < enterFrame ? 0 : popOvershoot(frame, enterFrame, 11);
  if (cardScale <= 0.01) return null;

  const rowH = 66;
  const height = 104 + items.length * rowH;
  const hw = width * 0.5;
  const hh = height * 0.5;
  const spineX = -hw + 44;
  const firstNodeY = -hh + 106;
  const lastNodeY = firstNodeY + Math.max(0, items.length - 1) * rowH;

  const lastFrame = itemFrames[itemFrames.length - 1] ?? enterFrame + items.length * 12;
  const spineProg = computeDrawProgress(frame, enterFrame + 4, Math.max(12, lastFrame - enterFrame + 6));
  const spineLen = Math.max(1, lastNodeY - firstNodeY);

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rotationDeg.toFixed(2)}) scale(${cardScale.toFixed(3)})`}>
      <defs>
        <filter id={shadowId} x="-18%" y="-18%" width="136%" height="142%">
          <feDropShadow dx="5" dy="9" stdDeviation="6.5" floodColor="#1A121C" floodOpacity="0.34" />
        </filter>
      </defs>

      <rect
        x={-hw}
        y={-hh}
        width={width}
        height={height}
        rx={14}
        fill="#F6EFE1"
        stroke={WARM_INK}
        strokeWidth={4.4}
        filter={`url(#${shadowId})`}
      />
      <SplitPinJoint cx={-hw + 24} cy={-hh + 24} radius={4.4} variant="brass" />
      <SplitPinJoint cx={hw - 24} cy={-hh + 24} radius={4.4} variant="brass" />

      <text
        x={0}
        y={-hh + 44}
        textAnchor="middle"
        fontFamily="'Archivo Black', 'Archivo', 'Segoe UI', sans-serif"
        fontSize={24}
        fontWeight={900}
        fill={WARM_INK}
      >
        {title.toUpperCase()}
      </text>
      <line x1={-hw + 32} y1={-hh + 62} x2={hw - 32} y2={-hh + 62} stroke={WARM_INK} strokeWidth={2.8} strokeOpacity={0.28} />

      {/* Self-drawing spine connector */}
      {items.length > 1 ? (
        <line
          x1={spineX}
          y1={firstNodeY}
          x2={spineX}
          y2={lastNodeY}
          stroke="#C83E37"
          strokeWidth={5}
          strokeLinecap="round"
          strokeDasharray={spineLen}
          strokeDashoffset={(spineLen * spineProg.dashOffsetNormalized).toFixed(1)}
        />
      ) : null}

      {items.map((item, idx) => {
        const trigger = itemFrames[idx] ?? enterFrame + idx * 12;
        const sc = frame < trigger ? 0 : popOvershoot(frame, trigger, 10);
        if (sc <= 0.01) return null;
        const ry = firstNodeY + idx * rowH;
        const accent = item.accent ?? (idx === items.length - 1 ? "#C83E37" : "#2E6478");
        return (
          <g key={`step-${idx}`} transform={`translate(0, ${ry}) scale(${sc.toFixed(3)})`}>
            <circle cx={spineX} cy={0} r={17} fill={accent} stroke={WARM_INK} strokeWidth={3.2} />
            <text
              x={spineX}
              y={1}
              textAnchor="middle"
              dominantBaseline="middle"
              fontFamily="'Archivo Black', 'Archivo', 'Segoe UI', sans-serif"
              fontSize={17}
              fontWeight={900}
              fill="#FFFDF8"
            >
              {idx + 1}
            </text>
            <text
              x={spineX + 32}
              y={item.detail ? -8 : 1}
              textAnchor="start"
              dominantBaseline="middle"
              fontFamily="'Archivo Black', 'Archivo', 'Segoe UI', sans-serif"
              fontSize={20}
              fontWeight={900}
              fill={WARM_INK}
            >
              {item.label.toUpperCase()}
            </text>
            {item.detail ? (
              <text
                x={spineX + 32}
                y={16}
                textAnchor="start"
                dominantBaseline="middle"
                fontFamily="'Archivo', 'Segoe UI', sans-serif"
                fontSize={15}
                fontWeight={700}
                fill="#5E4D44"
              >
                {item.detail}
              </text>
            ) : null}
          </g>
        );
      })}
    </g>
  );
};

/* ============================================================================
 * 5. ANIMATED TIMELINE STRIP (`AnimatedTimelineStrip`)
 * Sequential popOvershoot milestone nodes + self-drawing horizontal rail.
 * ============================================================================ */

export interface TimelineNodeItem {
  tag: string;
  title: string;
  color?: string;
}

export interface AnimatedTimelineStripProps {
  x: number;
  y: number;
  heading?: string;
  nodes: readonly TimelineNodeItem[];
  itemFrames: readonly number[];
  frame: number;
  enterFrame?: number;
  width?: number;
  height?: number;
  rotationDeg?: number;
}

export const AnimatedTimelineStrip: React.FC<AnimatedTimelineStripProps> = ({
  x,
  y,
  heading = "HOW IT UNRAVELED",
  nodes,
  itemFrames,
  frame,
  enterFrame = 0,
  width = 560,
  height = 228,
  rotationDeg = 0.8,
}) => {
  const uid = sanitizeSvgId(useId());
  const shadowId = `atl-sh-${uid}`;
  const cardScale = frame < enterFrame ? 0 : popOvershoot(frame, enterFrame, 12);
  if (cardScale <= 0.01) return null;

  const hw = width * 0.5;
  const hh = height * 0.5;
  const count = Math.max(2, nodes.length);
  const railStartX = -hw + 76;
  const railEndX = hw - 76;
  const railY = 8;
  const railLen = Math.max(1, railEndX - railStartX);

  const lastF = itemFrames[itemFrames.length - 1] ?? enterFrame + 36;
  const railProg = computeDrawProgress(frame, enterFrame + 4, Math.max(14, lastF - enterFrame + 8));

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rotationDeg.toFixed(2)}) scale(${cardScale.toFixed(3)})`}>
      <defs>
        <filter id={shadowId} x="-18%" y="-22%" width="136%" height="148%">
          <feDropShadow dx="5" dy="10" stdDeviation="7" floodColor="#1A121C" floodOpacity="0.38" />
        </filter>
      </defs>

      <rect
        x={-hw}
        y={-hh}
        width={width}
        height={height}
        rx={16}
        fill="#F4EDE0"
        stroke={WARM_INK}
        strokeWidth={4.6}
        filter={`url(#${shadowId})`}
      />
      <SplitPinJoint cx={-hw + 24} cy={-hh + 24} radius={4.6} variant="brass" />
      <SplitPinJoint cx={hw - 24} cy={-hh + 24} radius={4.6} variant="brass" />

      <text
        x={0}
        y={-hh + 44}
        textAnchor="middle"
        fontFamily="'Archivo Black', 'Archivo', 'Segoe UI', sans-serif"
        fontSize={24}
        fontWeight={900}
        fill={WARM_INK}
        letterSpacing="0.04em"
      >
        {heading.toUpperCase()}
      </text>

      {/* Self-drawing connector rail */}
      <line
        x1={railStartX}
        y1={railY}
        x2={railEndX}
        y2={railY}
        stroke={WARM_INK}
        strokeOpacity={0.18}
        strokeWidth={8}
        strokeLinecap="round"
      />
      <line
        x1={railStartX}
        y1={railY}
        x2={railEndX}
        y2={railY}
        stroke="#C83E37"
        strokeWidth={7}
        strokeLinecap="round"
        strokeDasharray={railLen}
        strokeDashoffset={(railLen * railProg.dashOffsetNormalized).toFixed(1)}
      />

      {nodes.map((node, idx) => {
        const t = idx / (count - 1);
        const nx = railStartX + t * railLen;
        const trigger = itemFrames[idx] ?? enterFrame + idx * 12;
        const nScale = frame < trigger ? 0 : popOvershoot(frame, trigger, 10);
        if (nScale <= 0.01) return null;
        const dotColor = node.color ?? (idx === count - 1 ? "#C83E37" : "#2E6478");
        return (
          <g key={`tn-${idx}`} transform={`translate(${nx.toFixed(1)}, ${railY}) scale(${nScale.toFixed(3)})`}>
            {/* Top tag pill */}
            <rect x={-44} y={-56} width={88} height={28} rx={14} fill={dotColor} stroke={WARM_INK} strokeWidth={2.8} />
            <text
              x={0}
              y={-41}
              textAnchor="middle"
              dominantBaseline="middle"
              fontFamily="'Archivo Black', 'Archivo', 'Segoe UI', sans-serif"
              fontSize={15}
              fontWeight={900}
              fill="#FFFDF8"
            >
              {node.tag.toUpperCase()}
            </text>
            {/* Milestone node circle */}
            <circle cx={0} cy={0} r={16} fill="#FFFDF8" stroke={WARM_INK} strokeWidth={4} />
            <circle cx={0} cy={0} r={8.5} fill={dotColor} />
            {/* Short title label */}
            <text
              x={0}
              y={42}
              textAnchor="middle"
              dominantBaseline="middle"
              fontFamily="'Archivo Black', 'Archivo', 'Segoe UI', sans-serif"
              fontSize={18}
              fontWeight={900}
              fill={WARM_INK}
            >
              {node.title.toUpperCase()}
            </text>
          </g>
        );
      })}
    </g>
  );
};
