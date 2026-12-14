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

export const SPACE_PALETTE = {
  suitWhite: "#F4F1EA",
  suitLit: "#FFFFFF",
  suitShade: "#D2D7E3",
  suitTrimOrange: "#F97316",
  suitTrimGold: "#F4BE49",
  suitTrimGoldLit: "#FDE073",
  suitTrimTeal: "#14B8A6",
  suitJointDark: "#374151",
  visorRim: "#475569",
  skinBase: "#E8AE84",
  skinLit: "#F6C8A4",
  skinShade: "#C6865A",
  hairDark: "#2D2338",
  sclera: "#FFFDF7",
  heroIris: "#2563EB",
  watcherIris: "#0D9488",
  watcherSuit: "#0F766E",
  watcherSuitLit: "#2DD4BF",
  watcherTrim: "#FB7185",
  plasmaGold: "#FDE047",
  plasmaOrange: "#FB923C",
  plasmaCrimson: "#E11D48",
  redshiftCrimson: "#F43F5E",
  ink: WARM_INK,
} as const;

export type AstronautPose =
  | "present_orb"
  | "shield_visor"
  | "freefall"
  | "reach_up"
  | "brace_stretch"
  | "telescope"
  | "front_awe";

export type AstronautFacing = "right" | "left" | "front";

interface ArmSpec {
  upperDeg: number;
  foreDeg: number;
  handDeg: number;
  palmOpen: boolean;
}

const getAstronautArmSpec = (
  side: "left" | "right",
  pose: AstronautPose,
  frame: number
): ArmSpec => {
  const sway = Math.sin(frame * 0.08 + (side === "left" ? 0 : 1.7)) * 4.5;
  switch (pose) {
    case "present_orb":
      return side === "left"
        ? { upperDeg: 130 + sway * 0.4, foreDeg: -42, handDeg: 8, palmOpen: true }
        : { upperDeg: -22 + sway * 0.5, foreDeg: -24, handDeg: -10, palmOpen: true };
    case "shield_visor":
      return side === "left"
        ? { upperDeg: 145 + sway * 0.6, foreDeg: -38, handDeg: 14, palmOpen: true }
        : { upperDeg: -96 + sway * 0.3, foreDeg: -68, handDeg: -16, palmOpen: true };
    case "freefall":
      return side === "left"
        ? { upperDeg: -138 + Math.sin(frame * 0.16) * 14, foreDeg: -32, handDeg: 18, palmOpen: true }
        : { upperDeg: -52 - Math.cos(frame * 0.15) * 14, foreDeg: 28, handDeg: -15, palmOpen: true };
    case "reach_up":
      return side === "left"
        ? { upperDeg: -122 + sway * 0.6, foreDeg: 18, handDeg: 10, palmOpen: true }
        : { upperDeg: -72 + sway * 0.6, foreDeg: -22, handDeg: -12, palmOpen: true };
    case "brace_stretch":
      return side === "left"
        ? { upperDeg: 104 + sway * 0.4, foreDeg: -14, handDeg: 0, palmOpen: false }
        : { upperDeg: 78 - sway * 0.4, foreDeg: 14, handDeg: 0, palmOpen: false };
    case "telescope":
      return side === "left"
        ? { upperDeg: 95 + sway * 0.2, foreDeg: -78, handDeg: 6, palmOpen: false }
        : { upperDeg: -8 + sway * 0.2, foreDeg: -38, handDeg: -8, palmOpen: false };
    case "front_awe":
    default:
      return side === "left"
        ? { upperDeg: 130 + sway * 0.35, foreDeg: -52, handDeg: 14, palmOpen: true }
        : { upperDeg: 50 - sway * 0.35, foreDeg: 52, handDeg: -14, palmOpen: true };
  }
};

const SpaceSuitArm: React.FC<{
  side: "left" | "right";
  shoulderX: number;
  shoulderY: number;
  spec: ArmSpec;
  suitColor?: string;
  suitShade?: string;
  trimColor?: string;
}> = ({
  side,
  shoulderX,
  shoulderY,
  spec,
  suitColor = SPACE_PALETTE.suitWhite,
  suitShade = SPACE_PALETTE.suitShade,
  trimColor = SPACE_PALETTE.suitTrimOrange,
}) => {
  const dir = side === "left" ? -1 : 1;
  const upperLen = 54;
  const foreLen = 52;
  const rad1 = (spec.upperDeg * Math.PI) / 180;
  const rad2 = ((spec.upperDeg + spec.foreDeg) * Math.PI) / 180;

  const elbowX = Math.cos(rad1) * upperLen;
  const elbowY = Math.sin(rad1) * upperLen;
  const wristX = elbowX + Math.cos(rad2) * foreLen;
  const wristY = elbowY + Math.sin(rad2) * foreLen;
  const handX = wristX + Math.cos(rad2) * 14;
  const handY = wristY + Math.sin(rad2) * 14;

  const armPath = `M 0 0 L ${elbowX.toFixed(1)} ${elbowY.toFixed(1)} L ${wristX.toFixed(1)} ${wristY.toFixed(1)}`;
  const cuffDeg = (rad2 * 180) / Math.PI + 90;
  const handDeg = (rad2 * 180) / Math.PI + spec.handDeg;

  return (
    <g transform={`translate(${shoulderX.toFixed(1)}, ${shoulderY.toFixed(1)})`}>
      {/* Bottom-right heavier warm ink shadow contour */}
      <path
        d={armPath}
        transform="translate(2.2, 2.8)"
        fill="none"
        stroke={WARM_INK}
        strokeWidth={32}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Lit warm ink contour */}
      <path
        d={armPath}
        fill="none"
        stroke={WARM_INK}
        strokeWidth={28.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Padded space suit sleeve */}
      <path
        d={armPath}
        fill="none"
        stroke={suitColor}
        strokeWidth={20}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Subtle sleeve shade band */}
      <path
        d={`M 0 3 L ${elbowX.toFixed(1)} ${(elbowY + 2.5).toFixed(1)}`}
        fill="none"
        stroke={suitShade}
        strokeWidth={6}
        strokeLinecap="round"
        opacity={0.75}
      />
      {/* Ribbed elbow pad */}
      <circle cx={elbowX} cy={elbowY} r={11.5} fill={SPACE_PALETTE.suitJointDark} {...variableInkStyle(3)} />
      <circle cx={elbowX - 2} cy={elbowY - 2} r={4} fill={trimColor} />

      {/* Wrist seal cuff */}
      <g transform={`translate(${wristX.toFixed(1)}, ${wristY.toFixed(1)}) rotate(${cuffDeg.toFixed(1)})`}>
        <ShadowEdgeRect x={-12} y={-7} width={24} height={14} rx={4} fill={trimColor} baseWidth={3.2} />
        <rect x={-9} y={-2} width={18} height={4} rx={2} fill={SPACE_PALETTE.suitTrimGoldLit} />
      </g>

      {/* Thumb-and-mitten insulated glove */}
      <g transform={`translate(${handX.toFixed(1)}, ${handY.toFixed(1)}) rotate(${handDeg.toFixed(1)})`}>
        {spec.palmOpen ? (
          <ShadowEdgePath
            d={`M ${-11 * dir} -9 Q ${-2 * dir} -19 ${9 * dir} -13 Q ${14 * dir} -8 ${10 * dir} -3 L ${20 * dir} -4 Q ${25 * dir} 1 ${17 * dir} 6 L ${16 * dir} 11 Q ${5 * dir} 16 ${-11 * dir} 9 Z`}
            fill={suitColor}
            baseWidth={3.6}
          />
        ) : (
          <g>
            <ShadowEdgeEllipse cx={0} cy={0} rx={13} ry={11} fill={suitColor} baseWidth={3.6} />
            <path d="M -5 -4 L 6 -4 M -5 2 L 6 2" stroke={WARM_INK} strokeWidth={2.2} strokeLinecap="round" opacity={0.55} />
          </g>
        )}
      </g>
    </g>
  );
};

export interface BlackHoleOrbPropProps {
  x?: number;
  y?: number;
  scale?: number;
  frame?: number;
  showRays?: boolean;
}

/**
 * Radiant comic flat-vector Black Hole with tilted plasma accretion ring,
 * glowing photon crescent, and swirling lensing sparks.
 */
export const BlackHoleOrbProp: React.FC<BlackHoleOrbPropProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  frame = 0,
  showRays = true,
}) => {
  const uid = useId().replace(/:/g, "");
  const spin = frame * 1.4;
  const pulse = 1 + Math.sin(frame * 0.1) * 0.035;

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(4)})`}>
      <defs>
        <radialGradient id={`bhHalo-${uid}`} cx="50%" cy="50%" r="52%">
          <stop offset="0%" stopColor="#FDE047" stopOpacity="0.9" />
          <stop offset="52%" stopColor="#FB923C" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#E11D48" stopOpacity="0" />
        </radialGradient>
      </defs>

      {showRays ? <circle cx={0} cy={0} r={145 * pulse} fill={`url(#bhHalo-${uid})`} /> : null}

      {/* Rear accretion ellipse */}
      <g transform="rotate(-14)">
        <ellipse
          cx={0}
          cy={0}
          rx={142}
          ry={38}
          fill="none"
          stroke={WARM_INK}
          strokeWidth={28}
        />
        <ellipse
          cx={0}
          cy={0}
          rx={142}
          ry={38}
          fill="none"
          stroke="#FB923C"
          strokeWidth={18}
        />
        <ellipse
          cx={0}
          cy={0}
          rx={136}
          ry={32}
          fill="none"
          stroke="#FDE047"
          strokeWidth={7}
          strokeDasharray="48 26"
          strokeDashoffset={-spin}
        />
      </g>

      {/* Gravitational lensing upper & lower photon arches */}
      <path
        d="M -66 0 A 66 74 0 0 1 66 0"
        fill="none"
        stroke={WARM_INK}
        strokeWidth={16}
      />
      <path
        d="M -66 0 A 66 74 0 0 1 66 0"
        fill="none"
        stroke="#FDE047"
        strokeWidth={9}
      />

      {/* Event Horizon Singularity Sphere */}
      <circle cx={0} cy={0} r={56} fill="#120B1C" stroke="#FDBA74" strokeWidth={5} />
      <circle cx={0} cy={0} r={48} fill="#08050E" />

      {/* Front foreground accretion arc crossing cleanly over lower singularity */}
      <g transform="rotate(-14)">
        <path
          d="M -142 0 A 142 38 0 0 0 142 0"
          fill="none"
          stroke={WARM_INK}
          strokeWidth={26}
          strokeLinecap="round"
        />
        <path
          d="M -142 0 A 142 38 0 0 0 142 0"
          fill="none"
          stroke="#FB923C"
          strokeWidth={17}
          strokeLinecap="round"
        />
        <path
          d="M -134 2 A 134 32 0 0 0 134 2"
          fill="none"
          stroke="#FEF08A"
          strokeWidth={7}
          strokeLinecap="round"
          strokeDasharray="52 24"
          strokeDashoffset={-spin * 1.2}
        />
      </g>
    </g>
  );
};

export interface CosmicVacuumMythPropProps {
  x?: number;
  y?: number;
  scale?: number;
  frame?: number;
}

/**
 * Stylized crossed-out cosmic vacuum myth badge for Scene 1 ("wouldn't suck you in like a cosmic vacuum").
 */
export const CosmicVacuumMythProp: React.FC<CosmicVacuumMythPropProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  frame = 0,
}) => {
  const bob = Math.sin(frame * 0.1) * 4;
  return (
    <g transform={`translate(${x.toFixed(1)}, ${(y + bob).toFixed(1)}) scale(${scale.toFixed(4)})`}>
      <circle cx={0} cy={0} r={74} fill="rgba(255, 255, 255, 0.14)" />
      {/* Mini stylized vacuum canister & nozzle */}
      <ShadowEdgeRect x={-26} y={-22} width={44} height={54} rx={12} fill="#60A5FA" baseWidth={3.6} />
      <ShadowEdgePath d="M 16 10 Q 44 10 42 -20 L 32 -28" fill="none" baseWidth={4} />
      <ShadowEdgePath d="M 22 -34 L 46 -22 L 42 -12 L 18 -24 Z" fill="#FDE047" baseWidth={3.2} />
      <circle cx={-12} cy={30} r={10} fill="#374151" {...variableInkStyle(3)} />
      <circle cx={14} cy={30} r={10} fill="#374151" {...variableInkStyle(3)} />
      {/* Bold crimson prohibition slash */}
      <circle cx={0} cy={0} r={66} fill="none" stroke={WARM_INK} strokeWidth={16} />
      <circle cx={0} cy={0} r={66} fill="none" stroke="#EF4444" strokeWidth={10} />
      <line x1={-46} y1={-46} x2={46} y2={46} stroke={WARM_INK} strokeWidth={16} strokeLinecap="round" />
      <line x1={-46} y1={-46} x2={46} y2={46} stroke="#EF4444" strokeWidth={10} strokeLinecap="round" />
    </g>
  );
};

export interface ObservatoryTelescopePropProps {
  x?: number;
  y?: number;
  scale?: number;
  tiltDeg?: number;
}

/**
 * Brass & titanium cosmic telescope on a sturdy tripod for Scene 6 Watcher Observatory.
 */
export const ObservatoryTelescopeProp: React.FC<ObservatoryTelescopePropProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  tiltDeg = -22,
}) => (
  <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(4)})`}>
    <ellipse cx={0} cy={146} rx={88} ry={18} fill="rgba(20, 16, 30, 0.28)" />
    {/* Tripod legs */}
    <ShadowEdgePath d="M -8 10 L -64 140 L -48 140 L 0 18 Z" fill="#475569" baseWidth={3.8} />
    <ShadowEdgePath d="M 8 10 L 64 140 L 48 140 L 0 18 Z" fill="#475569" baseWidth={3.8} />
    <ShadowEdgeRect x={-8} y={14} width={16} height={126} rx={4} fill="#64748B" baseWidth={3.6} />
    <ShadowEdgeCircleMount />
    {/* Pivoting Brass Optical Tube */}
    <g transform={`rotate(${tiltDeg.toFixed(1)})`}>
      <ShadowEdgePath d="M -76 -16 L 86 -26 L 86 26 L -76 16 Z" fill="#F4BE49" baseWidth={4} />
      <ShadowEdgeRect x={82} y={-30} width={22} height={60} rx={5} fill="#FDE073" baseWidth={3.8} />
      <ellipse cx={104} cy={0} rx={6} ry={24} fill="#38BDF8" {...variableInkStyle(3)} />
      <ShadowEdgeRect x={-94} y={-9} width={22} height={18} rx={4} fill="#334155" baseWidth={3.2} />
      <rect x={-26} y={-20} width={16} height={40} rx={3} fill="#0F766E" {...variableInkStyle(2.8)} />
    </g>
  </g>
);

const ShadowEdgeCircleMount: React.FC = () => (
  <g>
    <ShadowEdgeEllipse cx={0} cy={6} rx={18} ry={18} fill="#F4BE49" baseWidth={3.6} />
    <circle cx={0} cy={6} r={7} fill="#1E293B" />
  </g>
);

export interface RelativityClockPropProps {
  x?: number;
  y?: number;
  scale?: number;
  handDeg?: number;
  frozen?: boolean;
}

/**
 * Ornate cosmic pocket-chronometer that grinds to a halt in Scene 7.
 */
export const RelativityClockProp: React.FC<RelativityClockPropProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  handDeg = 0,
  frozen = false,
}) => (
  <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(4)})`}>
    {/* Top pocket-watch crown */}
    <ShadowEdgeRect x={-12} y={-92} width={24} height={18} rx={5} fill="#F4BE49" baseWidth={3.6} />
    <circle cx={0} cy={-100} r={14} fill="none" stroke={WARM_INK} strokeWidth={8} />
    <circle cx={0} cy={-100} r={14} fill="none" stroke="#F4BE49" strokeWidth={4} />
    {/* Outer brass casing */}
    <ShadowEdgeEllipse cx={0} cy={0} rx={76} ry={76} fill="#F4BE49" baseWidth={4.5} />
    <circle cx={0} cy={0} r={60} fill="#FFF7E6" {...variableInkStyle(3.8)} />
    {/* Hour markers */}
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i * 30 * Math.PI) / 180;
      const x1 = Math.sin(a) * 44;
      const y1 = -Math.cos(a) * 44;
      const x2 = Math.sin(a) * 53;
      const y2 = -Math.cos(a) * 53;
      return (
        <line
          key={`tick-${i}`}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={i % 3 === 0 ? "#E11D48" : WARM_INK}
          strokeWidth={i % 3 === 0 ? 4.5 : 2.6}
          strokeLinecap="round"
        />
      );
    })}
    {/* Hour & Minute hands */}
    <g transform={`rotate(${(handDeg * 0.14).toFixed(1)})`}>
      <line x1={0} y1={6} x2={0} y2={-30} stroke={WARM_INK} strokeWidth={6} strokeLinecap="round" />
    </g>
    <g transform={`rotate(${handDeg.toFixed(1)})`}>
      <line x1={0} y1={8} x2={0} y2={-44} stroke="#E11D48" strokeWidth={4.2} strokeLinecap="round" />
    </g>
    <circle cx={0} cy={0} r={7} fill="#F4BE49" {...variableInkStyle(2.8)} />
    {frozen ? (
      <path
        d="M -28 -36 L -8 -12 L -20 6 M 28 -26 L 14 -6 L 34 12"
        fill="none"
        stroke="#F43F5E"
        strokeWidth={3.4}
        strokeLinecap="round"
        opacity={0.85}
      />
    ) : null}
  </g>
);

export interface AstronautPuppetRigProps {
  frame: number;
  pose?: AstronautPose;
  expression?: BrowExpression;
  facing?: AstronautFacing;
  gazeX?: number;
  gazeY?: number;
  headTiltDeg?: number;
  talkOpen?: number;
  blinkSeed?: number;
  showLowerBody?: boolean;
  showShadow?: boolean;
  showTether?: boolean;
  stretchFactor?: number;
  redshift?: number;
  suitColor?: string;
  trimColor?: string;
  irisColor?: string;
  x?: number;
  y?: number;
  scale?: number;
  rotationDeg?: number;
  flipX?: boolean;
}

/**
 * Hero Articulated Flat-Vector Astronaut Puppet Rig (Anubis-grade anatomy).
 * Features independent umbilical tether/jetpack, breathing chest rig, shaded neck ring,
 * two-segment bent-elbow padded arms, cuffed heavy space boots, and clear glass helmet dome
 * revealing layered eyes (sclera + iris + pupil + dual specular catchlights), wedge brows,
 * and asymmetric talking cartoon mouth.
 */
export const AstronautPuppetRig: React.FC<AstronautPuppetRigProps> = ({
  frame,
  pose = "present_orb",
  expression = "confident",
  facing,
  gazeX = 0,
  gazeY = 0,
  headTiltDeg = 0,
  talkOpen = 0,
  blinkSeed = 7,
  showLowerBody = true,
  showShadow = true,
  showTether = true,
  stretchFactor = 0,
  redshift = 0,
  suitColor = SPACE_PALETTE.suitWhite,
  trimColor = SPACE_PALETTE.suitTrimOrange,
  irisColor = SPACE_PALETTE.heroIris,
  x = 0,
  y = 0,
  scale = 1,
  rotationDeg = 0,
  flipX = false,
}) => {
  const uid = useId().replace(/:/g, "");
  const resolvedFacing: AstronautFacing = facing ?? (pose === "front_awe" ? "front" : "right");
  const blinking = isBlinking(frame, blinkSeed);
  const breath = Math.sin(frame * 0.068) * 0.015;
  const tetherWave = Math.sin(frame * 0.092) * 14;
  const clampedHeadTilt = clamp(headTiltDeg + Math.sin(frame * 0.045) * 1.4, -7, 7);

  const rs = clamp(redshift, 0, 1);
  const mixHex = (a: string, b: string, t: number): string => {
    if (t <= 0.01) return a;
    const pa = [parseInt(a.slice(1, 3), 16), parseInt(a.slice(3, 5), 16), parseInt(a.slice(5, 7), 16)];
    const pb = [parseInt(b.slice(1, 3), 16), parseInt(b.slice(3, 5), 16), parseInt(b.slice(5, 7), 16)];
    const out = pa.map((v, i) => Math.round(lerp(v, pb[i], t)).toString(16).padStart(2, "0"));
    return `#${out.join("")}`;
  };
  const resolvedSuitColor = mixHex(suitColor, "#FB7185", rs * 0.72);
  const resolvedSuitShade = mixHex(SPACE_PALETTE.suitShade, "#BE123C", rs * 0.68);
  const resolvedVisorFill =
    rs > 0.05
      ? `rgba(251, 113, 133, ${(0.18 + rs * 0.16).toFixed(3)})`
      : "rgba(186, 230, 253, 0.16)";

  const leftArmSpec = getAstronautArmSpec("left", pose, frame);
  const rightArmSpec = getAstronautArmSpec("right", pose, frame);

  const gx = clamp(gazeX, -5, 5);
  const gy = clamp(gazeY, -4, 4);
  const dirSign = resolvedFacing === "left" ? -1 : 1;

  // Spaghettification progressive vertical elongation (Scene 5)
  const stretch = clamp(stretchFactor, 0, 1);
  const scaleX = scale * lerp(1, 0.56, stretch);
  const scaleY = scale * lerp(1, 1.92, stretch);

  const kickLeft = pose === "freefall" || pose === "reach_up" ? Math.sin(frame * 0.16) * 10 : 0;
  const kickRight = pose === "freefall" || pose === "reach_up" ? -Math.sin(frame * 0.16) * 10 : 0;

  const mouth = buildCartoonMouthSpec(expression, {
    cx: resolvedFacing === "front" ? 0 : 4 * dirSign,
    cy: 22,
    width: 30,
    talkOpen,
  });

  const leftBrowPath = buildWedgeBrowPath("left", expression, {
    cx: resolvedFacing === "front" ? -20 : -15 * dirSign,
    cy: -16,
    width: 28,
    thickness: 8.5,
  });
  const rightBrowPath = buildWedgeBrowPath("right", expression, {
    cx: resolvedFacing === "front" ? 20 : 21 * dirSign,
    cy: -16,
    width: 28,
    thickness: 8.5,
  });

  const leftEyeX = resolvedFacing === "front" ? -19 : -12 * dirSign;
  const rightEyeX = resolvedFacing === "front" ? 19 : 22 * dirSign;

  return (
    <g
      transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rotationDeg.toFixed(2)}) scale(${(flipX ? -scaleX : scaleX).toFixed(4)}, ${scaleY.toFixed(4)})`}
    >
      {/* Soft radial Doppler redshift glow behind character (no hard pill edge) */}
      {rs > 0.02 ? (
        <g pointerEvents="none">
          <defs>
            <radialGradient id={`rsGlow-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FB7185" stopOpacity={(rs * 0.45).toFixed(3)} />
              <stop offset="55%" stopColor="#E11D48" stopOpacity={(rs * 0.22).toFixed(3)} />
              <stop offset="100%" stopColor="#E11D48" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx={0} cy={-95} r={195} fill={`url(#rsGlow-${uid})`} />
        </g>
      ) : null}

      {/* Grounded elliptical floor contact shadow */}
      {showLowerBody && showShadow ? (
        <ellipse cx={0} cy={238} rx={94} ry={20} fill="rgba(22, 14, 34, 0.34)" />
      ) : null}

      {/* 1. LIFE-SUPPORT BACKPACK & SINUSOIDAL UMBILICAL TETHER */}
      <g>
        {showTether ? (
          <g>
            <path
              d={`M -32 -78 C ${-82 + tetherWave * 0.4} -40 ${-98 - tetherWave * 0.6} 45 ${-124 + tetherWave} 122`}
              fill="none"
              stroke={WARM_INK}
              strokeWidth={13}
              strokeLinecap="round"
            />
            <path
              d={`M -32 -78 C ${-82 + tetherWave * 0.4} -40 ${-98 - tetherWave * 0.6} 45 ${-124 + tetherWave} 122`}
              fill="none"
              stroke={SPACE_PALETTE.suitTrimGold}
              strokeWidth={6.5}
              strokeLinecap="round"
            />
          </g>
        ) : null}
        <ShadowEdgeRect
          x={-68}
          y={-122}
          width={136}
          height={102}
          rx={22}
          fill={resolvedSuitShade}
          baseWidth={4.2}
        />
        <rect x={-58} y={-112} width={22} height={14} rx={4} fill={trimColor} {...variableInkStyle(2.6)} />
        <rect x={36} y={-112} width={22} height={14} rx={4} fill={trimColor} {...variableInkStyle(2.6)} />
      </g>

      {/* 2. PLANTED LEGS & CUFFED HEAVY SPACE BOOTS */}
      {showLowerBody ? (
        <g>
          {/* Left Leg & Boot */}
          <g transform={`translate(${(kickLeft * 0.4).toFixed(1)}, ${(-Math.abs(kickLeft) * 0.5).toFixed(1)})`}>
            <ShadowEdgePath
              d="M -42 28 L -10 30 L -14 176 L -48 176 Z"
              fill={resolvedSuitColor}
              baseWidth={4.4}
            />
            <ShadowEdgeRect x={-50} y={96} width={38} height={16} rx={5} fill={SPACE_PALETTE.suitJointDark} baseWidth={3} />
            <ShadowEdgeRect x={-52} y={168} width={40} height={18} rx={5} fill={trimColor} baseWidth={3.4} />
            {/* Heavy cuffed boot */}
            <ShadowEdgePath
              d="M -52 186 L -12 186 L -6 226 Q -38 238 -72 224 Q -68 198 -52 186 Z"
              fill={resolvedSuitShade}
              baseWidth={4.2}
            />
            <path d="M -70 220 L -6 220" stroke={SPACE_PALETTE.suitJointDark} strokeWidth={8} strokeLinecap="round" />
          </g>

          {/* Right Leg & Boot */}
          <g transform={`translate(${(kickRight * 0.4).toFixed(1)}, ${(-Math.abs(kickRight) * 0.5).toFixed(1)})`}>
            <ShadowEdgePath
              d="M 10 30 L 42 28 L 48 176 L 14 176 Z"
              fill={resolvedSuitColor}
              baseWidth={4.4}
            />
            <ShadowEdgeRect x={12} y={96} width={38} height={16} rx={5} fill={SPACE_PALETTE.suitJointDark} baseWidth={3} />
            <ShadowEdgeRect x={12} y={168} width={40} height={18} rx={5} fill={trimColor} baseWidth={3.4} />
            <ShadowEdgePath
              d="M 12 186 L 52 186 Q 68 198 72 224 Q 38 238 6 226 Z"
              fill={resolvedSuitShade}
              baseWidth={4.2}
            />
            <path d="M 6 220 L 70 220" stroke={SPACE_PALETTE.suitJointDark} strokeWidth={8} strokeLinecap="round" />
          </g>
        </g>
      ) : null}

      {/* Ribbed Utility Waist Belt */}
      <ShadowEdgeRect x={-48} y={-8} width={96} height={32} rx={8} fill={SPACE_PALETTE.suitJointDark} baseWidth={4} />
      <rect x={-40} y={0} width={22} height={16} rx={4} fill={trimColor} {...variableInkStyle(2.4)} />
      <rect x={18} y={0} width={22} height={16} rx={4} fill={trimColor} {...variableInkStyle(2.4)} />
      <rect x={-12} y={-4} width={24} height={24} rx={5} fill={SPACE_PALETTE.suitTrimGold} {...variableInkStyle(2.8)} />

      {/* 3. BREATHING TORSO + CHEST CONTROL PACK + ARMS + HELMET HEAD (pure SVG transform) */}
      <g transform={`translate(0, 4) scale(${(1 + breath).toFixed(4)}) translate(0, -4)`}>
        {/* Tapered sculpted spacesuit torso */}
        <ShadowEdgePath
          d="M -70 -106 Q 0 -122 70 -106 L 48 -4 L -48 -4 Z"
          fill={resolvedSuitColor}
          baseWidth={4.5}
        />
        {/* Shoulder armor trim stripes */}
        <path d="M -62 -98 Q -48 -110 -34 -96" fill="none" stroke={trimColor} strokeWidth={10} strokeLinecap="round" />
        <path d="M 62 -98 Q 48 -110 34 -96" fill="none" stroke={trimColor} strokeWidth={10} strokeLinecap="round" />

        {/* Chest Life-Support Control Module */}
        <ShadowEdgeRect x={-32} y={-86} width={64} height={46} rx={9} fill={resolvedSuitShade} baseWidth={3.6} />
        <rect x={-23} y={-78} width={26} height={16} rx={3} fill="#0F172A" {...variableInkStyle(2.2)} />
        <path d="M -20 -70 L -14 -70 L -10 -75 L -6 -65 L -2 -70 L 1 -70" fill="none" stroke="#52E5A8" strokeWidth={2.5} strokeLinecap="round" />
        <circle cx={15} cy={-74} r={4.5} fill="#EF4444" {...variableInkStyle(1.8)} />
        <circle cx={15} cy={-62} r={4.5} fill="#38BDF8" {...variableInkStyle(1.8)} />
        <rect x={-22} y={-54} width={44} height={7} rx={3} fill={trimColor} />

        {/* Visible Shaded Titanium Neck Seal Collar */}
        <ShadowEdgePath
          d="M -42 -118 Q 0 -102 42 -118 L 36 -100 Q 0 -86 -36 -100 Z"
          fill={SPACE_PALETTE.suitTrimGold}
          baseWidth={3.8}
        />
        <rect x={-28} y={-114} width={56} height={8} rx={4} fill={SPACE_PALETTE.suitJointDark} />

        {/* Two-Segment Bent-Elbow Articulated Arms */}
        <SpaceSuitArm
          side="left"
          shoulderX={-68}
          shoulderY={-94}
          spec={leftArmSpec}
          suitColor={resolvedSuitColor}
          suitShade={resolvedSuitShade}
          trimColor={trimColor}
        />
        <SpaceSuitArm
          side="right"
          shoulderX={68}
          shoulderY={-94}
          spec={rightArmSpec}
          suitColor={resolvedSuitColor}
          suitShade={resolvedSuitShade}
          trimColor={trimColor}
        />

        {/* 4. NECK-PIVOTED HEAD INSIDE CLEAR BUBBLE SPACE HELMET */}
        <g transform={`rotate(${clampedHeadTilt.toFixed(2)}, 0, -112)`}>
          {/* Outer helmet back shell & comm pods */}
          <ShadowEdgeRect x={-72} y={-190} width={16} height={36} rx={6} fill={trimColor} baseWidth={3.4} />
          <ShadowEdgeRect x={56} y={-190} width={16} height={36} rx={6} fill={trimColor} baseWidth={3.4} />
          <line x1={-64} y1={-190} x2={-64} y2={-224} stroke={WARM_INK} strokeWidth={5} strokeLinecap="round" />
          <circle cx={-64} cy={-228} r={6} fill="#FDE047" {...variableInkStyle(2.6)} />

          {/* Helmet Rear Cushion */}
          <ShadowEdgeEllipse cx={0} cy={-174} rx={64} ry={62} fill={resolvedSuitColor} baseWidth={4.5} />
          {/* Inner dark suit cavity around head */}
          <ellipse cx={0} cy={-172} rx={50} ry={48} fill="#1E293B" {...variableInkStyle(3.4)} />

          {/* Expressive Head & Neck */}
          <g transform="translate(0, -172)">
            {/* Face Contour */}
            <ShadowEdgeEllipse cx={0} cy={2} rx={41} ry={42} fill={SPACE_PALETTE.skinBase} baseWidth={3.8} />
            {/* Stylized hair tufts */}
            <path
              d="M -38 -10 C -38 -38 2 -46 34 -26 C 24 -38 -20 -44 -38 -10 Z"
              fill={SPACE_PALETTE.hairDark}
            />
            <path
              d="M -34 -14 Q -12 -36 16 -32 Q 30 -30 38 -12 Q 20 -26 -4 -22 Q -22 -24 -34 -14 Z"
              fill={SPACE_PALETTE.hairDark}
              {...variableInkStyle(2.8)}
            />

            {/* Layered Anubis-Grade Eyes: Sclera + Iris + Pupil + Dual Catchlights */}
            {[leftEyeX, rightEyeX].map((ex, idx) => (
              <g key={`eye-${idx}`} transform={`translate(${ex}, -2)`}>
                {blinking ? (
                  <path d="M -11 2 Q 0 9 11 2" fill="none" stroke={WARM_INK} strokeWidth={3.8} strokeLinecap="round" />
                ) : (
                  <g>
                    <ellipse cx={0} cy={0} rx={12} ry={13} fill={SPACE_PALETTE.sclera} {...variableInkStyle(3.2)} />
                    <circle cx={gx * 0.65} cy={gy * 0.65} r={6.8} fill={irisColor} {...variableInkStyle(1.8)} />
                    <circle cx={gx * 0.72} cy={gy * 0.72} r={3.6} fill={WARM_INK} />
                    {/* Dual specular catchlights */}
                    <circle cx={gx * 0.45 - 2.6} cy={gy * 0.45 - 2.8} r={2.3} fill="#FFFFFF" />
                    <circle cx={gx * 0.45 + 2.4} cy={gy * 0.45 + 2.2} r={1.2} fill="#FFFFFF" />
                  </g>
                )}
              </g>
            ))}

            {/* Tapered Wedge Brows */}
            <path d={leftBrowPath} fill={SPACE_PALETTE.hairDark} stroke={WARM_INK} strokeWidth={2.2} />
            <path d={rightBrowPath} fill={SPACE_PALETTE.hairDark} stroke={WARM_INK} strokeWidth={2.2} />

            {/* Crisp Nose Bridge */}
            <path
              d={`M ${(2 * dirSign).toFixed(1)} 2 Q ${(8 * dirSign).toFixed(1)} 10 ${(2 * dirSign).toFixed(1)} 13`}
              fill="none"
              stroke={SPACE_PALETTE.skinShade}
              strokeWidth={3.2}
              strokeLinecap="round"
            />

            {/* Asymmetric Cartoon Mouth + Talking Viseme */}
            <path
              d={mouth.d}
              fill={mouth.fill}
              stroke={WARM_INK}
              strokeWidth={3.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {mouth.teethPath ? <path d={mouth.teethPath} fill="#FFFFFF" /> : null}
            {mouth.tonguePath ? <path d={mouth.tonguePath} fill="#FB7185" /> : null}
          </g>

          {/* Translucent Glass Visor Dome + Specular Rim */}
          <ellipse
            cx={0}
            cy={-172}
            rx={56}
            ry={54}
            fill={resolvedVisorFill}
            stroke={SPACE_PALETTE.visorRim}
            strokeWidth={4.2}
          />
          <path
            d="M -36 -208 Q -12 -224 18 -212"
            fill="none"
            stroke="rgba(255, 255, 255, 0.78)"
            strokeWidth={5.5}
            strokeLinecap="round"
          />
          <circle cx={-40} cy={-196} r={3.5} fill="rgba(255, 255, 255, 0.75)" />
        </g>
      </g>
    </g>
  );
};
