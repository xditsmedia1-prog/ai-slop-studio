import React, { useId } from "react";
import { DEFAULT_WATERMARK } from "../../theme/brandConfig";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  PASTEL_CRAFT_PALETTES,
  PaperCutoutGroup,
  PaperGrainOverlay,
  SplitPinJoint,
  type PastelCraftPaletteId,
} from "./PaperCraftPrimitives";
import {
  ArticulatedGestureArm,
  type GestureType,
} from "./PuppetGestures";
import {
  AwkwardSilenceBeat,
  CutawayEvidenceCard,
  DeadpanReactionCallout,
  MiniWhiteboardGag,
  RedPenCrossoutGag,
  SHORTS_SAFE_RAIL_X,
  StickyNoteGag,
} from "./RoverGagPrimitives";
import {
  type ActingCue,
  type ResolvedActingState,
  computeComedicBeatPush,
  resolveActingState,
} from "./puppetActing";
import {
  ShadowEdgePath,
  ShadowEdgeRect,
  WARM_INK,
  clamp,
  variableInkStyle,
} from "./puppetCraft";

export const ROVER_V22_SHOWCASE_FRAMES = 180;
export const ROVER_V22_SHOWCASE_WIDTH = 1080;
export const ROVER_V22_SHOWCASE_HEIGHT = 1920;
export const ROVER_V22_HORIZON_Y = 1420;
export const ROVER_V22_CAPTION_REF_Y = 1340;

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

/* ============================================================================
 * BRIGHT TWO-LAYER CARDSTOCK DIORAMA BACKDROP (ZERO EMPTY FLAT WALLS)
 * ============================================================================ */

const CardstockStageBackdrop: React.FC<{
  paletteId: PastelCraftPaletteId;
  frame: number;
}> = ({ paletteId, frame }) => {
  const uid = sanitizeSvgId(useId());
  const skyGradId = `rv-sky-${uid}`;
  const wallGradId = `rv-wall-${uid}`;
  const floorGradId = `rv-floor-${uid}`;
  const scrimId = `rv-scrim-${uid}`;
  const pal = PASTEL_CRAFT_PALETTES[paletteId];
  const hy = ROVER_V22_HORIZON_Y;

  const isDarkSky =
    paletteId === "twilight_rooftop" ||
    paletteId === "sage_chess" ||
    paletteId === "slate_battleworld";
  const topCol =
    paletteId === "parchment_book"
      ? "#DFD1B5"
      : isDarkSky
        ? pal.skyBottom
        : pal.skyTop;
  const botCol =
    paletteId === "parchment_book"
      ? "#F3ECDC"
      : isDarkSky
        ? pal.highlight
        : pal.skyBottom;
  const wallTint = paletteId === "parchment_book" ? "#CBB692" : pal.midAccent;

  const drift = Math.sin(frame * 0.025) * 8;

  return (
    <g>
      <defs>
        <linearGradient id={skyGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={topCol} />
          <stop offset="100%" stopColor={botCol} />
        </linearGradient>
        <linearGradient id={wallGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={pal.highlight} stopOpacity={0.22} />
          <stop offset="100%" stopColor={pal.shadowColor} stopOpacity={0.18} />
        </linearGradient>
        <linearGradient id={floorGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.floor} />
          <stop offset="100%" stopColor={pal.floorAccent} />
        </linearGradient>
        <linearGradient id={scrimId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#120C16" stopOpacity={0} />
          <stop offset="100%" stopColor="#120C16" stopOpacity={0.42} />
        </linearGradient>
      </defs>

      {/* Overscan sky/wall cardstock wash */}
      <rect x={-160} y={-160} width={1400} height={hy + 180} fill={`url(#${skyGradId})`} />

      {/* Subtle architectural wainscot panel + chair rail */}
      <rect x={-160} y={960} width={1400} height={hy - 960} fill={wallTint} opacity={0.48} />
      <rect x={-160} y={960} width={1400} height={hy - 960} fill={`url(#${wallGradId})`} />
      <line x1={-160} y1={960} x2={1240} y2={960} stroke={WARM_INK} strokeWidth={4} opacity={0.55} />
      {[80, 260, 440, 620, 800, 980].map((px, i) => (
        <rect
          key={`pan-${i}`}
          x={px}
          y={1000}
          width={136}
          height={350}
          rx={10}
          fill="none"
          stroke={WARM_INK}
          strokeOpacity={0.18}
          strokeWidth={3}
        />
      ))}

      {/* Soft paper-cut clouds / window light beams */}
      <g transform={`translate(${drift.toFixed(1)}, 0)`} opacity={0.34}>
        <polygon points="120,0 380,0 640,1420 260,1420" fill={pal.highlight} />
        <polygon points="620,0 820,0 1040,1420 790,1420" fill={pal.highlight} opacity={0.62} />
      </g>

      {/* Tactile background paper silhouette arches / bookshelf accents */}
      <g opacity={0.58}>
        <ShadowEdgePath
          d={`M -40 ${hy} L -40 1040 Q 95 960 220 1040 L 220 ${hy} Z`}
          fill={pal.mid}
          baseWidth={3.2}
          inkColor={pal.ink}
        />
        <ShadowEdgePath
          d={`M 830 ${hy} L 830 1060 Q 960 990 1120 1060 L 1120 ${hy} Z`}
          fill={pal.mid}
          baseWidth={3.2}
          inkColor={pal.ink}
        />
      </g>

      {/* Grounded potted paper plant silhouette on far left */}
      <g transform={`translate(115, ${hy - 4})`}>
        <path
          d="M -26 -140 Q -68 -195 -40 -235 Q -8 -205 -6 -138 Z"
          fill={pal.accentSecondary}
          stroke={WARM_INK}
          strokeWidth={3.2}
        />
        <path
          d="M 8 -140 Q 52 -200 38 -248 Q 0 -215 -2 -138 Z"
          fill={pal.accentSecondary}
          stroke={WARM_INK}
          strokeWidth={3.2}
        />
        <path
          d="M -18 -136 Q 0 -230 18 -136 Z"
          fill={pal.accent}
          stroke={WARM_INK}
          strokeWidth={3.2}
        />
        <ShadowEdgePath
          d="M -38 -140 L 38 -140 L 28 0 L -28 0 Z"
          fill="#B66B52"
          baseWidth={3.4}
        />
        <rect x={-44} y={-148} width={88} height={16} rx={5} fill="#C97F64" stroke={WARM_INK} strokeWidth={3.2} />
      </g>

      {/* Lowered horizon y=1420 perspective tiled floor */}
      <rect x={-160} y={hy} width={1400} height={660} fill={`url(#${floorGradId})`} />
      {[0, 0.16, 0.36, 0.62, 0.92].map((t, i) => {
        const yRow = hy + t * (1920 - hy);
        return (
          <line
            key={`fr-${i}`}
            x1={-160}
            y1={yRow}
            x2={1240}
            y2={yRow}
            stroke={WARM_INK}
            strokeOpacity={i === 0 ? 0.85 : 0.28}
            strokeWidth={i === 0 ? 4.6 : 2.2}
          />
        );
      })}
      {Array.from({ length: 9 }).map((_, i) => {
        const ratio = i / 8;
        const tx = 540 + (ratio - 0.5) * 1160;
        const bx = 540 + (ratio - 0.5) * 2400;
        return (
          <line
            key={`fc-${i}`}
            x1={tx}
            y1={hy}
            x2={bx}
            y2={1980}
            stroke={WARM_INK}
            strokeOpacity={0.26}
            strokeWidth={2.4}
          />
        );
      })}

      {/* Soft warm-dark bottom scrim anchoring captions */}
      <rect x={-160} y={1260} width={1400} height={820} fill={`url(#${scrimId})`} />
    </g>
  );
};

/* ============================================================================
 * HERO ROVER NARRATOR PUPPET (v2.2 EXPRESSION + GESTURE ARM SHOWCASE RIG)
 * ============================================================================ */

const buildActingMouthPath = (
  acting: ResolvedActingState,
  cx: number,
  cy: number
): { d: string; fill: string; strokeOnly: boolean; showTeeth?: boolean } => {
  if (acting.expression === "shocked" || acting.mouthOpen > 0.35) {
    const rx = 16;
    const ry = 18;
    return {
      d: `M ${cx - rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`,
      fill: "#591A2B",
      strokeOnly: false,
      showTeeth: true,
    };
  }
  switch (acting.expression) {
    case "smug":
      return {
        d: `M ${cx - 22} ${cy + 4} Q ${cx + 2} ${cy + 9} ${cx + 26} ${cy - 9} Q ${cx + 6} ${cy + 1} ${cx - 22} ${cy + 4} Z`,
        fill: "#FFFDF8",
        strokeOnly: false,
      };
    case "confident":
      return {
        d: `M ${cx - 24} ${cy + 1} Q ${cx + 2} ${cy + 16} ${cx + 25} ${cy - 6}`,
        fill: "none",
        strokeOnly: true,
      };
    case "worried":
      return {
        d: `M ${cx - 22} ${cy + 7} Q ${cx - 6} ${cy - 4} ${cx + 6} ${cy + 4} Q ${cx + 18} ${cy + 10} ${cx + 24} ${cy + 2}`,
        fill: "none",
        strokeOnly: true,
      };
    case "stern":
      return {
        d: `M ${cx - 24} ${cy + 7} Q ${cx} ${cy - 5} ${cx + 24} ${cy + 5}`,
        fill: "none",
        strokeOnly: true,
      };
    case "suspicious":
      return {
        d: `M ${cx - 20} ${cy + 2} Q ${cx - 4} ${cy + 3} ${cx + 18} ${cy - 4}`,
        fill: "none",
        strokeOnly: true,
      };
    case "deadpan":
    case "neutral":
    default:
      return {
        d: `M ${cx - 21} ${cy + 2} L ${cx + 21} ${cy + 2}`,
        fill: "none",
        strokeOnly: true,
      };
  }
};

const MagnifyingGlassProp: React.FC = () => (
  <g transform="translate(-8, -4) rotate(-26)">
    <rect x={-7} y={-28} width={14} height={66} rx={6} fill="#7B4E34" stroke={WARM_INK} strokeWidth={3.4} />
    <circle cx={0} cy={-62} r={34} fill="#CBE6EF" fillOpacity={0.78} stroke="#C6A052" strokeWidth={9} />
    <circle cx={0} cy={-62} r={38} fill="none" stroke={WARM_INK} strokeWidth={3.6} />
    <path d="M -16 -76 Q -8 -88 10 -82" fill="none" stroke="#FFFFFF" strokeWidth={4.5} strokeLinecap="round" opacity={0.85} />
  </g>
);

interface ShowcasePuppetProps {
  x: number;
  y: number;
  scale: number;
  acting: ResolvedActingState;
  frame: number;
  leftGesture: GestureType;
  rightGesture: GestureType;
  leftTarget: { x: number; y: number };
  rightTarget: { x: number; y: number };
  leftHandRot?: number;
  rightHandRot?: number;
  drawLeftOverHead?: boolean;
  drawRightOverHead?: boolean;
  leftHeldProp?: React.ReactNode;
}

const RoverShowcasePuppet: React.FC<ShowcasePuppetProps> = ({
  x,
  y,
  scale,
  acting,
  frame,
  leftGesture,
  rightGesture,
  leftTarget,
  rightTarget,
  leftHandRot,
  rightHandRot,
  drawLeftOverHead = false,
  drawRightOverHead = false,
  leftHeldProp,
}) => {
  const uid = sanitizeSvgId(useId());
  const eyeLeftClip = `rv-el-${uid}`;
  const eyeRightClip = `rv-er-${uid}`;
  const jacketGradId = `rv-jk-${uid}`;

  const skin = "#F0BA92";
  const skinShade = "#CE8B61";
  const skinHi = "#FDE0C6";
  const hair = "#362738";
  const hairHi = "#563F5B";
  const blazer = "#2E607A";
  const blazerShade = "#1D3F52";
  const blazerHi = "#5E93AE";
  const shirt = "#F6F0E3";
  const tie = "#C65A48";

  const headCenter = { x: 0, y: -162 };
  const headRadius = 72;
  const eyeY = -168;
  const eyeRx = 18;
  const eyeRy = 21;
  const leftEyeX = -24;
  const rightEyeX = 24;

  const topLidY = eyeY - eyeRy + clamp(acting.upperLidSquint, 0, 0.72) * eyeRy * 1.15;
  const botLidY = eyeY + eyeRy - clamp(acting.lowerLidSquint, 0, 0.55) * eyeRy * 0.75;
  const mouth = buildActingMouthPath(acting, 0, -124);

  const torsoScaleY = 1 + acting.breathing;
  const shoulderY = -50 + acting.shoulderLift;
  const headBobTransform = `translate(0, ${(acting.headBobY - 96).toFixed(1)}) rotate(${acting.headTiltDeg.toFixed(2)}) translate(0, 96) scale(${acting.popScaleX.toFixed(4)}, ${acting.popScaleY.toFixed(4)})`;

  const renderLeftArm = () => (
    <ArticulatedGestureArm
      side="left"
      shoulder={{ x: -50, y: shoulderY }}
      handTarget={leftTarget}
      gesture={leftGesture}
      upperLen={78}
      lowerLen={74}
      sleeveColor={blazer}
      sleeveShade={blazerShade}
      sleeveHighlight={blazerHi}
      cuffColor={shirt}
      skinColor={skin}
      skinShade={skinShade}
      skinHighlight={skinHi}
      handScale={1.12}
      handRotationDeg={leftHandRot}
      frame={frame}
      triggerFrame={acting.gestureTriggerFrame}
      handMotionScale={acting.handMotionScale}
      headCenter={headCenter}
      headRadius={headRadius}
      heldProp={leftHeldProp}
    />
  );

  const renderRightArm = () => (
    <ArticulatedGestureArm
      side="right"
      shoulder={{ x: 50, y: shoulderY }}
      handTarget={rightTarget}
      gesture={rightGesture}
      upperLen={78}
      lowerLen={74}
      sleeveColor={blazer}
      sleeveShade={blazerShade}
      sleeveHighlight={blazerHi}
      cuffColor={shirt}
      skinColor={skin}
      skinShade={skinShade}
      skinHighlight={skinHi}
      handScale={1.12}
      handRotationDeg={rightHandRot}
      frame={frame}
      triggerFrame={acting.gestureTriggerFrame}
      handMotionScale={acting.handMotionScale}
      headCenter={headCenter}
      headRadius={headRadius}
    />
  );

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(4)})`}>
      <defs>
        <linearGradient id={jacketGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={blazerHi} stopOpacity={0.35} />
          <stop offset="45%" stopColor={blazer} stopOpacity={0} />
          <stop offset="100%" stopColor={blazerShade} stopOpacity={0.5} />
        </linearGradient>
      </defs>

      {/* Soft grounded floor contact shadow */}
      <ellipse cx={0} cy={312} rx={98} ry={20} fill="rgba(22, 14, 30, 0.34)" />

      <PaperCutoutGroup
        enableRim
        enableShadow
        rimWidth={2.0}
        rimColor="#F4EEE1"
        shadowDx={5}
        shadowDy={9}
        shadowBlur={5.5}
      >
        {/* Grounded legs & cuffed leather boots */}
        <g>
          <ShadowEdgePath d="M -42 96 L -12 96 L -16 266 L -48 266 Z" fill="#323846" baseWidth={4} />
          <ShadowEdgePath d="M 12 96 L 42 96 L 48 266 L 16 266 Z" fill="#323846" baseWidth={4} />
          <ShadowEdgePath
            d="M -52 262 L -14 262 L -10 306 Q -44 318 -72 304 Q -68 278 -52 262 Z"
            fill="#6C4330"
            baseWidth={4}
          />
          <ShadowEdgePath
            d="M 14 262 L 52 262 Q 68 278 72 304 Q 44 318 10 306 Z"
            fill="#6C4330"
            baseWidth={4}
          />
        </g>

        {/* Breathing leaning torso */}
        <g transform={`rotate(${acting.torsoLeanDeg.toFixed(2)}) scale(1, ${torsoScaleY.toFixed(4)})`}>
          {/* Rear arms tucked seamlessly behind shoulder socket */}
          {!drawLeftOverHead ? renderLeftArm() : null}
          {!drawRightOverHead ? renderRightArm() : null}

          {/* Sculpted tapered blazer torso with rounded shoulder caps */}
          <ShadowEdgePath
            d="M -68 -68 Q 0 -86 68 -68 L 56 104 Q 0 116 -56 104 Z"
            fill={blazer}
            baseWidth={4.2}
          />
          <path
            d="M -68 -68 Q 0 -86 68 -68 L 56 104 Q 0 116 -56 104 Z"
            fill={`url(#${jacketGradId})`}
            pointerEvents="none"
          />

          {/* Cream shirt V + coral tie */}
          <path
            d="M -26 -72 L 0 14 L 26 -72 Z"
            fill={shirt}
            stroke={WARM_INK}
            strokeWidth={3.4}
            strokeLinejoin="round"
          />
          <path
            d="M -7 -54 L 7 -54 L 11 4 L 0 22 L -11 4 Z"
            fill={tie}
            stroke={WARM_INK}
            strokeWidth={2.8}
            strokeLinejoin="round"
          />
          <path
            d="M -26 -72 L -40 -42 L -12 -14 L 0 14 M 26 -72 L 40 -42 L 12 -14 L 0 14"
            fill="none"
            stroke={WARM_INK}
            strokeWidth={3.4}
            strokeLinejoin="round"
          />
          {/* Subtle pocket square + brass buttons */}
          <polygon points="24,-18 42,-22 39,-8 22,-8" fill="#E8C76A" stroke={WARM_INK} strokeWidth={2.2} />
          <SplitPinJoint cx={0} cy={42} radius={4.5} variant="brass" />
          <SplitPinJoint cx={0} cy={72} radius={4.5} variant="brass" />

          {/* Belt */}
          <ShadowEdgeRect x={-56} y={92} width={112} height={18} rx={4} fill="#5C3B28" baseWidth={3.2} />
          <rect x={-14} y={89} width={28} height={24} rx={5} fill="#D9B35F" stroke={WARM_INK} strokeWidth={3} />

          {/* Visible neck bridge */}
          <ShadowEdgeRect x={-20} y={-106} width={40} height={42} rx={10} fill={skinShade} baseWidth={3.6} />

          {/* Independent neck-pivoted head */}
          <g transform={headBobTransform}>
            {/* Ears */}
            <ShadowEdgePath d="M -68 -166 Q -88 -168 -84 -144 Q -80 -128 -64 -132 Z" fill={skin} baseWidth={3.6} />
            <ShadowEdgePath d="M 68 -166 Q 88 -168 84 -144 Q 80 -128 64 -132 Z" fill={skin} baseWidth={3.6} />

            {/* Sculpted rounded-jaw head */}
            <ShadowEdgePath
              d="M -70 -164 Q -72 -232 0 -238 Q 72 -232 70 -164 Q 68 -98 0 -92 Q -68 -98 -70 -164 Z"
              fill={skin}
              baseWidth={4.2}
            />
            {/* Upper-left warm cheek light */}
            <ellipse cx={-28} cy={-188} rx={24} ry={16} fill={skinHi} opacity={0.42} />
            {/* Cheek blush */}
            <ellipse cx={-42} cy={-138} rx={13} ry={7.5} fill="#E68A84" opacity={0.38} />
            <ellipse cx={42} cy={-138} rx={13} ry={7.5} fill="#E68A84" opacity={0.38} />
            {/* Subtle sculpted nose */}
            <path
              d="M -2 -162 Q 6 -148 -3 -142"
              fill="none"
              stroke={skinShade}
              strokeWidth={4}
              strokeLinecap="round"
            />
            <path
              d="M -2 -156 Q 5 -148 -2 -143"
              fill="none"
              stroke={WARM_INK}
              strokeWidth={2.6}
              strokeLinecap="round"
            />

            {/* Styled swoop hair cap */}
            <ShadowEdgePath
              d="M -74 -176 Q -78 -244 -18 -254 Q 24 -264 56 -246 Q 78 -232 74 -176 Q 60 -204 28 -206 Q -8 -208 -34 -194 Q -58 -204 -74 -176 Z"
              fill={hair}
              baseWidth={3.8}
            />
            <path
              d="M -42 -230 Q -2 -252 38 -236"
              fill="none"
              stroke={hairHi}
              strokeWidth={8}
              strokeLinecap="round"
              opacity={0.72}
            />

            {/* Expressive Rover clipped eye pair */}
            {[
              { ex: leftEyeX, clipId: eyeLeftClip },
              { ex: rightEyeX, clipId: eyeRightClip },
            ].map(({ ex, clipId }, idx) => (
              <g key={`rv-eye-${idx}`}>
                {acting.blink ? (
                  <path
                    d={`M ${ex - eyeRx * 0.85} ${eyeY + 3} Q ${ex} ${eyeY + 12} ${ex + eyeRx * 0.85} ${eyeY + 3}`}
                    fill="none"
                    stroke={WARM_INK}
                    strokeWidth={4.2}
                    strokeLinecap="round"
                  />
                ) : (
                  <g>
                    <defs>
                      <clipPath id={clipId}>
                        <ellipse cx={ex} cy={eyeY} rx={eyeRx} ry={eyeRy} />
                      </clipPath>
                    </defs>
                    <ellipse cx={ex} cy={eyeY} rx={eyeRx} ry={eyeRy} fill="#FFFDF8" {...variableInkStyle(3.2)} />
                    <g clipPath={`url(#${clipId})`}>
                      <circle
                        cx={ex + acting.gazeX * 1.15}
                        cy={eyeY + acting.gazeY * 1.05}
                        r={10.2 * clamp(acting.pupilScale, 0.52, 1.25)}
                        fill="#2E6478"
                        stroke={WARM_INK}
                        strokeWidth={1.8}
                      />
                      <circle
                        cx={ex + acting.gazeX * 1.28}
                        cy={eyeY + acting.gazeY * 1.15}
                        r={5.4 * clamp(acting.pupilScale, 0.48, 1.22)}
                        fill={WARM_INK}
                      />
                      <circle
                        cx={ex + acting.gazeX * 0.9 - 3.2}
                        cy={eyeY + acting.gazeY * 0.9 - 3.8}
                        r={3.2}
                        fill="#FFFFFF"
                      />
                      <circle
                        cx={ex + acting.gazeX * 0.9 + 3}
                        cy={eyeY + acting.gazeY * 0.9 + 2.8}
                        r={1.6}
                        fill="#FFFFFF"
                      />
                      {acting.upperLidSquint > 0.04 ? (
                        <>
                          <rect
                            x={ex - eyeRx - 2}
                            y={eyeY - eyeRy - 4}
                            width={eyeRx * 2 + 4}
                            height={Math.max(0, topLidY - (eyeY - eyeRy - 4))}
                            fill={skin}
                          />
                          <line x1={ex - eyeRx - 2} y1={topLidY} x2={ex + eyeRx + 2} y2={topLidY} stroke={WARM_INK} strokeWidth={3.4} />
                        </>
                      ) : null}
                      {acting.lowerLidSquint > 0.04 ? (
                        <>
                          <rect
                            x={ex - eyeRx - 2}
                            y={botLidY}
                            width={eyeRx * 2 + 4}
                            height={Math.max(0, eyeY + eyeRy + 4 - botLidY)}
                            fill={skin}
                          />
                          <line x1={ex - eyeRx - 2} y1={botLidY} x2={ex + eyeRx + 2} y2={botLidY} stroke={WARM_INK} strokeWidth={2.8} />
                        </>
                      ) : null}
                    </g>
                    <ellipse cx={ex} cy={eyeY} rx={eyeRx} ry={eyeRy} fill="none" stroke={WARM_INK} strokeWidth={3.2} />
                  </g>
                )}
              </g>
            ))}

            {/* Articulated tapered wedge eyebrows */}
            <g transform={`translate(${leftEyeX}, ${eyeY - 30 + acting.browLift}) rotate(${acting.browTiltLeftDeg})`}>
              <path d="M -18 2 Q -2 -7 18 -3 Q 16 6 -18 6 Z" fill={hair} stroke={WARM_INK} strokeWidth={2.4} strokeLinejoin="round" />
            </g>
            <g transform={`translate(${rightEyeX}, ${eyeY - 30 + acting.browLift}) rotate(${acting.browTiltRightDeg})`}>
              <path d="M 18 2 Q 2 -7 -18 -3 Q -16 6 18 6 Z" fill={hair} stroke={WARM_INK} strokeWidth={2.4} strokeLinejoin="round" />
            </g>

            {/* Expressive mouth */}
            {mouth.strokeOnly ? (
              <path d={mouth.d} fill="none" stroke={WARM_INK} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <g>
                <path d={mouth.d} fill={mouth.fill} stroke={WARM_INK} strokeWidth={3.8} strokeLinejoin="round" />
                {mouth.showTeeth ? (
                  <path d="M -11 -134 Q 0 -138 11 -134 L 9 -128 Q 0 -130 -9 -128 Z" fill="#FFFDF8" />
                ) : null}
              </g>
            )}

            {/* Worried/shocked brow sweat drop */}
            {acting.sweatDrop && !acting.deadpanFreeze ? (
              <g transform={`translate(56, ${(-196 + (frame % 18) * 1.1).toFixed(1)})`}>
                <path
                  d="M 0 -14 Q 10 0 9 7 A 9 9 0 1 1 -9 7 Q -10 0 0 -14 Z"
                  fill="#8AC7DB"
                  stroke={WARM_INK}
                  strokeWidth={2.8}
                />
              </g>
            ) : null}
          </g>

          {/* Foreground arms (e.g., facepalm / chinRub / thumbsUpClear) */}
          {drawLeftOverHead ? renderLeftArm() : null}
          {drawRightOverHead ? renderRightArm() : null}
        </g>
      </PaperCutoutGroup>
    </g>
  );
};

/* ============================================================================
 * 6-BEAT VISUAL QA SHOWCASE (`RoverV22Showcase` — 180f, 1080x1920 @ 30fps)
 * Frame 15:  smug -> shocked + airQuotes + openExplain + StickyNoteGag
 * Frame 45:  worried + palmUpShrug + RedPenCrossoutGag
 * Frame 75:  suspicious + point + chinRub + MiniWhiteboardGag (chart)
 * Frame 105: deadpanFreeze + openExplain + facepalm + AwkwardSilenceBeat + DeadpanReactionCallout
 * Frame 135: confident + fingerWag + thumbsUpClear + MiniWhiteboardGag (comparison)
 * Frame 165: stern + propGrip + dramaticStop + CutawayEvidenceCard
 * ============================================================================ */

const SHOWCASE_CUES: readonly ActingCue[] = [
  { atFrame: 0, expression: "smug", gesture: "airQuotes", transitionFrames: 6 },
  { atFrame: 8, expression: "shocked", gesture: "airQuotes", transitionFrames: 6 },
  { atFrame: 30, expression: "worried", sweatDrop: true, gesture: "palmUpShrug", transitionFrames: 7 },
  { atFrame: 60, expression: "suspicious", gazeX: 4.4, gesture: "chinRub", transitionFrames: 7 },
  { atFrame: 90, expression: "deadpan", deadpanFreeze: true, gesture: "facepalm", transitionFrames: 5 },
  { atFrame: 120, expression: "confident", gesture: "thumbsUpClear", transitionFrames: 7 },
  { atFrame: 150, expression: "stern", gesture: "dramaticStop", transitionFrames: 6 },
];

export const RoverV22Showcase: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = Math.min(5, Math.floor(clamp(frame, 0, ROVER_V22_SHOWCASE_FRAMES - 1) / 30));
  const acting = resolveActingState(frame, SHOWCASE_CUES, 22);

  // Subtle comedic beat camera pushes on beat 3 (awkwardCreep) & beat 5 (punchlineSnap).
  const pushScale =
    beat === 3
      ? computeComedicBeatPush(frame, 90, 28, "awkwardCreep").scale
      : beat === 5
        ? computeComedicBeatPush(frame, 150, 26, "punchlineSnap").scale
        : 1;

  const palettes: readonly PastelCraftPaletteId[] = [
    "terracotta_street",
    "parchment_book",
    "sage_chess",
    "twilight_rooftop",
    "sunset_bar",
    "slate_battleworld",
  ];
  const activePalette = palettes[beat];

  const beatLabels = [
    "SMUG -> SHOCKED  |  AIRQUOTES + OPENEXPLAIN",
    "WORRIED  |  PALMUPSHRUG + REDPENCROSSOUT",
    "SUSPICIOUS  |  POINT + CHINRUB + CHART",
    "DEADPAN FREEZE  |  FACEPALM + SAFE CLAMP",
    "CONFIDENT  |  FINGERWAG + THUMBSUPCLEAR",
    "STERN  |  PROPGRIP + DRAMATICSTOP + DOSSIER",
  ];

  const captionSamples = [
    "WAIT THAT ACTUALLY WORKED?",
    "EVERYONE THOUGHT IT WAS EASY",
    "LET'S CHECK THE REAL MATH",
    "SO... ABOUT THAT PLAN",
    "CLEAR OF THE FACE",
    "NOW LOOK AT EXHIBIT A",
  ];

  const renderBeat = () => {
    switch (beat) {
      case 0:
        return (
          <>
            <StickyNoteGag
              x={724}
              y={455}
              text="TOTALLY FINE"
              subLabel="PLAN: VIBES"
              tone="butter"
              rotationDeg={-5.5}
              frame={frame}
              enterFrame={2}
            />
            <RoverShowcasePuppet
              x={435}
              y={1012}
              scale={1.34}
              acting={acting}
              frame={frame}
              leftGesture="airQuotes"
              rightGesture="openExplain"
              leftTarget={{ x: -134, y: -58 }}
              rightTarget={{ x: 144, y: -22 }}
              leftHandRot={-8}
              rightHandRot={18}
            />
          </>
        );
      case 1:
        return (
          <>
            <RedPenCrossoutGag
              x={465}
              y={435}
              wrongClaim="EASY FIX"
              stampText="NOPE"
              frame={frame}
              enterFrame={30}
              strikeStartFrame={34}
              stampStartFrame={39}
            />
            <RoverShowcasePuppet
              x={460}
              y={1012}
              scale={1.34}
              acting={acting}
              frame={frame}
              leftGesture="palmUpShrug"
              rightGesture="palmUpShrug"
              leftTarget={{ x: -146, y: -40 }}
              rightTarget={{ x: 146, y: -40 }}
              leftHandRot={-22}
              rightHandRot={22}
            />
          </>
        );
      case 2:
        return (
          <>
            <MiniWhiteboardGag
              x={682}
              y={475}
              title="CONFIDENCE VS REALITY"
              mode="chart"
              chartLabelStart="PLAN"
              chartLabelEnd="CHAOS"
              width={384}
              height={252}
              frame={frame}
              enterFrame={60}
              rotationDeg={2.2}
            />
            <RoverShowcasePuppet
              x={375}
              y={1012}
              scale={1.32}
              acting={acting}
              frame={frame}
              leftGesture="point"
              rightGesture="chinRub"
              leftTarget={{ x: -136, y: -62 }}
              rightTarget={{ x: 26, y: -92 }}
              leftHandRot={-26}
              rightHandRot={-18}
              drawRightOverHead
            />
          </>
        );
      case 3:
        return (
          <>
            {/* Deliberately pass x=880 so clampReactionCalloutBounds clamps rightEdge <= 910! */}
            <DeadpanReactionCallout
              x={880}
              y={440}
              text="WELL THEN..."
              tailSide="left"
              variant="thought"
              width={268}
              height={104}
              stageMode="9x16"
              frame={frame}
              enterFrame={92}
            />
            <RoverShowcasePuppet
              x={420}
              y={1012}
              scale={1.34}
              acting={acting}
              frame={frame}
              leftGesture="openExplain"
              rightGesture="facepalm"
              leftTarget={{ x: -132, y: 12 }}
              rightTarget={{ x: 56, y: -180 }}
              leftHandRot={-14}
              rightHandRot={-36}
              drawRightOverHead
            />
            <AwkwardSilenceBeat
              x={600}
              y={710}
              frame={frame}
              triggerFrame={90}
              scale={1.08}
            />
          </>
        );
      case 4:
        return (
          <>
            <MiniWhiteboardGag
              x={465}
              y={445}
              title="THE ACTUAL ODDS"
              mode="comparison"
              leftItem={{ label: "MY PLAN", value: "98%", heightRatio: 0.9, color: "#5C8F78" }}
              rightItem={{ label: "RESULTS", value: "14%", heightRatio: 0.24, color: "#C84B46" }}
              width={392}
              height={248}
              frame={frame}
              enterFrame={120}
              rotationDeg={-1.6}
            />
            <RoverShowcasePuppet
              x={460}
              y={1012}
              scale={1.32}
              acting={acting}
              frame={frame}
              leftGesture="fingerWag"
              rightGesture="thumbsUpClear"
              leftTarget={{ x: -142, y: -62 }}
              rightTarget={{ x: 108, y: -130 }}
              leftHandRot={-8}
              rightHandRot={4}
            />
          </>
        );
      case 5:
      default:
        return (
          <>
            <CutawayEvidenceCard
              x={682}
              y={485}
              badgeText="EXHIBIT A"
              headline="BAD PLAN"
              variant="dossier"
              width={384}
              frame={frame}
              enterFrame={150}
              rotationDeg={-2.0}
              rows={[
                { label: "BUDGET", value: "ZERO" },
                { label: "WARNINGS", value: "IGNORED", highlight: true },
                { label: "OUTCOME", value: "OUCH" },
              ]}
              footerNote="VERIFIED 16:9 & 9:16 CARD"
            />
            <RoverShowcasePuppet
              x={380}
              y={1012}
              scale={1.32}
              acting={acting}
              frame={frame}
              leftGesture="propGrip"
              rightGesture="dramaticStop"
              leftTarget={{ x: -132, y: -32 }}
              rightTarget={{ x: 146, y: -44 }}
              leftHandRot={-8}
              rightHandRot={12}
              leftHeldProp={<MagnifyingGlassProp />}
            />
          </>
        );
    }
  };

  return (
    <AbsoluteFill style={{ backgroundColor: PASTEL_CRAFT_PALETTES[activePalette].skyTop, overflow: "hidden" }}>
      <div
        style={{
          width: "100%",
          height: "100%",
          transformOrigin: "50% 48%",
          transform: `scale(${pushScale.toFixed(4)})`,
        }}
      >
        <svg
          width={ROVER_V22_SHOWCASE_WIDTH}
          height={ROVER_V22_SHOWCASE_HEIGHT}
          viewBox={`0 0 ${ROVER_V22_SHOWCASE_WIDTH} ${ROVER_V22_SHOWCASE_HEIGHT}`}
          style={{ display: "block" }}
        >
          <CardstockStageBackdrop paletteId={activePalette} frame={frame} />

          {/* Subtle QA reference guides (dashed right-rail x=910 & caption line y=1340) */}
          <line
            x1={SHORTS_SAFE_RAIL_X}
            y1={190}
            x2={SHORTS_SAFE_RAIL_X}
            y2={1390}
            stroke="#FFFFFF"
            strokeOpacity={0.28}
            strokeWidth={2.5}
            strokeDasharray="10 10"
          />
          <line
            x1={48}
            y1={ROVER_V22_CAPTION_REF_Y}
            x2={SHORTS_SAFE_RAIL_X}
            y2={ROVER_V22_CAPTION_REF_Y}
            stroke="#FFFFFF"
            strokeOpacity={0.22}
            strokeWidth={2}
            strokeDasharray="8 10"
          />

          {renderBeat()}
        </svg>
      </div>

      {/* Screen-space top watermark */}
      <div
        style={{
          position: "absolute",
          top: 148,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: "'Archivo', 'Segoe UI', sans-serif",
          fontSize: 22,
          fontWeight: 800,
          letterSpacing: "4px",
          color: "#FFFFFF",
          opacity: 0.34,
          textShadow: "0 2px 6px rgba(10, 8, 16, 0.55)",
          pointerEvents: "none",
        }}
      >
        {DEFAULT_WATERMARK}
      </div>

      {/* Compact beat label chip inside top safe margin (clear of watermark & right rail) */}
      <div
        style={{
          position: "absolute",
          top: 204,
          left: 48,
          maxWidth: 850,
          padding: "7px 14px",
          borderRadius: 10,
          backgroundColor: "rgba(36, 23, 38, 0.78)",
          border: "2px solid #F3EDE0",
          fontFamily: "'Archivo', 'Segoe UI', sans-serif",
          fontSize: 18,
          fontWeight: 800,
          letterSpacing: "0.05em",
          color: "#F5EEE0",
          pointerEvents: "none",
        }}
      >
        {`F${String(frame).padStart(3, "0")}  |  ${beatLabels[beat]}`}
      </div>

      {/* Zero-orphan caption reference bar locked at y=1340 */}
      <div
        style={{
          position: "absolute",
          top: ROVER_V22_CAPTION_REF_Y - 12,
          left: 48,
          width: SHORTS_SAFE_RAIL_X - 48,
          textAlign: "center",
          fontFamily: "'Archivo Black', 'Archivo', 'Segoe UI', sans-serif",
          fontSize: 42,
          fontWeight: 900,
          lineHeight: 1.05,
          color: "#FFFDF8",
          WebkitTextStroke: "8px #1E1420",
          paintOrder: "stroke fill",
          textShadow: "0 5px 10px rgba(16, 10, 22, 0.55)",
          pointerEvents: "none",
        }}
      >
        {captionSamples[beat]}
      </div>

      {/* v2.1 H.264-surviving two-layer cardstock tooth + kraft fiber overlay */}
      <PaperGrainOverlay
        width={ROVER_V22_SHOWCASE_WIDTH}
        height={ROVER_V22_SHOWCASE_HEIGHT}
        grainOpacity={0.18}
        fiberOpacity={0.12}
        baseFrequency="0.032 0.042"
        frame={frame}
        vignetteOpacity={0.28}
        zIndex={36}
      />
    </AbsoluteFill>
  );
};
