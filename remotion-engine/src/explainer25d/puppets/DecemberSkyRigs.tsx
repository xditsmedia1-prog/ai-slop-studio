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
  popOvershoot,
  variableInkStyle,
} from "./puppetCraft";

export const DEC_SKY_PALETTE = {
  ink: WARM_INK,
  skinBase: "#F1B892",
  skinLit: "#FAD0B4",
  skinShade: "#D18D66",
  blush: "#F08080",
  hairDark: "#241928",
  beanieTeal: "#0F766E",
  beanieLit: "#14B8A6",
  beanieGold: "#FACC15",
  parkaNavy: "#1E3A8A",
  parkaLit: "#2563EB",
  parkaTrim: "#E2E8F0",
  scarfCrimson: "#DC2626",
  scarfLit: "#F87171",
  pantsSlate: "#334155",
  bootBrown: "#7C4A2D",
  brassGold: "#F59E0B",
  brassLit: "#FDE047",
} as const;

export type StargazerPose =
  | "point_up"
  | "look_around"
  | "shield_awe"
  | "thinking_chin"
  | "hold_mug"
  | "thumbs_up_wave"
  | "dazed_wonder";

export type StargazerFacing = "left" | "right" | "front";

interface ArmSpec {
  upperDeg: number;
  foreDeg: number;
  handDeg: number;
  palmOpen: boolean;
}

const getStargazerArmSpec = (side: "left" | "right", pose: StargazerPose, frame: number): ArmSpec => {
  const sway = Math.sin(frame * 0.1 + (side === "left" ? 0 : 1.5)) * 4.5;
  switch (pose) {
    case "point_up":
      return side === "left"
        ? { upperDeg: 130 + sway * 0.35, foreDeg: -42, handDeg: 10, palmOpen: true }
        : { upperDeg: -56 + sway * 0.4, foreDeg: -54, handDeg: -16, palmOpen: true };
    case "shield_awe":
      return side === "left"
        ? { upperDeg: 136 + sway * 0.3, foreDeg: -40, handDeg: 10, palmOpen: true }
        : { upperDeg: -92, foreDeg: -70, handDeg: -14, palmOpen: true };
    case "thinking_chin":
      return side === "left"
        ? { upperDeg: 128 + sway * 0.25, foreDeg: -36, handDeg: 12, palmOpen: false }
        : { upperDeg: -38 + sway * 0.3, foreDeg: -86, handDeg: -14, palmOpen: false };
    case "hold_mug":
      return side === "left"
        ? { upperDeg: 132 + sway * 0.2, foreDeg: -34, handDeg: 10, palmOpen: false }
        : { upperDeg: 32, foreDeg: -68, handDeg: -10, palmOpen: false };
    case "thumbs_up_wave":
      return side === "left"
        ? { upperDeg: 124 + sway * 0.3, foreDeg: -42, handDeg: 12, palmOpen: true }
        : { upperDeg: -34 + Math.sin(frame * 0.22) * 8, foreDeg: -62, handDeg: -12, palmOpen: true };
    case "look_around":
      return side === "left"
        ? { upperDeg: 130 + sway * 0.35, foreDeg: -36, handDeg: 10, palmOpen: true }
        : { upperDeg: -32 - sway * 0.35, foreDeg: -78, handDeg: -14, palmOpen: true };
    case "dazed_wonder":
    default:
      return side === "left"
        ? { upperDeg: 120 + sway * 0.25, foreDeg: -26, handDeg: 8, palmOpen: true }
        : { upperDeg: 60 - sway * 0.25, foreDeg: 26, handDeg: -8, palmOpen: true };
  }
};

const WinterParkaArm: React.FC<{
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
  sleeveColor = DEC_SKY_PALETTE.parkaLit,
  sleeveShade = DEC_SKY_PALETTE.parkaNavy,
  handColor = DEC_SKY_PALETTE.skinBase,
  cuffColor = DEC_SKY_PALETTE.parkaTrim,
}) => {
  const dir = side === "left" ? -1 : 1;
  const upperLen = 46;
  const foreLen = 42;
  const uRad = (spec.upperDeg * Math.PI) / 180;
  const fRad = ((spec.upperDeg + spec.foreDeg) * Math.PI) / 180;

  const elbowX = shoulderX + Math.cos(uRad) * upperLen;
  const elbowY = shoulderY + Math.sin(uRad) * upperLen;
  const handX = elbowX + Math.cos(fRad) * foreLen;
  const handY = elbowY + Math.sin(fRad) * foreLen;
  const wristX = lerp(elbowX, handX, 0.84);
  const wristY = lerp(elbowY, handY, 0.84);
  const cuffDeg = (fRad * 180) / Math.PI + 90;
  const handDeg = (fRad * 180) / Math.PI + spec.handDeg;

  const armD = `M ${shoulderX.toFixed(1)} ${shoulderY.toFixed(1)} L ${elbowX.toFixed(1)} ${elbowY.toFixed(1)} L ${wristX.toFixed(1)} ${wristY.toFixed(1)}`;

  return (
    <g>
      <path
        d={armD}
        fill="none"
        stroke={WARM_INK}
        strokeWidth={24}
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="translate(3.5, 4.2)"
      />
      <path d={armD} fill="none" stroke={WARM_INK} strokeWidth={22.5} strokeLinecap="round" strokeLinejoin="round" />
      <path d={armD} fill="none" stroke={sleeveShade} strokeWidth={15.5} strokeLinecap="round" strokeLinejoin="round" />
      <path d={armD} fill="none" stroke={sleeveColor} strokeWidth={12.5} strokeLinecap="round" strokeLinejoin="round" />
      <g transform={`translate(${wristX.toFixed(1)}, ${wristY.toFixed(1)}) rotate(${cuffDeg.toFixed(1)})`}>
        <ShadowEdgeRect x={-10} y={-6} width={20} height={12} rx={4} fill={cuffColor} baseWidth={2.8} />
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

const StargazerEyePair: React.FC<{
  leftX: number;
  rightX: number;
  y: number;
  rx?: number;
  ry?: number;
  gx: number;
  gy: number;
  squint?: number;
  pupilScale?: number;
  blink: boolean;
  expression: BrowExpression;
  browY: number;
}> = ({
  leftX,
  rightX,
  y,
  rx = 14.5,
  ry = 16.5,
  gx,
  gy,
  squint = 0,
  pupilScale = 1,
  blink,
  expression,
  browY,
}) => {
  const uid = useId().replace(/:/g, "");
  const sq = clamp(squint, 0, 0.72);
  const ps = clamp(pupilScale, 0.45, 1.15);
  return (
    <g>
      <defs>
        {[
          { cx: leftX, side: "left" as const },
          { cx: rightX, side: "right" as const },
        ].map(({ cx, side }) => (
          <clipPath key={`eclip-${side}`} id={`ds-eye-${uid}-${side}`}>
            <ellipse cx={cx} cy={y} rx={rx} ry={ry} />
          </clipPath>
        ))}
      </defs>
      {[
        { cx: leftX, side: "left" as const },
        { cx: rightX, side: "right" as const },
      ].map(({ cx, side }) => (
        <g key={`eye-${side}`}>
          {blink ? (
            <path
              d={`M ${(cx - rx).toFixed(1)} ${y} Q ${cx} ${y + 6} ${(cx + rx).toFixed(1)} ${y}`}
              fill="none"
              stroke={WARM_INK}
              strokeWidth={4.8}
              strokeLinecap="round"
            />
          ) : (
            <g>
              <ShadowEdgeEllipse cx={cx} cy={y} rx={rx} ry={ry} fill="#FFFDF8" baseWidth={3.2} />
              <g clipPath={`url(#ds-eye-${uid}-${side})`}>
                <circle cx={cx + gx} cy={y + gy} r={7.2 * ps} fill="#0284C7" />
                <circle cx={cx + gx} cy={y + gy} r={4.2 * ps} fill={WARM_INK} />
                <circle cx={cx + gx - 2.6} cy={y + gy - 3.2} r={2.5} fill="#FFFFFF" />
                <circle cx={cx + gx + 2.4} cy={y + gy + 2.6} r={1.3} fill="#FFFFFF" />
                {sq > 0.02 ? (
                  <g>
                    <path
                      d={`M ${(cx - rx - 4).toFixed(1)} ${(y - ry - 4).toFixed(1)} L ${(cx + rx + 4).toFixed(1)} ${(y - ry - 4).toFixed(1)} L ${(cx + rx + 4).toFixed(1)} ${(y - ry + ry * (0.45 + 0.85 * sq)).toFixed(1)} Q ${cx} ${(y - ry + ry * (0.62 + 1.05 * sq)).toFixed(1)} ${(cx - rx - 4).toFixed(1)} ${(y - ry + ry * (0.45 + 0.85 * sq)).toFixed(1)} Z`}
                      fill={DEC_SKY_PALETTE.skinBase}
                    />
                    <path
                      d={`M ${(cx - rx - 2).toFixed(1)} ${(y - ry + ry * (0.45 + 0.85 * sq)).toFixed(1)} Q ${cx} ${(y - ry + ry * (0.62 + 1.05 * sq)).toFixed(1)} ${(cx + rx + 2).toFixed(1)} ${(y - ry + ry * (0.45 + 0.85 * sq)).toFixed(1)}`}
                      fill="none"
                      stroke={WARM_INK}
                      strokeWidth={2.4}
                      strokeLinecap="round"
                    />
                    {sq > 0.24 ? (
                      <>
                        <path
                          d={`M ${(cx - rx - 4).toFixed(1)} ${(y + ry + 4).toFixed(1)} L ${(cx + rx + 4).toFixed(1)} ${(y + ry + 4).toFixed(1)} L ${(cx + rx + 4).toFixed(1)} ${(y + ry - ry * (0.55 * sq)).toFixed(1)} Q ${cx} ${(y + ry - ry * (0.72 * sq)).toFixed(1)} ${(cx - rx - 4).toFixed(1)} ${(y + ry - ry * (0.55 * sq)).toFixed(1)} Z`}
                          fill={DEC_SKY_PALETTE.skinBase}
                        />
                        <path
                          d={`M ${(cx - rx - 2).toFixed(1)} ${(y + ry - ry * (0.55 * sq)).toFixed(1)} Q ${cx} ${(y + ry - ry * (0.72 * sq)).toFixed(1)} ${(cx + rx + 2).toFixed(1)} ${(y + ry - ry * (0.55 * sq)).toFixed(1)}`}
                          fill="none"
                          stroke={WARM_INK}
                          strokeWidth={2.2}
                          strokeLinecap="round"
                        />
                      </>
                    ) : null}
                  </g>
                ) : null}
              </g>
              <ellipse cx={cx} cy={y} rx={rx} ry={ry} fill="none" stroke={WARM_INK} strokeWidth={3.2} />
            </g>
          )}
          <path d={buildWedgeBrowPath(side, expression, { cx, cy: browY, width: 27, thickness: 7 })} fill={DEC_SKY_PALETTE.hairDark} />
        </g>
      ))}
    </g>
  );
};

export interface StargazerHeroRigProps {
  frame: number;
  pose?: StargazerPose;
  expression?: BrowExpression;
  facing?: StargazerFacing;
  gazeX?: number;
  gazeY?: number;
  squint?: number;
  pupilScale?: number;
  headTiltDeg?: number;
  talkOpen?: number;
  frostBreath?: boolean;
  blinkSeed?: number;
  showLowerBody?: boolean;
  showShadow?: boolean;
  x?: number;
  y?: number;
  scale?: number;
  rotationDeg?: number;
}

/**
 * Rover-grade Stargazer Hero Rig wearing a winter astronomy parka, emerald/gold knit beanie,
 * crimson scarf, animated upper/lower eyelids (`squint`), dynamic pupils (`pupilScale`),
 * cel cheek blush, nose bridge shading, cold breath vapor, and staggered blinks.
 */
export const StargazerHeroRig: React.FC<StargazerHeroRigProps> = ({
  frame,
  pose = "point_up",
  expression = "confident",
  facing = "right",
  gazeX = 0,
  gazeY = 0,
  squint = 0,
  pupilScale = 1,
  headTiltDeg = 0,
  talkOpen = 0,
  frostBreath = false,
  blinkSeed = 23,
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

  const leftArm = getStargazerArmSpec("left", pose, frame);
  const rightArm = getStargazerArmSpec("right", pose, frame);

  const dirSign = facing === "left" ? -1 : 1;
  const mouthCenter = facing === "front" ? 0 : 4 * dirSign;
  const mouthSpec = buildCartoonMouthSpec(expression, {
    cx: mouthCenter,
    cy: -165,
    width: 30,
    talkOpen,
  });

  const leftEyeX = facing === "front" ? -19 : -13 * dirSign;
  const rightEyeX = facing === "front" ? 19 : 21 * dirSign;
  const breathDrift = ((frame * 1.6) % 34);

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rotationDeg.toFixed(2)}) scale(${scale.toFixed(4)})`}>
      {showLowerBody && showShadow ? (
        <ellipse cx={0} cy={222} rx={82} ry={18} fill="rgba(15, 23, 42, 0.35)" />
      ) : null}

      {/* Back Trail Scarf Tail */}
      <ShadowEdgePath
        d={`M -34 -112 Q ${(-58 - Math.sin(frame * 0.14) * 10).toFixed(1)} -72 ${(-48 - Math.sin(frame * 0.14) * 14).toFixed(1)} -22 L -20 -26 Q -18 -76 -16 -110 Z`}
        fill={DEC_SKY_PALETTE.scarfCrimson}
        baseWidth={3.4}
      />

      {showLowerBody ? (
        <g>
          <ShadowEdgePath d="M -36 16 L -10 18 L -14 166 L -40 166 Z" fill={DEC_SKY_PALETTE.pantsSlate} baseWidth={4} />
          <ShadowEdgeRect x={-42} y={156} width={32} height={14} rx={4} fill="#CBD5E1" baseWidth={3} />
          <ShadowEdgePath
            d="M -44 170 L -12 170 L -6 212 Q -34 222 -62 210 Q -58 184 -44 170 Z"
            fill={DEC_SKY_PALETTE.bootBrown}
            baseWidth={4.2}
          />
          <ShadowEdgePath d="M 10 18 L 36 16 L 40 166 L 14 166 Z" fill={DEC_SKY_PALETTE.pantsSlate} baseWidth={4} />
          <ShadowEdgeRect x={10} y={156} width={32} height={14} rx={4} fill="#CBD5E1" baseWidth={3} />
          <ShadowEdgePath
            d="M 12 170 L 44 170 Q 58 184 62 210 Q 34 222 6 212 Z"
            fill={DEC_SKY_PALETTE.bootBrown}
            baseWidth={4.2}
          />
        </g>
      ) : null}

      <WinterParkaArm side="left" shoulderX={-52} shoulderY={-106} spec={leftArm} />

      {/* Quilted Winter Astronomy Parka */}
      <g transform={`translate(0, -40) scale(1, ${(1 + breath).toFixed(4)}) translate(0, 40)`}>
        <ShadowEdgePath
          d="M -56 -118 Q 0 -132 56 -118 L 48 16 Q 0 26 -48 16 Z"
          fill={DEC_SKY_PALETTE.parkaNavy}
          baseWidth={4.4}
        />
        <path d="M -46 -112 Q -12 -118 -4 -108 L -10 10 L -40 8 Z" fill={DEC_SKY_PALETTE.parkaLit} opacity={0.78} />
        <line x1={-46} y1={-56} x2={46} y2={-56} stroke={WARM_INK} strokeWidth={3} opacity={0.45} />
        <line x1={-44} y1={-16} x2={44} y2={-16} stroke={WARM_INK} strokeWidth={3} opacity={0.45} />
        <line x1={0} y1={-114} x2={0} y2={18} stroke={DEC_SKY_PALETTE.beanieGold} strokeWidth={4} />
        {showLowerBody ? (
          <g>
            <ShadowEdgeRect x={-48} y={-2} width={96} height={18} rx={4} fill="#1E293B" baseWidth={3.2} />
            <ShadowEdgeRect x={-11} y={-5} width={22} height={24} rx={4} fill="#FACC15" baseWidth={2.8} />
          </g>
        ) : null}
        {/* Cozy Crimson Neck Scarf Wrap */}
        <ShadowEdgePath d="M -46 -124 Q 0 -112 46 -124 L 42 -98 Q 0 -86 -42 -98 Z" fill={DEC_SKY_PALETTE.scarfCrimson} baseWidth={3.6} />
        <path d="M -36 -114 Q 0 -104 36 -114" fill="none" stroke={DEC_SKY_PALETTE.scarfLit} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
      </g>

      <WinterParkaArm side="right" shoulderX={52} shoulderY={-106} spec={rightArm} />

      {/* Hot Steaming Cocoa Mug for Solstice Village */}
      {pose === "hold_mug" ? (
        <g transform="translate(68, -82)">
          <ShadowEdgeRect x={-16} y={-18} width={32} height={36} rx={5} fill="#EF4444" baseWidth={3} />
          <path d="M 16 -10 Q 28 -10 28 2 Q 28 12 16 12" fill="none" stroke={WARM_INK} strokeWidth={4} />
          <path
            d={`M -6 -24 Q ${-10 + Math.sin(frame * 0.2) * 5} -40 -2 -54 M 6 -24 Q ${10 - Math.sin(frame * 0.2) * 5} -40 4 -54`}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth={3.2}
            strokeLinecap="round"
            opacity={0.78}
          />
        </g>
      ) : null}

      {/* Shaded Neck Bridge */}
      <ShadowEdgePath d="M -18 -144 L 18 -144 L 22 -118 L -22 -118 Z" fill={DEC_SKY_PALETTE.skinBase} baseWidth={3.6} />
      <path d="M -18 -144 Q 0 -132 18 -144 L 18 -134 Q 0 -122 -18 -134 Z" fill={DEC_SKY_PALETTE.skinShade} opacity={0.58} />

      {/* Rover Head Group with Knit Astronomy Beanie */}
      <g transform={`rotate(${clampedHeadTilt.toFixed(2)} 0 -144)`}>
        <ShadowEdgeEllipse cx={-56 * dirSign * (facing === "front" ? 1 : 0.85)} cy={-188} rx={12} ry={16} fill={DEC_SKY_PALETTE.skinBase} baseWidth={3.4} />
        <ShadowEdgeEllipse cx={56 * dirSign * (facing === "front" ? 1 : 0.9)} cy={-188} rx={12} ry={16} fill={DEC_SKY_PALETTE.skinBase} baseWidth={3.4} />
        <ShadowEdgeEllipse cx={0} cy={-194} rx={58} ry={54} fill={DEC_SKY_PALETTE.skinBase} baseWidth={4.4} shadowFactor={2.0} />
        <path d="M -42 -214 Q 0 -244 42 -214 Q 16 -234 -18 -232 Z" fill={DEC_SKY_PALETTE.skinLit} opacity={0.65} />

        {/* Rose Cheek Blush + Curved Nose */}
        <ellipse cx={leftEyeX - 8} cy={-174} rx={10} ry={5.5} fill={DEC_SKY_PALETTE.blush} opacity={0.44} />
        <ellipse cx={rightEyeX + 8} cy={-174} rx={10} ry={5.5} fill={DEC_SKY_PALETTE.blush} opacity={0.44} />
        <path
          d={`M ${(2 * dirSign).toFixed(1)} -194 Q ${(9 * dirSign).toFixed(1)} -182 ${(2 * dirSign).toFixed(1)} -177`}
          fill="none"
          stroke={DEC_SKY_PALETTE.skinShade}
          strokeWidth={3.6}
          strokeLinecap="round"
        />

        {/* Hair Fringe + Winter Astronomy Knit Beanie + Pom */}
        <ShadowEdgePath
          d="M -60 -216 Q -32 -232 0 -224 Q 32 -232 60 -216 L 56 -196 Q 28 -212 0 -206 Q -28 -212 -56 -196 Z"
          fill={DEC_SKY_PALETTE.hairDark}
          baseWidth={3.2}
        />
        {/* Main Teal Dome of Beanie */}
        <ShadowEdgePath
          d="M -58 -214 Q -52 -276 0 -278 Q 52 -276 58 -214 Z"
          fill={DEC_SKY_PALETTE.beanieTeal}
          baseWidth={4}
        />
        <path d="M -42 -224 Q -22 -268 0 -270 Q 12 -268 2 -224 Z" fill={DEC_SKY_PALETTE.beanieLit} opacity={0.65} />
        {/* Ribbed Gold Cuff */}
        <ShadowEdgeRect x={-62} y={-226} width={124} height={22} rx={10} fill={DEC_SKY_PALETTE.beanieGold} baseWidth={3.6} />
        {/* Pom-Pom on Top */}
        <ShadowEdgeEllipse cx={0} cy={-284} rx={17} ry={15} fill="#FEF08A" baseWidth={3.4} />

        {/* Expressive Eyes & Mouth */}
        <StargazerEyePair
          leftX={leftEyeX}
          rightX={rightEyeX}
          y={-194}
          gx={gx}
          gy={gy}
          squint={squint}
          pupilScale={pupilScale}
          blink={blinking}
          expression={expression}
          browY={-212}
        />
        <path d={mouthSpec.d} fill={mouthSpec.fill} stroke={WARM_INK} strokeWidth={3.8} strokeLinecap="round" />

        {frostBreath ? (
          <g opacity={clamp(0.58 * (1 - breathDrift / 34), 0, 0.58)}>
            <circle cx={46 + breathDrift * 1.1} cy={-164 - breathDrift * 0.35} r={5 + breathDrift * 0.14} fill="#E0F2FE" />
            <circle cx={62 + breathDrift * 1.3} cy={-172 - breathDrift * 0.45} r={8 + breathDrift * 0.18} fill="#F8FAFC" />
          </g>
        ) : null}
      </g>
    </g>
  );
};

/** Spherical Detailed Living Earth (Zero Pie-Chart Blocks!) with Optional Solstice 23.5deg Tilt */
export const LivingEarthProp: React.FC<{
  x: number;
  y: number;
  radius: number;
  frame: number;
  solsticeMode?: boolean;
}> = ({ x, y, radius, frame, solsticeMode = false }) => {
  const uid = useId().replace(/:/g, "");
  const R = radius;
  const tilt = solsticeMode ? 23.5 : 8;
  const shift = Math.sin(frame * 0.03) * (R * 0.08);

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${tilt})`}>
      <defs>
        <clipPath id={`earthClip-${uid}`}>
          <circle cx={0} cy={0} r={R} />
        </clipPath>
      </defs>
      <circle cx={0} cy={0} r={R + 24} fill="rgba(56, 189, 248, 0.24)" />
      <ShadowEdgeEllipse cx={0} cy={0} rx={R} ry={R} fill="#1D4ED8" baseWidth={4.5} />

      <g clipPath={`url(#earthClip-${uid})`}>
        {/* Organic North & South American / Eurasian Emerald Continents */}
        <path
          d={`M ${-R * 0.72 + shift} ${-R * 0.56} Q ${-R * 0.22 + shift} ${-R * 0.78} ${-R * 0.08 + shift} ${-R * 0.32} Q ${-R * 0.28 + shift} ${R * 0.05} ${-R * 0.52 + shift} ${R * 0.12} Q ${-R * 0.76 + shift} ${-R * 0.18} ${-R * 0.72 + shift} ${-R * 0.56} Z`}
          fill="#10B981"
          stroke={WARM_INK}
          strokeWidth={2.5}
        />
        <path
          d={`M ${-R * 0.34 + shift} ${R * 0.14} Q ${-R * 0.05 + shift} ${R * 0.24} ${-R * 0.14 + shift} ${R * 0.68} Q ${-R * 0.36 + shift} ${R * 0.82} ${-R * 0.42 + shift} ${R * 0.42} Z`}
          fill="#059669"
          stroke={WARM_INK}
          strokeWidth={2.5}
        />
        <path
          d={`M ${R * 0.18 + shift} ${-R * 0.42} Q ${R * 0.66 + shift} ${-R * 0.58} ${R * 0.82 + shift} ${-R * 0.08} Q ${R * 0.48 + shift} ${R * 0.34} ${R * 0.2 + shift} ${R * 0.12} Z`}
          fill="#22C55E"
          stroke={WARM_INK}
          strokeWidth={2.5}
        />
        {/* Artic Frozen North Cap */}
        <ellipse cx={0} cy={-R * 0.92} rx={R * 0.58} ry={R * 0.18} fill="#E0F2FE" />
        {/* Crisp Cloud Ribbons */}
        <ellipse cx={-R * 0.24} cy={-R * 0.16} rx={R * 0.38} ry={R * 0.08} fill="rgba(255,255,255,0.72)" />
        <ellipse cx={R * 0.32} cy={R * 0.38} rx={R * 0.32} ry={R * 0.07} fill="rgba(255,255,255,0.65)" />

        {/* Night Terminator Shadow Hemisphere (Extra Strong in Solstice Mode showing Northern Dark!) */}
        <path
          d={
            solsticeMode
              ? `M ${-R * 0.1} ${-R * 1.1} L ${-R * 1.1} ${-R * 1.1} L ${-R * 1.1} ${R * 1.1} L ${-R * 0.1} ${R * 1.1} Q ${R * 0.28} 0 ${-R * 0.1} ${-R * 1.1} Z`
              : `M 0 ${-R * 1.1} A ${R} ${R} 0 0 1 0 ${R * 1.1} A ${R * 0.7} ${R} 0 0 0 0 ${-R * 1.1} Z`
          }
          fill={solsticeMode ? "rgba(15, 23, 42, 0.58)" : "rgba(15, 23, 42, 0.26)"}
        />
      </g>

      <circle cx={0} cy={0} r={R} fill="none" stroke={WARM_INK} strokeWidth={4.5} />

      {solsticeMode ? (
        <g>
          {/* Tilted Polar Axis Rod + Arctic Night Halo */}
          <line x1={0} y1={-R * 1.38} x2={0} y2={-R} stroke="#F43F5E" strokeWidth={7} strokeLinecap="round" />
          <line x1={0} y1={R} x2={0} y2={R * 1.32} stroke="#F43F5E" strokeWidth={7} strokeLinecap="round" />
          <circle cx={0} cy={-R * 1.42} r={9} fill="#FACC15" stroke={WARM_INK} strokeWidth={2.8} />
          <ellipse cx={0} cy={-R * 0.52} rx={R * 0.85} ry={R * 0.12} fill="none" stroke="#38BDF8" strokeWidth={3.5} strokeDasharray="8 6" />
        </g>
      ) : null}
    </g>
  );
};

/** Banded Jupiter with Iconic Great Red Spot & Galilean Moons */
export const BandedJupiterProp: React.FC<{
  x: number;
  y: number;
  radius: number;
  frame: number;
}> = ({ x, y, radius, frame }) => {
  const uid = useId().replace(/:/g, "");
  const R = radius;
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}>
      <defs>
        <clipPath id={`jupClip-${uid}`}>
          <circle cx={0} cy={0} r={R} />
        </clipPath>
      </defs>
      <circle cx={0} cy={0} r={R + 22} fill="rgba(253, 224, 71, 0.22)" />
      <ShadowEdgeEllipse cx={0} cy={0} rx={R} ry={R} fill="#FDE68A" baseWidth={4.2} />
      <g clipPath={`url(#jupClip-${uid})`}>
        <rect x={-R} y={-R * 0.65} width={R * 2} height={R * 0.24} fill="#D97706" />
        <rect x={-R} y={-R * 0.22} width={R * 2} height={R * 0.2} fill="#B45309" />
        <rect x={-R} y={R * 0.14} width={R * 2} height={R * 0.26} fill="#EA580C" />
        <rect x={-R} y={R * 0.55} width={R * 2} height={R * 0.18} fill="#92400E" />
        {/* Great Red Spot */}
        <ellipse cx={R * 0.26} cy={R * 0.26} rx={R * 0.26} ry={R * 0.15} fill="#DC2626" stroke={WARM_INK} strokeWidth={2.5} />
        <ellipse cx={R * 0.26} cy={R * 0.26} rx={R * 0.13} ry={R * 0.07} fill="#FB923C" />
        <path d={`M ${R * 0.18} ${-R} A ${R} ${R} 0 0 1 ${R * 0.18} ${R} A ${R * 0.8} ${R} 0 0 0 ${R * 0.18} ${-R} Z`} fill="rgba(15, 23, 42, 0.22)" />
      </g>
      <circle cx={0} cy={0} r={R} fill="none" stroke={WARM_INK} strokeWidth={4.2} />
      {/* 3 Pinpoint Galilean Moons */}
      {[-1.32, 1.24, 1.48].map((mult, idx) => (
        <circle
          key={`jmoon-${idx}`}
          cx={R * mult + Math.sin(frame * 0.08 + idx) * 6}
          cy={(idx - 1) * R * 0.28}
          r={Math.max(4.5, R * 0.055)}
          fill="#FEF9C3"
          stroke={WARM_INK}
          strokeWidth={2}
        />
      ))}
    </g>
  );
};

/** Rusty Crimson Mars with Polar Cap */
export const RustMarsProp: React.FC<{ x: number; y: number; radius: number }> = ({ x, y, radius }) => {
  const uid = useId().replace(/:/g, "");
  const R = radius;
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}>
      <defs>
        <clipPath id={`marsClip-${uid}`}>
          <circle cx={0} cy={0} r={R} />
        </clipPath>
      </defs>
      <circle cx={0} cy={0} r={R + 18} fill="rgba(239, 68, 68, 0.24)" />
      <ShadowEdgeEllipse cx={0} cy={0} rx={R} ry={R} fill="#EA580C" baseWidth={4} />
      <g clipPath={`url(#marsClip-${uid})`}>
        <ellipse cx={-R * 0.15} cy={R * 0.08} rx={R * 0.45} ry={R * 0.28} fill="#9A3412" opacity={0.75} />
        <circle cx={R * 0.34} cy={-R * 0.26} r={R * 0.16} fill="#C2410C" />
        <ellipse cx={0} cy={-R * 0.88} rx={R * 0.48} ry={R * 0.18} fill="#F8FAFC" />
      </g>
      <circle cx={0} cy={0} r={R} fill="none" stroke={WARM_INK} strokeWidth={4} />
    </g>
  );
};

/** Luminous Silver Cratered Perigee Supermoon ("Cold Moon") */
export const CrateredColdMoonProp: React.FC<{
  x: number;
  y: number;
  radius: number;
  frame: number;
  bloomStrength?: number;
}> = ({ x, y, radius, frame, bloomStrength = 1 }) => {
  const uid = useId().replace(/:/g, "");
  const R = radius;
  const pulse = 1 + Math.sin(frame * 0.1) * 0.03 * bloomStrength;
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${pulse.toFixed(4)})`}>
      <circle cx={0} cy={0} r={R * (1.42 + 0.15 * bloomStrength)} fill="rgba(254, 249, 195, 0.16)" />
      <circle cx={0} cy={0} r={R * (1.2 + 0.08 * bloomStrength)} fill="rgba(224, 242, 254, 0.28)" />
      <defs>
        <clipPath id={`moonClip-${uid}`}>
          <circle cx={0} cy={0} r={R} />
        </clipPath>
      </defs>
      <ShadowEdgeEllipse cx={0} cy={0} rx={R} ry={R} fill="#F8FAFC" baseWidth={4.5} />
      <g clipPath={`url(#moonClip-${uid})`}>
        {/* Subtle Lunar Maria Patches */}
        <circle cx={-R * 0.26} cy={-R * 0.22} r={R * 0.32} fill="#CBD5E1" opacity={0.62} />
        <circle cx={R * 0.34} cy={-R * 0.08} r={R * 0.26} fill="#CBD5E1" opacity={0.54} />
        <circle cx={-R * 0.08} cy={R * 0.32} r={R * 0.22} fill="#94A3B8" opacity={0.4} />
        <path d={`M ${(-R * 0.95).toFixed(1)} 0 A ${R} ${R} 0 0 0 ${(R * 0.95).toFixed(1)} 0 Q 0 ${R * 1.15} ${(-R * 0.95).toFixed(1)} 0 Z`} fill="rgba(148, 163, 184, 0.12)" />
        {/* Crisp Impact Craters with Shaded Crescent Rims */}
        {[
          [-R * 0.38, -R * 0.34, R * 0.11],
          [R * 0.24, -R * 0.42, R * 0.09],
          [R * 0.42, R * 0.22, R * 0.13],
          [-R * 0.34, R * 0.34, R * 0.1],
        ].map(([cx, cy, cr], idx) => (
          <g key={`cr-${idx}`}>
            <circle cx={cx} cy={cy} r={cr} fill="#94A3B8" stroke="#64748B" strokeWidth={2.1} />
            <circle cx={cx + cr * 0.18} cy={cy + cr * 0.18} r={cr * 0.72} fill="#CBD5E1" opacity={0.65} />
          </g>
        ))}
        {/* Luminous Tycho Crater Highlight */}
        <circle cx={R * 0.08} cy={R * 0.48} r={R * 0.08} fill="#FEF9C3" stroke="#94A3B8" strokeWidth={2} />
        <circle cx={R * 0.08} cy={R * 0.48} r={R * 0.16} fill="rgba(254, 249, 195, 0.28)" />
      </g>
      <circle cx={0} cy={0} r={R} fill="none" stroke={WARM_INK} strokeWidth={4.5} />
    </g>
  );
};

/** Gleaming Brass Astronomical Telescope on Hardwood Tripod */
export const BrassTelescopeProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  tiltDeg?: number;
}> = ({ x, y, scale = 1, tiltDeg = -32 }) => (
  <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
    {/* Wooden Tripod Legs */}
    <path d="M 0 -132 L -56 14 M 0 -132 L 56 14 M 0 -132 L 0 18" stroke={WARM_INK} strokeWidth={12} strokeLinecap="round" />
    <path d="M 0 -132 L -56 14 M 0 -132 L 56 14 M 0 -132 L 0 18" stroke="#92400E" strokeWidth={6} strokeLinecap="round" />
    <ShadowEdgeEllipse cx={0} cy={-132} rx={14} ry={12} fill="#475569" baseWidth={3} />
    {/* Brass Optical Tube + Lens Glint */}
    <g transform={`translate(0, -138) rotate(${tiltDeg})`}>
      <ShadowEdgeRect x={-52} y={-12} width={108} height={24} rx={6} fill={DEC_SKY_PALETTE.brassGold} baseWidth={3.6} />
      <ShadowEdgeRect x={50} y={-16} width={22} height={32} rx={5} fill={DEC_SKY_PALETTE.brassLit} baseWidth={3.4} />
      <ShadowEdgeRect x={-72} y={-8} width={22} height={16} rx={4} fill="#334155" baseWidth={3} />
      <ellipse cx={68} cy={0} rx={5} ry={12} fill="#38BDF8" />
    </g>
  </g>
);

/** Animated Rover Comic "HIT LIKE!" Thumbs-Up Pop Badge Synced to Spoken Words */
export const HitLikeBadgeProp: React.FC<{
  x: number;
  y: number;
  frame: number;
  triggerFrame: number;
}> = ({ x, y, frame, triggerFrame }) => {
  if (frame < triggerFrame) return null;
  const pop = popOvershoot(frame, triggerFrame, 14);
  const pulse = 1 + Math.sin((frame - triggerFrame) * 0.25) * 0.035;
  return (
    <g transform={`translate(${x}, ${y}) scale(${(pop * pulse).toFixed(4)})`}>
      {/* Outer Burst Halo */}
      <circle cx={0} cy={0} r={126} fill="rgba(82, 229, 168, 0.26)" />
      {/* Bold Badge Card */}
      <ShadowEdgeRect x={-118} y={-76} width={236} height={152} rx={36} fill="#10B981" baseWidth={5} />
      <rect x={-106} y={-64} width={212} height={128} rx={28} fill="#059669" />

      {/* Gleaming White/Gold Thumbs-Up Hand Icon on Left */}
      <g transform="translate(-44, 6)">
        <ShadowEdgeRect x={-32} y={-14} width={18} height={42} rx={5} fill="#FEF08A" baseWidth={3.2} />
        <ShadowEdgePath
          d="M -12 -14 L -2 -44 Q 6 -52 14 -42 L 10 -18 L 32 -18 Q 40 -14 38 -4 L 34 18 Q 30 28 18 28 L -12 28 Z"
          fill="#FFFFFF"
          baseWidth={3.6}
        />
      </g>

      {/* "HIT LIKE!" Display Text inside Pill */}
      <text
        x={46}
        y={-6}
        textAnchor="middle"
        fontFamily="ArchivoBlack, Anton, Impact, sans-serif"
        fontSize={34}
        fontWeight={900}
        fill="#FFFFFF"
        stroke={WARM_INK}
        strokeWidth={6}
        paintOrder="stroke fill"
      >
        HIT
      </text>
      <text
        x={46}
        y={34}
        textAnchor="middle"
        fontFamily="ArchivoBlack, Anton, Impact, sans-serif"
        fontSize={36}
        fontWeight={900}
        fill="#FEF08A"
        stroke={WARM_INK}
        strokeWidth={6}
        paintOrder="stroke fill"
      >
        LIKE!
      </text>

      {/* Sparkle Accent Stars */}
      {[
        [-112, -70], [110, -72], [116, 64], [-108, 70],
      ].map(([sx, sy], i) => (
        <polygon
          key={`lkst-${i}`}
          points="0,-16 4,-4 16,0 4,4 0,16 -4,4 -16,0 -4,-4"
          fill="#FEF08A"
          stroke={WARM_INK}
          strokeWidth={2}
          transform={`translate(${sx}, ${sy}) rotate(${frame * 2 + i * 25})`}
        />
      ))}
    </g>
  );
};
