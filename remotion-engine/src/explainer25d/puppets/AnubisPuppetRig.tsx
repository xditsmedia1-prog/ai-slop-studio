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
  getShadowOffsetProps,
  isBlinking,
  lerp,
  variableInkStyle,
} from "./puppetCraft";

export const ANUBIS_PALETTE = {
  furBase: "#2E333C",
  furLit: "#404754",
  furShade: "#1F232B",
  earInner: "#E0AC54",
  earInnerShade: "#C58D35",
  sclera: "#FFF7E6",
  iris: "#F4BE49",
  irisGlow: "#FDE68A",
  turquoise: "#29989E",
  turquoiseShade: "#1B6B70",
  gold: "#F4BE49",
  goldLit: "#FDE073",
  goldShade: "#C68B22",
  linen: "#F6F1E6",
  linenShade: "#DCD3C0",
  heartCrimson: "#D93848",
  heartDark: "#8B1D2C",
  heartHighlight: "#FF8A95",
  featherWhite: "#FFFDF7",
  featherGlow: "#FEF08A",
  ink: WARM_INK,
} as const;

export type AnubisPose =
  | "open_palm"
  | "hold_ankh"
  | "hold_scales"
  | "wrap_linen"
  | "toss_heart"
  | "crossed"
  | "lead_staff";

export type AnubisFacing = "right" | "left" | "front";

export interface HeavyHeartPropProps {
  x?: number;
  y?: number;
  scale?: number;
  rotation?: number;
  pulse?: number;
}

/**
 * Stylized Egyptian heart vessel / heavy crimson heart prop.
 */
export const HeavyHeartProp: React.FC<HeavyHeartPropProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  rotation = 0,
  pulse = 1,
}) => {
  const uid = useId().replace(/:/g, "");
  return (
    <g
      transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rotation.toFixed(1)}) scale(${(scale * pulse).toFixed(4)})`}
    >
      <defs>
        <radialGradient id={`heartGrad-${uid}`} cx="35%" cy="32%" r="68%">
          <stop offset="0%" stopColor={ANUBIS_PALETTE.heartHighlight} />
          <stop offset="45%" stopColor={ANUBIS_PALETTE.heartCrimson} />
          <stop offset="100%" stopColor={ANUBIS_PALETTE.heartDark} />
        </radialGradient>
      </defs>
      {/* Subtle crimson aura */}
      <ellipse cx={0} cy={4} rx={34} ry={38} fill="rgba(217, 56, 72, 0.24)" />
      {/* Canopic heart vessel body */}
      <ShadowEdgePath
        d="M -22 -14 C -30 -28 -6 -34 0 -18 C 6 -34 30 -28 22 -14 C 31 4 16 28 0 36 C -16 28 -31 4 -22 -14 Z"
        fill={`url(#heartGrad-${uid})`}
        baseWidth={3.8}
        shadowFactor={1.95}
      />
      {/* Stylized aortic collar & side lugs */}
      <ShadowEdgeRect x={-11} y={-28} width={22} height={10} rx={4} fill={ANUBIS_PALETTE.gold} baseWidth={3.2} />
      <path
        d="M -13 -6 C -16 4 -10 14 -3 20"
        fill="none"
        stroke={ANUBIS_PALETTE.heartHighlight}
        strokeWidth={3.4}
        strokeLinecap="round"
        opacity={0.75}
      />
      <circle cx={-10} cy={-9} r={3.5} fill="#FFF7E6" opacity={0.85} />
    </g>
  );
};

export interface GlowingAnkhPropProps {
  x?: number;
  y?: number;
  scale?: number;
  rotation?: number;
  frame?: number;
}

/**
 * Radiant golden Egyptian Ankh prop with turquoise center jewel.
 */
export const GlowingAnkhProp: React.FC<GlowingAnkhPropProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  rotation = 0,
  frame = 0,
}) => {
  const glowPulse = 0.72 + 0.28 * Math.sin(frame * 0.12);
  return (
    <g
      transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rotation.toFixed(1)}) scale(${scale.toFixed(4)})`}
    >
      <circle cx={0} cy={-16} r={54} fill={`rgba(244, 190, 73, ${(0.28 * glowPulse).toFixed(3)})`} />
      {/* Crossbar & lower shaft */}
      <ShadowEdgePath
        d="M -32 -6 L 32 -6 L 29 6 L 7 6 L 10 56 L -10 56 L -7 6 L -29 6 Z"
        fill={ANUBIS_PALETTE.gold}
        baseWidth={4}
      />
      {/* Upper loop */}
      <ShadowEdgePath
        d="M 0 -58 C 20 -58 26 -38 14 -20 L 6 -6 L -6 -6 L -14 -20 C -26 -38 -20 -58 0 -58 Z"
        fill={ANUBIS_PALETTE.gold}
        baseWidth={4}
      />
      {/* Hollow inner teardrop */}
      <path
        d="M 0 -46 C 10 -46 13 -34 6 -22 L 0 -13 L -6 -22 C -13 -34 -10 -46 0 -46 Z"
        fill={ANUBIS_PALETTE.turquoise}
        {...variableInkStyle(3.2)}
      />
      {/* Specular highlights */}
      <path
        d="M -25 -2 L 24 -2"
        fill="none"
        stroke={ANUBIS_PALETTE.goldLit}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <circle cx={0} cy={0} r={5.5} fill={ANUBIS_PALETTE.turquoise} {...variableInkStyle(2.4)} />
    </g>
  );
};

export interface GoldenScalesPropProps {
  x?: number;
  y?: number;
  scale?: number;
  tiltDeg?: number;
  frame?: number;
  showColumn?: boolean;
  heartScale?: number;
  featherScale?: number;
}

/**
 * Ornate Ma'at Balance Scales with animatable beam tilt (`tiltDeg`),
 * plumb gravity-aligned hanging pans, glowing crimson heart (left),
 * and radiant white feather of truth (right).
 */
export const GoldenScalesProp: React.FC<GoldenScalesPropProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  tiltDeg = 0,
  frame = 0,
  showColumn = true,
  heartScale = 0.78,
  featherScale = 1,
}) => {
  const beamRadius = 112;
  const cordLen = 104;
  const glow = 0.75 + 0.25 * Math.sin(frame * 0.1);
  const featherBob = Math.sin(frame * 0.08) * 3;
  const heartPulse = 1 + Math.sin(frame * 0.14) * 0.04;

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(4)})`}>
      {/* Optional upright pedestal column */}
      {showColumn ? (
        <g>
          <ShadowEdgeRect x={-8} y={-8} width={16} height={198} rx={6} fill={ANUBIS_PALETTE.gold} baseWidth={4} />
          <ShadowEdgePath
            d="M -44 196 L 44 196 L 34 176 L -34 176 Z"
            fill={ANUBIS_PALETTE.goldShade}
            baseWidth={4}
          />
          <ShadowEdgeRect x={-24} y={168} width={48} height={12} rx={5} fill={ANUBIS_PALETTE.turquoise} baseWidth={3.5} />
        </g>
      ) : null}

      {/* Top hanging ring / lotus finial */}
      <ShadowEdgeEllipse cx={0} cy={-16} rx={12} ry={14} fill={ANUBIS_PALETTE.gold} baseWidth={3.8} />
      <circle cx={0} cy={-16} r={5} fill={ANUBIS_PALETTE.turquoise} {...variableInkStyle(2.2)} />

      {/* Rotating balance beam */}
      <g transform={`rotate(${tiltDeg.toFixed(2)})`}>
        <ShadowEdgePath
          d={`M ${-beamRadius - 10} 0 Q ${-beamRadius * 0.5} -12 0 -6 Q ${beamRadius * 0.5} -12 ${beamRadius + 10} 0 L ${beamRadius} 10 Q 0 2 -${beamRadius} 10 Z`}
          fill={ANUBIS_PALETTE.gold}
          baseWidth={4}
        />
        <circle cx={0} cy={2} r={8.5} fill={ANUBIS_PALETTE.turquoise} {...variableInkStyle(3)} />
        <circle cx={-beamRadius} cy={4} r={6} fill={ANUBIS_PALETTE.goldLit} {...variableInkStyle(2.8)} />
        <circle cx={beamRadius} cy={4} r={6} fill={ANUBIS_PALETTE.goldLit} {...variableInkStyle(2.8)} />

        {/* Left Pan (Heart) — counter-rotated so cords & pan always hang straight down */}
        <g transform={`translate(${-beamRadius}, 4) rotate(${(-tiltDeg).toFixed(2)})`}>
          <line x1={0} y1={0} x2={-32} y2={cordLen} stroke={ANUBIS_PALETTE.ink} strokeWidth={3.5} />
          <line x1={0} y1={0} x2={32} y2={cordLen} stroke={ANUBIS_PALETTE.ink} strokeWidth={3.5} />
          <line x1={0} y1={0} x2={0} y2={cordLen - 2} stroke={ANUBIS_PALETTE.goldShade} strokeWidth={2.5} />
          <g transform={`translate(0, ${cordLen})`}>
            <HeavyHeartProp x={0} y={-22} scale={heartScale} pulse={heartPulse} />
            <ShadowEdgePath
              d="M -42 0 Q 0 24 42 0 L 34 10 Q 0 30 -34 10 Z"
              fill={ANUBIS_PALETTE.gold}
              baseWidth={3.8}
            />
          </g>
        </g>

        {/* Right Pan (Radiant White Ostrich Feather of Ma'at) */}
        <g transform={`translate(${beamRadius}, 4) rotate(${(-tiltDeg).toFixed(2)})`}>
          <line x1={0} y1={0} x2={-32} y2={cordLen} stroke={ANUBIS_PALETTE.ink} strokeWidth={3.5} />
          <line x1={0} y1={0} x2={32} y2={cordLen} stroke={ANUBIS_PALETTE.ink} strokeWidth={3.5} />
          <line x1={0} y1={0} x2={0} y2={cordLen - 2} stroke={ANUBIS_PALETTE.goldShade} strokeWidth={2.5} />
          <g transform={`translate(0, ${cordLen})`}>
            {/* Radiant halo around feather */}
            <ellipse
              cx={0}
              cy={-28 + featherBob}
              rx={32}
              ry={44}
              fill={`rgba(254, 240, 138, ${(0.34 * glow).toFixed(3)})`}
            />
            <g transform={`translate(0, ${(-14 + featherBob).toFixed(1)}) scale(${featherScale.toFixed(3)})`}>
              <ShadowEdgePath
                d="M -4 14 C -10 -12 -18 -40 4 -66 C 18 -64 22 -44 10 -24 C 18 -26 22 -14 8 -2 L 4 14 Z"
                fill={ANUBIS_PALETTE.featherWhite}
                baseWidth={3.5}
              />
              <path
                d="M 1 18 Q -2 -20 6 -58"
                fill="none"
                stroke={ANUBIS_PALETTE.gold}
                strokeWidth={2.8}
                strokeLinecap="round"
              />
            </g>
            <ShadowEdgePath
              d="M -42 0 Q 0 24 42 0 L 34 10 Q 0 30 -34 10 Z"
              fill={ANUBIS_PALETTE.gold}
              baseWidth={3.8}
            />
          </g>
        </g>
      </g>
    </g>
  );
};

interface ArmJointSpec {
  elbowX: number;
  elbowY: number;
  handX: number;
  handY: number;
  handAngle: number;
  palmOpen?: boolean;
}

const getArmSpec = (
  side: "left" | "right",
  pose: AnubisPose,
  frame: number
): ArmJointSpec => {
  const sway = Math.sin(frame * 0.065) * 4;
  const wrapOsc = Math.sin(frame * 0.14) * 14;

  if (side === "left") {
    switch (pose) {
      case "hold_scales":
        return { elbowX: -52, elbowY: 54, handX: -94, handY: 24 + sway * 0.6, handAngle: -28, palmOpen: true };
      case "open_palm":
        return { elbowX: -54, elbowY: 52, handX: -98, handY: 14 + sway, handAngle: -32, palmOpen: true };
      case "hold_ankh":
        return { elbowX: -48, elbowY: 58, handX: -84, handY: 28 + sway * 0.5, handAngle: -24, palmOpen: true };
      case "wrap_linen":
        return { elbowX: 28, elbowY: 66, handX: 78 + wrapOsc * 0.6, handY: 96 + Math.abs(wrapOsc) * 0.3, handAngle: 24, palmOpen: false };
      case "toss_heart":
        return { elbowX: -56, elbowY: 42, handX: -88, handY: 84, handAngle: -110, palmOpen: true };
      case "crossed":
        return { elbowX: -32, elbowY: 68, handX: 98, handY: 44, handAngle: 12, palmOpen: false };
      case "lead_staff":
        return { elbowX: -52, elbowY: 56, handX: -92, handY: 34 + sway * 0.8, handAngle: -34, palmOpen: true };
    }
  }

  // Right arm (local to right shoulder socket (+72, -104))
  switch (pose) {
    case "hold_scales":
      return { elbowX: 48, elbowY: 12, handX: 98, handY: -52 + sway * 0.4, handAngle: 8, palmOpen: false };
    case "open_palm":
      return { elbowX: 34, elbowY: 62, handX: 22, handY: 108, handAngle: 75, palmOpen: false };
    case "hold_ankh":
      return { elbowX: 44, elbowY: 48, handX: 72, handY: -6 + sway * 0.5, handAngle: 8, palmOpen: false };
    case "wrap_linen":
      return { elbowX: 42, elbowY: 58, handX: 96 - wrapOsc * 0.5, handY: 86 + wrapOsc * 0.25, handAngle: 30, palmOpen: false };
    case "toss_heart":
      return { elbowX: 54, elbowY: -12, handX: 78, handY: -68, handAngle: -38, palmOpen: true };
    case "crossed":
      return { elbowX: 32, elbowY: 68, handX: -96, handY: 48, handAngle: -12, palmOpen: false };
    case "lead_staff":
      return { elbowX: 42, elbowY: 48, handX: 64, handY: 16, handAngle: 10, palmOpen: false };
  }
};

const ArticulatedArm: React.FC<{
  side: "left" | "right";
  shoulderX: number;
  shoulderY: number;
  spec: ArmJointSpec;
}> = ({ side, shoulderX, shoulderY, spec }) => {
  const { elbowX, elbowY, handX, handY, handAngle, palmOpen } = spec;
  const dir = side === "left" ? -1 : 1;

  // Compute orthogonal thickness vectors so upper arm + forearm stay seamlessly connected
  const lenUpper = Math.max(1, Math.hypot(elbowX, elbowY));
  const ux = -elbowY / lenUpper;
  const uy = elbowX / lenUpper;
  const rShoulder = 17;
  const rElbow = 14;

  const upperPath = [
    `M ${(ux * rShoulder).toFixed(1)} ${(uy * rShoulder).toFixed(1)}`,
    `L ${(elbowX + ux * rElbow).toFixed(1)} ${(elbowY + uy * rElbow).toFixed(1)}`,
    `A ${rElbow} ${rElbow} 0 0 1 ${(elbowX - ux * rElbow).toFixed(1)} ${(elbowY - uy * rElbow).toFixed(1)}`,
    `L ${(-ux * rShoulder).toFixed(1)} ${(-uy * rShoulder).toFixed(1)}`,
    `A ${rShoulder} ${rShoulder} 0 0 1 ${(ux * rShoulder).toFixed(1)} ${(uy * rShoulder).toFixed(1)}`,
    "Z",
  ].join(" ");

  const dxFore = handX - elbowX;
  const dyFore = handY - elbowY;
  const lenFore = Math.max(1, Math.hypot(dxFore, dyFore));
  const fx = -dyFore / lenFore;
  const fy = dxFore / lenFore;
  const rWrist = 11.5;

  const forePath = [
    `M ${(elbowX + fx * rElbow).toFixed(1)} ${(elbowY + fy * rElbow).toFixed(1)}`,
    `L ${(handX + fx * rWrist).toFixed(1)} ${(handY + fy * rWrist).toFixed(1)}`,
    `L ${(handX - fx * rWrist).toFixed(1)} ${(handY - fy * rWrist).toFixed(1)}`,
    `L ${(elbowX - fx * rElbow).toFixed(1)} ${(elbowY - fy * rElbow).toFixed(1)}`,
    "Z",
  ].join(" ");

  const bandT = 0.56;
  const bandX = elbowX * bandT;
  const bandY = elbowY * bandT;
  const bandDeg = (Math.atan2(elbowY, elbowX) * 180) / Math.PI;

  const cuffT = 0.78;
  const cuffX = lerp(elbowX, handX, cuffT);
  const cuffY = lerp(elbowY, handY, cuffT);
  const cuffDeg = (Math.atan2(dyFore, dxFore) * 180) / Math.PI;
  const shadow = getShadowOffsetProps(4.2, 1.95);

  return (
    <g
      transform={`translate(${shoulderX}, ${shoulderY})`}
      style={{ transformOrigin: `${shoulderX}px ${shoulderY}px` }}
    >
      {/* Unified bottom-right shadow ink underlay (zero internal elbow seam) */}
      <g transform={`translate(${shadow.dx}, ${shadow.dy})`}>
        <circle cx={0} cy={0} r={rShoulder} fill={WARM_INK} stroke={WARM_INK} strokeWidth={shadow.strokeWidth} />
        <path d={upperPath} fill={WARM_INK} stroke={WARM_INK} strokeWidth={shadow.strokeWidth} strokeLinejoin="round" />
        <path d={forePath} fill={WARM_INK} stroke={WARM_INK} strokeWidth={shadow.strokeWidth} strokeLinejoin="round" />
        <circle cx={elbowX} cy={elbowY} r={rElbow} fill={WARM_INK} stroke={WARM_INK} strokeWidth={shadow.strokeWidth} />
      </g>

      {/* Unified base ink outline */}
      <circle cx={0} cy={0} r={rShoulder} fill={WARM_INK} stroke={WARM_INK} strokeWidth={4.2} />
      <path d={upperPath} fill={WARM_INK} stroke={WARM_INK} strokeWidth={4.2} strokeLinejoin="round" />
      <path d={forePath} fill={WARM_INK} stroke={WARM_INK} strokeWidth={4.2} strokeLinejoin="round" />
      <circle cx={elbowX} cy={elbowY} r={rElbow} fill={WARM_INK} stroke={WARM_INK} strokeWidth={4.2} />

      {/* Seamless charcoal fur fills over unified ink */}
      <circle cx={0} cy={0} r={rShoulder} fill={ANUBIS_PALETTE.furBase} />
      <path d={upperPath} fill={ANUBIS_PALETTE.furBase} />
      <path d={forePath} fill={ANUBIS_PALETTE.furBase} />
      <circle cx={elbowX} cy={elbowY} r={rElbow} fill={ANUBIS_PALETTE.furBase} />

      {/* Subtle lit highlight edge along upper arm & forearm */}
      <path
        d={`M ${(ux * (rShoulder - 5)).toFixed(1)} ${(uy * (rShoulder - 5)).toFixed(1)} L ${(elbowX + ux * (rElbow - 4)).toFixed(1)} ${(elbowY + uy * (rElbow - 4)).toFixed(1)}`}
        stroke={ANUBIS_PALETTE.furLit}
        strokeWidth={4}
        strokeLinecap="round"
        opacity={0.75}
      />

      {/* Gold & turquoise upper armband */}
      <g transform={`translate(${bandX.toFixed(1)}, ${bandY.toFixed(1)}) rotate(${bandDeg.toFixed(1)})`}>
        <ShadowEdgeRect x={-8} y={-16} width={16} height={32} rx={4} fill={ANUBIS_PALETTE.gold} baseWidth={3.2} />
        <rect x={-3} y={-15} width={6} height={30} fill={ANUBIS_PALETTE.turquoise} />
      </g>

      {/* Wrist cuff */}
      <g transform={`translate(${cuffX.toFixed(1)}, ${cuffY.toFixed(1)}) rotate(${cuffDeg.toFixed(1)})`}>
        <ShadowEdgeRect x={-7} y={-13} width={14} height={26} rx={3} fill={ANUBIS_PALETTE.gold} baseWidth={3.2} />
        <rect x={-2.5} y={-12} width={5} height={24} fill={ANUBIS_PALETTE.turquoise} />
      </g>

      {/* Stylized cartoon hand overlapping wrist cleanly */}
      <g transform={`translate(${handX.toFixed(1)}, ${handY.toFixed(1)}) rotate(${handAngle.toFixed(1)})`}>
        {palmOpen ? (
          <ShadowEdgePath
            d={`M ${-11 * dir} -7 Q ${-4 * dir} -17 ${6 * dir} -14 Q ${12 * dir} -11 ${8 * dir} -5 L ${19 * dir} -6 Q ${24 * dir} -1 ${17 * dir} 3 L ${18 * dir} 8 Q ${8 * dir} 14 ${-10 * dir} 9 Z`}
            fill={ANUBIS_PALETTE.furLit}
            baseWidth={3.6}
          />
        ) : (
          <g>
            <ShadowEdgeEllipse cx={0} cy={0} rx={12.5} ry={10.5} fill={ANUBIS_PALETTE.furLit} baseWidth={3.6} />
            <path d="M -5 -4 L 6 -4 M -5 2 L 6 2" stroke={WARM_INK} strokeWidth={2.2} strokeLinecap="round" opacity={0.55} />
          </g>
        )}
      </g>
    </g>
  );
};

export interface AnubisPuppetRigProps {
  frame: number;
  pose?: AnubisPose;
  expression?: BrowExpression;
  facing?: AnubisFacing;
  gazeX?: number;
  gazeY?: number;
  headTiltDeg?: number;
  talkOpen?: number;
  blinkSeed?: number;
  scalesTiltDeg?: number;
  showLowerBody?: boolean;
  showShadow?: boolean;
  walkPhase?: number;
  x?: number;
  y?: number;
  scale?: number;
  flipX?: boolean;
}

/**
 * Hero Articulated Flat-Vector Anubis Puppet Rig.
 * Features independent joint pivots (tail, breathing torso, shoulder-pivoted arms, neck-pivoted head),
 * 3/4 resting asymmetry (front-facing option for "crossed" closer), variable-weight warm ink,
 * tapered wedge brows, golden-amber blinking eyes, and built-in Egyptian props.
 */
export const AnubisPuppetRig: React.FC<AnubisPuppetRigProps> = ({
  frame,
  pose = "open_palm",
  expression = "confident",
  facing,
  gazeX = 0,
  gazeY = 0,
  headTiltDeg = 0,
  talkOpen = 0,
  blinkSeed = 7,
  scalesTiltDeg = -6,
  showLowerBody = true,
  showShadow = true,
  walkPhase = 0,
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
}) => {
  const resolvedFacing: AnubisFacing = facing ?? (pose === "crossed" ? "front" : "right");
  const blinking = isBlinking(frame, blinkSeed);

  // Subtle 1.5% breathing on torso while feet remain firmly planted
  const breath = Math.sin(frame * 0.068) * 0.015;
  const tailWagDeg = Math.sin(frame * 0.088) * 7.5;
  const earTwitchDeg = Math.sin(frame * 0.052 + 1.1) * 1.8;
  const clampedHeadTilt = clamp(headTiltDeg + Math.sin(frame * 0.045) * 1.4, -6, 6);

  const leftArmSpec = getArmSpec("left", pose, frame);
  const rightArmSpec = getArmSpec("right", pose, frame);

  const strideLeft = Math.sin(walkPhase) * 18;
  const strideRight = -Math.sin(walkPhase) * 18;
  const footLiftLeft = Math.max(0, Math.cos(walkPhase)) * 8;
  const footLiftRight = Math.max(0, -Math.cos(walkPhase)) * 8;

  // Eye gaze clamped inside iris
  const gx = clamp(gazeX, -5, 5);
  const gy = clamp(gazeY, -4, 4);

  const dirSign = resolvedFacing === "left" ? -1 : 1;

  return (
    <g
      transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${(flipX ? -scale : scale).toFixed(4)}, ${scale.toFixed(4)})`}
    >
      {/* Grounded elliptical shadow */}
      {showLowerBody && showShadow ? (
        <ellipse cx={0} cy={238} rx={98} ry={22} fill="rgba(36, 23, 38, 0.34)" />
      ) : null}

      {/* 1. TAIL GROUP (only visible with lower body; hidden in waist-up parapet framing) */}
      {showLowerBody ? (
        <g
          transform={`rotate(${tailWagDeg.toFixed(2)}, -16, 18)`}
          style={{ transformOrigin: "-16px 18px" }}
        >
          <ShadowEdgePath
            d="M -14 14 Q -86 38 -126 112 Q -104 128 -78 106 Q -44 64 -10 28 Z"
            fill={ANUBIS_PALETTE.furBase}
            baseWidth={4.2}
          />
          <path
            d="M -22 20 Q -76 42 -114 102"
            fill="none"
            stroke={ANUBIS_PALETTE.furLit}
            strokeWidth={5}
            strokeLinecap="round"
          />
        </g>
      ) : null}

      {/* 2. PLANTED LEGS & CRISP OFF-WHITE LINEN KILT (stays planted during torso breath) */}
      {showLowerBody ? (
        <g>
          {/* Left Leg */}
          <g transform={`translate(${strideLeft.toFixed(1)}, ${(-footLiftLeft).toFixed(1)})`}>
            <ShadowEdgePath
              d="M -42 74 L -14 78 L -18 214 L -48 214 Z"
              fill={ANUBIS_PALETTE.furBase}
              baseWidth={4.4}
            />
            <path d="M -39 84 L -43 206" stroke={ANUBIS_PALETTE.furLit} strokeWidth={5} strokeLinecap="round" />
            <ShadowEdgeRect x={-50} y={194} width={34} height={15} rx={4} fill={ANUBIS_PALETTE.gold} baseWidth={3.2} />
            <rect x={-48} y={199} width={30} height={5} fill={ANUBIS_PALETTE.turquoise} />
            {/* Jackal foot */}
            <ShadowEdgePath
              d="M -50 212 L -16 212 L -12 234 Q -36 240 -66 234 Q -64 218 -50 212 Z"
              fill={ANUBIS_PALETTE.furShade}
              baseWidth={4}
            />
          </g>

          {/* Right Leg */}
          <g transform={`translate(${strideRight.toFixed(1)}, ${(-footLiftRight).toFixed(1)})`}>
            <ShadowEdgePath
              d="M 14 78 L 42 74 L 48 214 L 18 214 Z"
              fill={ANUBIS_PALETTE.furBase}
              baseWidth={4.4}
            />
            <path d="M 22 86 L 23 206" stroke={ANUBIS_PALETTE.furLit} strokeWidth={4.5} strokeLinecap="round" />
            <ShadowEdgeRect x={16} y={194} width={34} height={15} rx={4} fill={ANUBIS_PALETTE.gold} baseWidth={3.2} />
            <rect x={18} y={199} width={30} height={5} fill={ANUBIS_PALETTE.turquoise} />
            <ShadowEdgePath
              d="M 16 212 L 50 212 Q 64 218 66 234 Q 36 240 12 234 Z"
              fill={ANUBIS_PALETTE.furShade}
              baseWidth={4}
            />
          </g>

          {/* Off-white pleated linen kilt */}
          <ShadowEdgePath
            d="M -46 -6 L 46 -6 L 66 106 Q 0 116 -66 106 Z"
            fill={ANUBIS_PALETTE.linen}
            baseWidth={4.5}
          />
          <path d="M -30 8 L -44 102" stroke={ANUBIS_PALETTE.linenShade} strokeWidth={3.5} strokeLinecap="round" />
          <path d="M 30 8 L 44 102" stroke={ANUBIS_PALETTE.linenShade} strokeWidth={3.5} strokeLinecap="round" />
          <path d="M -52 10 L -58 98" stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" opacity={0.8} />

          {/* Patterned gold central apron */}
          <ShadowEdgePath
            d="M -18 4 L 18 4 L 22 108 L 0 128 L -22 108 Z"
            fill={ANUBIS_PALETTE.gold}
            baseWidth={4}
          />
          <path d="M -14 28 L 0 38 L 14 28" fill="none" stroke={ANUBIS_PALETTE.turquoise} strokeWidth={5} strokeLinecap="round" />
          <path d="M -16 56 L 0 66 L 16 56" fill="none" stroke={ANUBIS_PALETTE.turquoise} strokeWidth={5} strokeLinecap="round" />
          <path d="M -17 84 L 0 94 L 17 84" fill="none" stroke={ANUBIS_PALETTE.turquoise} strokeWidth={5} strokeLinecap="round" />
        </g>
      ) : null}

      {/* Ornate gold & turquoise waist belt */}
      <ShadowEdgeRect x={-48} y={-20} width={96} height={28} rx={7} fill={ANUBIS_PALETTE.gold} baseWidth={4.2} />
      <rect x={-38} y={-13} width={20} height={14} rx={3} fill={ANUBIS_PALETTE.turquoise} {...variableInkStyle(2.4)} />
      <rect x={18} y={-13} width={20} height={14} rx={3} fill={ANUBIS_PALETTE.turquoise} {...variableInkStyle(2.4)} />
      <polygon points="0,-16 14,-6 0,4 -14,-6" fill={ANUBIS_PALETTE.goldLit} {...variableInkStyle(2.8)} />

      {/* 3. BREATHING TORSO + COLLAR + ARMS + HEAD GROUP (1.5% breathing anchored cleanly at waist) */}
      <g
        transform={`scale(${(1 + breath).toFixed(4)})`}
        style={{ transformOrigin: "0px 4px" }}
      >
        {/* Broad muscular charcoal chest */}
        <ShadowEdgePath
          d="M -76 -116 Q 0 -132 76 -116 L 44 -14 L -44 -14 Z"
          fill={ANUBIS_PALETTE.furBase}
          baseWidth={4.8}
        />
        {/* Upper-left cel highlight band & lower-right shade */}
        <path
          d="M -68 -108 Q -32 -118 -8 -108 L -28 -22 L -40 -22 Z"
          fill={ANUBIS_PALETTE.furLit}
          opacity={0.92}
        />
        <path
          d="M 28 -108 L 66 -108 L 40 -22 L 16 -22 Z"
          fill={ANUBIS_PALETTE.furShade}
          opacity={0.75}
        />
        {/* Pectoral line detail */}
        <path
          d="M -46 -64 Q -18 -56 0 -68 Q 18 -56 46 -64"
          fill="none"
          stroke={ANUBIS_PALETTE.ink}
          strokeWidth={3.8}
          strokeLinecap="round"
        />

        {/* Shaded Neck Bridge connecting torso smoothly to head (zero gap under any ±6° tilt) */}
        <ShadowEdgePath
          d="M -25 -158 L 25 -158 L 32 -106 L -32 -106 Z"
          fill={ANUBIS_PALETTE.furBase}
          baseWidth={4.2}
        />
        <path d="M -20 -150 L -23 -114" stroke={ANUBIS_PALETTE.furLit} strokeWidth={5} strokeLinecap="round" />

        {/* Ornate Turquoise & Royal Gold Broad Collar (Usekh) */}
        <ShadowEdgePath
          d="M -72 -118 Q 0 -98 72 -118 Q 62 -64 0 -58 Q -62 -64 -72 -118 Z"
          fill={ANUBIS_PALETTE.gold}
          baseWidth={4.4}
        />
        <path
          d="M -60 -106 Q 0 -88 60 -106 Q 50 -74 0 -70 Q -50 -74 -60 -106 Z"
          fill={ANUBIS_PALETTE.turquoise}
          {...variableInkStyle(3.2)}
        />
        <path
          d="M -44 -109 Q 0 -93 44 -109"
          fill="none"
          stroke={ANUBIS_PALETTE.goldLit}
          strokeWidth={5}
          strokeLinecap="round"
        />
        {/* Collar bead accents */}
        {[-42, -22, 0, 22, 42].map((bx, i) => (
          <circle
            key={`bead-${i}`}
            cx={bx}
            cy={-76 + Math.abs(bx) * 0.14}
            r={4.2}
            fill={i % 2 === 0 ? ANUBIS_PALETTE.goldLit : ANUBIS_PALETTE.linen}
            {...variableInkStyle(2)}
          />
        ))}

        {/* Arms + Props (draw non-crossed back arm first, props & overlapping arm cleanly) */}
        {pose === "lead_staff" ? (
          <g>
            {/* Tall royal Egyptian staff */}
            <g transform="translate(136, -12)">
              <ShadowEdgeRect x={-5} y={-148} width={10} height={390} rx={4} fill={ANUBIS_PALETTE.gold} baseWidth={3.5} />
              <rect x={-5} y={-90} width={10} height={24} fill={ANUBIS_PALETTE.turquoise} />
              <rect x={-5} y={40} width={10} height={24} fill={ANUBIS_PALETTE.turquoise} />
              {/* Jackal / crescent finial */}
              <ShadowEdgePath
                d="M -22 -148 Q 0 -178 24 -152 L 10 -138 L -12 -138 Z"
                fill={ANUBIS_PALETTE.goldLit}
                baseWidth={3.5}
              />
            </g>
          </g>
        ) : null}

        {/* Attached hand props behind fist ring */}
        {pose === "hold_scales" ? (
          <GoldenScalesProp
            x={72 + rightArmSpec.handX + 2}
            y={-106 + rightArmSpec.handY + 16}
            scale={0.66}
            tiltDeg={scalesTiltDeg}
            frame={frame}
            showColumn={false}
          />
        ) : null}

        <ArticulatedArm side="left" shoulderX={-72} shoulderY={-106} spec={leftArmSpec} />
        <ArticulatedArm side="right" shoulderX={72} shoulderY={-106} spec={rightArmSpec} />

        {pose === "hold_ankh" ? (
          <GlowingAnkhProp
            x={72 + rightArmSpec.handX + 6}
            y={-106 + rightArmSpec.handY - 30}
            scale={0.84}
            rotation={10}
            frame={frame}
          />
        ) : null}

        {/* 4. HEAD GROUP (neck-pivoted ±6° tilt + 3/4 or front face + blink + tapered brows) */}
        <g
          transform={`rotate(${clampedHeadTilt.toFixed(2)}, 0, -134)`}
          style={{ transformOrigin: "0px -134px" }}
        >
          {resolvedFacing === "front" ? (
            /* FRONTAL HEAD (Used for bold direct-eye-contact "crossed" closer) */
            <g>
              {/* Tall pointed ears */}
              <g transform={`rotate(${(-earTwitchDeg).toFixed(2)}, -34, -220)`}>
                <ShadowEdgePath
                  d="M -52 -208 L -58 -334 L -18 -232 Z"
                  fill={ANUBIS_PALETTE.furBase}
                  baseWidth={4.6}
                />
                <path
                  d="M -47 -220 L -51 -308 L -26 -234 Z"
                  fill={ANUBIS_PALETTE.earInner}
                  {...variableInkStyle(3.2)}
                />
              </g>
              <g transform={`rotate(${earTwitchDeg.toFixed(2)}, 34, -220)`}>
                <ShadowEdgePath
                  d="M 52 -208 L 58 -334 L 18 -232 Z"
                  fill={ANUBIS_PALETTE.furBase}
                  baseWidth={4.6}
                />
                <path
                  d="M 47 -220 L 51 -308 L 26 -234 Z"
                  fill={ANUBIS_PALETTE.earInner}
                  {...variableInkStyle(3.2)}
                />
              </g>

              {/* Sculpted front jackal cranium + cheeks */}
              <ShadowEdgePath
                d="M -50 -196 C -54 -234 -28 -252 0 -252 C 28 -252 54 -234 50 -196 L 44 -162 Q 26 -136 0 -132 Q -26 -136 -44 -162 Z"
                fill={ANUBIS_PALETTE.furBase}
                baseWidth={4.8}
              />
              {/* Upper-left cel rim light */}
              <path
                d="M -42 -196 C -44 -226 -22 -242 -2 -244 Q -22 -224 -28 -188 Z"
                fill={ANUBIS_PALETTE.furLit}
              />

              {/* Central snout bridge & sculpted jackal nose */}
              <path
                d="M -14 -192 L 14 -192 L 18 -164 L 0 -152 L -18 -164 Z"
                fill={ANUBIS_PALETTE.furLit}
                {...variableInkStyle(3)}
              />
              <path
                d="M -11 -168 L 11 -168 L 0 -154 Z"
                fill={ANUBIS_PALETTE.furShade}
                {...variableInkStyle(2.8)}
              />

              {/* Twin Large Golden-Amber Eyes */}
              {([-27, 27] as const).map((ex, idx) => (
                <g key={`feye-${idx}`} transform={`translate(${ex}, -192)`}>
                  {blinking ? (
                    <path
                      d="M -15 2 Q 0 11 15 2"
                      fill="none"
                      stroke={ANUBIS_PALETTE.gold}
                      strokeWidth={4.5}
                      strokeLinecap="round"
                    />
                  ) : (
                    <g>
                      <ellipse cx={0} cy={0} rx={15} ry={17} fill={ANUBIS_PALETTE.sclera} {...variableInkStyle(3.4)} />
                      <circle cx={gx} cy={gy} r={9.5} fill={ANUBIS_PALETTE.iris} {...variableInkStyle(2.2)} />
                      <circle cx={gx} cy={gy} r={4.8} fill="#1B1420" />
                      <circle cx={gx - 3.5} cy={gy - 4} r={3.2} fill="#FFFFFF" />
                      <circle cx={gx + 3} cy={gy + 3} r={1.6} fill="#FFFFFF" opacity={0.8} />
                    </g>
                  )}
                </g>
              ))}

              {/* Tapered wedge brows */}
              <path
                d={buildWedgeBrowPath("left", expression, { cx: -27, cy: -215, width: 32, thickness: 8.5 })}
                fill={ANUBIS_PALETTE.gold}
                {...variableInkStyle(2.8)}
              />
              <path
                d={buildWedgeBrowPath("right", expression, { cx: 27, cy: -215, width: 32, thickness: 8.5 })}
                fill={ANUBIS_PALETTE.gold}
                {...variableInkStyle(2.8)}
              />

              {/* Asymmetric mouth / confident smirk */}
              {(() => {
                const mouth = buildCartoonMouthSpec(expression, {
                  cx: 2,
                  cy: -145,
                  width: 32,
                  talkOpen,
                });
                return (
                  <g>
                    <path
                      d={mouth.d}
                      fill={mouth.fill}
                      stroke={ANUBIS_PALETTE.goldLit}
                      strokeWidth={mouth.strokeOnly ? 3.4 : 2.8}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {mouth.teethPath ? <path d={mouth.teethPath} fill="#FFFDF7" /> : null}
                  </g>
                );
              })()}
            </g>
          ) : (
            /* 3/4 ASYMMETRIC JACKAL HEAD (default facing "right" or "left") */
            <g transform={`scale(${dirSign}, 1)`}>
              {/* Far Ear (tucked behind head for crisp 3/4 parallax) */}
              <g transform={`rotate(${earTwitchDeg.toFixed(2)}, 8, -226)`}>
                <ShadowEdgePath
                  d="M 4 -214 L 24 -326 L 38 -216 Z"
                  fill={ANUBIS_PALETTE.furShade}
                  baseWidth={4.2}
                />
                <path
                  d="M 10 -224 L 22 -302 L 32 -224 Z"
                  fill={ANUBIS_PALETTE.earInnerShade}
                  {...variableInkStyle(2.8)}
                />
              </g>

              {/* Near Ear (prominent, lit) */}
              <g transform={`rotate(${(-earTwitchDeg).toFixed(2)}, -24, -220)`}>
                <ShadowEdgePath
                  d="M -44 -202 L -46 -336 L -4 -226 Z"
                  fill={ANUBIS_PALETTE.furBase}
                  baseWidth={4.6}
                />
                <path
                  d="M -38 -216 L -40 -310 L -14 -228 Z"
                  fill={ANUBIS_PALETTE.earInner}
                  {...variableInkStyle(3.2)}
                />
              </g>

              {/* 3/4 Jackal Cranium + Tapered Muzzle */}
              <ShadowEdgePath
                d="M -48 -190 C -50 -234 -18 -252 14 -248 C 38 -244 48 -222 52 -200 L 82 -178 C 88 -170 84 -158 72 -154 L 30 -144 Q 6 -134 -24 -142 C -42 -150 -48 -170 -48 -190 Z"
                fill={ANUBIS_PALETTE.furBase}
                baseWidth={4.8}
              />
              {/* Upper-left cel rim highlight */}
              <path
                d="M -40 -192 C -42 -226 -14 -242 12 -240 Q 48 -204 72 -176 L 44 -178 Q 0 -196 -40 -192 Z"
                fill={ANUBIS_PALETTE.furLit}
                opacity={0.88}
              />
              {/* Gold Egyptian cheek collar tab */}
              <path
                d="M -36 -156 L -12 -140 L -16 -132 L -40 -146 Z"
                fill={ANUBIS_PALETTE.gold}
                {...variableInkStyle(2.6)}
              />
              {/* Snout nose tip */}
              <path
                d="M 68 -182 L 84 -175 C 86 -167 80 -160 71 -160 L 63 -172 Z"
                fill={ANUBIS_PALETTE.furShade}
                {...variableInkStyle(3)}
              />

              {/* Far Eye (smaller perspective) */}
              <g transform="translate(36, -193)">
                {blinking ? (
                  <path
                    d="M -10 1 Q 0 8 10 1"
                    fill="none"
                    stroke={ANUBIS_PALETTE.gold}
                    strokeWidth={3.8}
                    strokeLinecap="round"
                  />
                ) : (
                  <g>
                    <ellipse cx={0} cy={0} rx={10.5} ry={14.5} fill={ANUBIS_PALETTE.sclera} {...variableInkStyle(3.2)} />
                    <circle cx={gx * 0.7} cy={gy} r={7} fill={ANUBIS_PALETTE.iris} {...variableInkStyle(2)} />
                    <circle cx={gx * 0.7} cy={gy} r={3.6} fill="#1B1420" />
                    <circle cx={gx * 0.7 - 2.2} cy={gy - 3} r={2.2} fill="#FFFFFF" />
                  </g>
                )}
              </g>

              {/* Near Eye (expressive & dominant) */}
              <g transform="translate(5, -191)">
                {blinking ? (
                  <path
                    d="M -14 2 Q 0 10 14 2"
                    fill="none"
                    stroke={ANUBIS_PALETTE.gold}
                    strokeWidth={4.2}
                    strokeLinecap="round"
                  />
                ) : (
                  <g>
                    <ellipse cx={0} cy={0} rx={14.5} ry={17} fill={ANUBIS_PALETTE.sclera} {...variableInkStyle(3.4)} />
                    <circle cx={gx} cy={gy} r={9.2} fill={ANUBIS_PALETTE.iris} {...variableInkStyle(2.2)} />
                    <circle cx={gx} cy={gy} r={4.6} fill="#1B1420" />
                    <circle cx={gx - 3} cy={gy - 4} r={3.2} fill="#FFFFFF" />
                    <circle cx={gx + 2.8} cy={gy + 3} r={1.6} fill="#FFFFFF" opacity={0.8} />
                  </g>
                )}
              </g>

              {/* Tapered Wedge Brows */}
              <path
                d={buildWedgeBrowPath("left", expression, { cx: 4, cy: -215, width: 32, thickness: 8.2 })}
                fill={ANUBIS_PALETTE.gold}
                {...variableInkStyle(2.8)}
              />
              <path
                d={buildWedgeBrowPath("right", expression, { cx: 36, cy: -214, width: 22, thickness: 6.8 })}
                fill={ANUBIS_PALETTE.gold}
                {...variableInkStyle(2.6)}
              />

              {/* Mouth tucked along muzzle jaw */}
              {(() => {
                const mouth = buildCartoonMouthSpec(expression, {
                  cx: 40,
                  cy: -155,
                  width: 30,
                  talkOpen,
                });
                return (
                  <g>
                    <path
                      d={mouth.d}
                      fill={mouth.fill}
                      stroke={ANUBIS_PALETTE.goldLit}
                      strokeWidth={mouth.strokeOnly ? 3.2 : 2.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {mouth.teethPath ? <path d={mouth.teethPath} fill="#FFFDF7" /> : null}
                  </g>
                );
              })()}
            </g>
          )}
        </g>
      </g>
    </g>
  );
};
