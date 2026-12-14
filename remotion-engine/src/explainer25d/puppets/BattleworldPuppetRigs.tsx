import React, { useId } from "react";
import {
  BrowExpression,
  ShadowEdgeEllipse,
  ShadowEdgePath,
  ShadowEdgeRect,
  WARM_INK,
  buildCartoonMouthSpec,
  buildWedgeBrowPath,
  clamp,
  isBlinking,
  lerp,
  variableInkStyle,
} from "./puppetCraft";

export const BATTLEWORLD_PALETTE = {
  skinBase: "#F1B892",
  skinLit: "#FAD0B4",
  skinShade: "#D18D66",
  blush: "#F08080",
  hairDark: "#241928",
  hairLit: "#42304A",
  jacketTeal: "#2980B9",
  jacketLit: "#4EA4DE",
  jacketShade: "#1C5A85",
  shirtCream: "#F8F3E6",
  pantsSlate: "#334155",
  bootBrown: "#7C4A2D",
  doomIvory: "#F3EFE4",
  doomEmerald: "#16A34A",
  doomGold: "#F4BE49",
  thorSteel: "#475569",
  thorSteelLit: "#94A3B8",
  thorCrimson: "#DC2626",
  thorGold: "#FACC15",
  zombieSkin: "#84A974",
  zombieSkinShade: "#5E7E52",
  ultronMetal: "#94A3B8",
  ultronLit: "#E2E8F0",
  ultronGlow: "#EF4444",
  ink: WARM_INK,
} as const;

export type SurvivorPose =
  | "waking_confused"
  | "look_around"
  | "cower_dodge"
  | "shield_eyes"
  | "run_banished"
  | "peek_dread"
  | "dazed_calm";

export type BattleworldFacing = "left" | "right" | "front";

interface ArmSpec {
  upperDeg: number;
  foreDeg: number;
  handDeg: number;
  palmOpen: boolean;
}

const getSurvivorArmSpec = (side: "left" | "right", pose: SurvivorPose, frame: number): ArmSpec => {
  const sway = Math.sin(frame * 0.1 + (side === "left" ? 0 : 1.5)) * 5;
  switch (pose) {
    case "waking_confused":
      return side === "left"
        ? { upperDeg: 138 + sway * 0.4, foreDeg: -48, handDeg: 14, palmOpen: true }
        : { upperDeg: -38 + sway * 0.5, foreDeg: -42, handDeg: -12, palmOpen: true };
    case "look_around":
      return side === "left"
        ? { upperDeg: 132 + sway * 0.35, foreDeg: -38, handDeg: 12, palmOpen: true }
        : { upperDeg: -36 - sway * 0.35, foreDeg: -82, handDeg: -16, palmOpen: true };
    case "cower_dodge":
      return side === "left"
        ? { upperDeg: -145 + sway * 0.6, foreDeg: 55, handDeg: 15, palmOpen: true }
        : { upperDeg: -35 - sway * 0.6, foreDeg: -55, handDeg: -15, palmOpen: true };
    case "shield_eyes":
      return side === "left"
        ? { upperDeg: 136 + sway * 0.3, foreDeg: -44, handDeg: 10, palmOpen: true }
        : { upperDeg: -95, foreDeg: -72, handDeg: -14, palmOpen: true };
    case "run_banished": {
      const swing = Math.sin(frame * 0.42) * 32;
      return side === "left"
        ? { upperDeg: 120 + swing, foreDeg: -52, handDeg: 8, palmOpen: false }
        : { upperDeg: 60 - swing, foreDeg: 52, handDeg: -8, palmOpen: false };
    }
    case "peek_dread":
      return side === "left"
        ? { upperDeg: 126 + sway * 0.25, foreDeg: -68, handDeg: 12, palmOpen: false }
        : { upperDeg: 54 - sway * 0.25, foreDeg: 68, handDeg: -12, palmOpen: false };
    case "dazed_calm":
    default:
      return side === "left"
        ? { upperDeg: 116 + sway * 0.25, foreDeg: -22, handDeg: 8, palmOpen: true }
        : { upperDeg: 64 - sway * 0.25, foreDeg: 22, handDeg: -8, palmOpen: true };
  }
};

const ArticulatedJacketArm: React.FC<{
  side: "left" | "right";
  shoulderX: number;
  shoulderY: number;
  spec: ArmSpec;
  sleeveColor?: string;
  sleeveShade?: string;
  handColor?: string;
  cuffColor?: string;
}> = ({
  side,
  shoulderX,
  shoulderY,
  spec,
  sleeveColor = BATTLEWORLD_PALETTE.jacketTeal,
  sleeveShade = BATTLEWORLD_PALETTE.jacketShade,
  handColor = BATTLEWORLD_PALETTE.skinBase,
  cuffColor = BATTLEWORLD_PALETTE.shirtCream,
}) => {
  const dir = side === "left" ? -1 : 1;
  const upperLen = 50;
  const foreLen = 46;
  const rad1 = (spec.upperDeg * Math.PI) / 180;
  const rad2 = ((spec.upperDeg + spec.foreDeg) * Math.PI) / 180;

  const elbowX = Math.cos(rad1) * upperLen;
  const elbowY = Math.sin(rad1) * upperLen;
  const wristX = elbowX + Math.cos(rad2) * foreLen;
  const wristY = elbowY + Math.sin(rad2) * foreLen;
  const handX = wristX + Math.cos(rad2) * 13;
  const handY = wristY + Math.sin(rad2) * 13;

  const armPath = `M 0 0 L ${elbowX.toFixed(1)} ${elbowY.toFixed(1)} L ${wristX.toFixed(1)} ${wristY.toFixed(1)}`;
  const cuffDeg = (rad2 * 180) / Math.PI + 90;
  const handDeg = (rad2 * 180) / Math.PI + spec.handDeg;

  return (
    <g transform={`translate(${shoulderX.toFixed(1)}, ${shoulderY.toFixed(1)})`}>
      <path
        d={armPath}
        transform="translate(2, 2.5)"
        fill="none"
        stroke={WARM_INK}
        strokeWidth={26}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={armPath}
        fill="none"
        stroke={WARM_INK}
        strokeWidth={22.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={armPath}
        fill="none"
        stroke={sleeveColor}
        strokeWidth={15.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={`M 0 2 L ${elbowX.toFixed(1)} ${(elbowY + 2).toFixed(1)}`}
        fill="none"
        stroke={sleeveShade}
        strokeWidth={5}
        strokeLinecap="round"
        opacity={0.7}
      />

      <g transform={`translate(${wristX.toFixed(1)}, ${wristY.toFixed(1)}) rotate(${cuffDeg.toFixed(1)})`}>
        <ShadowEdgeRect x={-10} y={-6} width={20} height={11} rx={3} fill={cuffColor} baseWidth={2.8} />
      </g>

      <g transform={`translate(${handX.toFixed(1)}, ${handY.toFixed(1)}) rotate(${handDeg.toFixed(1)})`}>
        {spec.palmOpen ? (
          <ShadowEdgePath
            d={`M ${-9 * dir} -7 Q ${-2 * dir} -16 ${8 * dir} -11 Q ${12 * dir} -7 ${9 * dir} -2 L ${18 * dir} -3 Q ${22 * dir} 1 ${15 * dir} 5 L ${14 * dir} 10 Q ${4 * dir} 14 ${-9 * dir} 8 Z`}
            fill={handColor}
            baseWidth={3.2}
          />
        ) : (
          <ShadowEdgeEllipse cx={0} cy={0} rx={11} ry={9.5} fill={handColor} baseWidth={3.2} />
        )}
      </g>
    </g>
  );
};

/**
 * Rover-grade facial eye system with animated upper/lower eyelids (`squint`),
 * shrinking pupils (`pupilScale`), dual catchlights, and staggered blinking.
 */
const RoverExpressiveEyePair: React.FC<{
  leftX: number;
  rightX: number;
  y: number;
  rx?: number;
  ry?: number;
  irisColor?: string;
  gx: number;
  gy: number;
  squint?: number;
  pupilScale?: number;
  blink: boolean;
  expression: BrowExpression;
  browY: number;
  browWidth?: number;
  browThickness?: number;
  browColor?: string;
  mindControlled?: boolean;
}> = ({
  leftX,
  rightX,
  y,
  rx = 14.5,
  ry = 16.5,
  irisColor = "#2563EB",
  gx,
  gy,
  squint = 0,
  pupilScale = 1,
  blink,
  expression,
  browY,
  browWidth = 28,
  browThickness = 7.5,
  browColor = BATTLEWORLD_PALETTE.hairDark,
  mindControlled = false,
}) => {
  const uid = useId().replace(/:/g, "");
  const leftBrow = buildWedgeBrowPath("left", expression, {
    cx: leftX,
    cy: browY,
    width: browWidth,
    thickness: browThickness,
  });
  const rightBrow = buildWedgeBrowPath("right", expression, {
    cx: rightX,
    cy: browY,
    width: browWidth,
    thickness: browThickness,
  });

  const sq = clamp(squint, -0.1, 0.7);
  const topLidY = y - ry + sq * ry * 1.15;
  const botLidY = y + ry - sq * ry * 0.75;

  return (
    <g>
      {[leftX, rightX].map((ex, idx) => {
        const clipId = `eyeClip-${uid}-${idx}`;
        return (
          <g key={`reye-${idx}`}>
            {blink ? (
              <path
                d={`M ${(ex - rx * 0.85).toFixed(1)} ${(y + 2).toFixed(1)} Q ${ex.toFixed(1)} ${(y + 9).toFixed(1)} ${(ex + rx * 0.85).toFixed(1)} ${(y + 2).toFixed(1)}`}
                fill="none"
                stroke={WARM_INK}
                strokeWidth={3.8}
                strokeLinecap="round"
              />
            ) : (
              <g>
                <defs>
                  <clipPath id={clipId}>
                    <ellipse cx={ex} cy={y} rx={rx} ry={ry} />
                  </clipPath>
                </defs>
                {/* Sclera */}
                <ellipse
                  cx={ex}
                  cy={y}
                  rx={rx}
                  ry={ry}
                  fill={mindControlled ? "#A7F3D0" : "#FFFDF8"}
                  {...variableInkStyle(3)}
                />
                {/* Clipped iris, pupil, catchlights & Rover upper/lower eyelids */}
                <g clipPath={`url(#${clipId})`}>
                  {mindControlled ? (
                    <g transform={`translate(${ex}, ${y})`}>
                      <circle cx={0} cy={0} r={8.5} fill="none" stroke="#10B981" strokeWidth={2.8} />
                      <circle cx={0} cy={0} r={4} fill="#059669" />
                    </g>
                  ) : (
                    <g>
                      <circle
                        cx={ex + gx * 0.75}
                        cy={y + gy * 0.75}
                        r={8.2 * clamp(pupilScale, 0.55, 1.25)}
                        fill={irisColor}
                        {...variableInkStyle(1.6)}
                      />
                      <circle
                        cx={ex + gx * 0.85}
                        cy={y + gy * 0.85}
                        r={4.4 * clamp(pupilScale, 0.45, 1.25)}
                        fill={WARM_INK}
                      />
                      <circle cx={ex + gx * 0.55 - 2.8} cy={y + gy * 0.55 - 3.2} r={2.6} fill="#FFFFFF" />
                      <circle cx={ex + gx * 0.55 + 2.4} cy={y + gy * 0.55 + 2.2} r={1.3} fill="#FFFFFF" />
                    </g>
                  )}

                  {/* Rover upper & lower eyelids for suspicious squint / heavy expression */}
                  {sq > 0.04 ? (
                    <>
                      <rect
                        x={ex - rx - 2}
                        y={y - ry - 4}
                        width={rx * 2 + 4}
                        height={Math.max(0, topLidY - (y - ry - 4))}
                        fill={BATTLEWORLD_PALETTE.skinBase}
                      />
                      <line
                        x1={ex - rx - 2}
                        y1={topLidY}
                        x2={ex + rx + 2}
                        y2={topLidY}
                        stroke={WARM_INK}
                        strokeWidth={3}
                      />
                      <rect
                        x={ex - rx - 2}
                        y={botLidY}
                        width={rx * 2 + 4}
                        height={Math.max(0, y + ry + 4 - botLidY)}
                        fill={BATTLEWORLD_PALETTE.skinBase}
                      />
                      <line
                        x1={ex - rx - 2}
                        y1={botLidY}
                        x2={ex + rx + 2}
                        y2={botLidY}
                        stroke={WARM_INK}
                        strokeWidth={2.4}
                      />
                    </>
                  ) : null}
                </g>
                {/* Crisp outer eye rim */}
                <ellipse cx={ex} cy={y} rx={rx} ry={ry} fill="none" stroke={WARM_INK} strokeWidth={3} />
              </g>
            )}
          </g>
        );
      })}
      <path d={leftBrow} fill={browColor} stroke={WARM_INK} strokeWidth={2} />
      <path d={rightBrow} fill={browColor} stroke={WARM_INK} strokeWidth={2} />
    </g>
  );
};

export interface BattleworldSurvivorRigProps {
  frame: number;
  pose?: SurvivorPose;
  expression?: BrowExpression;
  facing?: BattleworldFacing;
  gazeX?: number;
  gazeY?: number;
  squint?: number;
  pupilScale?: number;
  headTiltDeg?: number;
  talkOpen?: number;
  sweatDrop?: boolean;
  mindControlled?: boolean;
  blinkSeed?: number;
  showLowerBody?: boolean;
  showShadow?: boolean;
  x?: number;
  y?: number;
  scale?: number;
  rotationDeg?: number;
}

/**
 * Unmasked Rover-style Survivor Hero Rig with animated eyelids, cheek/nose shading,
 * darting eyes, staggered blinks, sweat drops, backpack, and articulated arms/boots.
 */
export const BattleworldSurvivorRig: React.FC<BattleworldSurvivorRigProps> = ({
  frame,
  pose = "waking_confused",
  expression = "worried",
  facing = "right",
  gazeX = 0,
  gazeY = 0,
  squint = 0,
  pupilScale = 1,
  headTiltDeg = 0,
  talkOpen = 0,
  sweatDrop = false,
  mindControlled = false,
  blinkSeed = 19,
  showLowerBody = true,
  showShadow = true,
  x = 0,
  y = 0,
  scale = 1,
  rotationDeg = 0,
}) => {
  const blinking = isBlinking(frame, blinkSeed);
  const breath = Math.sin(frame * 0.08) * 0.015;
  const clampedHeadTilt = clamp(headTiltDeg + Math.sin(frame * 0.05) * 1.4, -7, 7);
  const gx = clamp(gazeX, -5, 5);
  const gy = clamp(gazeY, -4, 4);

  const leftArm = getSurvivorArmSpec("left", pose, frame);
  const rightArm = getSurvivorArmSpec("right", pose, frame);

  const dirSign = facing === "left" ? -1 : 1;
  const mouthCenter = facing === "front" ? 0 : 4 * dirSign;
  const mouthSpec = buildCartoonMouthSpec(expression, {
    cx: mouthCenter,
    cy: -165,
    width: 32,
    talkOpen,
  });

  const leftEyeX = facing === "front" ? -19 : -13 * dirSign;
  const rightEyeX = facing === "front" ? 19 : 21 * dirSign;
  const runStride = pose === "run_banished" ? Math.sin(frame * 0.42) * 16 : 0;
  const sweatY = ((frame * 1.8) % 28);

  return (
    <g
      transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rotationDeg.toFixed(2)}) scale(${scale.toFixed(4)})`}
    >
      {showLowerBody && showShadow ? (
        <ellipse cx={0} cy={222} rx={82} ry={18} fill="rgba(22, 14, 34, 0.30)" />
      ) : null}

      {/* Utility Traveler Backpack */}
      <ShadowEdgeRect x={-56} y={-114} width={112} height={92} rx={18} fill="#78350F" baseWidth={3.8} />
      <rect x={-48} y={-106} width={16} height={22} rx={4} fill="#F59E0B" {...variableInkStyle(2.2)} />
      <rect x={32} y={-106} width={16} height={22} rx={4} fill="#F59E0B" {...variableInkStyle(2.2)} />

      {/* Grounded Sculpted Legs & Boots */}
      {showLowerBody ? (
        <g>
          <g transform={`translate(${runStride.toFixed(1)}, ${(-Math.max(0, runStride) * 0.4).toFixed(1)})`}>
            <ShadowEdgePath d="M -36 16 L -10 18 L -14 166 L -40 166 Z" fill={BATTLEWORLD_PALETTE.pantsSlate} baseWidth={4} />
            <ShadowEdgeRect x={-42} y={156} width={32} height={14} rx={4} fill="#94A3B8" baseWidth={3} />
            <ShadowEdgePath
              d="M -44 170 L -12 170 L -6 212 Q -34 222 -62 210 Q -58 184 -44 170 Z"
              fill={BATTLEWORLD_PALETTE.bootBrown}
              baseWidth={4}
            />
          </g>
          <g transform={`translate(${(-runStride).toFixed(1)}, ${(-Math.max(0, -runStride) * 0.4).toFixed(1)})`}>
            <ShadowEdgePath d="M 10 18 L 36 16 L 40 166 L 14 166 Z" fill={BATTLEWORLD_PALETTE.pantsSlate} baseWidth={4} />
            <ShadowEdgeRect x={10} y={156} width={32} height={14} rx={4} fill="#94A3B8" baseWidth={3} />
            <ShadowEdgePath
              d="M 12 170 L 44 170 Q 58 184 62 210 Q 34 222 6 212 Z"
              fill={BATTLEWORLD_PALETTE.bootBrown}
              baseWidth={4}
            />
          </g>
        </g>
      ) : null}

      {/* Utility Belt */}
      <ShadowEdgeRect x={-42} y={-12} width={84} height={26} rx={7} fill="#451A03" baseWidth={3.6} />
      <ShadowEdgeRect x={-12} y={-10} width={24} height={22} rx={5} fill="#F4BE49" baseWidth={2.8} />

      {/* Breathing Torso, Neck & Detailed Rover Face */}
      <g transform={`translate(0, 4) scale(${(1 + breath).toFixed(4)}) translate(0, -4)`}>
        {/* Tapered Traveler Jacket */}
        <ShadowEdgePath
          d="M -56 -104 Q 0 -118 56 -104 L 40 -8 L -40 -8 Z"
          fill={BATTLEWORLD_PALETTE.jacketTeal}
          baseWidth={4.2}
        />
        {/* Jacket Open Shirt V-Panel & Lapels */}
        <polygon points="-20,-106 20,-106 8,-14 -8,-14" fill={BATTLEWORLD_PALETTE.shirtCream} {...variableInkStyle(2.8)} />
        <path d="M -48 -98 L -28 -16" stroke={BATTLEWORLD_PALETTE.jacketLit} strokeWidth={5} strokeLinecap="round" opacity={0.75} />

        {/* Visible Shaded Neck Bridge + Jacket Collar */}
        <ShadowEdgePath d="M -20 -132 L 20 -132 L 24 -102 L -24 -102 Z" fill={BATTLEWORLD_PALETTE.skinShade} baseWidth={3.4} />
        <ShadowEdgePath d="M -36 -112 Q 0 -98 36 -112 L 28 -96 Q 0 -84 -28 -96 Z" fill={BATTLEWORLD_PALETTE.jacketShade} baseWidth={3.2} />

        {/* Two-Segment Articulated Arms */}
        <ArticulatedJacketArm side="left" shoulderX={-54} shoulderY={-94} spec={leftArm} />
        <ArticulatedJacketArm side="right" shoulderX={54} shoulderY={-94} spec={rightArm} />

        {/* Neck-Pivoted Rover-Detail Head */}
        <g transform={`rotate(${clampedHeadTilt.toFixed(2)}, 0, -118)`}>
          {/* Ears */}
          <ShadowEdgeEllipse cx={-50} cy={-188} rx={10} ry={14} fill={BATTLEWORLD_PALETTE.skinBase} baseWidth={3.2} />
          <ShadowEdgeEllipse cx={50} cy={-188} rx={10} ry={14} fill={BATTLEWORLD_PALETTE.skinBase} baseWidth={3.2} />

          {/* Sculpted Rounded-Jaw Head */}
          <ShadowEdgePath
            d="M -48 -196 C -52 -246 52 -246 48 -196 C 48 -156 26 -136 0 -136 C -26 -136 -48 -156 -48 -196 Z"
            fill={BATTLEWORLD_PALETTE.skinBase}
            baseWidth={4.2}
          />
          {/* Subtle upper forehead & nose highlight */}
          <ellipse cx={-26} cy={-174} rx={11} ry={6.5} fill={BATTLEWORLD_PALETTE.blush} opacity={0.36} />
          <ellipse cx={28} cy={-174} rx={11} ry={6.5} fill={BATTLEWORLD_PALETTE.blush} opacity={0.36} />

          {/* Sculpted Layered Hair + Side Locks */}
          <ShadowEdgePath
            d="M -52 -198 C -56 -256 48 -262 52 -200 C 32 -218 8 -222 -14 -212 C -26 -222 -42 -212 -52 -198 Z"
            fill={BATTLEWORLD_PALETTE.hairDark}
            baseWidth={3.6}
          />
          <path d="M -28 -232 Q 0 -244 26 -228" fill="none" stroke={BATTLEWORLD_PALETTE.hairLit} strokeWidth={5} strokeLinecap="round" />

          {/* Expressive Rover Eyes (eyelids, darts, catchlights, tapered brows) */}
          <RoverExpressiveEyePair
            leftX={leftEyeX}
            rightX={rightEyeX}
            y={-194}
            rx={14.5}
            ry={16}
            gx={gx}
            gy={gy}
            squint={squint}
            pupilScale={pupilScale}
            blink={blinking}
            expression={expression}
            browY={-216}
            browWidth={27}
            browThickness={7.2}
            mindControlled={mindControlled}
          />

          {/* Sculpted Nose Bridge & Shadow */}
          <path
            d={`M ${(2 * dirSign).toFixed(1)} -189 Q ${(9 * dirSign).toFixed(1)} -180 ${(2 * dirSign).toFixed(1)} -176`}
            fill="none"
            stroke={BATTLEWORLD_PALETTE.skinShade}
            strokeWidth={3.4}
            strokeLinecap="round"
          />

          {/* Asymmetric Cartoon Talking/Gasping Mouth */}
          <path
            d={mouthSpec.d}
            fill={mouthSpec.fill}
            stroke={WARM_INK}
            strokeWidth={3.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {mouthSpec.teethPath ? <path d={mouthSpec.teethPath} fill="#FFFFFF" /> : null}
          {mouthSpec.tonguePath ? <path d={mouthSpec.tonguePath} fill="#FB7185" /> : null}

          {/* Animated Cartoon Sweat Drop */}
          {sweatDrop ? (
            <path
              d={`M 36 ${(-214 + sweatY).toFixed(1)} Q 42 ${(-202 + sweatY).toFixed(1)} 36 ${(-196 + sweatY).toFixed(1)} Q 30 ${(-202 + sweatY).toFixed(1)} 36 ${(-214 + sweatY).toFixed(1)} Z`}
              fill="#67E8F9"
              stroke={WARM_INK}
              strokeWidth={2}
              opacity={1 - sweatY / 28}
            />
          ) : null}
        </g>
      </g>
    </g>
  );
};

export interface RoverThorCorpsRigProps {
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  expression?: BrowExpression;
  pose?: "hover_patrol" | "hammer_strike" | "banish_blast";
  blinkSeed?: number;
  flipX?: boolean;
}

/**
 * Full-detail Rover-grade Thor Corps Enforcer Rig with winged helm, glowing storm eyes,
 * furrowed brows, articulated cape/armor, and crackling Mjolnir lightning hammer.
 */
export const RoverThorCorpsRig: React.FC<RoverThorCorpsRigProps> = ({
  frame,
  x = 0,
  y = 0,
  scale = 1,
  expression = "stern",
  pose = "hover_patrol",
  blinkSeed = 37,
  flipX = false,
}) => {
  const hoverY = Math.sin(frame * 0.1 + x * 0.02) * 8;
  const capeSway = Math.sin(frame * 0.14) * 6;
  const blink = isBlinking(frame, blinkSeed);
  const mouthSpec = buildCartoonMouthSpec(expression, { cx: 0, cy: -162, width: 24, talkOpen: pose === "banish_blast" ? 0.5 : 0 });

  const rightArm: ArmSpec =
    pose === "hammer_strike"
      ? { upperDeg: -98, foreDeg: -38, handDeg: -10, palmOpen: false }
      : pose === "banish_blast"
        ? { upperDeg: -22, foreDeg: -12, handDeg: 0, palmOpen: false }
        : { upperDeg: -52, foreDeg: -48, handDeg: -15, palmOpen: false };
  const leftArm: ArmSpec = { upperDeg: 125, foreDeg: -32, handDeg: 10, palmOpen: true };

  return (
    <g
      transform={`translate(${x.toFixed(1)}, ${(y + hoverY).toFixed(1)}) scale(${(flipX ? -scale : scale).toFixed(4)}, ${scale.toFixed(4)})`}
    >
      {/* Billowing Crimson Asgardian Cape */}
      <g transform={`rotate(${capeSway.toFixed(2)} 0 -106)`}>
        <ShadowEdgePath d="M -46 -110 L -84 52 Q 0 68 84 52 L 46 -110 Z" fill={BATTLEWORLD_PALETTE.thorCrimson} baseWidth={4} />
      </g>

      {/* Armored Legs */}
      <ShadowEdgePath d="M -34 12 L -8 12 L -12 146 L -38 146 Z" fill="#1E293B" baseWidth={3.8} />
      <ShadowEdgePath d="M 8 12 L 34 12 L 38 146 L 12 146 Z" fill="#1E293B" baseWidth={3.8} />
      <ShadowEdgePath d="M -42 138 L -10 138 L -6 178 L -52 178 Z" fill={BATTLEWORLD_PALETTE.thorGold} baseWidth={3.8} />
      <ShadowEdgePath d="M 10 138 L 42 138 L 52 178 L 6 178 Z" fill={BATTLEWORLD_PALETTE.thorGold} baseWidth={3.8} />

      {/* Armored Chestplate & Twin Silver Discs */}
      <ShadowEdgePath d="M -58 -108 Q 0 -122 58 -108 L 38 -4 L -38 -4 Z" fill={BATTLEWORLD_PALETTE.thorSteel} baseWidth={4.2} />
      <circle cx={-22} cy={-78} r={11} fill={BATTLEWORLD_PALETTE.thorSteelLit} {...variableInkStyle(2.6)} />
      <circle cx={22} cy={-78} r={11} fill={BATTLEWORLD_PALETTE.thorSteelLit} {...variableInkStyle(2.6)} />
      <circle cx={-22} cy={-26} r={9} fill={BATTLEWORLD_PALETTE.thorSteelLit} {...variableInkStyle(2.4)} />
      <circle cx={22} cy={-26} r={9} fill={BATTLEWORLD_PALETTE.thorSteelLit} {...variableInkStyle(2.4)} />
      <ShadowEdgeRect x={-40} y={-12} width={80} height={22} rx={5} fill={BATTLEWORLD_PALETTE.thorGold} baseWidth={3.4} />

      <ArticulatedJacketArm
        side="left"
        shoulderX={-54}
        shoulderY={-94}
        spec={leftArm}
        sleeveColor="#1E293B"
        sleeveShade="#0F172A"
        cuffColor={BATTLEWORLD_PALETTE.thorGold}
      />
      <ArticulatedJacketArm
        side="right"
        shoulderX={54}
        shoulderY={-94}
        spec={rightArm}
        sleeveColor="#1E293B"
        sleeveShade="#0F172A"
        cuffColor={BATTLEWORLD_PALETTE.thorGold}
      />

      {/* Oversized ~25% Crackle Mjolnir Storm Hammer anchored cleanly clear of helm */}
      <g
        transform={`translate(${pose === "hammer_strike" ? "66, -206" : "104, -152"}) rotate(${pose === "hammer_strike" ? "-22" : "18"}) scale(1.26)`}
      >
        <ShadowEdgeRect x={-5.5} y={-14} width={11} height={64} rx={3} fill="#92400E" baseWidth={2.8} />
        <ShadowEdgeRect x={-28} y={-46} width={56} height={34} rx={6} fill={BATTLEWORLD_PALETTE.thorSteelLit} baseWidth={3.6} />
        <path d="M -20 -37 L 20 -37 M -14 -21 L 14 -21" stroke="#38BDF8" strokeWidth={3.8} strokeLinecap="round" />
        <circle cx={0} cy={-29} r={7.5} fill="#67E8F9" />
      </g>

      {/* Head + Beard + Winged Helmet */}
      <ShadowEdgePath d="M -18 -134 L 18 -134 L 22 -106 L -22 -106 Z" fill={BATTLEWORLD_PALETTE.skinBase} baseWidth={3.2} />
      <ShadowEdgeEllipse cx={0} cy={-182} rx={42} ry={44} fill={BATTLEWORLD_PALETTE.skinBase} baseWidth={4} />
      {/* Blonde Asgardian Beard */}
      <ShadowEdgePath d="M -38 -174 L -26 -138 Q 0 -122 26 -138 L 38 -174 L 22 -166 L 0 -172 L -22 -166 Z" fill="#EAB308" baseWidth={3.2} />

      <RoverExpressiveEyePair
        leftX={-15}
        rightX={15}
        y={-186}
        rx={10.5}
        ry={11}
        irisColor="#38BDF8"
        gx={1.5}
        gy={1}
        blink={blink}
        expression={expression}
        browY={-204}
        browWidth={22}
        browThickness={6}
        browColor="#CA8A04"
      />
      <path d={mouthSpec.d} fill={mouthSpec.fill} stroke={WARM_INK} strokeWidth={2.8} strokeLinecap="round" />

      {/* Winged Battle Helmet */}
      <ShadowEdgePath d="M -44 -198 C -46 -244 46 -244 44 -198 L 36 -188 L 0 -198 L -36 -188 Z" fill={BATTLEWORLD_PALETTE.thorSteelLit} baseWidth={3.8} />
      <ShadowEdgePath d="M -42 -204 L -78 -244 L -56 -202 L -68 -188 L -38 -190 Z" fill="#F8FAFC" baseWidth={3.2} />
      <ShadowEdgePath d="M 42 -204 L 78 -244 L 56 -202 L 68 -188 L 38 -190 Z" fill="#F8FAFC" baseWidth={3.2} />
    </g>
  );
};

/**
 * Wasteland Threats for Beat 6 ("zombies, rogue machines, and alien swarms"):
 * Hunched Articulated Zombie Rig, Angular Titanium Ultron Sentry Rig, and Annihilation Insectoid Swarm Bugs.
 */
export const WastelandZombieRig: React.FC<{
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
}> = ({ frame, x = 0, y = 0, scale = 1 }) => {
  const lurch = Math.sin(frame * 0.14) * 5.5;
  const breath = Math.sin(frame * 0.1) * 0.02;
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${(5 + lurch).toFixed(1)}) scale(${scale.toFixed(4)})`}>
      <ellipse cx={4} cy={176} rx={68} ry={15} fill="rgba(22, 14, 34, 0.34)" />
      {/* Shredded Pants & Uneven Lurching Boots */}
      <ShadowEdgePath d="M -32 10 L -10 10 L -16 144 L -38 144 Z" fill="#334155" baseWidth={3.6} />
      <ShadowEdgePath d="M 8 10 L 30 10 L 38 144 L 16 144 Z" fill="#475569" baseWidth={3.6} />
      <ShadowEdgePath d="M -42 142 L -12 142 L -8 172 Q -28 178 -46 170 Z" fill="#1E293B" baseWidth={3.2} />
      <ShadowEdgePath d="M 14 142 L 42 142 L 52 172 Q 32 178 12 170 Z" fill="#1E293B" baseWidth={3.2} />

      {/* Back Reaching Left Claw Arm */}
      <ArticulatedJacketArm
        side="left"
        shoulderX={-38}
        shoulderY={-88}
        spec={{ upperDeg: 18, foreDeg: 18, handDeg: -8, palmOpen: true }}
        sleeveColor="#581C87"
        sleeveShade="#3B0764"
        handColor={BATTLEWORLD_PALETTE.zombieSkin}
        cuffColor={BATTLEWORLD_PALETTE.zombieSkinShade}
      />

      {/* Hunched Tapered Torso with Tattered Jacket Hem */}
      <g transform={`scale(1, ${(1 + breath).toFixed(4)})`}>
        <ShadowEdgePath
          d="M -48 -100 Q 0 -114 48 -98 L 36 10 L 22 24 L 8 10 L -4 26 L -18 12 L -36 18 Z"
          fill="#7E22CE"
          baseWidth={4.2}
        />
        {/* Jacket Lapel Highlight & Torn Rib Reveal */}
        <path d="M -34 -96 L -10 -24 L -32 -2 Z" fill="#9333EA" opacity={0.75} />
        <polygon points="-14,-68 12,-64 8,-36 -10,-40" fill="#450A0A" stroke={WARM_INK} strokeWidth={2.2} />
        <path d="M -10 -60 L 8 -58 M -8 -50 L 6 -48" stroke="#CBD5E1" strokeWidth={3} strokeLinecap="round" />
      </g>

      {/* Forward Extended Bent-Elbow Clawing Right Arm */}
      <ArticulatedJacketArm
        side="right"
        shoulderX={40}
        shoulderY={-88}
        spec={{ upperDeg: -10, foreDeg: -22, handDeg: 14, palmOpen: true }}
        sleeveColor="#6B21A8"
        sleeveShade="#4C1D95"
        handColor={BATTLEWORLD_PALETTE.zombieSkin}
        cuffColor={BATTLEWORLD_PALETTE.zombieSkinShade}
      />

      {/* Shaded Neck Bridge */}
      <ShadowEdgePath d="M -15 -114 L 17 -112 L 20 -92 L -16 -94 Z" fill={BATTLEWORLD_PALETTE.zombieSkinShade} baseWidth={3.2} />

      {/* Sculpted Tilted Cranium + Hollow Eye Sockets + Fangs */}
      <g transform="translate(6, -138) rotate(8)">
        <ShadowEdgePath d="M -34 -18 Q -38 -48 0 -48 Q 38 -48 36 -16 Q 34 22 0 26 Q -32 22 -34 -18 Z" fill={BATTLEWORLD_PALETTE.zombieSkin} baseWidth={4} />
        <path d="M -22 -44 Q 0 -38 22 -44" fill="none" stroke={BATTLEWORLD_PALETTE.zombieSkinShade} strokeWidth={4} strokeLinecap="round" />
        <circle cx={-12} cy={-8} r={11.5} fill="#365314" opacity={0.55} />
        <circle cx={14} cy={-10} r={12.5} fill="#365314" opacity={0.55} />
        <circle cx={-12} cy={-8} r={8.5} fill="#FEF08A" {...variableInkStyle(2.4)} />
        <circle cx={-10} cy={-8} r={3.5} fill="#DC2626" />
        <circle cx={14} cy={-10} r={10} fill="#FEF08A" {...variableInkStyle(2.4)} />
        <circle cx={16} cy={-10} r={4.2} fill="#DC2626" />
        <ShadowEdgePath d="M -18 8 L 22 6 L 16 22 L -12 22 Z" fill="#450A0A" baseWidth={2.6} />
        <path d="M -11 8 L -7 18 L -3 8 M 5 7 L 9 18 L 13 7" fill="#FEF3C7" stroke={WARM_INK} strokeWidth={1.6} />
      </g>
    </g>
  );
};

export const UltronSentryRig: React.FC<{
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
}> = ({ frame, x = 0, y = 0, scale = 1 }) => {
  const hover = Math.sin(frame * 0.16 + 1.2) * 10;
  const glow = 0.75 + 0.25 * Math.sin(frame * 0.28);
  return (
    <g transform={`translate(${x.toFixed(1)}, ${(y + hover).toFixed(1)}) scale(${scale.toFixed(4)})`}>
      <circle cx={0} cy={-62} r={96} fill={`rgba(239, 68, 68, ${(0.24 * glow).toFixed(2)})`} />

      {/* Angular Titanium Chest Armor + Notched Shoulder Pauldrons */}
      <ShadowEdgePath
        d="M -56 -104 L 0 -116 L 56 -104 L 34 -14 L 0 -4 L -34 -14 Z"
        fill={BATTLEWORLD_PALETTE.ultronMetal}
        baseWidth={4.2}
      />
      <polygon points="-44,-98 0,-108 0,-28 -26,-22" fill={BATTLEWORLD_PALETTE.ultronLit} opacity={0.55} />
      {/* Shoulder Armor Plates */}
      <ShadowEdgePath d="M -62 -106 L -34 -112 L -36 -82 L -60 -78 Z" fill="#64748B" baseWidth={3.4} />
      <ShadowEdgePath d="M 62 -106 L 34 -112 L 36 -82 L 60 -78 Z" fill="#64748B" baseWidth={3.4} />

      {/* Hexagonal Crimson-Gold Chest Arc Reactor */}
      <polygon points="0,-78 16,-68 16,-48 0,-38 -16,-48 -16,-68" fill="#EF4444" stroke={WARM_INK} strokeWidth={3.2} />
      <polygon points="0,-68 8,-62 8,-52 0,-46 -8,-52 -8,-62" fill="#FEF08A" />

      <ArticulatedJacketArm
        side="left"
        shoulderX={-50}
        shoulderY={-88}
        spec={{ upperDeg: 138, foreDeg: -26, handDeg: 12, palmOpen: true }}
        sleeveColor={BATTLEWORLD_PALETTE.ultronLit}
        sleeveShade="#64748B"
        handColor={BATTLEWORLD_PALETTE.ultronLit}
        cuffColor="#EF4444"
      />
      <ArticulatedJacketArm
        side="right"
        shoulderX={50}
        shoulderY={-88}
        spec={{ upperDeg: 42, foreDeg: 26, handDeg: -12, palmOpen: true }}
        sleeveColor={BATTLEWORLD_PALETTE.ultronLit}
        sleeveShade="#64748B"
        handColor={BATTLEWORLD_PALETTE.ultronLit}
        cuffColor="#EF4444"
      />

      {/* Razor-Angular Titanium Ultron Faceplate & Swept Metal Fins (Zero Cute Cat Ears!) */}
      <ShadowEdgePath d="M -14 -124 L 14 -124 L 18 -106 L -18 -106 Z" fill="#475569" baseWidth={3} />
      <ShadowEdgePath
        d="M -38 -154 L -50 -142 L -46 -122 L -32 -128 L -22 -102 L 0 -98 L 22 -102 L 32 -128 L 46 -122 L 50 -142 L 38 -154 L 22 -174 L 0 -178 L -22 -174 Z"
        fill={BATTLEWORLD_PALETTE.ultronLit}
        baseWidth={3.8}
      />
      {/* Heavy Overhanging Armor Brow Shadow */}
      <polygon points="-32,-154 0,-144 32,-154 26,-132 0,-138 -26,-132" fill="#1E293B" />
      {/* Slanted Glowing Crimson Eye Slits */}
      <polygon points="-28,-144 -6,-136 -10,-128 -28,-134" fill="#EF4444" />
      <polygon points="28,-144 6,-136 10,-128 28,-134" fill="#EF4444" />
      <polygon points="-22,-140 -10,-136 -12,-132 -22,-135" fill="#FEF08A" />
      <polygon points="22,-140 10,-136 12,-132 22,-135" fill="#FEF08A" />
      {/* Iconic Open Ultron Furnace Grill Mouth & Side Cheek Vents */}
      <polygon points="-16,-122 0,-130 16,-122 12,-106 -12,-106" fill="#B91C1C" stroke={WARM_INK} strokeWidth={2.4} />
      <path d="M -9 -122 L -9 -108 M 0 -126 L 0 -108 M 9 -122 L 9 -108" stroke="#FCA5A5" strokeWidth={2.6} />
    </g>
  );
};

export const AlienSwarmBugProp: React.FC<{
  frame: number;
  x: number;
  y: number;
  scale?: number;
}> = ({ frame, x, y, scale = 1 }) => {
  const wingFlap = Math.sin(frame * 0.9 + x) * 22;
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      {/* Jagged Ribbed Translucent Predator Wings */}
      <g transform={`rotate(${(-18 + wingFlap).toFixed(1)})`}>
        <path
          d="M -6 -6 L -42 -26 L -34 -6 L -46 6 L -12 2 Z"
          fill="rgba(244, 63, 94, 0.72)"
          stroke={WARM_INK}
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
      </g>
      <g transform={`rotate(${(18 - wingFlap).toFixed(1)})`}>
        <path
          d="M 6 -6 L 42 -26 L 34 -6 L 46 6 L 12 2 Z"
          fill="rgba(244, 63, 94, 0.72)"
          stroke={WARM_INK}
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
      </g>
      {/* Segmented Chitinous Obsidian Thorax & Spiked Abdomen */}
      <ShadowEdgePath d="M -8 10 L 8 10 L 0 28 Z" fill="#1E1B4B" baseWidth={2.5} />
      <ShadowEdgePath d="M -16 -10 Q 0 -22 16 -10 L 12 12 Q 0 18 -12 12 Z" fill="#4C1D95" baseWidth={3} />
      <path d="M -11 -2 L 11 -2 M -9 5 L 9 5" stroke="#1E1B4B" strokeWidth={2.2} />
      {/* Razor Amber Mandibles + 3 Compound Predator Eyes */}
      <path d="M -9 -14 L -16 -24 L -6 -16 M 9 -14 L 16 -24 L 6 -16" fill="#FACC15" stroke={WARM_INK} strokeWidth={2} />
      <circle cx={-6} cy={-9} r={3.6} fill="#FDE047" />
      <circle cx={0} cy={-12} r={3.2} fill="#EF4444" />
      <circle cx={6} cy={-9} r={3.6} fill="#FDE047" />
    </g>
  );
};
