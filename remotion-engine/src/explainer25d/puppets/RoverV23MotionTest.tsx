import React, { useId } from "react";
import { DEFAULT_WATERMARK } from "../../theme/brandConfig";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  AnimatedTimelineStrip,
  CardboardStandee3D,
  ExplainerSpotlightDimmer,
  SelfDrawingAnnotation,
} from "./DescriptionMotionKit";
import {
  PASTEL_CRAFT_PALETTES,
  PaperCutoutGroup,
  PaperGrainOverlay,
  SplitPinJoint,
} from "./PaperCraftPrimitives";
import { ArticulatedGestureArm, type GestureType } from "./PuppetGestures";
import { RedPenCrossoutGag, SHORTS_SAFE_RAIL_X } from "./RoverGagPrimitives";
import {
  ParallaxPlane,
  VirtualCamera25D,
} from "./VirtualCamera25D";
import {
  type CameraChoreographySegment,
  buildChoreographedCameraTrack,
  evaluateCameraBgBlur,
  evaluateCameraStreak,
} from "./cameraCraft";
import { type ActingCue, type ResolvedActingState, resolveActingState } from "./puppetActing";
import {
  ShadowEdgePath,
  ShadowEdgeRect,
  WARM_INK,
  clamp,
  variableInkStyle,
} from "./puppetCraft";

export const ROVER_V23_MOTION_FRAMES = 300;
export const ROVER_V23_MOTION_WIDTH = 1080;
export const ROVER_V23_MOTION_HEIGHT = 1920;
export const ROVER_V23_HORIZON_Y = 1420;

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

/* ============================================================================
 * 10s CHOREOGRAPHED CAMERA TRACK (4 SEAMLESS BEATS, >= 240px OVERSCAN)
 *   0-75f:   wideEstablish (1.0 -> 1.045) + blurred 1.35x foreground desk/foliage
 *   75-150f: whipPanToProp onto AnimatedTimelineStrip + ExplainerSpotlightDimmer
 *   150-225f: reactionPunch2x (2.0x chest-up) + dutchShockSnap twist (±4.5°) + bg DOF blur
 *   225-300f: smooth pull-back + slowDreadCreep deadpan hold
 * ============================================================================ */

const CAMERA_SEGMENTS: readonly CameraChoreographySegment[] = [
  {
    preset: "wideEstablish",
    startFrame: 0,
    durationFrames: 75,
    fromX: 0,
    fromY: 0,
    targetX: -22,
    targetY: -10,
    targetZoom: 1.05,
  },
  {
    preset: "whipPanToProp",
    startFrame: 75,
    durationFrames: 75,
    targetX: 118,
    targetY: -415,
    targetZoom: 1.38,
  },
  {
    preset: "reactionPunch2x",
    startFrame: 150,
    durationFrames: 36,
    targetX: -95,
    targetY: -86,
    targetZoom: 1.98,
  },
  {
    preset: "dutchShockSnap",
    startFrame: 186,
    durationFrames: 39,
    targetX: -95,
    targetY: -90,
    targetZoom: 2.0,
    tiltSign: 1,
  },
  {
    preset: "slowDreadCreep",
    startFrame: 225,
    durationFrames: 75,
    fromZoom: 1.0,
    targetX: 0,
    targetY: -40,
    targetZoom: 1.12,
  },
];

const CHOREOGRAPHY = buildChoreographedCameraTrack(CAMERA_SEGMENTS, {
  overscanPx: 260,
  stageWidth: ROVER_V23_MOTION_WIDTH,
});

const ACTING_CUES: readonly ActingCue[] = [
  { atFrame: 0, expression: "confident", torsoLeanDeg: -3.5, gesture: "openExplain", transitionFrames: 8 },
  { atFrame: 42, expression: "smug", torsoLeanDeg: 4.0, gesture: "chinRub", transitionFrames: 8 },
  { atFrame: 150, expression: "smug", torsoLeanDeg: -2.0, gesture: "openExplain", transitionFrames: 6 },
  { atFrame: 178, expression: "shocked", torsoLeanDeg: -6.5, sweatDrop: true, gesture: "dramaticStop", transitionFrames: 7 },
  { atFrame: 225, expression: "confident", torsoLeanDeg: 2.0, gesture: "thumbsUpClear", transitionFrames: 8 },
  { atFrame: 268, expression: "deadpan", deadpanFreeze: true, gesture: "thumbsUpClear", transitionFrames: 5 },
];

/* ============================================================================
 * OVERSCAN ROOM BACKDROP (>= 320px bleed for 2.1x zoom & whip pans)
 * ============================================================================ */

const RoomBackdropBG: React.FC = () => {
  const uid = sanitizeSvgId(useId());
  const skyId = `v23-bg-${uid}`;
  const wallId = `v23-wl-${uid}`;
  const pal = PASTEL_CRAFT_PALETTES.sage_chess;
  const hy = ROVER_V23_HORIZON_Y;

  return (
    <g>
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6E8272" />
          <stop offset="65%" stopColor="#9DA892" />
          <stop offset="100%" stopColor="#C9CEBA" />
        </linearGradient>
        <linearGradient id={wallId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F3EDE0" stopOpacity={0.22} />
          <stop offset="100%" stopColor="#2A261E" stopOpacity={0.22} />
        </linearGradient>
      </defs>

      {/* Massive overscan wall (>= 400px bleed on all sides) */}
      <rect x={-480} y={-480} width={2040} height={hy + 500} fill={`url(#${skyId})`} />

      {/* Warm paper sunlight shafts */}
      <polygon points="80,-360 360,-360 720,1420 280,1420" fill="#FBF4E1" opacity={0.26} />
      <polygon points="590,-360 820,-360 1160,1420 860,1420" fill="#FBF4E1" opacity={0.18} />

      {/* Distant wall bookshelf & framed diorama arches */}
      <g opacity={0.78}>
        <ShadowEdgePath
          d={`M -40 ${hy} L -40 990 Q 95 900 230 990 L 230 ${hy} Z`}
          fill="#62725F"
          baseWidth={3.4}
          inkColor={pal.ink}
        />
        <ShadowEdgePath
          d={`M 830 ${hy} L 830 1010 Q 970 925 1140 1010 L 1140 ${hy} Z`}
          fill="#62725F"
          baseWidth={3.4}
          inkColor={pal.ink}
        />
      </g>

      {/* Subtle architectural wainscot molding */}
      <rect x={-480} y={960} width={2040} height={hy - 960} fill="#7B876F" opacity={0.44} />
      <rect x={-480} y={960} width={2040} height={hy - 960} fill={`url(#${wallId})`} />
      <line x1={-480} y1={960} x2={1560} y2={960} stroke={WARM_INK} strokeWidth={4.2} opacity={0.55} />
      {[-280, -80, 120, 320, 520, 720, 920, 1120, 1320].map((px, i) => (
        <rect
          key={`wp-${i}`}
          x={px}
          y={1000}
          width={142}
          height={350}
          rx={10}
          fill="none"
          stroke={WARM_INK}
          strokeOpacity={0.18}
          strokeWidth={3}
        />
      ))}

      {/* Subtle wall frames */}
      <g transform="translate(170, 560)">
        <ShadowEdgeRect x={-78} y={-58} width={156} height={116} rx={8} fill="#D9C7A3" baseWidth={3.2} />
        <rect x={-62} y={-42} width={124} height={84} rx={4} fill="#89A497" stroke={WARM_INK} strokeWidth={2.4} />
        <circle cx={-16} cy={-8} r={18} fill="#F2DFA0" />
        <path d="M -62 34 L -18 -2 L 16 20 L 62 -12 L 62 42 L -62 42 Z" fill="#51685B" />
      </g>
    </g>
  );
};

const FloorDeckMid: React.FC = () => {
  const uid = sanitizeSvgId(useId());
  const flId = `v23-fl-${uid}`;
  const hy = ROVER_V23_HORIZON_Y;

  return (
    <g>
      <defs>
        <linearGradient id={flId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#DDD2BC" />
          <stop offset="100%" stopColor="#8E7E68" />
        </linearGradient>
      </defs>
      <rect x={-480} y={hy} width={2040} height={920} fill={`url(#${flId})`} />
      {[0, 0.16, 0.36, 0.62, 0.92].map((t, i) => {
        const yRow = hy + t * (1920 - hy);
        return (
          <line
            key={`f23r-${i}`}
            x1={-480}
            y1={yRow}
            x2={1560}
            y2={yRow}
            stroke={WARM_INK}
            strokeOpacity={i === 0 ? 0.85 : 0.26}
            strokeWidth={i === 0 ? 5 : 2.4}
          />
        );
      })}
      {Array.from({ length: 13 }).map((_, i) => {
        const ratio = i / 12;
        const tx = 540 + (ratio - 0.5) * 1880;
        const bx = 540 + (ratio - 0.5) * 3200;
        return (
          <line
            key={`f23c-${i}`}
            x1={tx}
            y1={hy}
            x2={bx}
            y2={2320}
            stroke={WARM_INK}
            strokeOpacity={0.24}
            strokeWidth={2.4}
          />
        );
      })}
    </g>
  );
};

/* Soft 1.35x foreground corner silhouette (desk lip + foliage fronds) */
const ForegroundSilhouettes: React.FC = () => (
  <g fill="#221924" opacity={0.82}>
    {/* Bottom-left rounded desk corner */}
    <path d="M -260 1630 Q 40 1580 185 1665 L 220 2180 L -260 2180 Z" />
    {/* Bottom-right sweeping plant leaf fronds */}
    <path d="M 1030 1690 Q 945 1510 1005 1410 Q 1085 1495 1120 1675 Z" />
    <path d="M 1095 1740 Q 990 1615 1070 1520 Q 1190 1590 1200 1755 Z" />
  </g>
);

/* ============================================================================
 * FULL-BODY ACTING PUPPET (USES squashX/squashY, bodyShiftX, hipBounceY, torsoLeanDeg)
 * ============================================================================ */

const buildMouth = (acting: ResolvedActingState) => {
  if (acting.expression === "shocked" || acting.mouthOpen > 0.35) {
    return { d: "M -16 -124 A 16 19 0 1 0 16 -124 A 16 19 0 1 0 -16 -124 Z", fill: "#591A2B", strokeOnly: false, teeth: true };
  }
  switch (acting.expression) {
    case "smug":
      return { d: "M -22 -120 Q 2 -114 26 -133 Q 6 -123 -22 -120 Z", fill: "#FFFDF8", strokeOnly: false, teeth: false };
    case "confident":
      return { d: "M -24 -123 Q 2 -108 25 -130", fill: "none", strokeOnly: true, teeth: false };
    case "deadpan":
    default:
      return { d: "M -20 -122 L 20 -122", fill: "none", strokeOnly: true, teeth: false };
  }
};

const FullBodyHeroPuppet: React.FC<{
  frame: number;
  acting: ResolvedActingState;
  leftGesture: GestureType;
  rightGesture: GestureType;
  leftTarget: { x: number; y: number };
  rightTarget: { x: number; y: number };
  drawRightOverHead?: boolean;
}> = ({
  frame,
  acting,
  leftGesture,
  rightGesture,
  leftTarget,
  rightTarget,
  drawRightOverHead = false,
}) => {
  const uid = sanitizeSvgId(useId());
  const eyeL = `v23-el-${uid}`;
  const eyeR = `v23-er-${uid}`;
  const jkGrad = `v23-jk-${uid}`;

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

  const mouth = buildMouth(acting);
  const eyeY = -168;
  const eyeRx = 18;
  const eyeRy = 21;
  const topLidY = eyeY - eyeRy + clamp(acting.upperLidSquint, 0, 0.72) * eyeRy * 1.15;
  const botLidY = eyeY + eyeRy - clamp(acting.lowerLidSquint, 0, 0.55) * eyeRy * 0.75;
  const shoulderY = -50 + acting.shoulderLift;

  const fullBodyTransform = `translate(${acting.bodyShiftX.toFixed(1)}, ${(acting.hipBounceY + 308).toFixed(1)}) scale(${acting.squashX.toFixed(4)}, ${acting.squashY.toFixed(4)}) translate(0, -308)`;

  const renderLeft = () => (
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
      frame={frame}
      triggerFrame={acting.gestureTriggerFrame}
      handMotionScale={acting.handMotionScale}
      headCenter={{ x: 0, y: -162 }}
      headRadius={72}
    />
  );

  const renderRight = () => (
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
      frame={frame}
      triggerFrame={acting.gestureTriggerFrame}
      handMotionScale={acting.handMotionScale}
      headCenter={{ x: 0, y: -162 }}
      headRadius={72}
    />
  );

  return (
    <g transform={fullBodyTransform}>
      <defs>
        <linearGradient id={jkGrad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={blazerHi} stopOpacity={0.34} />
          <stop offset="48%" stopColor={blazer} stopOpacity={0} />
          <stop offset="100%" stopColor={blazerShade} stopOpacity={0.48} />
        </linearGradient>
      </defs>

      <PaperCutoutGroup
        enableRim
        enableShadow
        rimWidth={2.0}
        rimColor="#F4EEE1"
        shadowDx={5}
        shadowDy={9}
        shadowBlur={5.5}
      >
        {/* Grounded legs & cuffed boots */}
        <ShadowEdgePath d="M -42 96 L -12 96 L -16 266 L -48 266 Z" fill="#323846" baseWidth={4} />
        <ShadowEdgePath d="M 12 96 L 42 96 L 48 266 L 16 266 Z" fill="#323846" baseWidth={4} />
        <ShadowEdgePath d="M -52 262 L -14 262 L -10 306 Q -44 318 -72 304 Q -68 278 -52 262 Z" fill="#6C4330" baseWidth={4} />
        <ShadowEdgePath d="M 14 262 L 52 262 Q 68 278 72 304 Q 44 318 10 306 Z" fill="#6C4330" baseWidth={4} />

        {/* Leaning breathing torso */}
        <g transform={`rotate(${acting.torsoLeanDeg.toFixed(2)}) scale(1, ${(1 + acting.breathing).toFixed(4)})`}>
          {renderLeft()}
          {!drawRightOverHead ? renderRight() : null}

          <ShadowEdgePath d="M -68 -68 Q 0 -86 68 -68 L 56 104 Q 0 116 -56 104 Z" fill={blazer} baseWidth={4.2} />
          <path d="M -68 -68 Q 0 -86 68 -68 L 56 104 Q 0 116 -56 104 Z" fill={`url(#${jkGrad})`} />
          <path d="M -26 -72 L 0 14 L 26 -72 Z" fill={shirt} stroke={WARM_INK} strokeWidth={3.4} strokeLinejoin="round" />
          <path d="M -7 -54 L 7 -54 L 11 4 L 0 22 L -11 4 Z" fill={tie} stroke={WARM_INK} strokeWidth={2.8} strokeLinejoin="round" />
          <path d="M -26 -72 L -40 -42 L -12 -14 L 0 14 M 26 -72 L 40 -42 L 12 -14 L 0 14" fill="none" stroke={WARM_INK} strokeWidth={3.4} strokeLinejoin="round" />
          <SplitPinJoint cx={0} cy={42} radius={4.4} variant="brass" />
          <SplitPinJoint cx={0} cy={72} radius={4.4} variant="brass" />
          <ShadowEdgeRect x={-56} y={92} width={112} height={18} rx={4} fill="#5C3B28" baseWidth={3.2} />
          <rect x={-14} y={89} width={28} height={24} rx={5} fill="#D9B35F" stroke={WARM_INK} strokeWidth={3} />
          <ShadowEdgeRect x={-20} y={-106} width={40} height={42} rx={10} fill={skinShade} baseWidth={3.6} />

          {/* Neck-pivoted head */}
          <g transform={`translate(0, ${(acting.headBobY - 96).toFixed(1)}) rotate(${acting.headTiltDeg.toFixed(2)}) translate(0, 96)`}>
            <ShadowEdgePath d="M -68 -166 Q -88 -168 -84 -144 Q -80 -128 -64 -132 Z" fill={skin} baseWidth={3.6} />
            <ShadowEdgePath d="M 68 -166 Q 88 -168 84 -144 Q 80 -128 64 -132 Z" fill={skin} baseWidth={3.6} />
            <ShadowEdgePath d="M -70 -164 Q -72 -232 0 -238 Q 72 -232 70 -164 Q 68 -98 0 -92 Q -68 -98 -70 -164 Z" fill={skin} baseWidth={4.2} />
            <ellipse cx={-28} cy={-188} rx={24} ry={16} fill={skinHi} opacity={0.42} />
            <ellipse cx={-42} cy={-138} rx={13} ry={7.5} fill="#E68A84" opacity={0.38} />
            <ellipse cx={42} cy={-138} rx={13} ry={7.5} fill="#E68A84" opacity={0.38} />
            <path d="M -2 -156 Q 5 -148 -2 -143" fill="none" stroke={WARM_INK} strokeWidth={2.6} strokeLinecap="round" />

            <ShadowEdgePath d="M -74 -176 Q -78 -244 -18 -254 Q 24 -264 56 -246 Q 78 -232 74 -176 Q 60 -204 28 -206 Q -8 -208 -34 -194 Q -58 -204 -74 -176 Z" fill={hair} baseWidth={3.8} />
            <path d="M -42 -230 Q -2 -252 38 -236" fill="none" stroke={hairHi} strokeWidth={8} strokeLinecap="round" opacity={0.72} />

            {[
              { ex: -24, clipId: eyeL },
              { ex: 24, clipId: eyeR },
            ].map(({ ex, clipId }, idx) => (
              <g key={`v23-e-${idx}`}>
                {acting.blink ? (
                  <path d={`M ${ex - 15} ${eyeY + 3} Q ${ex} ${eyeY + 12} ${ex + 15} ${eyeY + 3}`} fill="none" stroke={WARM_INK} strokeWidth={4.2} strokeLinecap="round" />
                ) : (
                  <g>
                    <defs>
                      <clipPath id={clipId}>
                        <ellipse cx={ex} cy={eyeY} rx={eyeRx} ry={eyeRy} />
                      </clipPath>
                    </defs>
                    <ellipse cx={ex} cy={eyeY} rx={eyeRx} ry={eyeRy} fill="#FFFDF8" {...variableInkStyle(3.2)} />
                    <g clipPath={`url(#${clipId})`}>
                      <circle cx={ex + acting.gazeX * 1.15} cy={eyeY + acting.gazeY * 1.05} r={10.2 * clamp(acting.pupilScale, 0.52, 1.25)} fill="#2E6478" stroke={WARM_INK} strokeWidth={1.8} />
                      <circle cx={ex + acting.gazeX * 1.28} cy={eyeY + acting.gazeY * 1.15} r={5.4 * clamp(acting.pupilScale, 0.48, 1.22)} fill={WARM_INK} />
                      <circle cx={ex + acting.gazeX * 0.9 - 3.2} cy={eyeY + acting.gazeY * 0.9 - 3.8} r={3.2} fill="#FFFFFF" />
                      {acting.upperLidSquint > 0.04 ? (
                        <>
                          <rect x={ex - eyeRx - 2} y={eyeY - eyeRy - 4} width={eyeRx * 2 + 4} height={Math.max(0, topLidY - (eyeY - eyeRy - 4))} fill={skin} />
                          <line x1={ex - eyeRx - 2} y1={topLidY} x2={ex + eyeRx + 2} y2={topLidY} stroke={WARM_INK} strokeWidth={3.4} />
                        </>
                      ) : null}
                      {acting.lowerLidSquint > 0.04 ? (
                        <>
                          <rect x={ex - eyeRx - 2} y={botLidY} width={eyeRx * 2 + 4} height={Math.max(0, eyeY + eyeRy + 4 - botLidY)} fill={skin} />
                          <line x1={ex - eyeRx - 2} y1={botLidY} x2={ex + eyeRx + 2} y2={botLidY} stroke={WARM_INK} strokeWidth={2.8} />
                        </>
                      ) : null}
                    </g>
                    <ellipse cx={ex} cy={eyeY} rx={eyeRx} ry={eyeRy} fill="none" stroke={WARM_INK} strokeWidth={3.2} />
                  </g>
                )}
              </g>
            ))}

            <g transform={`translate(-24, ${eyeY - 30 + acting.browLift}) rotate(${acting.browTiltLeftDeg})`}>
              <path d="M -18 2 Q -2 -7 18 -3 Q 16 6 -18 6 Z" fill={hair} stroke={WARM_INK} strokeWidth={2.4} strokeLinejoin="round" />
            </g>
            <g transform={`translate(24, ${eyeY - 30 + acting.browLift}) rotate(${acting.browTiltRightDeg})`}>
              <path d="M 18 2 Q 2 -7 -18 -3 Q -16 6 18 6 Z" fill={hair} stroke={WARM_INK} strokeWidth={2.4} strokeLinejoin="round" />
            </g>

            {mouth.strokeOnly ? (
              <path d={mouth.d} fill="none" stroke={WARM_INK} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <g>
                <path d={mouth.d} fill={mouth.fill} stroke={WARM_INK} strokeWidth={3.8} strokeLinejoin="round" />
                {mouth.teeth ? <path d="M -11 -134 Q 0 -138 11 -134 L 9 -128 Q 0 -130 -9 -128 Z" fill="#FFFDF8" /> : null}
              </g>
            )}

            {acting.sweatDrop && !acting.deadpanFreeze ? (
              <g transform={`translate(56, ${(-196 + ((frame * 0.055) - Math.floor(frame * 0.055)) * 18).toFixed(1)})`}>
                <path d="M 0 -14 Q 10 0 9 7 A 9 9 0 1 1 -9 7 Q -10 0 0 -14 Z" fill="#8AC7DB" stroke={WARM_INK} strokeWidth={2.8} />
              </g>
            ) : null}
          </g>

          {drawRightOverHead ? renderRight() : null}
        </g>
      </PaperCutoutGroup>
    </g>
  );
};

/* ============================================================================
 * MAIN 10-SECOND SHOWCASE (`RoverV23MotionTest` — 1080x1920, 300f @ 30fps)
 * ============================================================================ */

export const RoverV23MotionTest: React.FC = () => {
  const frame = useCurrentFrame();
  const acting = resolveActingState(frame, ACTING_CUES, 23);
  const bgBlurPx = evaluateCameraBgBlur(frame, CHOREOGRAPHY.bgBlurSchedule);
  const motionStreak = evaluateCameraStreak(frame, CHOREOGRAPHY.motionStreakSchedule);

  const isFlipBeat = frame >= 225;
  const isChinRubBeat = frame >= 42 && frame < 150;
  const isShockBeat = frame >= 178 && frame < 225;

  const leftGesture: GestureType = isShockBeat
    ? "dramaticStop"
    : isFlipBeat
      ? "openExplain"
      : "openExplain";
  const rightGesture: GestureType = isFlipBeat
    ? "thumbsUpClear"
    : isShockBeat
      ? "dramaticStop"
      : isChinRubBeat
        ? "chinRub"
        : "openExplain";

  const leftTarget = isShockBeat
    ? { x: -136, y: -42 }
    : { x: -138, y: -12 };
  const rightTarget = isFlipBeat
    ? { x: 112, y: -128 }
    : isChinRubBeat
      ? { x: 26, y: -92 }
      : isShockBeat
        ? { x: 138, y: -42 }
        : { x: 142, y: -18 };

  const phaseLabel =
    frame < 75
      ? "01  WIDE ESTABLISH  |  STANDEE 3D POP-UP"
      : frame < 150
        ? "02  WHIP PAN + SPOTLIGHT  |  TIMELINE DRAW-ON"
        : frame < 225
          ? "03  REACTION PUNCH 2X + DOF  |  DUTCH SHOCK"
          : "04  3D FLIP REVEAL  |  THUMBS UP + DREAD CREEP";

  const overlayUI = (
    <>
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
          zIndex: 42,
        }}
      >
        {DEFAULT_WATERMARK}
      </div>
      <div
        style={{
          position: "absolute",
          top: 204,
          left: 48,
          maxWidth: 850,
          padding: "7px 14px",
          borderRadius: 10,
          backgroundColor: "rgba(36, 23, 38, 0.8)",
          border: "2px solid #F3EDE0",
          fontFamily: "'Archivo', 'Segoe UI', sans-serif",
          fontSize: 18,
          fontWeight: 800,
          letterSpacing: "0.05em",
          color: "#F5EEE0",
          pointerEvents: "none",
          zIndex: 42,
        }}
      >
        {`F${String(frame).padStart(3, "0")}  |  ${phaseLabel}`}
      </div>
      <PaperGrainOverlay
        width={ROVER_V23_MOTION_WIDTH}
        height={ROVER_V23_MOTION_HEIGHT}
        grainOpacity={0.18}
        fiberOpacity={0.12}
        baseFrequency="0.032 0.042"
        frame={frame}
        vignetteOpacity={0.28}
        zIndex={36}
      />
    </>
  );

  // Beat 4 3D flip card back face (shown briefly during flip turn)
  const flipBackFace = (
    <svg viewBox="0 0 520 260" style={{ width: "100%", height: "100%", overflow: "visible" }}>
      <rect x={42} y={42} width={436} height={176} rx={14} fill="#D5C4A1" stroke={WARM_INK} strokeWidth={4.4} />
      <text x={260} y={136} textAnchor="middle" dominantBaseline="middle" fontFamily="'Archivo Black', sans-serif" fontSize={32} fontWeight={900} fill={WARM_INK}>
        CLASSIFIED
      </text>
    </svg>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#6E8272", overflow: "hidden" }}>
      <VirtualCamera25D
        keyframes={CHOREOGRAPHY.keyframes}
        frame={frame}
        width={ROVER_V23_MOTION_WIDTH}
        height={ROVER_V23_MOTION_HEIGHT}
        overscanPx={CHOREOGRAPHY.overscanPx}
        bgBlurPx={bgBlurPx}
        motionStreak={motionStreak}
        foregroundLayer={<ForegroundSilhouettes />}
        foregroundBlurPx={3.6}
        backgroundColor="#6E8272"
        overlay={overlayUI}
      >
        {/* BG Plane (0.55x + dynamic DOF blur) */}
        <ParallaxPlane depth="bg" zIndex={4}>
          <RoomBackdropBG />
        </ParallaxPlane>

        {/* Mid Plane (0.85x floor + spotlight dimmer + timeline explanation board) */}
        <ParallaxPlane depth="mid" zIndex={10}>
          <FloorDeckMid />
          <ExplainerSpotlightDimmer
            frame={frame}
            enterFrame={78}
            exitFrame={148}
            fadeFrames={10}
            maxOpacity={0.42}
            focusX={645}
            focusY={520}
          />
          {frame >= 74 && frame < 154 ? (
            <g>
              <AnimatedTimelineStrip
                x={645}
                y={520}
                heading="THE PLAN VS REALITY"
                nodes={[
                  { tag: "STEP 1", title: "GENIUS", color: "#2E6478" },
                  { tag: "STEP 2", title: "WAIT...", color: "#C99A3B" },
                  { tag: "STEP 3", title: "OOPS", color: "#C83E37" },
                ]}
                itemFrames={[84, 96, 108]}
                frame={frame}
                enterFrame={76}
                width={500}
                height={228}
                rotationDeg={-1.2}
              />
              <SelfDrawingAnnotation
                kind="circle"
                frame={frame}
                startFrame={112}
                drawFrames={16}
                cx={816}
                cy={528}
                rx={68}
                ry={62}
                color="#C83E37"
                strokeWidth={7}
              />
              <SelfDrawingAnnotation
                kind="arrow"
                frame={frame}
                startFrame={104}
                drawFrames={14}
                x1={530}
                y1={660}
                x2={750}
                y2={582}
                curveOffset={32}
                color="#C83E37"
                strokeWidth={7}
              />
              <SelfDrawingAnnotation
                kind="underline"
                frame={frame}
                startFrame={122}
                drawFrames={12}
                x1={470}
                y1={469}
                x2={820}
                y2={467}
                color="#2E6478"
                strokeWidth={5.5}
              />
            </g>
          ) : null}
        </ParallaxPlane>

        {/* Hero Plane (1.0x puppet inside CardboardStandee3D popUpX + flipY gag card) */}
        <ParallaxPlane depth="hero" asSvg={false} zIndex={18}>
          <CardboardStandee3D
            frame={frame}
            triggerFrame={8}
            durationFrames={20}
            mode="popUpX"
            fromAngleDeg={84}
            perspectivePx={1200}
            left={155}
            top={560}
            width={580}
            height={880}
            showFloorShadow
          >
            <svg viewBox="0 0 580 880" style={{ width: "100%", height: "100%", overflow: "visible" }}>
              <g transform="translate(290, 448) scale(1.36)">
                <FullBodyHeroPuppet
                  frame={frame}
                  acting={acting}
                  leftGesture={leftGesture}
                  rightGesture={rightGesture}
                  leftTarget={leftTarget}
                  rightTarget={rightTarget}
                  drawRightOverHead={isChinRubBeat}
                />
              </g>
            </svg>
          </CardboardStandee3D>

          {/* Beat 4: 3D flip reveal of RedPenCrossoutGag */}
          {frame >= 225 ? (
            <CardboardStandee3D
              frame={frame}
              triggerFrame={226}
              durationFrames={18}
              mode="flipY"
              fromAngleDeg={-105}
              perspectivePx={1200}
              left={205}
              top={310}
              width={520}
              height={260}
              showFloorShadow={false}
              backFace={flipBackFace}
            >
              <svg viewBox="0 0 520 260" style={{ width: "100%", height: "100%", overflow: "visible" }}>
                <RedPenCrossoutGag
                  x={260}
                  y={130}
                  wrongClaim="EASY FIX"
                  stampText="NOPE"
                  frame={frame}
                  enterFrame={226}
                  strikeStartFrame={240}
                  stampStartFrame={247}
                />
              </svg>
            </CardboardStandee3D>
          ) : null}

          {/* Right-rail safe guide subtle reference */}
          <svg
            viewBox={`0 0 ${ROVER_V23_MOTION_WIDTH} ${ROVER_V23_MOTION_HEIGHT}`}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
          >
            <line
              x1={SHORTS_SAFE_RAIL_X}
              y1={200}
              x2={SHORTS_SAFE_RAIL_X}
              y2={1380}
              stroke="#FFFFFF"
              strokeOpacity={0.18}
              strokeWidth={2}
              strokeDasharray="10 10"
            />
          </svg>
        </ParallaxPlane>
      </VirtualCamera25D>
    </AbsoluteFill>
  );
};
