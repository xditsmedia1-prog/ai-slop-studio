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
  popOvershoot,
  variableInkStyle,
} from "./puppetCraft";

export const SW_PUPPET_PALETTE = {
  ink: WARM_INK,
  ivoryCloak: "#F6F1E2",
  ivoryLit: "#FFFDF6",
  ivoryShade: "#D9D0BA",
  gold: "#F2BA42",
  goldLit: "#FDE27A",
  goldShade: "#C4861C",
  emerald: "#169B66",
  emeraldLit: "#3CD28D",
  emeraldDark: "#0E6844",
  steel: "#C7D0DF",
  steelLit: "#EEF3FA",
  steelShade: "#8894AA",
  strangeIndigo: "#294787",
  strangeIndigoLit: "#3D62B0",
  strangeIndigoShade: "#1C3161",
  sheriffSlate: "#2A4D69",
  sheriffSlateLit: "#3F6D91",
  crimsonCloak: "#D43C4A",
  crimsonLit: "#EC5D6B",
  crimsonShade: "#94212E",
  skinWarm: "#E6A982",
  skinLit: "#F2BD9B",
  skinShade: "#C1825B",
  skinPale: "#ECC2A3",
  skinPaleShade: "#CE9F7E",
  reedSuitWhite: "#EFF4FA",
  reedSuitLit: "#FFFFFF",
  reedSuitShade: "#C6D3E5",
  reedBlue: "#2E6FD8",
  pantherNavy: "#2D3650",
  pantherLit: "#45537A",
  pantherShade: "#1D2336",
  silverTrim: "#D4E1F4",
  milesNavy: "#252B43",
  milesLit: "#374166",
  milesRed: "#E03846",
  thanosSkin: "#8D66B8",
  thanosSkinLit: "#A982D4",
  thanosSkinShade: "#664390",
  thanosArmorDark: "#243566",
  thanosArmorLit: "#395294",
  owenCoat: "#586B55",
  owenCoatLit: "#71876E",
  owenShirt: "#325859",
  sclera: "#FFF7E6",
  pupil: "#1B1420",
  whitePaper: "#FFFDF7",
} as const;

export type PuppetFacing = "left" | "right" | "front";

export interface BaseSWPuppetProps {
  x?: number;
  y?: number;
  scale?: number;
  facing?: PuppetFacing;
  expression?: BrowExpression;
  frame?: number;
  gazeX?: number;
  gazeY?: number;
  talkEnergy?: number;
  blinkSeed?: number;
  showLowerBody?: boolean;
  showShadow?: boolean;
}

function facingFlip(facing: PuppetFacing): number {
  return facing === "left" ? -1 : 1;
}

/* ============================================================================
 * SHARED ANUBIS-STANDARD ANATOMY BUILDING BLOCKS
 * ============================================================================ */

export interface MarvelArmJointSpec {
  elbowX: number;
  elbowY: number;
  handX: number;
  handY: number;
  handAngle: number;
  palmOpen?: boolean;
}

/**
 * Two-segment articulated bent-elbow arm matching AnubisPuppetRig.tsx:
 * unified bottom-right shadow ink underlay -> seamless tapered upper/forearm fills ->
 * wrist cuff -> sculpted thumb-and-mitten palm or knuckle-lined fist.
 */
const MarvelArticulatedArm: React.FC<{
  side: "left" | "right";
  shoulderX: number;
  shoulderY: number;
  spec: MarvelArmJointSpec;
  sleeveColor: string;
  sleeveLitColor: string;
  handColor: string;
  cuffColor?: string;
  cuffTrimColor?: string;
  upperRadius?: number;
  elbowRadius?: number;
  wristRadius?: number;
  hideHand?: boolean;
}> = ({
  side,
  shoulderX,
  shoulderY,
  spec,
  sleeveColor,
  sleeveLitColor,
  handColor,
  cuffColor = SW_PUPPET_PALETTE.gold,
  cuffTrimColor,
  upperRadius = 15,
  elbowRadius = 12.5,
  wristRadius = 10.5,
  hideHand = false,
}) => {
  const { elbowX, elbowY, handX, handY, handAngle, palmOpen } = spec;
  const dir = side === "left" ? -1 : 1;

  const lenUpper = Math.max(1, Math.hypot(elbowX, elbowY));
  const ux = -elbowY / lenUpper;
  const uy = elbowX / lenUpper;

  const upperPath = [
    `M ${(ux * upperRadius).toFixed(1)} ${(uy * upperRadius).toFixed(1)}`,
    `L ${(elbowX + ux * elbowRadius).toFixed(1)} ${(elbowY + uy * elbowRadius).toFixed(1)}`,
    `A ${elbowRadius} ${elbowRadius} 0 0 1 ${(elbowX - ux * elbowRadius).toFixed(1)} ${(elbowY - uy * elbowRadius).toFixed(1)}`,
    `L ${(-ux * upperRadius).toFixed(1)} ${(-uy * upperRadius).toFixed(1)}`,
    `A ${upperRadius} ${upperRadius} 0 0 1 ${(ux * upperRadius).toFixed(1)} ${(uy * upperRadius).toFixed(1)}`,
    "Z",
  ].join(" ");

  const dxFore = handX - elbowX;
  const dyFore = handY - elbowY;
  const lenFore = Math.max(1, Math.hypot(dxFore, dyFore));
  const fx = -dyFore / lenFore;
  const fy = dxFore / lenFore;

  const forePath = [
    `M ${(elbowX + fx * elbowRadius).toFixed(1)} ${(elbowY + fy * elbowRadius).toFixed(1)}`,
    `L ${(handX + fx * wristRadius).toFixed(1)} ${(handY + fy * wristRadius).toFixed(1)}`,
    `L ${(handX - fx * wristRadius).toFixed(1)} ${(handY - fy * wristRadius).toFixed(1)}`,
    `L ${(elbowX - fx * elbowRadius).toFixed(1)} ${(elbowY - fy * elbowRadius).toFixed(1)}`,
    "Z",
  ].join(" ");

  const cuffT = 0.78;
  const cuffX = lerp(elbowX, handX, cuffT);
  const cuffY = lerp(elbowY, handY, cuffT);
  const cuffDeg = (Math.atan2(dyFore, dxFore) * 180) / Math.PI;
  const shadow = getShadowOffsetProps(4.0, 1.95);

  return (
    <g transform={`translate(${shoulderX}, ${shoulderY})`}>
      {/* Unified bottom-right shadow ink underlay (zero elbow seam) */}
      <g transform={`translate(${shadow.dx}, ${shadow.dy})`}>
        <circle cx={0} cy={0} r={upperRadius} fill={WARM_INK} stroke={WARM_INK} strokeWidth={shadow.strokeWidth} />
        <path d={upperPath} fill={WARM_INK} stroke={WARM_INK} strokeWidth={shadow.strokeWidth} strokeLinejoin="round" />
        <path d={forePath} fill={WARM_INK} stroke={WARM_INK} strokeWidth={shadow.strokeWidth} strokeLinejoin="round" />
        <circle cx={elbowX} cy={elbowY} r={elbowRadius} fill={WARM_INK} stroke={WARM_INK} strokeWidth={shadow.strokeWidth} />
      </g>

      {/* Unified base ink outline */}
      <circle cx={0} cy={0} r={upperRadius} fill={WARM_INK} stroke={WARM_INK} strokeWidth={4} />
      <path d={upperPath} fill={WARM_INK} stroke={WARM_INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={forePath} fill={WARM_INK} stroke={WARM_INK} strokeWidth={4} strokeLinejoin="round" />
      <circle cx={elbowX} cy={elbowY} r={elbowRadius} fill={WARM_INK} stroke={WARM_INK} strokeWidth={4} />

      {/* Seamless arm fills */}
      <circle cx={0} cy={0} r={upperRadius} fill={sleeveColor} />
      <path d={upperPath} fill={sleeveColor} />
      <path d={forePath} fill={sleeveColor} />
      <circle cx={elbowX} cy={elbowY} r={elbowRadius} fill={sleeveColor} />

      {/* Subtle lit highlight edge along upper arm */}
      <path
        d={`M ${(ux * (upperRadius - 4.5)).toFixed(1)} ${(uy * (upperRadius - 4.5)).toFixed(1)} L ${(elbowX + ux * (elbowRadius - 3.5)).toFixed(1)} ${(elbowY + uy * (elbowRadius - 3.5)).toFixed(1)}`}
        stroke={sleeveLitColor}
        strokeWidth={3.6}
        strokeLinecap="round"
        opacity={0.78}
      />

      {/* Sculpted forearm/wrist cuff */}
      <g transform={`translate(${cuffX.toFixed(1)}, ${cuffY.toFixed(1)}) rotate(${cuffDeg.toFixed(1)})`}>
        <ShadowEdgeRect x={-6.5} y={-12} width={13} height={24} rx={3} fill={cuffColor} baseWidth={3} />
        {cuffTrimColor ? <rect x={-2.5} y={-11} width={5} height={22} fill={cuffTrimColor} /> : null}
      </g>

      {/* Stylized thumb-and-mitten palm or knuckle-lined fist */}
      {!hideHand ? (
        <g transform={`translate(${handX.toFixed(1)}, ${handY.toFixed(1)}) rotate(${handAngle.toFixed(1)})`}>
          {palmOpen ? (
            <ShadowEdgePath
              d={`M ${-10 * dir} -6 Q ${-3 * dir} -16 ${6 * dir} -13 Q ${11 * dir} -10 ${7 * dir} -4 L ${18 * dir} -5 Q ${22 * dir} 0 ${16 * dir} 4 L ${17 * dir} 8 Q ${8 * dir} 13 ${-9 * dir} 8 Z`}
              fill={handColor}
              baseWidth={3.4}
            />
          ) : (
            <g>
              <ShadowEdgeEllipse cx={0} cy={0} rx={11.5} ry={9.8} fill={handColor} baseWidth={3.4} />
              <path d="M -4 -3.5 L 5 -3.5 M -4 2 L 5 2" stroke={WARM_INK} strokeWidth={2} strokeLinecap="round" opacity={0.55} />
            </g>
          )}
        </g>
      ) : null}
    </g>
  );
};

/**
 * Shared Anubis-standard layered character eyes with cornea/iris, dark pupil,
 * dual white specular catchlights, tapered wedge brows, and clean 3-frame blinking.
 */
const LayeredEyePair: React.FC<{
  leftX: number;
  rightX: number;
  y: number;
  rx?: number;
  ry?: number;
  scleraColor?: string;
  irisColor: string;
  pupilColor?: string;
  gx: number;
  gy: number;
  blink: boolean;
  blinkStroke?: string;
  expression: BrowExpression;
  browY: number;
  browWidth?: number;
  browThickness?: number;
  browColor?: string;
}> = ({
  leftX,
  rightX,
  y,
  rx = 8,
  ry = 9.2,
  scleraColor = SW_PUPPET_PALETTE.sclera,
  irisColor,
  pupilColor = SW_PUPPET_PALETTE.pupil,
  gx,
  gy,
  blink,
  blinkStroke = WARM_INK,
  expression,
  browY,
  browWidth = 17,
  browThickness = 4.6,
  browColor = WARM_INK,
}) => (
  <g>
    {[leftX, rightX].map((ex, idx) => (
      <g key={`leye-${idx}`} transform={`translate(${ex}, ${y})`}>
        {blink ? (
          <path d={`M ${-rx * 0.9} 1 Q 0 ${ry * 0.5} ${rx * 0.9} 1`} fill="none" stroke={blinkStroke} strokeWidth={3.2} strokeLinecap="round" />
        ) : (
          <g>
            <ellipse cx={0} cy={0} rx={rx} ry={ry} fill={scleraColor} {...variableInkStyle(2.6)} />
            <circle cx={gx} cy={gy} r={rx * 0.62} fill={irisColor} {...variableInkStyle(1.6)} />
            <circle cx={gx} cy={gy} r={rx * 0.32} fill={pupilColor} />
            <circle cx={gx - rx * 0.24} cy={gy - ry * 0.26} r={Math.max(1.6, rx * 0.22)} fill="#FFFFFF" />
            <circle cx={gx + rx * 0.2} cy={gy + ry * 0.2} r={Math.max(1.0, rx * 0.11)} fill="#FFFFFF" opacity={0.82} />
          </g>
        )}
      </g>
    ))}
    <path d={buildWedgeBrowPath("left", expression, { cx: leftX, cy: browY, width: browWidth, thickness: browThickness })} fill={browColor} {...variableInkStyle(1.8)} />
    <path d={buildWedgeBrowPath("right", expression, { cx: rightX, cy: browY, width: browWidth, thickness: browThickness })} fill={browColor} {...variableInkStyle(1.8)} />
  </g>
);

/**
 * Shared sculpted legs, knee contours, and cuffed boots anchored at y = 0 floor.
 */
const GroundedBootedLegs: React.FC<{
  legColor: string;
  legLitColor: string;
  bootColor: string;
  cuffColor: string;
  stride?: number;
  spreadX?: number;
}> = ({
  legColor,
  legLitColor,
  bootColor,
  cuffColor,
  stride = 0,
  spreadX = 20,
}) => (
  <g>
    {[
      { sign: -1, dx: stride },
      { sign: 1, dx: -stride },
    ].map(({ sign, dx }, idx) => (
      <g key={`leg-${idx}`} transform={`translate(${(sign * spreadX + dx).toFixed(1)}, 0)`}>
        {/* Tapered sculpted thigh & calf */}
        <ShadowEdgePath
          d={`M ${sign === -1 ? -14 : -13} -96 L ${sign === -1 ? 13 : 14} -96 L 12 -32 L -12 -32 Z`}
          fill={legColor}
          baseWidth={3.8}
        />
        <path d="M -6 -88 L -7 -38" stroke={legLitColor} strokeWidth={4} strokeLinecap="round" opacity={0.75} />
        {/* Knee guard */}
        <ShadowEdgeEllipse cx={0} cy={-54} rx={11.5} ry={6.5} fill={cuffColor} baseWidth={2.6} />
        {/* Sculpted armored boot cuff & sole */}
        <ShadowEdgePath
          d="M -13 -36 L 13 -36 L 15 -14 L -15 -14 Z"
          fill={cuffColor}
          baseWidth={3.2}
        />
        <ShadowEdgePath
          d={`M -14 -14 L 14 -14 L ${sign === 1 ? 22 : 16} -2 Q 0 3 ${sign === -1 ? -22 : -16} -2 Z`}
          fill={bootColor}
          baseWidth={3.6}
        />
      </g>
    ))}
  </g>
);

/* ============================================================================
 * INTERACTIVE CODED PROPS (Rich Flat-Vector Craft)
 * ============================================================================ */

export const CollidingEarthsIncursionProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  progress?: number;
  frame?: number;
}> = ({ x = 0, y = 0, scale = 1, progress = 0.5, frame = 0 }) => {
  const uid = useId().replace(/:/g, "");
  const gap = lerp(195, 92, clamp(progress, 0, 1));
  const arcPulse = 0.65 + 0.35 * Math.sin(frame * 0.28);

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <defs>
        <clipPath id={`e616-${uid}`}>
          <circle cx={-gap} cy={0} r={86} />
        </clipPath>
        <clipPath id={`e1610-${uid}`}>
          <circle cx={gap} cy={0} r={86} />
        </clipPath>
      </defs>

      {/* Atmospheric glow behind Earth-616 (Azure ocean + green continents + clouds) */}
      <circle cx={-gap} cy={0} r={106} fill="rgba(56, 189, 248, 0.28)" />
      <ShadowEdgeEllipse cx={-gap} cy={0} rx={86} ry={86} fill="#2563EB" baseWidth={4.2} />
      <g clipPath={`url(#e616-${uid})`}>
        <path
          d={`M ${-gap - 65} -55 Q ${-gap - 12} -32 ${-gap - 24} 18 Q ${-gap - 44} 58 ${-gap - 80} 42 Z`}
          fill="#22C55E"
          stroke={WARM_INK}
          strokeWidth={2.4}
        />
        <path
          d={`M ${-gap + 8} -68 Q ${-gap + 68} -48 ${-gap + 64} 12 Q ${-gap + 32} 54 ${-gap + 4} 24 Z`}
          fill="#16A34A"
          stroke={WARM_INK}
          strokeWidth={2.4}
        />
        {/* Swirling white cloud ribbons */}
        <path
          d={`M ${-gap - 75} -18 Q ${-gap} -38 ${-gap + 74} -12`}
          fill="none"
          stroke="#F8FAFC"
          strokeWidth={8}
          strokeLinecap="round"
          opacity={0.78}
        />
        <path
          d={`M ${-gap - 54} 42 Q ${-gap + 10} 26 ${-gap + 68} 48`}
          fill="none"
          stroke="#F8FAFC"
          strokeWidth={6}
          strokeLinecap="round"
          opacity={0.72}
        />
      </g>
      <circle cx={-gap} cy={0} r={86} fill="none" stroke={WARM_INK} strokeWidth={4.2} />

      {/* Atmospheric glow behind Earth-1610 (Ultimate Crimson Sky + Amber Continents) */}
      <circle cx={gap} cy={0} r={106} fill="rgba(239, 68, 68, 0.30)" />
      <ShadowEdgeEllipse cx={gap} cy={0} rx={86} ry={86} fill="#DC2626" baseWidth={4.2} />
      <g clipPath={`url(#e1610-${uid})`}>
        <path
          d={`M ${gap - 52} -62 Q ${gap + 14} -44 ${gap + 22} 8 Q ${gap - 16} 48 ${gap - 68} 22 Z`}
          fill="#F59E0B"
          stroke={WARM_INK}
          strokeWidth={2.4}
        />
        <path
          d={`M ${gap + 18} 12 Q ${gap + 72} -6 ${gap + 76} 56 L ${gap + 6} 66 Z`}
          fill="#EA580C"
          stroke={WARM_INK}
          strokeWidth={2.4}
        />
        <path
          d={`M ${gap - 66} -10 Q ${gap} -28 ${gap + 72} -4`}
          fill="none"
          stroke="#FEF08A"
          strokeWidth={7}
          strokeLinecap="round"
          opacity={0.74}
        />
      </g>
      <circle cx={gap} cy={0} r={86} fill="none" stroke={WARM_INK} strokeWidth={4.2} />

      {/* Crackling orange-violet Incursion Lightning Zone between both worlds */}
      <ellipse cx={0} cy={0} rx={64} ry={96} fill="rgba(249, 115, 22, 0.28)" opacity={arcPulse} />
      <path
        d={`M -16 -76 L 12 -42 L -14 -12 L 18 18 L -8 52 L 14 82`}
        fill="none"
        stroke="#F97316"
        strokeWidth={11}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.9 * arcPulse}
      />
      <path
        d={`M -16 -76 L 12 -42 L -14 -12 L 18 18 L -8 52 L 14 82`}
        fill="none"
        stroke="#FFFDF7"
        strokeWidth={4.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={`M 28 -48 L -6 -22 L 16 4 L -12 36`}
        fill="none"
        stroke="#A855F7"
        strokeWidth={5.5}
        strokeLinecap="round"
        opacity={0.85 * arcPulse}
      />
    </g>
  );
};

export const CheeseburgerProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rotation?: number;
  glow?: number;
}> = ({ x = 0, y = 0, scale = 1, rotation = 0, glow = 0.85 }) => (
  <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rotation.toFixed(1)}) scale(${scale.toFixed(3)})`}>
    {/* Warm radiant burger halo */}
    <ellipse cx={0} cy={0} rx={48} ry={38} fill={`rgba(251, 191, 36, ${(0.34 * glow).toFixed(2)})`} />
    <circle cx={-34} cy={-18} r={4} fill="#FEF08A" opacity={0.85} />
    <circle cx={36} cy={-14} r={3.5} fill="#FFFDF7" opacity={0.9} />
    {/* Crinkled parchment wrapper cup */}
    <ShadowEdgePath d="M -29 5 L -22 28 L 23 28 L 31 4 L 16 10 L -16 10 Z" fill="#F8F1DA" baseWidth={2.8} />
    {/* Lower bun */}
    <ShadowEdgePath d="M -25 2 L 25 2 C 27 16 -27 16 -25 2 Z" fill="#DFA24F" baseWidth={2.8} />
    {/* Crisp wavy emerald lettuce */}
    <ShadowEdgePath
      d="M -28 -2 Q -18 -8 -9 -2 Q 0 -9 10 -2 Q 19 -8 28 -2 L 24 4 L -24 4 Z"
      fill="#22C55E"
      baseWidth={2.2}
    />
    {/* Seared patty + oozing melted cheddar triangle */}
    <ShadowEdgeRect x={-27} y={-10} width={54} height={11} rx={5.5} fill="#6F3C25" baseWidth={2.8} />
    <ShadowEdgePath d="M -23 -10 L 23 -10 L 15 6 L 4 -3 L -9 7 Z" fill="#FACC15" baseWidth={2.3} />
    {/* Glossy golden sesame top bun */}
    <ShadowEdgePath d="M -27 -10 C -27 -31 27 -31 27 -10 Z" fill="#ECA94D" baseWidth={3} />
    <path d="M -18 -20 C -8 -25 8 -25 17 -19" fill="none" stroke="#FDE68A" strokeWidth={3.5} strokeLinecap="round" opacity={0.78} />
    {[
      [-11, -19],
      [0, -22],
      [12, -18],
      [-5, -14],
      [8, -14],
    ].map(([sx, sy], i) => (
      <ellipse key={`ses-${i}`} cx={sx} cy={sy} rx={2.7} ry={1.3} fill="#FFFBEB" />
    ))}
  </g>
);

export const InfinityGauntletProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rotation?: number;
  flare?: number;
}> = ({ x = 0, y = 0, scale = 1, rotation = 0, flare = 0.9 }) => {
  const stones = [
    { cx: -15, cy: -16, fill: "#A855F7" }, // Power
    { cx: -5, cy: -22, fill: "#38BDF8" },  // Space
    { cx: 6, cy: -22, fill: "#EF4444" },   // Reality
    { cx: 16, cy: -16, fill: "#F97316" },  // Soul
    { cx: 0, cy: -3, fill: "#FACC15" },    // Mind
    { cx: -19, cy: 1, fill: "#22C55E" },   // Time
  ];
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rotation.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <circle cx={0} cy={-6} r={48} fill={`rgba(250, 204, 21, ${(0.36 * flare).toFixed(2)})`} />
      {/* Sculpted gold gauntlet forearm cuff + knuckles */}
      <ShadowEdgePath
        d="M -18 32 L -23 -6 C -25 -24 -14 -34 0 -34 C 14 -34 25 -24 23 -6 L 18 32 Z"
        fill={SW_PUPPET_PALETTE.gold}
        baseWidth={3.5}
      />
      <path d="M -14 26 L -16 -6 C -16 -18 -8 -24 0 -24" fill="none" stroke={SW_PUPPET_PALETTE.goldLit} strokeWidth={4} strokeLinecap="round" opacity={0.85} />
      <ShadowEdgeRect x={-18} y={10} width={36} height={11} rx={3} fill={SW_PUPPET_PALETTE.goldShade} baseWidth={2.5} />
      {/* Thumb armor plate */}
      <ShadowEdgePath d="M -21 -6 Q -31 -4 -28 8 L -18 12 Z" fill={SW_PUPPET_PALETTE.goldLit} baseWidth={2.6} />
      {/* 6 glowing faceted Infinity Stones */}
      {stones.map((st, idx) => (
        <g key={`gem-${idx}`}>
          <circle cx={st.cx} cy={st.cy} r={7.5} fill={st.fill} opacity={0.44 * flare} />
          <ellipse cx={st.cx} cy={st.cy} rx={4.2} ry={5.4} fill={st.fill} stroke={WARM_INK} strokeWidth={1.9} />
          <circle cx={st.cx - 1.2} cy={st.cy - 1.8} r={1.3} fill="#FFFFFF" opacity={0.9} />
        </g>
      ))}
    </g>
  );
};

export const CosmicOrbProp: React.FC<{
  x?: number;
  y?: number;
  radius?: number;
  color?: string;
  coreColor?: string;
  frame?: number;
}> = ({ x = 0, y = 0, radius = 34, color = "#34D399", coreColor = "#FFFBEB", frame = 0 }) => {
  const pulse = 1 + Math.sin(frame * 0.16) * 0.08;
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${pulse.toFixed(3)})`}>
      <circle cx={0} cy={0} r={radius * 1.65} fill={color} opacity={0.26} />
      <circle cx={0} cy={0} r={radius} fill={color} stroke={WARM_INK} strokeWidth={3.4} />
      <circle cx={-radius * 0.2} cy={-radius * 0.2} r={radius * 0.54} fill={coreColor} opacity={0.88} />
      <ellipse
        cx={0}
        cy={0}
        rx={radius * 1.44}
        ry={radius * 0.36}
        fill="none"
        stroke={coreColor}
        strokeWidth={3.2}
        transform={`rotate(${(frame * 2.2).toFixed(1)})`}
      />
    </g>
  );
};

export const MoleculeBombProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  frame?: number;
  shatter?: number;
}> = ({ x = 0, y = 0, scale = 1, frame = 0, shatter = 0 }) => {
  const nodes = Array.from({ length: 8 }).map((_, i) => {
    const a = (i / 8) * Math.PI * 2 + frame * 0.015;
    const dist = 56 + shatter * 95;
    return { cx: Math.cos(a) * dist, cy: Math.sin(a) * dist };
  });
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <circle cx={0} cy={0} r={104 + shatter * 85} fill="rgba(52, 211, 153, 0.25)" />
      {nodes.map((n, i) => (
        <g key={`mb-${i}`}>
          <line x1={0} y1={0} x2={n.cx} y2={n.cy} stroke="#6EE7B7" strokeWidth={3.4} opacity={1 - shatter * 0.45} />
          <circle cx={n.cx} cy={n.cy} r={14} fill="#10B981" stroke={WARM_INK} strokeWidth={3} />
          <circle cx={n.cx - 3.5} cy={n.cy - 3.5} r={5} fill="#FEF08A" />
        </g>
      ))}
      <CosmicOrbProp x={0} y={0} radius={34 + shatter * 18} color="#34D399" frame={frame} />
    </g>
  );
};

export const LifeRaftPodProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  openProgress?: number;
}> = ({ x = 0, y = 0, scale = 1, openProgress = 0.85 }) => {
  const gap = clamp(openProgress, 0, 1) * 52;
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <ellipse cx={0} cy={38} rx={158} ry={24} fill="rgba(22, 16, 30, 0.28)" />
      <ellipse cx={0} cy={-16} rx={78} ry={48} fill="#FDE68A" opacity={0.45 + openProgress * 0.45} />
      <ShadowEdgePath
        d={`M ${-135 - gap} 30 C ${-140 - gap} -55 -60 -95 ${-6 - gap * 0.5} -95 L ${-4 - gap * 0.4} 30 Z`}
        fill={SW_PUPPET_PALETTE.ivoryCloak}
        baseWidth={4}
      />
      <ShadowEdgePath
        d={`M ${4 + gap * 0.4} 30 L ${6 + gap * 0.5} -95 C 60 -95 ${140 + gap} -55 ${135 + gap} 30 Z`}
        fill={SW_PUPPET_PALETTE.reedSuitWhite}
        baseWidth={4}
      />
    </g>
  );
};

export const PatchworkEarthGlobeProp: React.FC<{
  x?: number;
  y?: number;
  radius?: number;
  frame?: number;
}> = ({ x = 0, y = 0, radius = 145, frame = 0 }) => {
  const uid = useId().replace(/:/g, "");
  const R = radius;
  const weldPulse = 0.72 + 0.28 * Math.sin(frame * 0.2);

  // Seamless jagged stitched seams normalized in [-1..1] scaled by R so domains interlock organically
  const p = (nx: number, ny: number) => `${(nx * R).toFixed(1)},${(ny * R).toFixed(1)}`;
  const seamPaths = [
    `M ${p(-0.98, -0.18)} L ${p(-0.62, -0.26)} L ${p(-0.34, -0.04)} L ${p(-0.08, -0.22)} L ${p(0.18, 0.08)} L ${p(-0.14, 0.42)} L ${p(-0.46, 0.56)} L ${p(-0.28, 0.96)}`,
    `M ${p(-0.42, -0.92)} L ${p(-0.18, -0.58)} L ${p(-0.36, -0.34)} L ${p(-0.08, -0.22)} L ${p(0.28, -0.44)} L ${p(0.66, -0.24)} L ${p(0.98, -0.38)}`,
    `M ${p(0.18, 0.08)} L ${p(0.56, 0.02)} L ${p(0.76, 0.26)} L ${p(0.98, 0.14)}`,
    `M ${p(0.14, 0.44)} L ${p(0.46, 0.36)} L ${p(0.74, 0.68)} L ${p(0.42, 0.92)}`,
  ];

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}>
      <defs>
        <clipPath id={`pwGlobe-${uid}`}>
          <circle cx={0} cy={0} r={R} />
        </clipPath>
      </defs>
      <circle cx={0} cy={0} r={R + 28} fill="rgba(16, 185, 129, 0.24)" />
      {/* Base Ocean Blue Sphere */}
      <ShadowEdgeEllipse cx={0} cy={0} rx={R} ry={R} fill="#1D4ED8" baseWidth={4.5} />

      <g clipPath={`url(#pwGlobe-${uid})`}>
        {/* 1. Frozen Ice Waste Domain (Top North) */}
        <path
          d={`M ${p(-1.05, -1.05)} L ${p(1.05, -1.05)} L ${p(1.05, -0.38)} L ${p(0.66, -0.24)} L ${p(0.28, -0.44)} L ${p(-0.08, -0.22)} L ${p(-0.36, -0.34)} L ${p(-0.18, -0.58)} L ${p(-0.42, -0.92)} Z`}
          fill="#BAE6FD"
        />
        <polygon
          points={`${p(-0.12, -0.42)} ${p(0.06, -0.78)} ${p(0.26, -0.46)}`}
          fill="#E0F2FE"
          stroke={WARM_INK}
          strokeWidth={2}
        />
        <polygon
          points={`${p(0.28, -0.44)} ${p(0.52, -0.82)} ${p(0.74, -0.38)}`}
          fill="#7DD3FC"
          stroke={WARM_INK}
          strokeWidth={2}
        />

        {/* 2. Volcanic Muspelheim Domain (Jagged West/South-West) */}
        <path
          d={`M ${p(-1.05, -0.2)} L ${p(-0.62, -0.26)} L ${p(-0.34, -0.04)} L ${p(-0.08, -0.22)} L ${p(0.18, 0.08)} L ${p(-0.14, 0.42)} L ${p(-0.46, 0.56)} L ${p(-0.28, 1.05)} L ${p(-1.05, 1.05)} Z`}
          fill="#DC2626"
        />
        {/* Lava Rivers & Volcanic Peak */}
        <polygon
          points={`${p(-0.78, 0.22)} ${p(-0.56, -0.08)} ${p(-0.32, 0.26)}`}
          fill="#7F1D1D"
          stroke={WARM_INK}
          strokeWidth={2.2}
        />
        <path
          d={`M ${p(-0.56, -0.06)} Q ${p(-0.44, 0.22)} ${p(-0.68, 0.48)} T ${p(-0.42, 0.82)}`}
          fill="none"
          stroke="#FACC15"
          strokeWidth={Math.max(2.5, R * 0.028)}
          strokeLinecap="round"
        />

        {/* 3. Emerald Jungle Domain (Jagged East) */}
        <path
          d={`M ${p(0.08, -0.28)} L ${p(0.66, -0.24)} L ${p(1.05, -0.38)} L ${p(1.05, 0.16)} L ${p(0.76, 0.26)} L ${p(0.56, 0.02)} L ${p(0.18, 0.08)} Z`}
          fill="#10B981"
        />
        <circle cx={R * 0.48} cy={-R * 0.08} r={R * 0.12} fill="#047857" stroke={WARM_INK} strokeWidth={2} />
        <circle cx={R * 0.72} cy={-R * 0.04} r={R * 0.1} fill="#059669" stroke={WARM_INK} strokeWidth={2} />

        {/* 4. Ruined Steel City Domain (South-East) */}
        <path
          d={`M ${p(-0.28, 1.05)} L ${p(-0.46, 0.56)} L ${p(-0.14, 0.42)} L ${p(0.18, 0.08)} L ${p(0.56, 0.02)} L ${p(0.76, 0.26)} L ${p(1.05, 0.14)} L ${p(1.05, 1.05)} Z`}
          fill="#64748B"
        />
        {/* Tilted Skyline Towers & Glow Windows */}
        <g stroke={WARM_INK} strokeWidth={2}>
          <polygon points={`${p(0.16, 0.68)} ${p(0.24, 0.34)} ${p(0.4, 0.38)} ${p(0.32, 0.72)}`} fill="#334155" />
          <polygon points={`${p(0.44, 0.76)} ${p(0.48, 0.28)} ${p(0.64, 0.3)} ${p(0.62, 0.78)}`} fill="#475569" />
          <polygon points={`${p(-0.08, 0.8)} ${p(-0.02, 0.5)} ${p(0.12, 0.54)} ${p(0.08, 0.84)}`} fill="#475569" />
        </g>
        <circle cx={R * 0.55} cy={R * 0.42} r={R * 0.025} fill="#FDE047" />
        <circle cx={R * 0.3} cy={R * 0.48} r={R * 0.025} fill="#FDE047" />

        {/* 5. Doomstadt Amber Stitch Citadel Core */}
        <polygon
          points={`${p(-0.34, -0.04)} ${p(-0.08, -0.22)} ${p(0.22, -0.02)} ${p(0.12, 0.22)} ${p(-0.18, 0.26)}`}
          fill="#F59E0B"
          stroke={WARM_INK}
          strokeWidth={2.4}
        />

        {/* Stitched Jagged Geological Seams + Animated Glowing Welds */}
        {seamPaths.map((d, idx) => (
          <g key={`seam-${idx}`}>
            <path d={d} fill="none" stroke={WARM_INK} strokeWidth={Math.max(4, R * 0.042)} strokeLinejoin="round" strokeLinecap="round" />
            <path
              d={d}
              fill="none"
              stroke="#FEF08A"
              strokeWidth={Math.max(2.2, R * 0.024)}
              strokeDasharray="10 7"
              strokeDashoffset={-frame * 0.9 + idx * 6}
              opacity={weldPulse}
              strokeLinecap="round"
            />
          </g>
        ))}

        {/* Rim Shading Crescent for Spherical Depth */}
        <path
          d={`M ${p(0.2, -1.0)} A ${R} ${R} 0 0 1 ${p(0.2, 1.0)} A ${R * 0.85} ${R} 0 0 0 ${p(0.2, -1.0)} Z`}
          fill="rgba(15, 23, 42, 0.22)"
        />
      </g>
      <circle cx={0} cy={0} r={R} fill="none" stroke={WARM_INK} strokeWidth={4.5} />
    </g>
  );
};

export const EightHourClockProp: React.FC<{
  x?: number;
  y?: number;
  radius?: number;
  frame?: number;
}> = ({ x = 0, y = 0, radius = 92, frame = 0 }) => {
  const handDeg = -35 + Math.sin(frame * 0.14) * 5;
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}>
      <circle cx={0} cy={0} r={radius + 16} fill="rgba(239, 68, 68, 0.24)" />
      <ShadowEdgeEllipse cx={0} cy={0} rx={radius} ry={radius} fill="#FFFDF7" baseWidth={4.2} />
      <circle cx={0} cy={0} r={radius - 13} fill="none" stroke="#EF4444" strokeWidth={5} />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <line
            key={`tick-${i}`}
            x1={Math.cos(a) * (radius - 26)}
            y1={Math.sin(a) * (radius - 26)}
            x2={Math.cos(a) * (radius - 16)}
            y2={Math.sin(a) * (radius - 16)}
            stroke={WARM_INK}
            strokeWidth={3.5}
          />
        );
      })}
      <line x1={0} y1={0} x2={0} y2={-(radius - 42)} stroke={WARM_INK} strokeWidth={6} strokeLinecap="round" />
      <g transform={`rotate(${handDeg.toFixed(1)})`}>
        <line x1={0} y1={0} x2={0} y2={-(radius - 24)} stroke="#EF4444" strokeWidth={4.5} strokeLinecap="round" />
      </g>
      <circle cx={0} cy={0} r={8} fill={WARM_INK} />
    </g>
  );
};

export const ArcaneSpellCircleProp: React.FC<{
  x?: number;
  y?: number;
  radius?: number;
  color?: string;
  frame?: number;
}> = ({ x = 0, y = 0, radius = 58, color = "#F59E0B", frame = 0 }) => (
  <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}>
    <circle cx={0} cy={0} r={radius * 1.15} fill={color} opacity={0.22} />
    <circle cx={0} cy={0} r={radius} fill="none" stroke={color} strokeWidth={4.2} />
    <circle cx={0} cy={0} r={radius * 0.82} fill="none" stroke="#FEF08A" strokeWidth={2.2} strokeDasharray="8 6" />
    <g transform={`rotate(${(frame * 2.4).toFixed(1)})`}>
      <rect x={-radius * 0.62} y={-radius * 0.62} width={radius * 1.24} height={radius * 1.24} fill="none" stroke="#FEF08A" strokeWidth={3} />
    </g>
    <g transform={`rotate(${(-frame * 1.8).toFixed(1)})`}>
      <rect x={-radius * 0.62} y={-radius * 0.62} width={radius * 1.24} height={radius * 1.24} fill="none" stroke={color} strokeWidth={3} />
    </g>
  </g>
);

export const MarvelUniverseOrbClusterProp: React.FC<{
  x?: number;
  y?: number;
  frame?: number;
  revealProgress?: number;
}> = ({ x = 0, y = 0, frame = 0, revealProgress = 1 }) => {
  const worlds = [
    { dx: 0, dy: 0, r: 62, c1: "#3B82F6", c2: "#22C55E" },
    { dx: -150, dy: -65, r: 38, c1: "#F59E0B", c2: "#EF4444" },
    { dx: 155, dy: -55, r: 42, c1: "#8B5CF6", c2: "#38BDF8" },
    { dx: -120, dy: 80, r: 34, c1: "#10B981", c2: "#A7F3D0" },
    { dx: 132, dy: 78, r: 36, c1: "#EC4899", c2: "#FDE047" },
  ];
  const s = clamp(revealProgress, 0.05, 1.2);
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${s.toFixed(3)})`}>
      {worlds.map((w, idx) => {
        const bobY = Math.sin(frame * 0.06 + idx * 1.2) * 8;
        return (
          <g key={`world-${idx}`} transform={`translate(${w.dx}, ${(w.dy + bobY).toFixed(1)})`}>
            {idx > 0 && (
              <line x1={0} y1={0} x2={-w.dx} y2={-w.dy - bobY} stroke="#FEF08A" strokeWidth={2.6} strokeDasharray="7 6" opacity={0.75} />
            )}
            <circle cx={0} cy={0} r={w.r + 12} fill={w.c1} opacity={0.22} />
            <ShadowEdgeEllipse cx={0} cy={0} rx={w.r} ry={w.r} fill={w.c1} baseWidth={3.4} />
            <path
              d={`M ${-w.r * 0.55} ${-w.r * 0.25} Q 0 ${-w.r * 0.65} ${w.r * 0.48} ${-w.r * 0.1} Q ${w.r * 0.2} ${w.r * 0.55} ${-w.r * 0.45} ${w.r * 0.32} Z`}
              fill={w.c2}
              opacity={0.85}
            />
          </g>
        );
      })}
    </g>
  );
};

/* ============================================================================
 * CHARACTER RIG 1: GOD EMPEROR DOOM / CLASSIC DOOM / HEALED VICTOR
 * ============================================================================ */

export type DoomVariant = "god_emperor_ivory" | "classic_green" | "battered_mortal" | "healed_victor";
export type DoomPose =
  | "stand"
  | "reach_orb"
  | "blast"
  | "ward"
  | "shock_recoil"
  | "punch"
  | "throne"
  | "hold_scepter"
  | "lift_mask"
  | "defeat";

function getDoomArms(pose: DoomPose, frame: number): { left: MarvelArmJointSpec; right: MarvelArmJointSpec } {
  const sway = Math.sin(frame * 0.065) * 4;
  switch (pose) {
    case "blast":
      return {
        left: { elbowX: -46, elbowY: 42, handX: -66, handY: 78 + sway * 0.4, handAngle: 20, palmOpen: false },
        right: { elbowX: 48, elbowY: 16, handX: 102, handY: -14 + sway * 0.5, handAngle: 12, palmOpen: true },
      };
    case "ward":
      return {
        left: { elbowX: 38, elbowY: 16, handX: 78, handY: -10 + sway * 0.4, handAngle: -8, palmOpen: true },
        right: { elbowX: 54, elbowY: -6, handX: 112, handY: -22 + sway * 0.4, handAngle: 8, palmOpen: true },
      };
    case "shock_recoil":
      return {
        left: { elbowX: -30, elbowY: 16, handX: -14, handY: -30, handAngle: -16, palmOpen: true },
        right: { elbowX: 44, elbowY: 10, handX: 52, handY: -28, handAngle: 14, palmOpen: true },
      };
    case "punch":
      return {
        left: { elbowX: -48, elbowY: 44, handX: -72, handY: 82, handAngle: 25, palmOpen: false },
        right: { elbowX: 52, elbowY: -8, handX: 114, handY: -14, handAngle: 0, palmOpen: false },
      };
    case "reach_orb":
      return {
        left: { elbowX: -42, elbowY: 50, handX: -72, handY: 24 + sway, handAngle: -20, palmOpen: true },
        right: { elbowX: 48, elbowY: 14, handX: 92, handY: -22 + sway * 0.5, handAngle: 14, palmOpen: true },
      };
    case "hold_scepter":
      return {
        left: { elbowX: -42, elbowY: 44, handX: -24, handY: 74, handAngle: 20, palmOpen: false },
        right: { elbowX: 48, elbowY: 38, handX: 68, handY: -8 + sway * 0.4, handAngle: 8, palmOpen: false },
      };
    case "lift_mask":
      return {
        left: { elbowX: -42, elbowY: 54, handX: -28, handY: 88, handAngle: 35, palmOpen: false },
        right: { elbowX: 48, elbowY: 32, handX: 66, handY: -18, handAngle: -24, palmOpen: true },
      };
    case "defeat":
      return {
        left: { elbowX: -34, elbowY: 58, handX: -42, handY: 102, handAngle: 75, palmOpen: false },
        right: { elbowX: 34, elbowY: 58, handX: 42, handY: 102, handAngle: -75, palmOpen: false },
      };
    default:
      return {
        left: { elbowX: -44, elbowY: 52, handX: -34, handY: 90 + sway * 0.4, handAngle: 55, palmOpen: false },
        right: { elbowX: 44, elbowY: 52, handX: 36, handY: 86 - sway * 0.4, handAngle: -55, palmOpen: false },
      };
  }
}

export const GodEmperorDoomRig: React.FC<
  BaseSWPuppetProps & {
    variant?: DoomVariant;
    pose?: DoomPose;
    propRight?: "none" | "orb" | "scepter" | "forest_scrap";
  }
> = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = "right",
  expression = "stern",
  variant = "god_emperor_ivory",
  pose = "stand",
  propRight = "none",
  frame = 0,
  gazeX = 0,
  gazeY = 0,
  talkEnergy = 0,
  blinkSeed = 11,
  showLowerBody = true,
  showShadow = true,
}) => {
  const isIvory = variant === "god_emperor_ivory";
  const isBattered = variant === "battered_mortal";
  const isHealed = variant === "healed_victor";

  const tunicMain = isIvory
    ? SW_PUPPET_PALETTE.ivoryCloak
    : isBattered
      ? "#5E6B66"
      : SW_PUPPET_PALETTE.emerald;
  const tunicLit = isIvory
    ? SW_PUPPET_PALETTE.ivoryLit
    : isBattered
      ? "#7A8983"
      : SW_PUPPET_PALETTE.emeraldLit;
  const cloakMain = isIvory
    ? SW_PUPPET_PALETTE.ivoryShade
    : isBattered
      ? "#2E5B46"
      : SW_PUPPET_PALETTE.emeraldDark;
  const trimGold = isBattered ? "#9CA3AF" : SW_PUPPET_PALETTE.gold;

  const breathe = 1 + Math.sin(frame * 0.08) * 0.015;
  const capeSway = Math.sin(frame * 0.075) * 3.8 + (pose === "blast" || pose === "punch" || pose === "ward" ? -6 : 0);
  const headTilt =
    clamp((pose === "defeat" ? 6 : pose === "blast" ? -4 : 0) + Math.sin(frame * 0.14) * (1.0 + talkEnergy * 3.8), -6, 6);

  const arms = getDoomArms(pose, frame);
  const blink = isBlinking(frame, blinkSeed);
  const flip = facingFlip(facing);
  const gx = clamp(gazeX, -1, 1) * 3.6;
  const gy = clamp(gazeY, -1, 1) * 2.2;
  const eyeIris = isHealed ? "#5E3B25" : "#34D399";
  const mouthSpec = buildCartoonMouthSpec(expression, { cx: 0, cy: -222, width: 20, talkOpen: talkEnergy });

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${(flip * scale).toFixed(3)}, ${scale.toFixed(3)})`}>
      {showLowerBody && showShadow ? <ellipse cx={0} cy={0} rx={72} ry={17} fill="rgba(22, 16, 30, 0.30)" /> : null}

      {/* 1. Flowing Draped Cloak (pure SVG rotate around upper shoulders) */}
      <g transform={`rotate(${capeSway.toFixed(2)} 0 -200)`}>
        <ShadowEdgePath
          d={`M -52 -204 L -94 ${showLowerBody ? -10 : -52} Q 0 ${showLowerBody ? 4 : -40} 94 ${showLowerBody ? -10 : -52} L 52 -204 Z`}
          fill={cloakMain}
          baseWidth={4.2}
          shadowFactor={1.95}
        />
        <path d={`M -66 -125 L -78 ${showLowerBody ? -20 : -56}`} stroke={tunicLit} strokeWidth={4} strokeLinecap="round" opacity={0.45} />
      </g>

      {/* 2. Grounded Sculpted Legs & Armored Boots */}
      {showLowerBody ? (
        <GroundedBootedLegs
          legColor={SW_PUPPET_PALETTE.steelShade}
          legLitColor={SW_PUPPET_PALETTE.steel}
          bootColor={SW_PUPPET_PALETTE.steel}
          cuffColor={trimGold}
          spreadX={21}
        />
      ) : null}

      {/* Lower Tunic Skirt over Belt */}
      <ShadowEdgePath d="M -38 -96 L 38 -96 L 46 -44 Q 0 -36 -46 -44 Z" fill={tunicMain} baseWidth={3.8} />
      <path d="M -28 -90 L -34 -50" stroke={tunicLit} strokeWidth={4} strokeLinecap="round" opacity={0.65} />

      {/* 3. Sculpted Broad Chest Armor, Gold Belt & Shaded Neck Collar */}
      <g transform={`translate(0, -96) scale(1, ${breathe.toFixed(4)}) translate(0, 96)`}>
        {/* Broad tapered armored torso */}
        <ShadowEdgePath
          d="M -60 -202 Q 0 -216 60 -202 L 38 -98 L -38 -98 Z"
          fill={tunicMain}
          baseWidth={4.4}
          shadowFactor={1.95}
        />
        {/* 2-tone cel armor band highlight */}
        <path d="M -50 -196 Q -18 -204 -4 -194 L -18 -104 L -34 -104 Z" fill={tunicLit} opacity={0.78} />
        <path d="M -38 -150 Q 0 -138 38 -150" fill="none" stroke={WARM_INK} strokeWidth={3} opacity={0.45} />
        {isBattered ? (
          <path d="M -22 -184 L -4 -160 L -16 -136 M 20 -176 L 6 -148" fill="none" stroke={WARM_INK} strokeWidth={3.4} strokeLinecap="round" />
        ) : null}

        {/* Gold belt + buckle + holstered trim */}
        <ShadowEdgeRect x={-40} y={-110} width={80} height={19} rx={5} fill={trimGold} baseWidth={3.4} />
        <ShadowEdgeRect x={-12} y={-113} width={24} height={24} rx={4} fill={SW_PUPPET_PALETTE.goldLit} baseWidth={3} />

        {/* Gold Mantle Clasps & Shaded Neck Gorget */}
        <ShadowEdgePath d="M -34 -216 L 34 -216 L 26 -192 L -26 -192 Z" fill={SW_PUPPET_PALETTE.steelShade} baseWidth={3.4} />
        <ShadowEdgeEllipse cx={-34} cy={-196} rx={12.5} ry={12.5} fill={trimGold} baseWidth={3.2} />
        <ShadowEdgeEllipse cx={34} cy={-196} rx={12.5} ry={12.5} fill={trimGold} baseWidth={3.2} />
        <path d="M -24 -196 Q 0 -184 24 -196" fill="none" stroke={trimGold} strokeWidth={4.5} strokeLinecap="round" />

        {/* Two-Segment Articulated Arms + Gauntleted Hands */}
        <MarvelArticulatedArm
          side="left"
          shoulderX={-54}
          shoulderY={-192}
          spec={arms.left}
          sleeveColor={SW_PUPPET_PALETTE.steel}
          sleeveLitColor={SW_PUPPET_PALETTE.steelLit}
          handColor={SW_PUPPET_PALETTE.steelLit}
          cuffColor={trimGold}
        />

        {/* Scepter anchored behind right hand */}
        {propRight === "scepter" ? (
          <g transform={`translate(${(54 + arms.right.handX).toFixed(1)}, ${(-192 + arms.right.handY).toFixed(1)})`}>
            <ShadowEdgeRect x={-4.5} y={-118} width={9} height={175} rx={4} fill={trimGold} baseWidth={3} />
            <circle cx={0} cy={-124} r={16} fill="#34D399" stroke={WARM_INK} strokeWidth={3.2} />
            <circle cx={-4} cy={-128} r={5} fill="#A7F3D0" />
          </g>
        ) : null}

        <MarvelArticulatedArm
          side="right"
          shoulderX={54}
          shoulderY={-192}
          spec={arms.right}
          sleeveColor={SW_PUPPET_PALETTE.steel}
          sleeveLitColor={SW_PUPPET_PALETTE.steelLit}
          handColor={SW_PUPPET_PALETTE.steelLit}
          cuffColor={trimGold}
        />

        {propRight === "orb" ? (
          <CosmicOrbProp x={54 + arms.right.handX + 18} y={-192 + arms.right.handY - 6} radius={26} frame={frame} />
        ) : null}
        {propRight === "forest_scrap" ? (
          <g transform={`translate(${(54 + arms.right.handX + 14).toFixed(1)}, ${(-192 + arms.right.handY - 8).toFixed(1)})`}>
            <ShadowEdgePath d="M -30 8 L 30 8 L 20 -14 L -20 -14 Z" fill="#22C55E" baseWidth={2.8} />
            <rect x={-6} y={-34} width={12} height={24} fill="#92400E" stroke={WARM_INK} strokeWidth={2.2} />
          </g>
        ) : null}
        {pose === "lift_mask" ? (
          <g transform={`translate(${(54 + arms.right.handX + 20).toFixed(1)}, ${(-192 + arms.right.handY - 8).toFixed(1)}) rotate(-14)`}>
            <ShadowEdgePath
              d="M -21 -24 L 21 -24 L 18 14 L 0 26 L -18 14 Z"
              fill={SW_PUPPET_PALETTE.steel}
              baseWidth={3.2}
            />
            <path d="M -13 -6 L -4 -6 M 4 -6 L 13 -6" stroke={WARM_INK} strokeWidth={3.4} strokeLinecap="round" />
            <path d="M -10 10 L 10 10" stroke={WARM_INK} strokeWidth={3} strokeLinecap="round" />
          </g>
        ) : null}

        {/* 4. Neck-Pivoted Sculpted Hood + Angular Steel Mask (or Healed Victor) */}
        <g transform={`rotate(${headTilt.toFixed(2)} 0 -206)`}>
          {!isHealed ? (
            <g>
              {/* Multi-fold Sculpted Hood */}
              <ShadowEdgePath
                d="M -42 -200 C -48 -274 -18 -294 0 -294 C 18 -294 48 -274 42 -200 L 24 -206 L -24 -206 Z"
                fill={tunicMain}
                baseWidth={4.2}
              />
              <path d="M -32 -254 C -20 -282 0 -288 14 -282" fill="none" stroke={tunicLit} strokeWidth={4.5} strokeLinecap="round" opacity={0.7} />

              {/* Angular Brushed-Steel Doom Mask */}
              <ShadowEdgePath
                d="M -28 -258 L 0 -264 L 28 -258 L 24 -216 L 0 -204 L -24 -216 Z"
                fill={SW_PUPPET_PALETTE.steel}
                baseWidth={3.6}
              />
              <path d="M -22 -254 L -2 -258 L -6 -212 L -20 -220 Z" fill={SW_PUPPET_PALETTE.steelLit} opacity={0.72} />
              {/* Brow cheek rivets */}
              {[-20, 20].map((rx, idx) => (
                <circle key={`rv-${idx}`} cx={rx} cy={-250} r={2.3} fill={WARM_INK} />
              ))}

              {/* Tapered angular metallic mouth grill (not a flat box) */}
              <ShadowEdgePath d="M -14 -228 L 14 -228 L 11 -213 L -11 -213 Z" fill={SW_PUPPET_PALETTE.steelShade} baseWidth={2.4} />
              {[-7, 0, 7].map((vx, idx) => (
                <line key={`slit-${idx}`} x1={vx} y1={-228} x2={vx * 0.85} y2={-213} stroke={WARM_INK} strokeWidth={2.2} />
              ))}

              {/* Layered Emerald Eyes + Catchlights behind steel visor */}
              <LayeredEyePair
                leftX={-12}
                rightX={12}
                y={-241}
                rx={7.2}
                ry={expression === "shocked" ? 7.0 : 5.6}
                scleraColor={expression === "shocked" ? "#FFFDF7" : "#0F1F1C"}
                irisColor={eyeIris}
                pupilColor="#062B1F"
                gx={gx}
                gy={gy}
                blink={blink}
                blinkStroke={SW_PUPPET_PALETTE.emeraldLit}
                expression={expression}
                browY={-251}
                browWidth={16}
                browThickness={3.8}
              />
            </g>
          ) : (
            <g>
              {/* Healed Victor von Doom face */}
              <ShadowEdgePath
                d="M -28 -244 C -28 -278 28 -278 28 -244 L 24 -218 Q 0 -198 -24 -218 Z"
                fill={SW_PUPPET_PALETTE.skinWarm}
                baseWidth={3.8}
              />
              {/* Sculpted dark hair with silver Latverian temple streaks */}
              <ShadowEdgePath
                d="M -30 -248 C -32 -286 30 -288 30 -248 C 14 -260 -14 -260 -30 -248 Z"
                fill="#2F2326"
                baseWidth={3.4}
              />
              <path d="M -28 -246 L -20 -259 L -18 -246 Z M 28 -246 L 20 -259 L 18 -246 Z" fill="#CBD5E1" />
              <LayeredEyePair
                leftX={-11}
                rightX={11}
                y={-241}
                rx={7.2}
                ry={5.0}
                irisColor="#5E3B25"
                gx={gx}
                gy={gy}
                blink={blink}
                expression={expression}
                browY={-251}
                browWidth={15}
                browThickness={3.2}
              />
              <path d={mouthSpec.d} fill={mouthSpec.fill} stroke={WARM_INK} strokeWidth={2.5} strokeLinecap="round" />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
 * CHARACTER RIG 2: DOCTOR STRANGE / SHERIFF STRANGE
 * ============================================================================ */

function getStrangeArms(pose: string, frame: number): { left: MarvelArmJointSpec; right: MarvelArmJointSpec } {
  const sway = Math.sin(frame * 0.08) * 4;
  if (pose === "cast" || pose === "portal") {
    return {
      left: { elbowX: -40, elbowY: 32, handX: -72, handY: 2 + sway, handAngle: -28, palmOpen: true },
      right: { elbowX: 46, elbowY: 24, handX: 88, handY: -12 - sway * 0.5, handAngle: 14, palmOpen: true },
    };
  }
  if (pose === "blink_refuse") {
    return {
      left: { elbowX: -38, elbowY: 46, handX: -60, handY: 16, handAngle: -25, palmOpen: true },
      right: { elbowX: 42, elbowY: 26, handX: 64, handY: -14, handAngle: -32, palmOpen: true },
    };
  }
  return {
    left: { elbowX: -38, elbowY: 48, handX: -30, handY: 84 + sway * 0.4, handAngle: 50, palmOpen: false },
    right: { elbowX: 38, elbowY: 48, handX: 30, handY: 84 - sway * 0.4, handAngle: -50, palmOpen: false },
  };
}

export const DoctorStrangeRig: React.FC<
  BaseSWPuppetProps & {
    variant?: "sorcerer" | "sheriff";
    pose?: "stand" | "cast" | "blink_refuse" | "portal" | "ash_dissolve";
    ashProgress?: number;
  }
> = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = "right",
  expression = "worried",
  variant = "sorcerer",
  pose = "stand",
  ashProgress = 0,
  frame = 0,
  gazeX = 0,
  gazeY = 0,
  talkEnergy = 0,
  blinkSeed = 23,
  showLowerBody = true,
  showShadow = true,
}) => {
  const isSheriff = variant === "sheriff";
  const tunicColor = isSheriff ? SW_PUPPET_PALETTE.sheriffSlate : SW_PUPPET_PALETTE.strangeIndigo;
  const tunicLit = isSheriff ? SW_PUPPET_PALETTE.sheriffSlateLit : SW_PUPPET_PALETTE.strangeIndigoLit;
  const cloakColor = isSheriff ? SW_PUPPET_PALETTE.ivoryCloak : SW_PUPPET_PALETTE.crimsonCloak;
  const cloakLit = isSheriff ? SW_PUPPET_PALETTE.ivoryLit : SW_PUPPET_PALETTE.crimsonLit;

  const capeSway = Math.sin(frame * 0.08 + 1.2) * 4.2;
  const breathe = 1 + Math.sin(frame * 0.085) * 0.015;
  const headTilt = clamp((pose === "blink_refuse" ? -5 : 0) + Math.sin(frame * 0.14 + 0.7) * (1 + talkEnergy * 3.5), -6, 6);
  const blink = pose === "blink_refuse" || isBlinking(frame, blinkSeed);
  const arms = getStrangeArms(pose, frame);
  const mouthSpec = buildCartoonMouthSpec(expression, { cx: 0, cy: -217, width: 17, talkOpen: talkEnergy });
  const gx = clamp(gazeX, -1, 1) * 3.5;
  const gy = clamp(gazeY, -1, 1) * 2.2;
  const fadeAlpha = pose === "ash_dissolve" ? clamp(1 - ashProgress * 0.85, 0.15, 1) : 1;

  return (
    <g
      transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${(facingFlip(facing) * scale).toFixed(3)}, ${scale.toFixed(3)})`}
      opacity={fadeAlpha}
    >
      {showLowerBody && showShadow ? <ellipse cx={0} cy={0} rx={64} ry={15} fill="rgba(22, 16, 30, 0.28)" /> : null}

      {/* Cloak of Levitation + High Upturned Collar */}
      <g transform={`rotate(${capeSway.toFixed(2)} 0 -196)`}>
        <ShadowEdgePath
          d={`M -44 -238 L -56 -196 L -80 ${showLowerBody ? -14 : -50} Q 0 ${showLowerBody ? -2 : -38} 80 ${showLowerBody ? -14 : -50} L 56 -196 L 44 -238 L 22 -208 L -22 -208 Z`}
          fill={cloakColor}
          baseWidth={4}
        />
        <path d={`M -56 -138 L -66 ${showLowerBody ? -26 : -56}`} stroke={cloakLit} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
      </g>

      {showLowerBody ? (
        <GroundedBootedLegs
          legColor="#1F2438"
          legLitColor="#343D5C"
          bootColor="#151929"
          cuffColor={SW_PUPPET_PALETTE.gold}
          spreadX={18}
        />
      ) : null}
      <ShadowEdgePath d="M -34 -96 L 34 -96 L 40 -44 Q 0 -38 -40 -44 Z" fill={tunicColor} baseWidth={3.6} />

      <g transform={`translate(0, -94) scale(1, ${breathe.toFixed(4)}) translate(0, 94)`}>
        {/* Tapered Robes & Sash */}
        <ShadowEdgePath d="M -50 -198 Q 0 -212 50 -198 L 34 -94 L -34 -94 Z" fill={tunicColor} baseWidth={4} />
        <path d="M -40 -190 L -24 -102" stroke={tunicLit} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
        <path d="M -36 -192 L 30 -122" stroke={SW_PUPPET_PALETTE.gold} strokeWidth={7} strokeLinecap="round" />
        {/* Eye of Agamotto Filigree Medallion */}
        <ShadowEdgeEllipse cx={0} cy={-166} rx={12.5} ry={10} fill={SW_PUPPET_PALETTE.goldLit} baseWidth={2.8} />
        <ellipse cx={0} cy={-166} rx={5.5} ry={4} fill="#34D399" />

        {/* Shaded Neck Bridge */}
        <ShadowEdgePath d="M -15 -216 L 15 -216 L 18 -192 L -18 -192 Z" fill={SW_PUPPET_PALETTE.skinWarm} baseWidth={3.2} />

        {/* Two-Segment Articulated Arms + Spell Mandalas */}
        <MarvelArticulatedArm
          side="left"
          shoulderX={-46}
          shoulderY={-188}
          spec={arms.left}
          sleeveColor={tunicColor}
          sleeveLitColor={tunicLit}
          handColor={SW_PUPPET_PALETTE.skinLit}
          cuffColor={SW_PUPPET_PALETTE.gold}
          upperRadius={13}
          elbowRadius={11}
          wristRadius={9.5}
        />
        <MarvelArticulatedArm
          side="right"
          shoulderX={46}
          shoulderY={-188}
          spec={arms.right}
          sleeveColor={tunicColor}
          sleeveLitColor={tunicLit}
          handColor={SW_PUPPET_PALETTE.skinLit}
          cuffColor={SW_PUPPET_PALETTE.gold}
          upperRadius={13}
          elbowRadius={11}
          wristRadius={9.5}
        />
        {(pose === "cast" || pose === "portal") ? (
          <ArcaneSpellCircleProp
            x={46 + arms.right.handX + 26}
            y={-188 + arms.right.handY - 4}
            radius={48}
            color={pose === "portal" ? "#34D399" : "#F59E0B"}
            frame={frame}
          />
        ) : null}

        {/* Head with White Temple Wings & Goatee */}
        <g transform={`rotate(${headTilt.toFixed(2)} 0 -204)`}>
          <ShadowEdgePath
            d="M -25 -242 C -26 -274 26 -274 25 -242 L 22 -214 Q 0 -196 -22 -214 Z"
            fill={SW_PUPPET_PALETTE.skinWarm}
            baseWidth={3.6}
          />
          <ShadowEdgePath d="M -27 -244 C -29 -278 29 -278 27 -244 C 14 -255 -14 -255 -27 -244 Z" fill="#2A2026" baseWidth={3.2} />
          <path d="M -27 -244 L -19 -257 L -17 -244 Z M 27 -244 L 19 -257 L 17 -244 Z" fill="#E2E8F0" />
          <path d="M -10 -216 L 0 -199 L 10 -216 L 4 -211 L -4 -211 Z" fill="#2A2026" />
          <LayeredEyePair
            leftX={-10}
            rightX={10}
            y={-237}
            rx={6.6}
            ry={6}
            irisColor="#3B6291"
            gx={gx}
            gy={gy}
            blink={blink}
            expression={expression}
            browY={-247}
            browWidth={14}
            browThickness={3.2}
          />
          <path d={mouthSpec.d} fill={mouthSpec.fill} stroke={WARM_INK} strokeWidth={2.3} strokeLinecap="round" />
        </g>
      </g>

      {pose === "ash_dissolve" &&
        Array.from({ length: 20 }).map((_, i) => {
          const rise = ashProgress * (95 + (i % 5) * 35);
          const dx = Math.sin(i * 1.9 + frame * 0.12) * 36;
          return (
            <circle
              key={`ash-${i}`}
              cx={((i - 10) * 5 + dx).toFixed(1)}
              cy={(-80 - (i % 6) * 28 - rise).toFixed(1)}
              r={3.8 + (i % 3)}
              fill={i % 2 === 0 ? "#FDBA74" : "#F97316"}
              opacity={0.85}
            />
          );
        })}
    </g>
  );
};

/* ============================================================================
 * CHARACTER RIG 3: OWEN REECE (MOLECULE MAN)
 * ============================================================================ */

function getOwenArms(pose: string, frame: number): { left: MarvelArmJointSpec; right: MarvelArmJointSpec } {
  const sway = Math.sin(frame * 0.08) * 4;
  if (pose === "conduit") {
    return {
      left: { elbowX: -46, elbowY: 22, handX: -72, handY: -18 + sway, handAngle: -32, palmOpen: true },
      right: { elbowX: 46, elbowY: 22, handX: 72, handY: -18 - sway, handAngle: 32, palmOpen: true },
    };
  }
  if (pose === "offer_orb" || pose === "snap_drain") {
    return {
      left: { elbowX: -36, elbowY: 46, handX: -28, handY: 82, handAngle: 45, palmOpen: false },
      right: { elbowX: 46, elbowY: 22, handX: 76, handY: -14 + sway * 0.5, handAngle: 12, palmOpen: true },
    };
  }
  if (pose === "cradle_burger") {
    return {
      left: { elbowX: -40, elbowY: 40, handX: -10, handY: 36, handAngle: 12, palmOpen: true },
      right: { elbowX: 44, elbowY: 32, handX: 78, handY: 16, handAngle: -10, palmOpen: true },
    };
  }
  return {
    left: { elbowX: -34, elbowY: 48, handX: -26, handY: 82 + sway * 0.4, handAngle: 45, palmOpen: false },
    right: { elbowX: 34, elbowY: 48, handX: 26, handY: 82 - sway * 0.4, handAngle: -45, palmOpen: false },
  };
}

export const OwenReeceRig: React.FC<
  BaseSWPuppetProps & {
    pose?: "stand" | "conduit" | "offer_orb" | "cradle_burger" | "snap_drain";
  }
> = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = "right",
  expression = "worried",
  pose = "conduit",
  frame = 0,
  gazeX = 0,
  gazeY = 0,
  talkEnergy = 0,
  blinkSeed = 37,
  showLowerBody = true,
  showShadow = true,
}) => {
  const breathe = 1 + Math.sin(frame * 0.08 + 0.4) * 0.015;
  const blink = isBlinking(frame, blinkSeed);
  const arms = getOwenArms(pose, frame);
  const mouthSpec = buildCartoonMouthSpec(expression, { cx: 0, cy: -214, width: 17, talkOpen: talkEnergy });
  const gx = clamp(gazeX, -1, 1) * 3.5;
  const gy = clamp(gazeY, -1, 1) * 2;

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${(facingFlip(facing) * scale).toFixed(3)}, ${scale.toFixed(3)})`}>
      {showLowerBody && showShadow ? <ellipse cx={0} cy={0} rx={58} ry={14} fill="rgba(22, 16, 30, 0.28)" /> : null}
      {showLowerBody ? (
        <GroundedBootedLegs
          legColor="#364152"
          legLitColor="#4E5C73"
          bootColor="#242936"
          cuffColor="#5C6B55"
          spreadX={17}
        />
      ) : null}
      <ShadowEdgePath d="M -32 -94 L 32 -94 L 38 -8 Q 0 -2 -38 -8 Z" fill="#364152" baseWidth={3.5} />
      <ShadowEdgePath d="M -32 -94 L 32 -94 L 36 -44 Q 0 -38 -36 -44 Z" fill={SW_PUPPET_PALETTE.owenCoat} baseWidth={3.5} />

      <g transform={`translate(0, -94) scale(1, ${breathe.toFixed(4)}) translate(0, 94)`}>
        {/* Olive Trenchcoat over Cosmic Shirt */}
        <ShadowEdgePath d="M -46 -196 Q 0 -208 46 -196 L 32 -90 L -32 -90 Z" fill={SW_PUPPET_PALETTE.owenCoat} baseWidth={3.8} />
        <path d="M -34 -188 L -20 -98" stroke={SW_PUPPET_PALETTE.owenCoatLit} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
        <path d="M -14 -194 L 14 -194 L 10 -94 L -10 -94 Z" fill={SW_PUPPET_PALETTE.owenShirt} stroke={WARM_INK} strokeWidth={2.2} />
        {pose === "conduit" ? (
          <circle cx={0} cy={-148} r={20 + Math.sin(frame * 0.2) * 3} fill="#34D399" opacity={0.58} />
        ) : null}

        {/* Shaded Neck Bridge */}
        <ShadowEdgePath d="M -14 -214 L 14 -214 L 17 -190 L -17 -190 Z" fill={SW_PUPPET_PALETTE.skinPale} baseWidth={3} />

        {/* Bent-Elbow Arms */}
        <MarvelArticulatedArm
          side="left"
          shoulderX={-42}
          shoulderY={-184}
          spec={arms.left}
          sleeveColor={SW_PUPPET_PALETTE.owenCoat}
          sleeveLitColor={SW_PUPPET_PALETTE.owenCoatLit}
          handColor={SW_PUPPET_PALETTE.skinPale}
          cuffColor="#325859"
          upperRadius={12}
          elbowRadius={10}
          wristRadius={8.5}
        />
        <MarvelArticulatedArm
          side="right"
          shoulderX={42}
          shoulderY={-184}
          spec={arms.right}
          sleeveColor={SW_PUPPET_PALETTE.owenCoat}
          sleeveLitColor={SW_PUPPET_PALETTE.owenCoatLit}
          handColor={SW_PUPPET_PALETTE.skinPale}
          cuffColor="#325859"
          upperRadius={12}
          elbowRadius={10}
          wristRadius={8.5}
        />
        {pose === "offer_orb" ? (
          <CosmicOrbProp x={42 + arms.right.handX + 18} y={-184 + arms.right.handY - 6} radius={26} color="#FEF08A" frame={frame} />
        ) : null}
        {pose === "cradle_burger" ? (
          <CheeseburgerProp x={42 + arms.right.handX + 10} y={-184 + arms.right.handY - 10} scale={1.08} rotation={-6} glow={1} />
        ) : null}
        {pose === "snap_drain" ? (
          <CosmicOrbProp x={42 + arms.right.handX + 14} y={-184 + arms.right.handY - 6} radius={20} color="#34D399" frame={frame} />
        ) : null}

        {/* Head with Jagged Purple Scars */}
        <g transform={`rotate(${(Math.sin(frame * 0.13) * (1 + talkEnergy * 3.5)).toFixed(2)} 0 -202)`}>
          <ShadowEdgePath d="M -25 -240 C -26 -272 26 -272 25 -240 L 22 -212 Q 0 -195 -22 -212 Z" fill={SW_PUPPET_PALETTE.skinPale} baseWidth={3.6} />
          <ShadowEdgePath d="M -27 -242 C -31 -278 27 -280 27 -242 L 13 -258 L -1 -250 L -15 -260 Z" fill="#6F4B37" baseWidth={3} />
          <path d="M -15 -251 L -9 -238 L -16 -229 L -11 -221" fill="none" stroke="#9D3C72" strokeWidth={2.8} strokeLinecap="round" />
          <path d="M 15 -251 L 9 -238 L 16 -229 L 11 -221" fill="none" stroke="#9D3C72" strokeWidth={2.8} strokeLinecap="round" />
          <LayeredEyePair
            leftX={-9.5}
            rightX={9.5}
            y={-236}
            rx={6.4}
            ry={5.8}
            irisColor="#2563EB"
            gx={gx}
            gy={gy}
            blink={blink}
            expression={expression}
            browY={-246}
            browWidth={13}
            browThickness={3}
          />
          <path d={mouthSpec.d} fill={mouthSpec.fill} stroke={WARM_INK} strokeWidth={2.2} strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
 * CHARACTER RIG 4: REED RICHARDS (MISTER FANTASTIC)
 * ============================================================================ */

export const ReedRichardsRig: React.FC<
  BaseSWPuppetProps & {
    variant?: "hero" | "battered";
    pose?: "stand" | "stretch_reach" | "punch" | "truth_accuse" | "create_multiverse";
  }
> = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = "right",
  expression = "stern",
  variant = "hero",
  pose = "stand",
  frame = 0,
  gazeX = 0,
  gazeY = 0,
  talkEnergy = 0,
  blinkSeed = 41,
  showLowerBody = true,
  showShadow = true,
}) => {
  const breathe = 1 + Math.sin(frame * 0.085) * 0.015;
  const blink = isBlinking(frame, blinkSeed);
  const mouthSpec = buildCartoonMouthSpec(expression, { cx: 0, cy: -217, width: 17, talkOpen: talkEnergy });
  const gx = clamp(gazeX, -1, 1) * 3.5;
  const gy = clamp(gazeY, -1, 1) * 2.2;
  const suitFill = variant === "battered" ? "#C5D0E0" : SW_PUPPET_PALETTE.reedSuitWhite;
  const suitLit = variant === "battered" ? "#DCE5F2" : SW_PUPPET_PALETTE.reedSuitLit;
  const leftSpec: MarvelArmJointSpec = { elbowX: -40, elbowY: 46, handX: -32, handY: 84, handAngle: 45, palmOpen: false };
  const rightSpec: MarvelArmJointSpec =
    pose === "stretch_reach" || pose === "punch" || pose === "truth_accuse"
      ? { elbowX: 46, elbowY: 8, handX: pose === "stretch_reach" ? 132 : 96, handY: -12, handAngle: 8, palmOpen: pose === "truth_accuse" }
      : pose === "create_multiverse"
        ? { elbowX: 44, elbowY: 18, handX: 82, handY: -22, handAngle: 15, palmOpen: true }
        : { elbowX: 40, elbowY: 46, handX: 32, handY: 84, handAngle: -45, palmOpen: false };

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${(facingFlip(facing) * scale).toFixed(3)}, ${scale.toFixed(3)})`}>
      {showLowerBody && showShadow ? <ellipse cx={0} cy={0} rx={60} ry={15} fill="rgba(22, 16, 30, 0.28)" /> : null}
      {showLowerBody ? (
        <GroundedBootedLegs legColor="#1E293B" legLitColor="#334155" bootColor="#0F172A" cuffColor={SW_PUPPET_PALETTE.reedBlue} spreadX={18} />
      ) : null}
      <ShadowEdgePath d="M -34 -96 L 34 -96 L 34 -44 L -34 -44 Z" fill="#1E293B" baseWidth={3.6} />

      <g transform={`translate(0, -94) scale(1, ${breathe.toFixed(4)}) translate(0, 94)`}>
        <ShadowEdgePath d="M -52 -198 Q 0 -212 52 -198 L 34 -94 L -34 -94 Z" fill={suitFill} baseWidth={4} />
        <path d="M -42 -190 L -24 -102" stroke={suitLit} strokeWidth={5} strokeLinecap="round" opacity={0.85} />
        {/* Future Foundation Hexagon Crest */}
        <ShadowEdgePath d="M -18 -178 L 18 -178 L 14 -146 L -14 -146 Z" fill={SW_PUPPET_PALETTE.reedBlue} baseWidth={2.8} />
        <ShadowEdgeRect x={-35} y={-106} width={70} height={14} rx={4} fill="#1E293B" baseWidth={2.6} />

        {/* Shaded Neck Collar */}
        <ShadowEdgePath d="M -15 -216 L 15 -216 L 18 -192 L -18 -192 Z" fill={SW_PUPPET_PALETTE.skinWarm} baseWidth={3.2} />

        <MarvelArticulatedArm
          side="left"
          shoulderX={-48}
          shoulderY={-188}
          spec={leftSpec}
          sleeveColor={suitFill}
          sleeveLitColor={suitLit}
          handColor={SW_PUPPET_PALETTE.skinWarm}
          cuffColor={SW_PUPPET_PALETTE.reedBlue}
          upperRadius={13}
          elbowRadius={11}
          wristRadius={9.5}
        />
        <MarvelArticulatedArm
          side="right"
          shoulderX={48}
          shoulderY={-188}
          spec={rightSpec}
          sleeveColor={suitFill}
          sleeveLitColor={suitLit}
          handColor={SW_PUPPET_PALETTE.skinWarm}
          cuffColor={SW_PUPPET_PALETTE.reedBlue}
          upperRadius={13}
          elbowRadius={11}
          wristRadius={9.5}
        />
        {pose === "create_multiverse" ? (
          <CosmicOrbProp x={48 + rightSpec.handX + 20} y={-188 + rightSpec.handY - 6} radius={28} color="#38BDF8" frame={frame} />
        ) : null}

        <g transform={`rotate(${(Math.sin(frame * 0.13) * (1 + talkEnergy * 3.8)).toFixed(2)} 0 -204)`}>
          <ShadowEdgePath d="M -25 -242 C -26 -274 26 -274 25 -242 L 22 -214 Q 0 -196 -22 -214 Z" fill={SW_PUPPET_PALETTE.skinWarm} baseWidth={3.6} />
          <ShadowEdgePath d="M -26 -244 C -28 -278 28 -278 26 -244 C 14 -255 -14 -255 -26 -244 Z" fill="#3B2B24" baseWidth={3.2} />
          <path d="M -26 -244 L -18 -256 L -16 -244 Z M 26 -244 L 18 -256 L 16 -244 Z" fill="#E2E8F0" />
          <path d="M -18 -226 C -15 -204 15 -204 18 -226 L 8 -216 L -8 -216 Z" fill="#47332A" />
          <LayeredEyePair leftX={-10} rightX={10} y={-237} rx={6.4} ry={5.8} irisColor="#2563EB" gx={gx} gy={gy} blink={blink} expression={expression} browY={-247} browWidth={14} browThickness={3.2} />
          <path d={mouthSpec.d} fill={mouthSpec.fill} stroke={WARM_INK} strokeWidth={2.3} strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
 * CHARACTER RIG 5: BLACK PANTHER (WITH OVERSIZED INFINITY GAUNTLET)
 * ============================================================================ */

export const BlackPantherRig: React.FC<
  BaseSWPuppetProps & {
    pose?: "stand" | "gauntlet_clash" | "ready";
    withGauntlet?: boolean;
  }
> = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = "right",
  expression = "stern",
  pose = "gauntlet_clash",
  withGauntlet = true,
  frame = 0,
  talkEnergy = 0,
  blinkSeed = 53,
  showLowerBody = true,
  showShadow = true,
}) => {
  const breathe = 1 + Math.sin(frame * 0.09) * 0.015;
  const blink = isBlinking(frame, blinkSeed);
  const leftSpec: MarvelArmJointSpec =
    pose === "gauntlet_clash"
      ? { elbowX: -48, elbowY: 34, handX: -70, handY: 2, handAngle: -32, palmOpen: true }
      : { elbowX: -40, elbowY: 46, handX: -32, handY: 82, handAngle: 45, palmOpen: false };
  const rightSpec: MarvelArmJointSpec =
    pose === "gauntlet_clash"
      ? { elbowX: 52, elbowY: 16, handX: 112, handY: -18, handAngle: 12, palmOpen: false }
      : pose === "ready"
        ? { elbowX: 44, elbowY: 28, handX: 78, handY: -4, handAngle: 8, palmOpen: false }
        : { elbowX: 40, elbowY: 46, handX: 32, handY: 82, handAngle: -45, palmOpen: false };

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${(facingFlip(facing) * scale).toFixed(3)}, ${scale.toFixed(3)})`}>
      {showLowerBody && showShadow ? <ellipse cx={0} cy={0} rx={62} ry={15} fill="rgba(22, 16, 30, 0.28)" /> : null}
      {showLowerBody ? (
        <GroundedBootedLegs
          legColor={SW_PUPPET_PALETTE.pantherNavy}
          legLitColor={SW_PUPPET_PALETTE.pantherLit}
          bootColor={SW_PUPPET_PALETTE.pantherShade}
          cuffColor={SW_PUPPET_PALETTE.silverTrim}
          spreadX={18}
        />
      ) : null}
      <ShadowEdgePath d="M -34 -96 L 34 -96 L 38 -8 L -38 -8 Z" fill={SW_PUPPET_PALETTE.pantherNavy} baseWidth={3.6} />

      <g transform={`translate(0, -94) scale(1, ${breathe.toFixed(4)}) translate(0, 94)`}>
        {/* Athletic Tapered Vibranium Torso */}
        <ShadowEdgePath d="M -54 -200 Q 0 -214 54 -200 L 34 -94 L -34 -94 Z" fill={SW_PUPPET_PALETTE.pantherNavy} baseWidth={4.2} />
        <path d="M -44 -192 Q -18 -200 -4 -190 L -18 -102 L -32 -102 Z" fill={SW_PUPPET_PALETTE.pantherLit} opacity={0.85} />
        {/* Silver kinetic vibranium seam lines */}
        <path d="M -38 -154 Q -14 -144 0 -150 Q 14 -144 38 -154 M -22 -130 L -16 -104 M 22 -130 L 16 -104" fill="none" stroke={SW_PUPPET_PALETTE.silverTrim} strokeWidth={2.5} opacity={0.62} />
        {/* Silver Vibranium Claw Necklace */}
        <path d="M -26 -196 Q 0 -174 26 -196" fill="none" stroke={SW_PUPPET_PALETTE.silverTrim} strokeWidth={4.5} />
        {[-16, -6, 6, 16].map((tx, i) => (
          <polygon key={`fang-${i}`} points={`${tx - 3},-182 ${tx + 3},-182 ${tx},-170`} fill={SW_PUPPET_PALETTE.silverTrim} {...variableInkStyle(1.6)} />
        ))}

        {/* Shaded Neck Bridge */}
        <ShadowEdgePath d="M -15 -216 L 15 -216 L 18 -192 L -18 -192 Z" fill={SW_PUPPET_PALETTE.pantherNavy} baseWidth={3.4} />

        <MarvelArticulatedArm
          side="left"
          shoulderX={-50}
          shoulderY={-190}
          spec={leftSpec}
          sleeveColor={SW_PUPPET_PALETTE.pantherNavy}
          sleeveLitColor={SW_PUPPET_PALETTE.pantherLit}
          handColor={SW_PUPPET_PALETTE.pantherLit}
          cuffColor={SW_PUPPET_PALETTE.silverTrim}
          upperRadius={13.5}
          elbowRadius={11}
          wristRadius={9.5}
        />
        <MarvelArticulatedArm
          side="right"
          shoulderX={50}
          shoulderY={-190}
          spec={rightSpec}
          sleeveColor={SW_PUPPET_PALETTE.pantherNavy}
          sleeveLitColor={SW_PUPPET_PALETTE.pantherLit}
          handColor={SW_PUPPET_PALETTE.pantherLit}
          cuffColor={withGauntlet ? SW_PUPPET_PALETTE.gold : SW_PUPPET_PALETTE.silverTrim}
          hideHand={withGauntlet}
          upperRadius={13.5}
          elbowRadius={11}
          wristRadius={9.5}
        />

        {/* Oversized Blazing Golden Infinity Gauntlet directly socketed onto wrist */}
        {withGauntlet ? (
          <InfinityGauntletProp
            x={50 + rightSpec.handX + 18}
            y={-190 + rightSpec.handY}
            scale={1.08}
            rotation={90}
            flare={1}
          />
        ) : null}

        {/* Sculpted Panther Cowl & Glowing White Eyes */}
        <g transform={`rotate(${(Math.sin(frame * 0.14) * (1 + talkEnergy * 3)).toFixed(2)} 0 -204)`}>
          <ShadowEdgePath d="M -22 -254 L -30 -288 L -7 -264 Z" fill={SW_PUPPET_PALETTE.pantherNavy} baseWidth={3.4} />
          <ShadowEdgePath d="M 22 -254 L 30 -288 L 7 -264 Z" fill={SW_PUPPET_PALETTE.pantherNavy} baseWidth={3.4} />
          <path d="M -21 -262 L -25 -278 L -11 -264 Z M 21 -262 L 25 -278 L 11 -264 Z" fill={SW_PUPPET_PALETTE.silverTrim} opacity={0.75} />

          <ShadowEdgePath d="M -26 -242 C -28 -276 28 -276 26 -242 L 22 -214 Q 0 -198 -22 -214 Z" fill={SW_PUPPET_PALETTE.pantherLit} baseWidth={3.8} />
          <path d="M 0 -266 L 0 -238 M -22 -246 Q 0 -254 22 -246" fill="none" stroke={SW_PUPPET_PALETTE.silverTrim} strokeWidth={2.2} opacity={0.55} />
          {[-10.5, 10.5].map((ex, idx) => (
            <path
              key={`bpeye-${idx}`}
              d={
                blink
                  ? `M ${ex - 7} -238 L ${ex + 7} -238`
                  : idx === 0
                    ? `M ${ex - 8} -244 L ${ex + 6} -239 L ${ex + 4} -233 L ${ex - 7} -236 Z`
                    : `M ${ex + 8} -244 L ${ex - 6} -239 L ${ex - 4} -233 L ${ex + 7} -236 Z`
              }
              fill="#FFFFFF"
              stroke={WARM_INK}
              strokeWidth={2}
            />
          ))}
          <path d={buildWedgeBrowPath("left", expression, { cx: -11, cy: -248, width: 15, thickness: 3.2 })} fill={SW_PUPPET_PALETTE.silverTrim} />
          <path d={buildWedgeBrowPath("right", expression, { cx: 11, cy: -248, width: 15, thickness: 3.2 })} fill={SW_PUPPET_PALETTE.silverTrim} />
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
 * CHARACTER RIG 6: MILES MORALES (SPIDER-MAN — 0.88x AGILE SCALE)
 * ============================================================================ */

export const MilesMoralesRig: React.FC<
  BaseSWPuppetProps & {
    pose?: "stand" | "offer_burger" | "ready";
  }
> = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = "right",
  expression = "confident",
  pose = "offer_burger",
  frame = 0,
  blinkSeed = 61,
  showLowerBody = true,
  showShadow = true,
}) => {
  const breathe = 1 + Math.sin(frame * 0.09) * 0.015;
  const blink = isBlinking(frame, blinkSeed);
  const leftSpec: MarvelArmJointSpec = { elbowX: -36, elbowY: 42, handX: -32, handY: 74, handAngle: 40, palmOpen: false };
  const rightSpec: MarvelArmJointSpec =
    pose === "offer_burger"
      ? { elbowX: 40, elbowY: 28, handX: 74, handY: 6, handAngle: -8, palmOpen: true }
      : pose === "ready"
        ? { elbowX: 40, elbowY: 22, handX: 68, handY: -10, handAngle: 12, palmOpen: true }
        : { elbowX: 36, elbowY: 42, handX: 32, handY: 74, handAngle: -40, palmOpen: false };

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${(facingFlip(facing) * scale * 0.88).toFixed(3)}, ${(scale * 0.88).toFixed(3)})`}>
      {showLowerBody && showShadow ? <ellipse cx={0} cy={0} rx={52} ry={13} fill="rgba(22, 16, 30, 0.25)" /> : null}
      {showLowerBody ? (
        <GroundedBootedLegs
          legColor={SW_PUPPET_PALETTE.milesNavy}
          legLitColor={SW_PUPPET_PALETTE.milesLit}
          bootColor="#1B2034"
          cuffColor={SW_PUPPET_PALETTE.milesRed}
          spreadX={16}
        />
      ) : null}
      <ShadowEdgePath d="M -30 -94 L 30 -94 L 34 -8 L -34 -8 Z" fill={SW_PUPPET_PALETTE.milesNavy} baseWidth={3.4} />

      <g transform={`translate(0, -92) scale(1, ${breathe.toFixed(4)}) translate(0, 92)`}>
        <ShadowEdgePath d="M -46 -192 Q 0 -204 46 -192 L 30 -92 L -30 -92 Z" fill={SW_PUPPET_PALETTE.milesNavy} baseWidth={3.8} />
        <path d="M -44 -190 L 0 -148 L 44 -190" fill="none" stroke={SW_PUPPET_PALETTE.milesRed} strokeWidth={10} strokeLinejoin="round" />
        <ellipse cx={0} cy={-144} rx={8} ry={11} fill={SW_PUPPET_PALETTE.milesRed} stroke={WARM_INK} strokeWidth={2.2} />
        <path d="M -14 -148 L -22 -162 M 14 -148 L 22 -162 M -14 -138 L -22 -128 M 14 -138 L 22 -128" stroke={SW_PUPPET_PALETTE.milesRed} strokeWidth={2.6} strokeLinecap="round" />

        {/* Shaded Neck Bridge */}
        <ShadowEdgePath d="M -13 -210 L 13 -210 L 16 -188 L -16 -188 Z" fill={SW_PUPPET_PALETTE.milesNavy} baseWidth={3} />

        <MarvelArticulatedArm
          side="left"
          shoulderX={-42}
          shoulderY={-182}
          spec={leftSpec}
          sleeveColor={SW_PUPPET_PALETTE.milesNavy}
          sleeveLitColor={SW_PUPPET_PALETTE.milesLit}
          handColor={SW_PUPPET_PALETTE.milesRed}
          cuffColor={SW_PUPPET_PALETTE.milesRed}
          upperRadius={11.5}
          elbowRadius={9.5}
          wristRadius={8.5}
        />
        <MarvelArticulatedArm
          side="right"
          shoulderX={42}
          shoulderY={-182}
          spec={rightSpec}
          sleeveColor={SW_PUPPET_PALETTE.milesNavy}
          sleeveLitColor={SW_PUPPET_PALETTE.milesLit}
          handColor={SW_PUPPET_PALETTE.milesRed}
          cuffColor={SW_PUPPET_PALETTE.milesRed}
          upperRadius={11.5}
          elbowRadius={9.5}
          wristRadius={8.5}
        />
        {pose === "offer_burger" ? (
          <CheeseburgerProp x={42 + rightSpec.handX + 14} y={-182 + rightSpec.handY - 12} scale={1.12} rotation={-6} glow={1} />
        ) : null}

        <g>
          <ShadowEdgeEllipse cx={0} cy={-232} rx={24} ry={28} fill={SW_PUPPET_PALETTE.milesNavy} baseWidth={3.6} />
          <path d="M 0 -260 L 0 -206 M -20 -238 L 20 -238" stroke={SW_PUPPET_PALETTE.milesRed} strokeWidth={1.6} opacity={0.48} />
          {[-9.5, 9.5].map((ex, idx) => (
            <path
              key={`meye-${idx}`}
              d={
                blink
                  ? `M ${ex - 7} -232 L ${ex + 7} -232`
                  : idx === 0
                    ? `M ${ex - 8} -241 C ${ex - 1} -243 ${ex + 7} -235 ${ex + 6} -226 C ${ex - 2} -223 ${ex - 9} -230 ${ex - 8} -241 Z`
                    : `M ${ex + 8} -241 C ${ex + 1} -243 ${ex - 7} -235 ${ex - 6} -226 C ${ex + 2} -223 ${ex + 9} -230 ${ex + 8} -241 Z`
              }
              fill="#FFFFFF"
              stroke={SW_PUPPET_PALETTE.milesRed}
              strokeWidth={2.8}
            />
          ))}
          <path d={buildWedgeBrowPath("left", expression, { cx: -10, cy: -245, width: 12, thickness: 2.6 })} fill={SW_PUPPET_PALETTE.milesRed} />
          <path d={buildWedgeBrowPath("right", expression, { cx: 10, cy: -245, width: 12, thickness: 2.6 })} fill={SW_PUPPET_PALETTE.milesRed} />
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
 * CHARACTER RIG 7: THANOS (1.32x TOWERING OPAQUE MAD TITAN)
 * ============================================================================ */

export const ThanosRig: React.FC<
  BaseSWPuppetProps & {
    pose?: "boast" | "stand" | "clash" | "shatter_ash";
    shatterProgress?: number;
  }
> = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = "left",
  expression = "confident",
  pose = "boast",
  shatterProgress = 0,
  frame = 0,
  gazeX = 0,
  gazeY = 0,
  talkEnergy = 0,
  blinkSeed = 71,
  showLowerBody = true,
  showShadow = true,
}) => {
  const breathe = 1 + Math.sin(frame * 0.075) * 0.015;
  const blink = isBlinking(frame, blinkSeed);
  const mouthSpec = buildCartoonMouthSpec(expression, { cx: 0, cy: -222, width: 22, talkOpen: talkEnergy });
  const gx = clamp(gazeX, -1, 1) * 3.5;
  const gy = clamp(gazeY, -1, 1) * 2.2;
  const sh = pose === "shatter_ash" ? clamp(shatterProgress, 0, 1) : 0;

  const leftSpec: MarvelArmJointSpec =
    pose === "boast"
      ? { elbowX: -54, elbowY: 36, handX: -82, handY: 2, handAngle: -32, palmOpen: true }
      : { elbowX: -52, elbowY: 46, handX: -40, handY: 88, handAngle: 45, palmOpen: false };
  const rightSpec: MarvelArmJointSpec =
    pose === "clash" || pose === "boast"
      ? { elbowX: 54, elbowY: 24, handX: 98, handY: -12, handAngle: 12, palmOpen: false }
      : { elbowX: 52, elbowY: 46, handX: 40, handY: 88, handAngle: -45, palmOpen: false };

  // Notice: 100% opaque body at all times (never ghosts/fades the lower legs!)
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${(facingFlip(facing) * scale * 1.32).toFixed(3)}, ${(scale * 1.32).toFixed(3)})`}>
      {showLowerBody && showShadow ? <ellipse cx={0} cy={0} rx={78} ry={18} fill="rgba(22, 16, 30, 0.34)" /> : null}
      {showLowerBody ? (
        <GroundedBootedLegs
          legColor={SW_PUPPET_PALETTE.thanosArmorDark}
          legLitColor={SW_PUPPET_PALETTE.thanosArmorLit}
          bootColor={SW_PUPPET_PALETTE.goldShade}
          cuffColor={SW_PUPPET_PALETTE.gold}
          spreadX={24}
        />
      ) : null}
      <ShadowEdgePath d="M -44 -98 L 44 -98 L 46 -46 L -46 -46 Z" fill={SW_PUPPET_PALETTE.thanosArmorDark} baseWidth={4} />

      <g transform={`translate(0, -96) scale(1, ${breathe.toFixed(4)}) translate(0, 96)`}>
        {/* Broad Trapezoidal Titan Torso */}
        <ShadowEdgePath d="M -68 -204 Q 0 -220 68 -204 L 44 -96 L -44 -96 Z" fill={SW_PUPPET_PALETTE.thanosArmorDark} baseWidth={4.6} />
        {/* Heavy Gold Chest Plate + Pauldrons */}
        <ShadowEdgePath d="M -66 -202 L 66 -202 L 42 -136 L -42 -136 Z" fill={SW_PUPPET_PALETTE.gold} baseWidth={4} />
        <path d="M -46 -194 L 0 -150 L 46 -194" fill="none" stroke={SW_PUPPET_PALETTE.goldLit} strokeWidth={5} strokeLinecap="round" />
        <ShadowEdgeRect x={-46} y={-110} width={92} height={18} rx={4} fill={SW_PUPPET_PALETTE.gold} baseWidth={3.4} />

        {/* Shaded Thick Neck */}
        <ShadowEdgePath d="M -22 -220 L 22 -220 L 26 -196 L -26 -196 Z" fill={SW_PUPPET_PALETTE.thanosSkin} baseWidth={3.6} />

        <MarvelArticulatedArm
          side="left"
          shoulderX={-62}
          shoulderY={-194}
          spec={leftSpec}
          sleeveColor={SW_PUPPET_PALETTE.thanosSkin}
          sleeveLitColor={SW_PUPPET_PALETTE.thanosSkinLit}
          handColor={SW_PUPPET_PALETTE.thanosSkinLit}
          cuffColor={SW_PUPPET_PALETTE.gold}
          upperRadius={16}
          elbowRadius={13.5}
          wristRadius={11}
        />
        <MarvelArticulatedArm
          side="right"
          shoulderX={62}
          shoulderY={-194}
          spec={rightSpec}
          sleeveColor={SW_PUPPET_PALETTE.thanosSkin}
          sleeveLitColor={SW_PUPPET_PALETTE.thanosSkinLit}
          handColor={SW_PUPPET_PALETTE.thanosSkinLit}
          cuffColor={SW_PUPPET_PALETTE.gold}
          upperRadius={16}
          elbowRadius={13.5}
          wristRadius={11}
        />

        {/* Head with Horned Helmet & Ribbed Purple Chin */}
        <g transform={`rotate(${(Math.sin(frame * 0.12) * (0.8 + talkEnergy * 3)).toFixed(2)} 0 -208)`}>
          <ShadowEdgePath d="M -29 -248 C -30 -282 30 -282 29 -248 L 26 -214 Q 0 -196 -26 -214 Z" fill={SW_PUPPET_PALETTE.thanosSkin} baseWidth={4} />
          <ShadowEdgePath
            d="M -33 -250 L -26 -284 L 0 -290 L 26 -284 L 33 -250 L 20 -266 L -20 -266 Z"
            fill={SW_PUPPET_PALETTE.gold}
            baseWidth={3.5}
          />
          {[-8, 0, 8].map((cx, i) => (
            <line key={`ch-${i}`} x1={cx} y1={-212} x2={cx} y2={-201} stroke={SW_PUPPET_PALETTE.thanosSkinShade} strokeWidth={2.5} />
          ))}
          <LayeredEyePair
            leftX={-11}
            rightX={11}
            y={-243}
            rx={6.8}
            ry={6}
            scleraColor="#FEF08A"
            irisColor="#DC2626"
            gx={gx}
            gy={gy}
            blink={blink}
            expression={expression}
            browY={-254}
            browWidth={16}
            browThickness={3.8}
          />
          <path d={mouthSpec.d} fill={mouthSpec.fill} stroke={WARM_INK} strokeWidth={2.5} strokeLinecap="round" />
        </g>

        {/* Emerald-Gold Arcane Impact Lines & Strike Sparks (replaces flat star) */}
        {sh > 0.15 ? (
          <g transform="translate(-38, -158)">
            <circle cx={0} cy={0} r={34} fill="rgba(52, 211, 153, 0.34)" />
            <circle cx={0} cy={0} r={20} fill="none" stroke="#34D399" strokeWidth={5} />
            <path d="M -52 -24 L -18 -8 M -48 26 L -16 8 M 14 -44 L 6 -16 M 44 -14 L 18 -4 M 36 28 L 14 12 M -14 48 L -4 18" stroke="#FEF08A" strokeWidth={5} strokeLinecap="round" />
            <path d="M -32 -16 L -8 -4 L -18 14 L 8 4 L 22 24" fill="none" stroke="#FFFFFF" strokeWidth={3.8} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ) : null}
      </g>
    </g>
  );
};

/* ============================================================================
 * SUPPORTING CAST: BEYONDERS, THOR CORPS & ARTICULATED ROYAL FAMILY
 * ============================================================================ */

export const BeyonderMonolithRig: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  frame?: number;
  shatter?: number;
}> = ({ x = 0, y = 0, scale = 1, frame = 0, shatter = 0 }) => {
  const floatY = Math.sin(frame * 0.06) * 10;
  const sp = clamp(shatter, 0, 1) * 42;
  return (
    <g transform={`translate(${x.toFixed(1)}, ${(y + floatY).toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <ellipse cx={0} cy={-245} rx={125} ry={185} fill="rgba(167, 139, 250, 0.24)" />
      {/* Broken Golden Cosmic Halos */}
      <circle cx={0} cy={-385} r={96} fill="none" stroke={SW_PUPPET_PALETTE.goldLit} strokeWidth={4.5} strokeDasharray="24 12" />
      <circle cx={0} cy={-385} r={118} fill="none" stroke="#8B5CF6" strokeWidth={2.8} strokeDasharray="10 18" />

      {/* Crystalline Geometric Ivory-Gold Shoulders & Segmented Torso */}
      <ShadowEdgePath
        d={`M ${-56 - sp * 0.5} -18 L ${-132 - sp} -305 L -72 -355 L 0 -322 L 72 -355 L ${132 + sp} -305 L ${56 + sp * 0.5} -18 Z`}
        fill="#FFFDF7"
        baseWidth={4.4}
      />
      {/* Segmented Gold Cosmic Armor Ribs */}
      <path d="M -86 -290 L 0 -225 L 86 -290 M -64 -225 L 0 -170 L 64 -225 M -42 -152 L 0 -108 L 42 -152" fill="none" stroke={SW_PUPPET_PALETTE.gold} strokeWidth={6} strokeLinejoin="round" />

      {/* Luminous Shaded Cosmic Neck */}
      <ShadowEdgePath d="M -20 -350 L 20 -350 L 26 -318 L -26 -318 Z" fill="#EDE9FE" baseWidth={3.4} />

      {/* Faceted Angular Crown Head */}
      <ShadowEdgePath d="M -38 -355 L -50 -428 L 0 -468 L 50 -428 L 38 -355 L 0 -340 Z" fill="#F8FAFC" baseWidth={4} />
      <path d="M 0 -468 L 0 -340 M -50 -428 L 0 -408 L 50 -428" fill="none" stroke={SW_PUPPET_PALETTE.gold} strokeWidth={3} />
      {[-15, 15].map((ex, i) => (
        <g key={`beye-${i}`} transform={`translate(${ex}, -398)`}>
          <ellipse cx={0} cy={0} rx={8.5} ry={4.5} fill="#7C3AED" stroke={WARM_INK} strokeWidth={2} />
          <circle cx={-2} cy={-1} r={2} fill="#FFFFFF" />
        </g>
      ))}
      {shatter > 0.15 ? (
        <path d="M -42 -270 L 10 -210 L -24 -140 L 36 -70" fill="none" stroke="#10B981" strokeWidth={6} strokeLinecap="round" />
      ) : null}
    </g>
  );
};

export const ThorCorpsFlyerRig: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  frame?: number;
}> = ({ x = 0, y = 0, scale = 1, frame = 0 }) => {
  const hover = Math.sin(frame * 0.11 + x * 0.02) * 12;
  return (
    <g transform={`translate(${x.toFixed(1)}, ${(y + hover).toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <ShadowEdgePath d="M -20 -94 L -58 18 L 24 18 L 20 -94 Z" fill={SW_PUPPET_PALETTE.crimsonCloak} baseWidth={3.2} />
      <ShadowEdgePath d="M -28 -98 L 28 -98 L 20 -26 L -20 -26 Z" fill="#334155" baseWidth={3.4} />
      <ShadowEdgeRect x={-9} y={-114} width={18} height={18} rx={4} fill={SW_PUPPET_PALETTE.skinWarm} baseWidth={2.8} />
      <ShadowEdgeEllipse cx={0} cy={-124} rx={19} ry={19} fill={SW_PUPPET_PALETTE.steel} baseWidth={3.2} />
      <ShadowEdgePath d="M -18 -128 L -36 -152 L -12 -136 Z M 18 -128 L 36 -152 L 12 -136 Z" fill="#F8FAFC" baseWidth={2.5} />
      <line x1={26} y1={-90} x2={46} y2={-144} stroke="#92400E" strokeWidth={5} strokeLinecap="round" />
      <ShadowEdgeRect x={28} y={-166} width={36} height={25} rx={5} fill={SW_PUPPET_PALETTE.steelLit} baseWidth={3} />
      <circle cx={46} cy={-154} r={5.5} fill="#34D399" />
    </g>
  );
};

/**
 * Full articulated Future Foundation Royal Family (Queen Susan + Franklin + Valeria)
 * with sculpted torsos, necks, layered faces, bent elbows, and cuffed boots inside 220px width.
 */
export const SusanFamilyTrioRig: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  frame?: number;
  blinkSeed?: number;
}> = ({ x = 0, y = 0, scale = 1, frame = 0, blinkSeed = 89 }) => {
  const breathe = 1 + Math.sin(frame * 0.07) * 0.012;
  const blinkSue = isBlinking(frame, blinkSeed);
  const blinkKids = isBlinking(frame, blinkSeed + 17);

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <ellipse cx={26} cy={0} rx={118} ry={16} fill="rgba(22, 16, 30, 0.25)" />

      {/* 1. Queen Susan Storm (left) */}
      <g transform={`translate(-46, 0) scale(1, ${breathe.toFixed(4)})`}>
        <GroundedBootedLegs legColor="#E2E8F0" legLitColor="#FFFFFF" bootColor="#CBD5E1" cuffColor={SW_PUPPET_PALETTE.gold} spreadX={12} />
        <ShadowEdgePath d="M -32 -184 Q 0 -196 32 -184 L 40 -42 Q 0 -30 -40 -42 Z" fill={SW_PUPPET_PALETTE.ivoryCloak} baseWidth={3.6} />
        <ShadowEdgeRect x={-26} y={-106} width={52} height={13} rx={4} fill={SW_PUPPET_PALETTE.gold} baseWidth={2.6} />
        <ShadowEdgePath d="M -11 -202 L 11 -202 L 14 -180 L -14 -180 Z" fill={SW_PUPPET_PALETTE.skinWarm} baseWidth={2.8} />
        <MarvelArticulatedArm
          side="left"
          shoulderX={-30}
          shoulderY={-178}
          spec={{ elbowX: -24, elbowY: 36, handX: -12, handY: 66, handAngle: 20, palmOpen: false }}
          sleeveColor={SW_PUPPET_PALETTE.ivoryCloak}
          sleeveLitColor="#FFFFFF"
          handColor={SW_PUPPET_PALETTE.skinLit}
          upperRadius={10}
          elbowRadius={8.5}
          wristRadius={7.5}
        />
        <MarvelArticulatedArm
          side="right"
          shoulderX={30}
          shoulderY={-178}
          spec={{ elbowX: 24, elbowY: 34, handX: 44, handY: 64, handAngle: -10, palmOpen: true }}
          sleeveColor={SW_PUPPET_PALETTE.ivoryCloak}
          sleeveLitColor="#FFFFFF"
          handColor={SW_PUPPET_PALETTE.skinLit}
          upperRadius={10}
          elbowRadius={8.5}
          wristRadius={7.5}
        />
        <ShadowEdgePath d="M -22 -224 C -24 -256 24 -256 22 -224 L 18 -200 Q 0 -186 -18 -200 Z" fill={SW_PUPPET_PALETTE.skinWarm} baseWidth={3.2} />
        <ShadowEdgePath d="M -25 -224 C -27 -260 27 -260 25 -224 L 22 -192 L 13 -196 L 15 -226 L -15 -226 L -13 -196 L -22 -192 Z" fill="#F4C542" baseWidth={3} />
        <LayeredEyePair leftX={-8.5} rightX={8.5} y={-220} rx={5.4} ry={5} irisColor="#2563EB" gx={-1.5} gy={0} blink={blinkSue} expression="confident" browY={-229} browWidth={11} browThickness={2.4} />
        <path d="M -7 -205 Q 0 -200 7 -205" fill="none" stroke={WARM_INK} strokeWidth={2.2} strokeLinecap="round" />
      </g>

      {/* 2. Franklin Richards (middle) */}
      <g transform="translate(36, 0)">
        <GroundedBootedLegs legColor="#CBD5E1" legLitColor="#F1F5F9" bootColor="#2E6FD8" cuffColor="#FFFFFF" spreadX={10} />
        <ShadowEdgePath d="M -24 -146 Q 0 -154 24 -146 L 18 -64 L -18 -64 Z" fill="#EFF6FF" baseWidth={3.2} />
        <ShadowEdgePath d="M -9 -160 L 9 -160 L 11 -144 L -11 -144 Z" fill={SW_PUPPET_PALETTE.skinWarm} baseWidth={2.4} />
        <MarvelArticulatedArm side="left" shoulderX={-22} shoulderY={-140} spec={{ elbowX: -16, elbowY: 26, handX: -12, handY: 48, handAngle: 20 }} sleeveColor="#EFF6FF" sleeveLitColor="#FFFFFF" handColor={SW_PUPPET_PALETTE.skinLit} upperRadius={7.5} elbowRadius={6.5} wristRadius={5.5} />
        <MarvelArticulatedArm side="right" shoulderX={22} shoulderY={-140} spec={{ elbowX: 16, elbowY: 26, handX: 24, handY: 46, handAngle: -20 }} sleeveColor="#EFF6FF" sleeveLitColor="#FFFFFF" handColor={SW_PUPPET_PALETTE.skinLit} upperRadius={7.5} elbowRadius={6.5} wristRadius={5.5} />
        <ShadowEdgeEllipse cx={0} cy={-176} rx={17} ry={19} fill={SW_PUPPET_PALETTE.skinWarm} baseWidth={3} />
        <ShadowEdgePath d="M -18 -180 C -19 -202 19 -202 18 -180 Z" fill="#FACC15" baseWidth={2.6} />
        <LayeredEyePair leftX={-6.5} rightX={6.5} y={-176} rx={4.2} ry={4} irisColor="#2563EB" gx={-1} gy={0} blink={blinkKids} expression="neutral" browY={-183} browWidth={8.5} browThickness={2} />
        <path d="M -5 -165 Q 0 -161 5 -165" fill="none" stroke={WARM_INK} strokeWidth={2} strokeLinecap="round" />
      </g>

      {/* 3. Valeria Richards (right) */}
      <g transform="translate(94, 0)">
        <GroundedBootedLegs legColor="#E2E8F0" legLitColor="#FFFFFF" bootColor="#2E6FD8" cuffColor="#FFFFFF" spreadX={9} />
        <ShadowEdgePath d="M -21 -128 Q 0 -135 21 -128 L 24 -58 L -24 -58 Z" fill="#FDF2F8" baseWidth={3} />
        <ShadowEdgePath d="M -8 -141 L 8 -141 L 10 -126 L -10 -126 Z" fill={SW_PUPPET_PALETTE.skinWarm} baseWidth={2.2} />
        <MarvelArticulatedArm side="left" shoulderX={-19} shoulderY={-122} spec={{ elbowX: -14, elbowY: 22, handX: -10, handY: 42, handAngle: 20 }} sleeveColor="#FDF2F8" sleeveLitColor="#FFFFFF" handColor={SW_PUPPET_PALETTE.skinLit} upperRadius={6.8} elbowRadius={6} wristRadius={5} />
        <MarvelArticulatedArm side="right" shoulderX={19} shoulderY={-122} spec={{ elbowX: 14, elbowY: 22, handX: 10, handY: 42, handAngle: -20 }} sleeveColor="#FDF2F8" sleeveLitColor="#FFFFFF" handColor={SW_PUPPET_PALETTE.skinLit} upperRadius={6.8} elbowRadius={6} wristRadius={5} />
        <ShadowEdgeEllipse cx={0} cy={-155} rx={15.5} ry={17} fill={SW_PUPPET_PALETTE.skinWarm} baseWidth={2.8} />
        <ShadowEdgePath d="M -17 -158 C -18 -178 18 -178 17 -158 L 15 -140 L -15 -140 Z" fill="#FDE047" baseWidth={2.5} />
        <LayeredEyePair leftX={-5.5} rightX={5.5} y={-155} rx={3.8} ry={3.6} irisColor="#2563EB" gx={-1} gy={0} blink={blinkKids} expression="confident" browY={-161} browWidth={7.5} browThickness={1.8} />
        <path d="M -4 -146 Q 0 -142 4 -146" fill="none" stroke={WARM_INK} strokeWidth={1.8} strokeLinecap="round" />
      </g>
    </g>
  );
};

export function usePuppetPop(frame: number, delay = 0, duration = 14): number {
  return popOvershoot(frame, delay, duration);
}

export function usePuppetLerp(a: number, b: number, t: number): number {
  return lerp(a, b, clamp(t, 0, 1));
}
