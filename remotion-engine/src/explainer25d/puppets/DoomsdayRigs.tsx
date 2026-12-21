import React, { useId } from "react";
import { interpolateColors } from "remotion";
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

export const DOOMSDAY_PALETTE = {
  ink: WARM_INK,
  // Doctor Doom classic & God Emperor
  hoodLit: "#144A1E",
  hoodShadow: "#0A2610",
  capeLit: "#1E5426",
  capeShadow: "#0D2C14",
  tunicLit: "#1D6A2E",
  tunicShadow: "#0D3817",
  maskLit: "#3A4046",
  maskShadow: "#181C20",
  steelLit: "#CBD4D9",
  steelMid: "#8A949B",
  steelShadow: "#6D777E",
  broochLit: "#B8C2C8",
  broochShadow: "#6E7880",
  chainmail: "#7F888F",
  tanWrap: "#8C7B48",
  tanWrapShade: "#63552E",
  pantsCharcoal: "#1C2026",
  pantsShade: "#101317",
  ivoryCloak: "#ECEAE4",
  ivoryShade: "#C9C5BA",
  godGold: "#D8B35C",
  godGoldShade: "#997832",
  // Scarred Stark-Doom face
  amberFaceKey: "#D98245",
  amberFaceMid: "#8A4624",
  amberFaceShadow: "#2A150D",
  scarDark: "#5A1614",
  scarCrimson: "#9E2E26",
  doomEyeGreen: "#35FF6A",
  // God Loki
  lokiHair: "#261B15",
  lokiHairLit: "#3D2C23",
  hornLit: "#A89458",
  hornShadow: "#4A3F20",
  circlet: "#1D1C18",
  lokiRobeLit: "#113D1C",
  lokiRobeShadow: "#081E0E",
  lokiSkinAlive: "#E2B596",
  lokiSkinAliveShade: "#B38062",
  barkRim: "#6B5EA8",
  barkMid: "#3C306E",
  barkDark: "#1A1436",
  barkCavity: "#0B0718",
  // Thor
  thorHairLit: "#5C432E",
  thorHairShade: "#3E2C1D",
  thorBeard: "#3D2B1E",
  thorSkin: "#E6AF8B",
  thorSkinShade: "#BC805B",
  thorVestLit: "#1E262E",
  thorVestShadow: "#10151A",
  thorDiscLit: "#6A8194",
  thorDiscShadow: "#25303A",
  thorCapeLit: "#8C181C",
  thorCapeShadow: "#4E0B0E",
  odinGold: "#FFD45C",
  odinCore: "#FFF4C2",
  odinAmber: "#FF9524",
  stormCyan: "#45D8FF",
  // Domesticated Steve Rogers
  steveHair: "#5A4232",
  steveHairLit: "#755845",
  steveBeard: "#3D2B1F",
  steveTeeLit: "#1E2025",
  steveTeeShadow: "#111317",
  steveCargoLit: "#3B3028",
  steveCargoShadow: "#261E19",
  mjolnirUru: "#7A8085",
  mjolnirUruLit: "#A3AAAF",
  mjolnirCrack: "#222528",
} as const;

interface ArmPoseSpec {
  upperDeg: number;
  foreDeg: number;
  handDeg: number;
  grip: "fist" | "open" | "grip_weapon";
}

/**
 * Reusable two-segment articulated arm with heavy bottom-right warm ink shadow,
 * sculpted elbow transition, armored/leather bracer, and grip-capable hand.
 */
const ArticulatedTwoSegmentArm: React.FC<{
  side: "left" | "right";
  shoulderX: number;
  shoulderY: number;
  spec: ArmPoseSpec;
  upperColor: string;
  upperShade: string;
  forearmColor: string;
  forearmShade: string;
  handColor: string;
  cuffColor?: string;
  wrapColor?: string;
  upperLen?: number;
  foreLen?: number;
  thickness?: number;
  childrenAtHand?: React.ReactNode;
}> = ({
  side,
  shoulderX,
  shoulderY,
  spec,
  upperColor,
  upperShade,
  forearmColor,
  forearmShade,
  handColor,
  cuffColor,
  wrapColor,
  upperLen = 54,
  foreLen = 50,
  thickness = 18,
  childrenAtHand,
}) => {
  const dir = side === "left" ? -1 : 1;
  const r1 = (spec.upperDeg * Math.PI) / 180;
  const r2 = ((spec.upperDeg + spec.foreDeg) * Math.PI) / 180;

  const elbowX = Math.cos(r1) * upperLen;
  const elbowY = Math.sin(r1) * upperLen;
  const wristX = elbowX + Math.cos(r2) * foreLen;
  const wristY = elbowY + Math.sin(r2) * foreLen;
  const handX = wristX + Math.cos(r2) * 14;
  const handY = wristY + Math.sin(r2) * 14;

  const upperPath = `M 0 0 L ${elbowX.toFixed(1)} ${elbowY.toFixed(1)}`;
  const forePath = `M ${elbowX.toFixed(1)} ${elbowY.toFixed(1)} L ${wristX.toFixed(1)} ${wristY.toFixed(1)}`;
  const fullPath = `${upperPath} L ${wristX.toFixed(1)} ${wristY.toFixed(1)}`;
  const cuffDeg = (r2 * 180) / Math.PI + 90;
  const handDeg = (r2 * 180) / Math.PI + spec.handDeg;

  return (
    <g transform={`translate(${shoulderX.toFixed(1)}, ${shoulderY.toFixed(1)})`}>
      {/* 1.95x heavy bottom-right warm ink shadow underlay */}
      <path
        d={fullPath}
        transform="translate(2.2, 2.8)"
        fill="none"
        stroke={WARM_INK}
        strokeWidth={thickness + 10.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Lit contour ink */}
      <path
        d={fullPath}
        fill="none"
        stroke={WARM_INK}
        strokeWidth={thickness + 6.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Upper arm fill + shadow cel band */}
      <path
        d={upperPath}
        fill="none"
        stroke={upperColor}
        strokeWidth={thickness}
        strokeLinecap="round"
      />
      <path
        d={`M 0 2.5 L ${elbowX.toFixed(1)} ${(elbowY + 2.5).toFixed(1)}`}
        fill="none"
        stroke={upperShade}
        strokeWidth={thickness * 0.36}
        strokeLinecap="round"
        opacity={0.78}
      />

      {/* Optional weathered tan cloth wrap on upper arm */}
      {wrapColor ? (
        <g>
          {[0.32, 0.54, 0.74].map((t, idx) => {
            const wx = elbowX * t;
            const wy = elbowY * t;
            return (
              <g key={`wrap-${idx}`} transform={`translate(${wx.toFixed(1)}, ${wy.toFixed(1)}) rotate(${(spec.upperDeg + 90).toFixed(1)})`}>
                <rect x={-thickness * 0.54} y={-4.2} width={thickness * 1.08} height={8.4} rx={3} fill={wrapColor} {...variableInkStyle(2.2)} />
              </g>
            );
          })}
        </g>
      ) : null}

      {/* Forearm / gauntlet fill + cel shadow */}
      <path
        d={forePath}
        fill="none"
        stroke={forearmColor}
        strokeWidth={thickness * 0.94}
        strokeLinecap="round"
      />
      <path
        d={`M ${elbowX.toFixed(1)} ${(elbowY + 2.4).toFixed(1)} L ${wristX.toFixed(1)} ${(wristY + 2.4).toFixed(1)}`}
        fill="none"
        stroke={forearmShade}
        strokeWidth={thickness * 0.34}
        strokeLinecap="round"
        opacity={0.82}
      />

      {/* Bracer / gauntlet cuff */}
      {cuffColor ? (
        <g transform={`translate(${wristX.toFixed(1)}, ${wristY.toFixed(1)}) rotate(${cuffDeg.toFixed(1)})`}>
          <ShadowEdgeRect x={-12} y={-7} width={24} height={13} rx={3.5} fill={cuffColor} baseWidth={2.8} />
        </g>
      ) : null}

      {/* Weapon / orb attached to hand */}
      {childrenAtHand ? (
        <g transform={`translate(${handX.toFixed(1)}, ${handY.toFixed(1)}) rotate(${handDeg.toFixed(1)})`}>
          {childrenAtHand}
        </g>
      ) : null}

      {/* Grip-capable sculpted hand */}
      <g transform={`translate(${handX.toFixed(1)}, ${handY.toFixed(1)}) rotate(${handDeg.toFixed(1)})`}>
        {spec.grip === "open" ? (
          <ShadowEdgePath
            d={`M ${-9 * dir} -7 Q ${-2 * dir} -17 ${9 * dir} -12 Q ${13 * dir} -7 ${10 * dir} -2 L ${19 * dir} -3 Q ${23 * dir} 1 ${16 * dir} 6 L ${14 * dir} 11 Q ${4 * dir} 15 ${-9 * dir} 8 Z`}
            fill={handColor}
            baseWidth={3.2}
          />
        ) : spec.grip === "grip_weapon" ? (
          <g>
            <ShadowEdgeEllipse cx={0} cy={0} rx={12.5} ry={10.5} fill={handColor} baseWidth={3.2} />
            <path d="M -7 -5 Q 0 -8 7 -5 M -7 1 Q 0 -2 7 1 M -6 6 Q 0 4 6 6" fill="none" stroke={WARM_INK} strokeWidth={2.1} strokeLinecap="round" />
            <ShadowEdgeEllipse cx={-6 * dir} cy={-7} rx={5.5} ry={4} fill={handColor} baseWidth={2.4} />
          </g>
        ) : (
          <g>
            <ShadowEdgeEllipse cx={0} cy={0} rx={12} ry={10} fill={handColor} baseWidth={3.2} />
            <path d="M -6 -2 L 6 -2 M -6 3 L 6 3" stroke={WARM_INK} strokeWidth={2} strokeLinecap="round" />
          </g>
        )}
      </g>
    </g>
  );
};

/**
 * Contoured two-segment armored/trouser leg with kneecap seam and cuffed boot (zero straight stick bars).
 */
const ContouredBootLeg: React.FC<{
  side: "left" | "right";
  hipX: number;
  hipY: number;
  strideX?: number;
  liftY?: number;
  pantsColor: string;
  pantsShade: string;
  greaveColor: string;
  greaveShade: string;
  bootColor: string;
  bootCuffColor?: string;
  hasGreave?: boolean;
}> = ({
  side,
  hipX,
  hipY,
  strideX = 0,
  liftY = 0,
  pantsColor,
  pantsShade,
  greaveColor,
  greaveShade,
  bootColor,
  bootCuffColor,
  hasGreave = true,
}) => {
  const dir = side === "left" ? -1 : 1;
  const kneeX = hipX + dir * 4 + strideX * 0.45;
  const kneeY = hipY + 76 - liftY * 0.35;
  const ankleX = hipX + dir * 6 + strideX;
  const ankleY = hipY + 158 - liftY;

  const legPath = [
    `M ${(hipX - 18).toFixed(1)} ${hipY.toFixed(1)}`,
    `Q ${(kneeX - 21).toFixed(1)} ${kneeY.toFixed(1)} ${(ankleX - 14).toFixed(1)} ${ankleY.toFixed(1)}`,
    `L ${(ankleX + 14).toFixed(1)} ${ankleY.toFixed(1)}`,
    `Q ${(kneeX + 20).toFixed(1)} ${kneeY.toFixed(1)} ${(hipX + 18).toFixed(1)} ${hipY.toFixed(1)}`,
    "Z",
  ].join(" ");

  const toeDir = dir;
  const bootLeftX = toeDir < 0 ? ankleX - 28 : ankleX - 18;
  const bootRightX = toeDir > 0 ? ankleX + 28 : ankleX + 18;

  return (
    <g>
      <ShadowEdgePath d={legPath} fill={pantsColor} baseWidth={4} />
      {/* Inner cel shadow band */}
      <path
        d={`M ${(hipX + 4).toFixed(1)} ${(hipY + 6).toFixed(1)} Q ${(kneeX + 9).toFixed(1)} ${kneeY.toFixed(1)} ${(ankleX + 5).toFixed(1)} ${(ankleY - 4).toFixed(1)} L ${(ankleX + 13).toFixed(1)} ${(ankleY - 4).toFixed(1)} Q ${(kneeX + 18).toFixed(1)} ${kneeY.toFixed(1)} ${(hipX + 15).toFixed(1)} ${(hipY + 6).toFixed(1)} Z`}
        fill={pantsShade}
        opacity={0.8}
      />

      {hasGreave ? (
        <g>
          <ShadowEdgePath
            d={`M ${(kneeX - 17).toFixed(1)} ${(kneeY - 8).toFixed(1)} Q ${kneeX.toFixed(1)} ${(kneeY - 18).toFixed(1)} ${(kneeX + 17).toFixed(1)} ${(kneeY - 8).toFixed(1)} L ${(ankleX + 14).toFixed(1)} ${(ankleY + 4).toFixed(1)} L ${(ankleX - 14).toFixed(1)} ${(ankleY + 4).toFixed(1)} Z`}
            fill={greaveColor}
            baseWidth={3.6}
          />
          <path
            d={`M ${(kneeX + 3).toFixed(1)} ${(kneeY - 5).toFixed(1)} L ${(ankleX + 3).toFixed(1)} ${(ankleY + 2).toFixed(1)} L ${(ankleX + 13).toFixed(1)} ${(ankleY + 2).toFixed(1)} L ${(kneeX + 15).toFixed(1)} ${(kneeY - 5).toFixed(1)} Z`}
            fill={greaveShade}
            opacity={0.75}
          />
        </g>
      ) : (
        <path
          d={`M ${(kneeX - 12).toFixed(1)} ${kneeY.toFixed(1)} Q ${kneeX.toFixed(1)} ${(kneeY + 5).toFixed(1)} ${(kneeX + 12).toFixed(1)} ${kneeY.toFixed(1)}`}
          fill="none"
          stroke={WARM_INK}
          strokeWidth={2.4}
          strokeLinecap="round"
        />
      )}

      {bootCuffColor ? (
        <ShadowEdgeRect x={ankleX - 17} y={ankleY - 6} width={34} height={14} rx={4} fill={bootCuffColor} baseWidth={3} />
      ) : null}

      {/* Sculpted cuffed boot (symmetric outward toe without self-intersection) */}
      <ShadowEdgePath
        d={`M ${(ankleX - 15).toFixed(1)} ${(ankleY + 4).toFixed(1)} L ${(ankleX + 15).toFixed(1)} ${(ankleY + 4).toFixed(1)} Q ${(bootRightX + 2).toFixed(1)} ${(ankleY + 22).toFixed(1)} ${bootRightX.toFixed(1)} ${(ankleY + 40).toFixed(1)} Q ${ankleX.toFixed(1)} ${(ankleY + 48).toFixed(1)} ${bootLeftX.toFixed(1)} ${(ankleY + 40).toFixed(1)} Q ${(bootLeftX - 2).toFixed(1)} ${(ankleY + 22).toFixed(1)} ${(ankleX - 15).toFixed(1)} ${(ankleY + 4).toFixed(1)} Z`}
        fill={bootColor}
        baseWidth={4}
      />
      <path
        d={`M ${(bootLeftX + 6).toFixed(1)} ${(ankleY + 34).toFixed(1)} Q ${ankleX.toFixed(1)} ${(ankleY + 39).toFixed(1)} ${(bootRightX - 6).toFixed(1)} ${(ankleY + 34).toFixed(1)}`}
        fill="none"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    </g>
  );
};

/* ============================================================================
 * 1. DOCTOR DOOM MOVIE RIG & SCARRED DOOM CLOSE-UP (STARK-DOOM)
 * ============================================================================ */

export interface ScarredDoomCloseUpProps {
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  rotationDeg?: number;
  gazeX?: number;
  gazeY?: number;
  pupilScale?: number;
  expression?: BrowExpression;
  talkOpen?: number;
  blinkSeed?: number;
  hooded?: boolean;
  headTiltDeg?: number;
  amberRimStrength?: number;
  eyeFlare?: number;
}

/**
 * Macro head rig for Beat 1A & Beat 4B:
 * Unmasked warm amber side-lit face (#D98245 key / #140A06 shadow), heavy dark armored collar +
 * silver chainmail neck strip (#7F888F), sculpted dark swept-back hair under hood,
 * jagged vertical crimson-brown scar splitting forehead, eyebrow, and chin (#5A1614 / #9E2E26),
 * and cold stern narrowed glowing emerald-green eyes (#35FF6A).
 */
export const ScarredDoomCloseUp: React.FC<ScarredDoomCloseUpProps> = ({
  frame,
  x = 540,
  y = 1040,
  scale = 1,
  rotationDeg = 0,
  gazeX = 0,
  gazeY = 0,
  pupilScale = 1,
  expression = "stern",
  talkOpen = 0,
  blinkSeed = 11,
  hooded = true,
  headTiltDeg = -2,
  amberRimStrength = 0.85,
  eyeFlare = 1.0,
}) => {
  const uid = useId().replace(/:/g, "");
  const blinking = isBlinking(frame, blinkSeed);
  const breathTilt = clamp(headTiltDeg + Math.sin(frame * 0.045) * 1.5, -8, 8);
  const gx = clamp(gazeX, -6, 6);
  const gy = clamp(gazeY, -5, 5);
  const eyeGlow = (0.8 + 0.2 * Math.sin(frame * 0.14)) * eyeFlare;

  const mouthSpec = buildCartoonMouthSpec(expression, {
    cx: 0,
    cy: 76,
    width: 68,
    talkOpen,
  });

  // Lowered stern brow ridge hovering directly over narrowed almond eyes
  const leftBrow = buildWedgeBrowPath("left", expression, { cx: -50, cy: -42, width: 66, thickness: 16 });
  const rightBrow = buildWedgeBrowPath("right", expression, { cx: 50, cy: -42, width: 66, thickness: 16 });

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rotationDeg.toFixed(2)}) scale(${scale.toFixed(4)})`}>
      <defs>
        <linearGradient id={`doomFaceLight-${uid}`} x1="0" y1="0.15" x2="1" y2="0.85">
          <stop offset="0%" stopColor={DOOMSDAY_PALETTE.amberFaceKey} />
          <stop offset="44%" stopColor={DOOMSDAY_PALETTE.amberFaceMid} />
          <stop offset="100%" stopColor="#140A06" />
        </linearGradient>
        <radialGradient id={`doomEyeAura-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={DOOMSDAY_PALETTE.doomEyeGreen} stopOpacity={0.68 * eyeGlow} />
          <stop offset="45%" stopColor="#10B981" stopOpacity={0.26 * eyeGlow} />
          <stop offset="100%" stopColor={DOOMSDAY_PALETTE.doomEyeGreen} stopOpacity={0} />
        </radialGradient>
        <clipPath id={`doomFaceClip-${uid}`}>
          <path d="M -116 -130 C -122 -220 122 -220 116 -130 C 114 -12 84 118 0 134 C -84 118 -114 -12 -116 -130 Z" />
        </clipPath>
      </defs>

      {/* Outer cape shoulders */}
      <ShadowEdgePath
        d="M -290 360 Q -230 140 -120 110 L 120 110 Q 230 140 290 360 Z"
        fill={DOOMSDAY_PALETTE.capeShadow}
        baseWidth={5.5}
      />
      <path
        d="M -280 355 Q -215 150 -116 116 L -38 355 Z"
        fill={DOOMSDAY_PALETTE.capeLit}
        opacity={0.78}
      />

      {/* Heavy dark armored collar + silver chainmail neck strip (#7F888F) */}
      <ShadowEdgePath
        d="M -138 148 Q 0 184 138 148 L 166 250 Q 0 296 -166 250 Z"
        fill={DOOMSDAY_PALETTE.maskShadow}
        baseWidth={5}
      />
      {/* Chainmail neck strip */}
      <ShadowEdgePath
        d="M -86 92 Q 0 126 86 92 L 94 166 Q 0 198 -94 166 Z"
        fill={DOOMSDAY_PALETTE.chainmail}
        baseWidth={4.2}
      />
      {/* Dense double-row chainmail ring weave + collar rivets */}
      <g stroke={WARM_INK} strokeWidth={2.5} opacity={0.55}>
        {[-68, -42, -16, 12, 38, 64].map((cx, i) => (
          <path key={`cm-${i}`} d={`M ${cx - 10} 116 Q ${cx} 128 ${cx + 10} 116 M ${cx - 10} 136 Q ${cx} 148 ${cx + 10} 136 M ${cx - 10} 154 Q ${cx} 166 ${cx + 10} 154`} fill="none" />
        ))}
      </g>
      <path d="M -90 112 Q -46 130 -6 126" fill="none" stroke="#CBD4D9" strokeWidth={3.5} strokeLinecap="round" opacity={0.55} />

      {/* Ornate silver collarbone brooches + chest chain */}
      <path d="M -126 206 Q 0 264 126 206" fill="none" stroke={WARM_INK} strokeWidth={13} strokeLinecap="round" />
      <path d="M -126 206 Q 0 264 126 206" fill="none" stroke={DOOMSDAY_PALETTE.broochLit} strokeWidth={7} strokeDasharray="10 7" strokeLinecap="round" />
      {[-128, 128].map((bx, i) => (
        <g key={`brooch-${i}`} transform={`translate(${bx}, 200)`}>
          <ShadowEdgeEllipse cx={0} cy={0} rx={28} ry={28} fill={DOOMSDAY_PALETTE.broochLit} baseWidth={4} />
          <circle cx={0} cy={0} r={14} fill={DOOMSDAY_PALETTE.broochShadow} {...variableInkStyle(2.5)} />
          <circle cx={-4} cy={-4} r={5} fill="#FFFFFF" opacity={0.55} />
        </g>
      ))}

      {/* Neck-pivoted scarred head */}
      <g transform={`rotate(${breathTilt.toFixed(2)}, 0, 124)`}>
        {/* Pointed emerald hood behind head */}
        {hooded ? (
          <g>
            <ShadowEdgePath
              d="M -168 118 C -192 -52 -152 -258 0 -296 C 152 -258 192 -52 168 118 C 132 146 92 152 0 152 C -92 152 -132 146 -168 118 Z"
              fill={DOOMSDAY_PALETTE.hoodShadow}
              baseWidth={5.5}
            />
            <path
              d="M -154 96 C -174 -58 -134 -238 0 -282 C -58 -195 -88 -50 -102 108 Z"
              fill={DOOMSDAY_PALETTE.hoodLit}
            />
            {/* Warm amber rim highlight along inner hood edge */}
            <path
              d="M -144 96 C -160 -46 -128 -216 -12 -268"
              fill="none"
              stroke="#D98245"
              strokeWidth={5}
              strokeLinecap="round"
              opacity={0.45 * amberRimStrength}
            />
          </g>
        ) : null}

        {/* Ears */}
        <ShadowEdgeEllipse cx={-118} cy={-16} rx={18} ry={32} fill={DOOMSDAY_PALETTE.amberFaceKey} baseWidth={4} />
        <ShadowEdgeEllipse cx={118} cy={-16} rx={18} ry={32} fill="#1E0E08" baseWidth={4} />

        {/* Sculpted angular Stark-Doom jawline & face */}
        <ShadowEdgePath
          d="M -116 -130 C -122 -220 122 -220 116 -130 C 114 -12 84 118 0 134 C -84 118 -114 -12 -116 -130 Z"
          fill={`url(#doomFaceLight-${uid})`}
          baseWidth={5.2}
        />

        {/* Sculpted chiaroscuro cheekbone, brow ridge & deep #140A06 shadow bands */}
        <g clipPath={`url(#doomFaceClip-${uid})`}>
          {/* Warm amber key plane sculpting temple, cheekbone, and jaw rim */}
          <path
            d="M -118 -166 Q -62 -174 -34 -94 Q -82 -52 -44 6 Q -92 24 -48 124 L -126 124 Z"
            fill={DOOMSDAY_PALETTE.amberFaceKey}
            opacity={0.72 * amberRimStrength}
          />
          <path
            d="M -104 -120 Q -92 -40 -76 28 Q -60 80 -34 116"
            fill="none"
            stroke="#F4A86A"
            strokeWidth={7}
            strokeLinecap="round"
            opacity={0.48 * amberRimStrength}
          />
          {/* Deep carved chiaroscuro shadow across right temple, eye socket, cheek hollow, and jaw */}
          <path
            d="M -4 -195 Q 32 -125 6 -65 Q 36 -25 18 14 Q 44 58 14 140 L 130 140 L 130 -195 Z"
            fill="#140A06"
            opacity={0.76}
          />
          {/* Sculpted dark swept-back hair shadowed under the hood (no flat buzz cap) */}
          <ShadowEdgePath
            d="M -124 -108 C -130 -226 130 -226 124 -108 C 102 -132 92 -148 76 -156 Q 38 -178 4 -152 Q -36 -184 -78 -154 C -98 -140 -108 -126 -124 -108 Z"
            fill="#191311"
            baseWidth={4.2}
          />
          <path d="M -94 -154 Q -46 -196 14 -168 M -64 -176 Q 0 -210 66 -170" fill="none" stroke="#6E5E56" strokeWidth={5.5} strokeLinecap="round" opacity={0.72} />
          <path d="M -114 -128 Q -108 -86 -98 -68" fill="none" stroke="#191311" strokeWidth={11} strokeLinecap="round" />
          <path d="M 114 -128 Q 108 -86 98 -68" fill="none" stroke="#110C0B" strokeWidth={11} strokeLinecap="round" />
        </g>

        {/* Jagged vertical crimson-brown scar splitting down forehead, eyebrow, and chin (#5A1614 / #9E2E26) */}
        <g>
          {/* Outer recessed shadow cleft */}
          <path
            d="M -32 -184 L -24 -146 L -40 -106 L -28 -68 L -36 -36 M -24 22 L -14 58 L -22 112"
            fill="none"
            stroke={DOOMSDAY_PALETTE.scarDark}
            strokeWidth={14}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.86}
          />
          {/* Inner crimson-brown scar ridge */}
          <path
            d="M -32 -184 L -24 -146 L -40 -106 L -28 -68 L -36 -36 M -24 22 L -14 58 L -22 112"
            fill="none"
            stroke={DOOMSDAY_PALETTE.scarCrimson}
            strokeWidth={5.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Fine amber catch-edge along scar ridge */}
          <path
            d="M -35 -178 L -27 -146 L -42 -106"
            fill="none"
            stroke="#EA9458"
            strokeWidth={2}
            strokeLinecap="round"
            opacity={0.55}
          />
          {/* Stitched scar cross-ticks */}
          {[-158, -124, -84, 38, 86].map((sy, idx) => (
            <line
              key={`st-${idx}`}
              x1={idx < 3 ? -42 : -27}
              y1={sy - 2}
              x2={idx < 3 ? -18 : -7}
              y2={sy + 3}
              stroke={DOOMSDAY_PALETTE.scarDark}
              strokeWidth={3.2}
              strokeLinecap="round"
            />
          ))}
        </g>

        {/* Cold intimidating narrowed almond eyes with intense #35FF6A iris glow */}
        {[-50, 50].map((ex, idx) => (
          <g key={`deye-${idx}`}>
            <circle cx={ex} cy={-24} r={54 * Math.min(1.4, eyeFlare)} fill={`url(#doomEyeAura-${uid})`} />
            {blinking ? (
              <path
                d={`M ${ex - 26} -22 Q ${ex} -10 ${ex + 26} -22`}
                fill="none"
                stroke={WARM_INK}
                strokeWidth={5.5}
                strokeLinecap="round"
              />
            ) : (
              <g>
                {/* Narrowed stern almond socket */}
                <path
                  d={`M ${ex - 28} -24 Q ${ex} -35 ${ex + 28} -24 Q ${ex} -11 ${ex - 28} -24 Z`}
                  fill="#051109"
                  stroke={WARM_INK}
                  strokeWidth={4.2}
                />
                {/* Intense emerald iris ring */}
                <circle
                  cx={ex + gx * 1.1}
                  cy={-23 + gy * 0.9}
                  r={11.0 * clamp(pupilScale, 0.5, 1.2)}
                  fill="#085C2A"
                  stroke={DOOMSDAY_PALETTE.doomEyeGreen}
                  strokeWidth={2.8}
                />
                <circle
                  cx={ex + gx * 1.15}
                  cy={-23 + gy * 0.9}
                  r={6.8 * clamp(pupilScale, 0.45, 1.2)}
                  fill={DOOMSDAY_PALETTE.doomEyeGreen}
                />
                <circle
                  cx={ex + gx * 1.2}
                  cy={-23 + gy * 0.9}
                  r={2.8 * clamp(pupilScale, 0.45, 1.2)}
                  fill="#031D0E"
                />
                <circle cx={ex + gx - 3.8} cy={-27 + gy} r={2.8} fill="#FFFFFF" />
                {eyeFlare > 1.15 ? (
                  <path
                    d={`M ${ex - 42} -23 L ${ex + 42} -23`}
                    stroke={DOOMSDAY_PALETTE.doomEyeGreen}
                    strokeWidth={2.8}
                    strokeLinecap="round"
                    opacity={0.55}
                  />
                ) : null}
              </g>
            )}
          </g>
        ))}

        {/* Tapered wedge brows lowered over brow ridge */}
        <path d={leftBrow} fill="#181210" stroke={WARM_INK} strokeWidth={2.5} />
        <path d={rightBrow} fill="#181210" stroke={WARM_INK} strokeWidth={2.5} />

        {/* Nose bridge & sharp amber-lit cheekbone / goatee shadow contrast */}
        <path
          d="M -4 -22 L 10 26 L -4 34"
          fill="none"
          stroke={DOOMSDAY_PALETTE.amberFaceShadow}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Stark signature goatee trim with warm amber left rim */}
        <path
          d="M -44 56 Q 0 42 44 56 L 34 116 Q 0 134 -34 116 Z"
          fill="#140D0B"
          opacity={0.86}
        />
        <path d="M -40 60 L -32 110" fill="none" stroke="#EA9458" strokeWidth={3.5} strokeLinecap="round" opacity={0.55 * amberRimStrength} />

        {/* Mouth */}
        <path
          d={mouthSpec.d}
          fill={mouthSpec.fill}
          stroke={WARM_INK}
          strokeWidth={4.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {mouthSpec.teethPath ? <path d={mouthSpec.teethPath} fill="#FFF7EB" /> : null}
      </g>
    </g>
  );
};

export interface DoctorDoomMovieRigProps {
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  variant?: "classic" | "god_emperor";
  maskState?: "intact" | "cracking" | "ripped_off" | "hooded_shadow";
  pose?: "standing" | "ripping_heart" | "blast_gauntlet" | "combat_defend" | "enthroned" | "battleworld_silhouette";
  expression?: BrowExpression;
  gazeX?: number;
  gazeY?: number;
  talkOpen?: number;
  blinkSeed?: number;
  flipX?: boolean;
  showLowerBody?: boolean;
  showShadow?: boolean;
  crimsonSmoke?: boolean;
}

/**
 * Full-body movie-accurate Doctor Doom rig:
 * Pointed emerald hood & cape (or God Emperor ivory cloak + gold clasps on jagged throne),
 * quilted emerald grid-block tunic, ornate silver collarbone brooches + chest chain,
 * weathered tan left-arm cloth wrap, steel gauntlets & shin greaves, dynamic combat/defensive/enthroned stances,
 * and angular gunmetal mask with intact / cracking / ripped-off / hooded_shadow states.
 */
export const DoctorDoomMovieRig: React.FC<DoctorDoomMovieRigProps> = ({
  frame,
  x = 540,
  y = 1180,
  scale = 1,
  variant = "classic",
  maskState = "intact",
  pose = "standing",
  expression = "stern",
  gazeX = 0,
  gazeY = 0,
  talkOpen = 0,
  blinkSeed = 17,
  flipX = false,
  showLowerBody = true,
  showShadow = true,
  crimsonSmoke = false,
}) => {
  const uid = useId().replace(/:/g, "");
  const isGod = variant === "god_emperor";
  const isEnthroned = pose === "enthroned";
  const isCombat = pose === "combat_defend";
  const isSilhouette = pose === "battleworld_silhouette";

  const capeLit = isGod ? DOOMSDAY_PALETTE.ivoryCloak : DOOMSDAY_PALETTE.capeLit;
  const capeShadow = isGod ? DOOMSDAY_PALETTE.ivoryShade : DOOMSDAY_PALETTE.capeShadow;
  const hoodLit = isGod ? DOOMSDAY_PALETTE.ivoryCloak : DOOMSDAY_PALETTE.hoodLit;
  const hoodShadow = isGod ? DOOMSDAY_PALETTE.ivoryShade : DOOMSDAY_PALETTE.hoodShadow;
  const claspLit = isGod ? DOOMSDAY_PALETTE.godGold : DOOMSDAY_PALETTE.broochLit;
  const claspShadow = isGod ? DOOMSDAY_PALETTE.godGoldShade : DOOMSDAY_PALETTE.broochShadow;

  const capeSway = isCombat ? -13 + Math.sin(frame * 0.14) * 4 : Math.sin(frame * 0.085) * 5.5;
  const torsoLeanDeg = isCombat ? -7 : isSilhouette ? -2 : 0;
  const breath = Math.sin(frame * 0.07) * 0.015;
  const blinking = isBlinking(frame, blinkSeed);
  const eyeGlow = 0.8 + 0.2 * Math.sin(frame * 0.14);

  const leftArm: ArmPoseSpec =
    pose === "ripping_heart"
      ? { upperDeg: 138, foreDeg: -42, handDeg: 10, grip: "open" }
      : pose === "blast_gauntlet"
        ? { upperDeg: 148, foreDeg: -24, handDeg: 12, grip: "fist" }
        : pose === "combat_defend"
          ? { upperDeg: 138, foreDeg: -52, handDeg: 14, grip: "fist" }
          : pose === "enthroned"
            ? { upperDeg: 134, foreDeg: -52, handDeg: 8, grip: "grip_weapon" }
            : pose === "battleworld_silhouette"
              ? { upperDeg: 126, foreDeg: -34, handDeg: 10, grip: "fist" }
              : { upperDeg: 118, foreDeg: -26, handDeg: 8, grip: "fist" };

  const rightArm: ArmPoseSpec =
    pose === "ripping_heart"
      ? { upperDeg: -32, foreDeg: -38, handDeg: -10, grip: "open" }
      : pose === "blast_gauntlet"
        ? { upperDeg: -8, foreDeg: 4, handDeg: 0, grip: "open" }
        : pose === "combat_defend"
          ? { upperDeg: -16, foreDeg: -68, handDeg: -12, grip: "open" }
          : pose === "enthroned"
            ? { upperDeg: 46, foreDeg: 52, handDeg: -8, grip: "grip_weapon" }
            : pose === "battleworld_silhouette"
              ? { upperDeg: 24, foreDeg: -18, handDeg: -8, grip: "fist" }
              : { upperDeg: 62, foreDeg: 24, handDeg: -8, grip: "fist" };

  return (
    <g
      transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${(flipX ? -scale : scale).toFixed(4)}, ${scale.toFixed(4)})`}
    >
      <defs>
        <pattern id={`doomQuilt-${uid}`} width="22" height="22" patternUnits="userSpaceOnUse">
          <rect width="22" height="22" fill={DOOMSDAY_PALETTE.tunicLit} />
          <path d="M 0 0 L 22 0 M 0 0 L 0 22" stroke={DOOMSDAY_PALETTE.tunicShadow} strokeWidth="3.2" />
        </pattern>
      </defs>

      {showLowerBody && showShadow ? (
        <ellipse cx={0} cy={isEnthroned ? 196 : 226} rx={isEnthroned ? 175 : 108} ry={24} fill="rgba(16, 10, 24, 0.48)" />
      ) : null}

      {/* Imposing Wide Jagged Battleworld Stone & Iron Throne behind God Emperor Doom */}
      {isEnthroned ? (
        <g>
          {/* Tiered dais step */}
          <ShadowEdgePath d="M -184 188 L 184 188 L 204 222 L -204 222 Z" fill="#181F2C" baseWidth={4.2} />
          <ShadowEdgePath d="M -154 152 L 154 152 L 176 188 L -176 188 Z" fill="#212B3D" baseWidth={4} />
          {/* Jagged high basalt throne spire backrest */}
          <ShadowEdgePath
            d="M -134 152 L -144 -140 L -96 -220 L -46 -184 L 0 -295 L 46 -184 L 96 -220 L 144 -140 L 134 152 Z"
            fill="#121824"
            baseWidth={4.8}
          />
          <path d="M -112 146 L -120 -132 L -84 -198 L 0 -272 L -18 146 Z" fill="#1D2638" opacity={0.85} />
          {/* Gold throne crest trim */}
          <path d="M -96 -220 L 0 -295 L 96 -220" fill="none" stroke={DOOMSDAY_PALETTE.godGold} strokeWidth={4} strokeLinejoin="round" opacity={0.78} />
        </g>
      ) : null}

      {/* Flowing Emerald (or Ivory God Emperor) Cape */}
      <g transform={`rotate(${capeSway.toFixed(2)}, 0, -110)`}>
        <ShadowEdgePath
          d={
            isEnthroned
              ? "M -84 -118 Q 0 -136 84 -118 L 156 178 Q 0 206 -156 178 Z"
              : isSilhouette
                ? "M -78 -118 Q 0 -134 78 -118 L 164 202 Q 0 232 -164 202 Z"
                : "M -72 -118 Q 0 -132 72 -118 L 128 196 Q 0 220 -128 196 Z"
          }
          fill={capeShadow}
          baseWidth={4.5}
        />
        <path
          d={
            isEnthroned
              ? "M -74 -112 L -138 172 Q -36 196 18 188 L -14 -114 Z"
              : isSilhouette
                ? "M -70 -112 L -142 194 Q -32 214 14 204 L -10 -114 Z"
                : "M -64 -112 L -110 186 Q -32 204 10 198 L -10 -114 Z"
          }
          fill={capeLit}
          opacity={0.88}
        />
      </g>

      {/* Grounded contoured legs (seated bent-knee stance when enthroned, wide combat stance otherwise) */}
      {showLowerBody ? (
        isEnthroned ? (
          <g>
            {/* Seated splayed armored thighs & bent-knee greaves */}
            <ShadowEdgePath d="M -52 12 L -16 12 L -46 96 L -88 92 Z" fill={DOOMSDAY_PALETTE.pantsCharcoal} baseWidth={4} />
            <ShadowEdgePath d="M 16 12 L 52 12 L 88 92 L 46 96 Z" fill={DOOMSDAY_PALETTE.pantsCharcoal} baseWidth={4} />
            <ContouredBootLeg
              side="left"
              hipX={-64}
              hipY={34}
              strideX={-12}
              liftY={32}
              pantsColor={DOOMSDAY_PALETTE.pantsCharcoal}
              pantsShade={DOOMSDAY_PALETTE.pantsShade}
              greaveColor={DOOMSDAY_PALETTE.steelLit}
              greaveShade={DOOMSDAY_PALETTE.steelShadow}
              bootColor={DOOMSDAY_PALETTE.steelShadow}
              hasGreave={true}
            />
            <ContouredBootLeg
              side="right"
              hipX={64}
              hipY={34}
              strideX={12}
              liftY={32}
              pantsColor={DOOMSDAY_PALETTE.pantsCharcoal}
              pantsShade={DOOMSDAY_PALETTE.pantsShade}
              greaveColor={DOOMSDAY_PALETTE.steelLit}
              greaveShade={DOOMSDAY_PALETTE.steelShadow}
              bootColor={DOOMSDAY_PALETTE.steelShadow}
              hasGreave={true}
            />
          </g>
        ) : (
          <g>
            <ContouredBootLeg
              side="left"
              hipX={isCombat ? -28 : -24}
              hipY={18}
              strideX={isCombat ? -14 : 0}
              pantsColor={DOOMSDAY_PALETTE.pantsCharcoal}
              pantsShade={DOOMSDAY_PALETTE.pantsShade}
              greaveColor={DOOMSDAY_PALETTE.steelLit}
              greaveShade={DOOMSDAY_PALETTE.steelShadow}
              bootColor={DOOMSDAY_PALETTE.steelShadow}
              hasGreave={true}
            />
            <ContouredBootLeg
              side="right"
              hipX={isCombat ? 28 : 24}
              hipY={18}
              strideX={isCombat ? 14 : 0}
              pantsColor={DOOMSDAY_PALETTE.pantsCharcoal}
              pantsShade={DOOMSDAY_PALETTE.pantsShade}
              greaveColor={DOOMSDAY_PALETTE.steelLit}
              greaveShade={DOOMSDAY_PALETTE.steelShadow}
              bootColor={DOOMSDAY_PALETTE.steelShadow}
              hasGreave={true}
            />
          </g>
        )
      ) : null}

      {/* Heavy sculpted stone/metallic Throne Armrests under Doom's forearms when enthroned */}
      {isEnthroned ? (
        <g>
          <ShadowEdgePath d="M -134 26 L -78 26 L -72 152 L -138 152 Z" fill="#1F293B" baseWidth={4} />
          <ShadowEdgeRect x={-144} y={14} width={72} height={24} rx={6} fill="#334155" baseWidth={3.6} />
          <ShadowEdgePath d="M 78 26 L 134 26 L 138 152 L 72 152 Z" fill="#1F293B" baseWidth={4} />
          <ShadowEdgeRect x={72} y={14} width={72} height={24} rx={6} fill="#334155" baseWidth={3.6} />
        </g>
      ) : null}

      {/* Breathing & Leaning Torso */}
      <g transform={`translate(0, 6) rotate(${torsoLeanDeg.toFixed(1)}, 0, 12) scale(${(1 + breath).toFixed(4)}) translate(0, -6)`}>
        {/* Quilted Emerald Grid-Block Tunic */}
        <ShadowEdgePath
          d="M -66 -112 Q 0 -126 66 -112 L 50 28 Q 0 38 -50 28 Z"
          fill={`url(#doomQuilt-${uid})`}
          baseWidth={4.4}
        />
        {/* Tunic lower skirt flare */}
        <ShadowEdgePath
          d={isEnthroned ? "M -48 6 L 48 6 L 56 64 Q 0 76 -56 64 Z" : "M -46 6 L 46 6 L 62 96 Q 0 112 -62 96 Z"}
          fill={DOOMSDAY_PALETTE.tunicLit}
          baseWidth={4}
        />
        <path d={isEnthroned ? "M 8 8 L 42 8 L 48 62 L 12 66 Z" : "M 8 8 L 42 8 L 54 92 L 12 98 Z"} fill={DOOMSDAY_PALETTE.tunicShadow} opacity={0.78} />

        {/* Armored belt + holster buckle */}
        <ShadowEdgeRect x={-48} y={-8} width={96} height={24} rx={5} fill="#252A30" baseWidth={3.6} />
        <ShadowEdgeRect x={-14} y={-10} width={28} height={28} rx={5} fill={claspLit} baseWidth={3} />

        {/* Two ornate circular collarbone brooches + sagging chest chain */}
        <path d="M -44 -90 Q 0 -64 44 -90" fill="none" stroke={WARM_INK} strokeWidth={8} strokeLinecap="round" />
        <path d="M -44 -90 Q 0 -64 44 -90" fill="none" stroke={claspLit} strokeWidth={4.2} strokeDasharray="6 4" strokeLinecap="round" />
        {[-44, 44].map((bx, i) => (
          <g key={`dbrooch-${i}`} transform={`translate(${bx}, -90)`}>
            <ShadowEdgeEllipse cx={0} cy={0} rx={13} ry={13} fill={claspLit} baseWidth={3} />
            <circle cx={0} cy={0} r={6} fill={claspShadow} />
          </g>
        ))}

        {/* Layered steel pauldrons */}
        <ShadowEdgePath d="M -78 -106 Q -56 -128 -34 -102 Q -46 -80 -76 -84 Z" fill={DOOMSDAY_PALETTE.steelLit} baseWidth={3.6} />
        <ShadowEdgePath d="M 34 -102 Q 56 -128 78 -106 L 76 -84 Q 46 -80 34 -102 Z" fill={DOOMSDAY_PALETTE.steelShadow} baseWidth={3.6} />

        {/* Left Arm with weathered tan cloth wrap (#8C7B48) + steel gauntlet */}
        <ArticulatedTwoSegmentArm
          side="left"
          shoulderX={-62}
          shoulderY={-94}
          spec={leftArm}
          upperColor={DOOMSDAY_PALETTE.tunicLit}
          upperShade={DOOMSDAY_PALETTE.tunicShadow}
          forearmColor={DOOMSDAY_PALETTE.steelLit}
          forearmShade={DOOMSDAY_PALETTE.steelShadow}
          handColor={DOOMSDAY_PALETTE.steelLit}
          cuffColor={DOOMSDAY_PALETTE.steelMid}
          wrapColor={DOOMSDAY_PALETTE.tanWrap}
        />

        {/* Right Arm with steel gauntlet + optional combat shield glint or residual crimson smoke */}
        <ArticulatedTwoSegmentArm
          side="right"
          shoulderX={62}
          shoulderY={-94}
          spec={rightArm}
          upperColor={DOOMSDAY_PALETTE.tunicLit}
          upperShade={DOOMSDAY_PALETTE.tunicShadow}
          forearmColor={DOOMSDAY_PALETTE.steelLit}
          forearmShade={DOOMSDAY_PALETTE.steelShadow}
          handColor={DOOMSDAY_PALETTE.steelLit}
          cuffColor={DOOMSDAY_PALETTE.steelMid}
          childrenAtHand={
            pose === "blast_gauntlet" ? (
              <g>
                <circle cx={14} cy={0} r={26} fill="#EF4444" opacity={0.45} />
                <circle cx={14} cy={0} r={14} fill="#FCA5A5" opacity={0.85} />
              </g>
            ) : isCombat ? (
              <g>
                <polygon
                  points="8,-34 34,-18 34,18 8,34 -14,18 -14,-18"
                  fill="#35FF6A"
                  opacity={0.28}
                  stroke="#A7F3D0"
                  strokeWidth={2.8}
                />
                <circle cx={10} cy={0} r={10} fill="#35FF6A" opacity={0.78} />
              </g>
            ) : crimsonSmoke ? (
              <g opacity={0.75}>
                <path
                  d={`M 4 -8 Q ${(16 + Math.sin(frame * 0.25) * 6).toFixed(1)} -28 6 -48 Q -4 -62 12 -78`}
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth={7}
                  strokeLinecap="round"
                  opacity={0.55}
                />
                <circle cx={6} cy={-6} r={10} fill="#EF4444" opacity={0.45} />
              </g>
            ) : null
          }
        />

        {/* Armored Collar + Silver Chainmail Neck Strip */}
        <ShadowEdgePath d="M -28 -134 L 28 -134 L 34 -106 L -34 -106 Z" fill={DOOMSDAY_PALETTE.chainmail} baseWidth={3.4} />
        <ShadowEdgePath d="M -42 -118 Q 0 -100 42 -118 L 36 -96 Q 0 -82 -36 -96 Z" fill={DOOMSDAY_PALETTE.maskShadow} baseWidth={3.2} />

        {/* Head & Hood */}
        <g transform={`rotate(${(Math.sin(frame * 0.05) * 1.6).toFixed(2)}, 0, -122)`}>
          {/* Pointed Hood */}
          <ShadowEdgePath
            d="M -54 -132 C -62 -192 -42 -246 0 -262 C 42 -246 62 -192 54 -132 Z"
            fill={hoodShadow}
            baseWidth={4.2}
          />
          <path d="M -48 -136 C -54 -188 -36 -236 0 -254 C -18 -206 -28 -172 -32 -136 Z" fill={hoodLit} />

          {maskState === "hooded_shadow" ? (
            /* Shadowed pointed hood cowl with cold glowing emerald eyes & subtle jaw glint (Beat 5B) */
            <g>
              <path
                d="M -42 -136 C -46 -188 -32 -232 0 -244 C 32 -232 46 -188 42 -136 Z"
                fill="#070A0D"
                stroke={WARM_INK}
                strokeWidth={3.2}
              />
              {/* Subtle bronze/amber rim on left cheek edge & cold glowing #35FF6A eyes */}
              <path d="M -34 -168 Q -24 -138 -6 -130" fill="none" stroke="#9A4E24" strokeWidth={3.5} strokeLinecap="round" opacity={0.55} />
              {[-15, 15].map((ex, idx) => (
                <g key={`hse-${idx}`}>
                  <circle cx={ex} cy={-182} r={13} fill={DOOMSDAY_PALETTE.doomEyeGreen} opacity={0.28 * eyeGlow} />
                  <ellipse cx={ex} cy={-182} rx={7.5} ry={4.2} fill="#081C10" />
                  <circle cx={ex} cy={-182} r={4.2} fill={DOOMSDAY_PALETTE.doomEyeGreen} />
                  <circle cx={ex - 1} cy={-183} r={1.8} fill="#FFFFFF" />
                </g>
              ))}
            </g>
          ) : maskState === "ripped_off" ? (
            /* Unmasked Scarred Stark-Doom Face */
            <g>
              <ShadowEdgePath
                d="M -38 -196 C -40 -230 40 -230 38 -196 C 36 -152 24 -130 0 -126 C -24 -130 -36 -152 -38 -196 Z"
                fill={DOOMSDAY_PALETTE.amberFaceKey}
                baseWidth={3.6}
              />
              <path d="M 4 -220 Q 16 -170 8 -128 C 24 -134 36 -154 38 -196 C 36 -212 20 -220 4 -220 Z" fill={DOOMSDAY_PALETTE.amberFaceShadow} opacity={0.68} />
              {/* Jagged crimson-brown scar */}
              <path
                d="M -12 -214 L -8 -196 L -15 -180 M -9 -160 L -6 -134"
                fill="none"
                stroke={DOOMSDAY_PALETTE.scarCrimson}
                strokeWidth={3.2}
                strokeLinecap="round"
              />
              {/* Glowing green eyes */}
              {[-15, 15].map((ex, idx) => (
                <g key={`dme-${idx}`}>
                  {blinking ? (
                    <line x1={ex - 7} y1={-182} x2={ex + 7} y2={-182} stroke={WARM_INK} strokeWidth={2.8} strokeLinecap="round" />
                  ) : (
                    <>
                      <ellipse cx={ex} cy={-182} rx={8} ry={5} fill="#0D1E13" stroke={WARM_INK} strokeWidth={2} />
                      <circle cx={ex + gazeX * 0.4} cy={-182 + gazeY * 0.4} r={4} fill={DOOMSDAY_PALETTE.doomEyeGreen} />
                    </>
                  )}
                </g>
              ))}
              <path
                d={buildCartoonMouthSpec(expression, { cx: 0, cy: -146, width: 24, talkOpen }).d}
                fill="none"
                stroke={WARM_INK}
                strokeWidth={2.8}
                strokeLinecap="round"
              />
            </g>
          ) : (
            /* Angular Gunmetal Iron Mask (#3A4046 / #181C20) */
            <g>
              <ShadowEdgePath
                d="M -38 -196 C -40 -232 40 -232 38 -196 L 34 -146 L 16 -124 L -16 -124 L -34 -146 Z"
                fill={DOOMSDAY_PALETTE.maskLit}
                baseWidth={3.8}
              />
              {/* Right-half cel shadow */}
              <path
                d="M 2 -224 C 24 -222 38 -210 38 -196 L 34 -146 L 16 -124 L 2 -124 Z"
                fill={DOOMSDAY_PALETTE.maskShadow}
                opacity={0.78}
              />
              {/* Brow ridge plates */}
              <path d="M -32 -196 L -4 -186 L 4 -186 L 32 -196" fill="none" stroke={WARM_INK} strokeWidth={3.4} strokeLinejoin="round" />
              {/* Vertical mouth grill */}
              <ShadowEdgeRect x={-16} y={-156} width={32} height={22} rx={4} fill="#14171A" baseWidth={2.4} />
              {[-10, -4, 2, 8].map((gx, i) => (
                <line key={`gr-${i}`} x1={gx} y1={-154} x2={gx} y2={-136} stroke="#6E7880" strokeWidth={2.4} />
              ))}
              {/* Glowing green eyes behind visor slits */}
              {[-16, 16].map((ex, idx) => (
                <g key={`mve-${idx}`}>
                  <polygon
                    points={idx === 0 ? `${ex - 10},-186 ${ex + 9},-182 ${ex + 7},-174 ${ex - 9},-176` : `${ex - 9},-182 ${ex + 10},-186 ${ex + 9},-176 ${ex - 7},-174`}
                    fill="#080B0E"
                    stroke={WARM_INK}
                    strokeWidth={2}
                  />
                  <circle cx={ex} cy={-180} r={4.2} fill={DOOMSDAY_PALETTE.doomEyeGreen} opacity={eyeGlow} />
                  <circle cx={ex} cy={-180} r={2} fill="#E6FFF0" />
                </g>
              ))}
              {/* Cracking golden-amber Odinforce fractures when maskState === "cracking" */}
              {maskState === "cracking" ? (
                <path
                  d="M -22 -214 L -8 -192 L -18 -172 L 4 -150 L 18 -188"
                  fill="none"
                  stroke={DOOMSDAY_PALETTE.odinGold}
                  strokeWidth={3.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : null}
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
 * 2. GOD LOKI MOVIE RIG (ALIVE OR PETRIFIED BARK)
 * ============================================================================ */

export interface GodLokiMovieRigProps {
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  state?: "alive" | "petrified_bark";
  pose?: "throne_sit" | "chest_torn" | "macro_bust";
  expression?: BrowExpression;
  blinkSeed?: number;
  showLowerBody?: boolean;
  showShadow?: boolean;
}

/**
 * God Loki Movie Rig:
 * Shoulder-length dark brown hair (#261B15), tall sweeping curved bronze-gold horns (#A89458 / #4A3F20),
 * layered deep-emerald draped robes (#113D1C / #081E0E) with silver trim, and "petrified_bark" state
 * with polygonal wood-bark facets under violet rim light (#6B5EA8 / #3C306E / #1A1436) and hollow chest cavity.
 */
export const GodLokiMovieRig: React.FC<GodLokiMovieRigProps> = ({
  frame,
  x = 540,
  y = 1180,
  scale = 1,
  state = "petrified_bark",
  pose = "chest_torn",
  expression = "worried",
  blinkSeed = 31,
  showLowerBody = true,
  showShadow = true,
}) => {
  const isBark = state === "petrified_bark";
  const breath = isBark ? 0 : Math.sin(frame * 0.065) * 0.014;
  const robeSway = isBark ? 0 : Math.sin(frame * 0.075) * 3.5;
  const blinking = !isBark && isBlinking(frame, blinkSeed);

  const skinLit = isBark ? DOOMSDAY_PALETTE.barkRim : DOOMSDAY_PALETTE.lokiSkinAlive;
  const skinMid = isBark ? DOOMSDAY_PALETTE.barkMid : DOOMSDAY_PALETTE.lokiSkinAliveShade;
  const skinDark = isBark ? DOOMSDAY_PALETTE.barkDark : "#7D523B";

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(4)})`}>
      {showLowerBody && showShadow ? (
        <ellipse cx={0} cy={222} rx={94} ry={20} fill="rgba(14, 10, 28, 0.44)" />
      ) : null}

      {/* Layered Emerald & Charcoal Draped Robe Folds (#113D1C / #081E0E / #182328) */}
      <g transform={`rotate(${robeSway.toFixed(2)}, 0, -100)`}>
        <ShadowEdgePath
          d="M -78 -108 Q 0 -126 78 -108 L 108 198 Q 48 224 0 218 Q -48 224 -108 198 Z"
          fill={isBark ? "#141D1D" : DOOMSDAY_PALETTE.lokiRobeShadow}
          baseWidth={4.5}
        />
        {/* Layered diagonal emerald/charcoal cloak panels & vertical folds */}
        <path
          d="M -70 -104 L -94 188 Q -38 208 -6 206 L -14 -108 Z"
          fill={isBark ? "#183329" : DOOMSDAY_PALETTE.lokiRobeLit}
          opacity={0.92}
        />
        <path
          d="M 10 -108 L 48 206 Q 78 200 96 188 L 68 -104 Z"
          fill={isBark ? "#102124" : "#0A2812"}
          opacity={0.86}
        />
        <path
          d="M -44 -20 L -56 188 M -16 14 L -20 202 M 24 10 L 34 198 M 52 -16 L 68 186"
          fill="none"
          stroke={WARM_INK}
          strokeWidth={3}
          strokeLinecap="round"
          opacity={0.62}
        />
      </g>

      <g transform={`translate(0, 6) scale(${(1 + breath).toFixed(4)}) translate(0, -6)`}>
        {/* Draped overlapping shoulder mantle + layered emerald/gold Asgardian armor folds */}
        <ShadowEdgePath
          d="M -72 -108 Q 0 -124 72 -108 L 52 24 Q 0 36 -52 24 Z"
          fill={isBark ? "#1C2438" : DOOMSDAY_PALETTE.lokiRobeLit}
          baseWidth={4.2}
        />
        <path d="M -70 -104 Q -32 -76 -18 -24 L -56 -22 Z" fill={isBark ? "#253B34" : "#154A22"} opacity={0.85} />
        <path d="M 70 -104 Q 32 -76 18 -24 L 56 -22 Z" fill={isBark ? "#161B2E" : "#0A2812"} opacity={0.85} />
        <path
          d="M -66 -104 L -22 -14 M 66 -104 L 22 -14"
          fill="none"
          stroke={isBark ? DOOMSDAY_PALETTE.broochLit : "#C7B26B"}
          strokeWidth={isBark ? 4.5 : 5}
          strokeLinecap="round"
        />
        {!isBark && (
          <g>
            {/* Layered emerald & antique-gold armor clasps + tunic panel folds */}
            <path d="M -66 -102 Q 0 -76 66 -102 L 58 -84 Q 0 -62 -58 -84 Z" fill="#0B2E15" stroke="#C7B26B" strokeWidth={2.2} />
            <circle cx={-38} cy={-86} r={8.5} fill="#C7B26B" stroke={WARM_INK} strokeWidth={2.4} />
            <circle cx={38} cy={-86} r={8.5} fill="#C7B26B" stroke={WARM_INK} strokeWidth={2.4} />
            <path d="M -26 -24 L -32 22 M 0 -22 L 0 26 M 26 -24 L 32 22" stroke="#C7B26B" strokeWidth={2} opacity={0.55} />
            <path d="M -52 -56 Q 0 -38 52 -56" fill="none" stroke="#2EE59D" strokeWidth={2.4} opacity={0.45} />
          </g>
        )}

        {/* Petrified wood-bark polygonal chest facets & hollowed chest cavity with dying emerald embers */}
        {isBark ? (
          <g>
            {/* Layered wood-bark crack polygons across chest */}
            <polygon points="-50,-98 -16,-84 -24,-20 -54,-34" fill={DOOMSDAY_PALETTE.barkMid} stroke={WARM_INK} strokeWidth={2.4} />
            <polygon points="50,-98 16,-84 24,-20 54,-34" fill={DOOMSDAY_PALETTE.barkMid} stroke={WARM_INK} strokeWidth={2.4} />
            <polygon points="-44,-54 -28,-66 -26,-26 -42,-16" fill={DOOMSDAY_PALETTE.barkRim} opacity={0.35} />
            <polygon points="44,-54 28,-66 26,-26 42,-16" fill={DOOMSDAY_PALETTE.barkDark} opacity={0.68} />
            <path
              d="M -42 -92 L -32 -58 L -38 -22 M -20 -100 L -14 -72 M 42 -92 L 32 -58 L 38 -22 M 20 -100 L 14 -72"
              stroke={DOOMSDAY_PALETTE.barkRim}
              strokeWidth={2.8}
              strokeLinecap="round"
              opacity={0.85}
            />

            {/* Deepened hollow dark chest cavity where World Heart was torn out + dying emerald embers */}
            <ShadowEdgePath
              d="M -30 -74 L 0 -90 L 30 -72 L 34 -28 L 0 -10 L -34 -30 Z"
              fill={DOOMSDAY_PALETTE.barkCavity}
              baseWidth={4.4}
            />
            <polygon points="-18,-62 0,-74 18,-60 20,-34 0,-22 -20,-36" fill="#05030A" />
            <path
              d="M -26 -68 L -8 -52 L -20 -36 M 24 -66 L 10 -48 L 22 -32 M -4 -82 L 0 -64"
              fill="none"
              stroke={DOOMSDAY_PALETTE.barkRim}
              strokeWidth={3.2}
              strokeLinecap="round"
            />
            {/* Dying emerald embers inside hollowed chest cavity */}
            <circle cx={-6} cy={-48} r={10} fill="#10B981" opacity={0.28 + 0.14 * Math.sin(frame * 0.22)} />
            <circle cx={-5} cy={-49} r={3.2} fill="#35FF6A" opacity={0.78} />
            <circle cx={9} cy={-41} r={2.4} fill="#2AF598" opacity={0.68} />
            <circle cx={2} cy={-58} r={2.0} fill="#A7F3D0" opacity={0.62} />
          </g>
        ) : (
          /* Alive glowing emerald World Heart subtle glow in chest */
          <g>
            <circle cx={0} cy={-54} r={16} fill="#2AF598" opacity={0.45} />
            <circle cx={0} cy={-54} r={8} fill="#B7FFE2" opacity={0.85} />
          </g>
        )}

        {/* Natural bent shoulders/arms */}
        <ArticulatedTwoSegmentArm
          side="left"
          shoulderX={-62}
          shoulderY={-94}
          spec={pose === "chest_torn" ? { upperDeg: 120, foreDeg: -38, handDeg: 12, grip: "open" } : { upperDeg: 126, foreDeg: -42, handDeg: 10, grip: "open" }}
          upperColor={isBark ? "#1E302C" : DOOMSDAY_PALETTE.lokiRobeLit}
          upperShade={isBark ? DOOMSDAY_PALETTE.barkDark : DOOMSDAY_PALETTE.lokiRobeShadow}
          forearmColor={skinMid}
          forearmShade={skinDark}
          handColor={skinLit}
        />
        <ArticulatedTwoSegmentArm
          side="right"
          shoulderX={62}
          shoulderY={-94}
          spec={pose === "chest_torn" ? { upperDeg: 60, foreDeg: 38, handDeg: -12, grip: "open" } : { upperDeg: 54, foreDeg: 42, handDeg: -10, grip: "open" }}
          upperColor={isBark ? "#1E302C" : DOOMSDAY_PALETTE.lokiRobeLit}
          upperShade={isBark ? DOOMSDAY_PALETTE.barkDark : DOOMSDAY_PALETTE.lokiRobeShadow}
          forearmColor={skinMid}
          forearmShade={skinDark}
          handColor={skinLit}
        />

        {/* Shaded Neck Bridge with layered wood-bark cracks */}
        <ShadowEdgePath d="M -20 -136 L 20 -136 L 24 -102 L -24 -102 Z" fill={skinMid} baseWidth={3.4} />
        {isBark ? (
          <g>
            <polygon points="-18,-132 -4,-134 -6,-104 -20,-104" fill={DOOMSDAY_PALETTE.barkRim} opacity={0.45} />
            <path d="M -12 -134 L -8 -118 L -14 -104 M 0 -134 L 4 -116 L -2 -104 M 11 -132 L 15 -106" fill="none" stroke={WARM_INK} strokeWidth={2.6} strokeLinecap="round" />
          </g>
        ) : null}

        {/* Head & Horns (tightened hair framing larger sculpted angular face) */}
        <g transform={isBark ? "rotate(4, 0, -124)" : undefined}>
          {/* Tapered shoulder-length dark brown hair tucked cleanly behind angular jawline (#261B15) */}
          <ShadowEdgePath
            d="M -48 -216 C -62 -184 -60 -136 -46 -104 L -30 -116 L 30 -116 L 46 -104 C 60 -136 62 -184 48 -216 Z"
            fill={DOOMSDAY_PALETTE.lokiHair}
            baseWidth={4}
          />
          <path d="M -52 -172 Q -54 -132 -42 -106 M 52 -172 Q 54 -132 42 -106" fill="none" stroke={DOOMSDAY_PALETTE.lokiHairLit} strokeWidth={4} strokeLinecap="round" />

          {/* Larger sculpted angular face */}
          <ShadowEdgePath
            d="M -46 -202 C -48 -248 48 -248 46 -202 L 40 -164 L 22 -132 L 0 -126 L -22 -132 L -40 -164 Z"
            fill={skinMid}
            baseWidth={4.2}
          />
          {/* Cold violet-blue rim highlight */}
          <path
            d="M -44 -200 C -44 -232 -12 -242 0 -240 C -18 -214 -22 -168 -14 -132 C -30 -140 -40 -162 -44 -200 Z"
            fill={skinLit}
            opacity={isBark ? 0.88 : 0.45}
          />

          {isBark ? (
            /* Angular cheekbones, furrowed lifeless eyes & crisp violet-lit wood-bark polygons */
            <g>
              <polygon points="-38,-204 -8,-218 -14,-180 -40,-170" fill={DOOMSDAY_PALETTE.barkRim} opacity={0.62} />
              <polygon points="-40,-168 -16,-176 -10,-140 -32,-146" fill={DOOMSDAY_PALETTE.barkMid} opacity={0.82} />
              <polygon points="8,-212 40,-194 34,-158 6,-168" fill={DOOMSDAY_PALETTE.barkDark} opacity={0.9} />
              <polygon points="6,-164 32,-156 20,-132 2,-130" fill={DOOMSDAY_PALETTE.barkDark} opacity={0.92} />
              {/* Cheekbone contour lines + bark fissures */}
              <path
                d="M -26 -232 L -16 -206 L -26 -180 L -12 -156 L -18 -134 M 0 -228 L 2 -192 L -4 -166 M 18 -222 L 24 -190 L 12 -162 L 20 -136 M -40 -168 L -22 -158 M 40 -168 L 22 -158"
                fill="none"
                stroke={WARM_INK}
                strokeWidth={2.8}
                strokeLinecap="round"
              />
              {/* Furrowed lifeless eye sockets + heavy brow ridge */}
              {[-18, 18].map((ex, i) => (
                <path
                  key={`beye-${i}`}
                  d={`M ${ex - 11} -184 Q ${ex} -192 ${ex + 11} -184 Q ${ex} -176 ${ex - 11} -184 Z`}
                  fill={DOOMSDAY_PALETTE.barkCavity}
                  stroke={DOOMSDAY_PALETTE.barkRim}
                  strokeWidth={2.4}
                />
              ))}
              <path d="M -32 -198 L -6 -190 M 32 -198 L 6 -190" fill="none" stroke={WARM_INK} strokeWidth={4.5} strokeLinecap="round" />
              <path d="M -14 -148 L 0 -155 L 14 -146" fill="none" stroke={WARM_INK} strokeWidth={3.2} strokeLinecap="round" />
            </g>
          ) : (
            <g>
              {/* Chiaroscuro half-face shadow carving right temple, cheekbone & jaw */}
              <path
                d="M 4 -236 C 34 -232 48 -216 46 -202 L 40 -164 L 22 -132 L 0 -126 Z"
                fill="#3E251A"
                opacity={0.42}
              />
              {/* Subtle nose bridge & brow ridge shadow */}
              <path
                d="M -1 -192 L -3 -172 L 4 -167 L -2 -164"
                fill="none"
                stroke="#6E4432"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Sculpted chiaroscuro almond eyes (zero round cartoon circles!) */}
              {[-16, 16].map((ex, i) =>
                blinking ? (
                  <path key={`leye-${i}`} d={`M ${ex - 9} -184 Q ${ex} -179 ${ex + 9} -184`} fill="none" stroke={WARM_INK} strokeWidth={2.8} strokeLinecap="round" />
                ) : (
                  <g key={`leye-${i}`}>
                    <path
                      d={`M ${ex - 11} -184 Q ${ex} -191 ${ex + 11} -184 Q ${ex} -179 ${ex - 11} -184 Z`}
                      fill="#DCE8E2"
                      stroke={WARM_INK}
                      strokeWidth={2.4}
                    />
                    <path
                      d={`M ${ex - 10} -184 Q ${ex} -190 ${ex + 10} -184`}
                      fill="none"
                      stroke="#0A120E"
                      strokeWidth={3.2}
                      strokeLinecap="round"
                    />
                    <circle cx={ex + (i === 0 ? 0.5 : -0.5)} cy={-184} r={3.6} fill="#0F7A52" />
                    <circle cx={ex + (i === 0 ? 0.5 : -0.5)} cy={-184} r={1.8} fill="#05130D" />
                    <circle cx={ex - 1.2} cy={-185.6} r={1.1} fill="#A7F3D0" />
                  </g>
                )
              )}
              {/* Angular Asgardian brow plates */}
              <path d="M -30 -196 Q -16 -198 -4 -192 L -6 -188 Q -18 -193 -28 -191 Z" fill={DOOMSDAY_PALETTE.lokiHair} />
              <path d="M 30 -196 Q 16 -198 4 -192 L 6 -188 Q 18 -193 28 -191 Z" fill={DOOMSDAY_PALETTE.lokiHair} />
              {/* Stern composed Asgardian lip line (no cartoon wavy frown!) */}
              <path d="M -11 -153 Q 0 -155 11 -153" fill="none" stroke="#4E2D20" strokeWidth={2.6} strokeLinecap="round" />
              <path d="M -7 -149 Q 0 -147 7 -149" fill="none" stroke="#6E4432" strokeWidth={1.6} strokeLinecap="round" opacity={0.65} />
            </g>
          )}

          {/* Flowing shoulder-length dark hair locks framing temples */}
          <path
            d="M -46 -204 C -54 -176 -52 -136 -40 -106 M 46 -204 C 54 -176 52 -136 40 -106"
            fill="none"
            stroke={DOOMSDAY_PALETTE.lokiHairLit}
            strokeWidth={5.5}
            strokeLinecap="round"
          />
          {/* Hair front locks framing forehead */}
          <path
            d="M -42 -204 Q -24 -226 0 -218 Q 26 -228 42 -202 Q 22 -236 0 -238 Q -24 -236 -42 -204 Z"
            fill={DOOMSDAY_PALETTE.lokiHair}
            stroke={WARM_INK}
            strokeWidth={2.6}
          />

          {/* Dark Circlet (#1D1C18) & Tall Sweeping Curved Bronze-Gold Horns (#A89458 / #4A3F20) */}
          <ShadowEdgePath
            d="M -44 -216 Q 0 -204 44 -216 L 42 -228 Q 0 -216 -42 -228 Z"
            fill={DOOMSDAY_PALETTE.circlet}
            baseWidth={3}
          />
          {/* Left Horn */}
          <ShadowEdgePath
            d="M -32 -224 C -74 -252 -92 -334 -46 -392 C -58 -336 -48 -272 -18 -226 Z"
            fill="#C7B26B"
            baseWidth={4}
          />
          <path d="M -32 -224 C -62 -258 -76 -326 -48 -378 C -60 -322 -50 -270 -24 -225 Z" fill={DOOMSDAY_PALETTE.hornShadow} opacity={0.62} />
          {/* Right Horn */}
          <ShadowEdgePath
            d="M 32 -224 C 74 -252 92 -334 46 -392 C 58 -336 48 -272 18 -226 Z"
            fill="#C7B26B"
            baseWidth={4}
          />
          <path d="M 24 -225 C 50 -270 60 -322 48 -378 C 76 -326 62 -258 32 -224 Z" fill={DOOMSDAY_PALETTE.hornShadow} opacity={0.72} />
        </g>
        {/* Animated glowing emerald temporal energy ribbons weaving through alive Loki's hands */}
        {!isBark && (
          <g pointerEvents="none">
            {[0, 1].map((idx) => {
              const wave = Math.sin(frame * 0.09 + idx * Math.PI) * 14;
              const d = idx === 0
                ? `M -118 -26 C -78 ${-72 + wave}, -32 ${-42 - wave}, 0 -54 C 34 ${-68 + wave}, 78 ${-40 - wave}, 118 -24`
                : `M -106 8 C -64 ${-22 - wave}, -24 ${-82 + wave}, 4 -54 C 38 ${-26 - wave}, 74 ${-78 + wave}, 108 6`;
              return (
                <g key={idx}>
                  <path d={d} fill="none" stroke="#10B981" strokeWidth={8.5} strokeLinecap="round" opacity={0.34} />
                  <path d={d} fill="none" stroke="#34D399" strokeWidth={3.4} strokeLinecap="round" opacity={0.88} />
                  <path d={d} fill="none" stroke="#ECFDF5" strokeWidth={1.3} strokeLinecap="round" opacity={0.94} />
                </g>
              );
            })}
          </g>
        )}
      </g>
    </g>
  );
};

/* ============================================================================
 * 3. THOR MOVIE RIG (FRONT & BACK_34 + ODINFORCE MODE + STORMBREAKER)
 * ============================================================================ */

export interface ThorMovieRigProps {
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  angle?: "front" | "back_34";
  odinforceMode?: boolean;
  pose?: "arrive" | "odinforce_charge" | "freeze_shock" | "knockback";
  expression?: BrowExpression;
  gazeX?: number;
  gazeY?: number;
  pupilScale?: number;
  blinkSeed?: number;
  showLowerBody?: boolean;
  showShadow?: boolean;
}

/**
 * Movie-accurate Thor Rig:
 * Short cropped dirty-blonde/brown hair (#5C432E), full trimmed beard (#3D2B1E),
 * sleeveless dark-slate Asgardian battle vest (#1E262E) with 6 metallic chest discs (#6A8194),
 * crimson cape (#8C181C), Stormbreaker with cyan arcs (#45D8FF), back_34 angle, and Odinforce lightning (#FFD45C).
 */
export const ThorMovieRig: React.FC<ThorMovieRigProps> = ({
  frame,
  x = 360,
  y = 1220,
  scale = 1,
  angle = "front",
  odinforceMode = false,
  pose = "arrive",
  expression = "stern",
  gazeX = 0,
  gazeY = 0,
  pupilScale = 1,
  blinkSeed = 43,
  showLowerBody = true,
  showShadow = true,
}) => {
  const blinking = isBlinking(frame, blinkSeed);
  const breath = Math.sin(frame * 0.08) * 0.015;
  const capeSway = Math.sin(frame * 0.13) * (odinforceMode ? 9 : 4.5);
  const gx = clamp(gazeX, -5, 5);
  const gy = clamp(gazeY, -4, 4);

  const isBack34 = angle === "back_34";
  const stormbreakerProp = (
    <g transform={isBack34 ? "translate(24, -18) rotate(32)" : "translate(8, -12) rotate(-18)"}>
      {/* Wooden handle */}
      <ShadowEdgeRect x={-5} y={-52} width={10} height={116} rx={4} fill="#5C3B22" baseWidth={3} />
      {/* Uru axe/hammer head */}
      <ShadowEdgePath
        d="M -32 -76 L 14 -72 L 38 -92 Q 46 -62 38 -34 L 14 -50 L -32 -44 Z"
        fill={DOOMSDAY_PALETTE.steelLit}
        baseWidth={3.4}
      />
      <path d="M 16 -70 L 36 -86 Q 40 -62 36 -40 L 16 -52 Z" fill={DOOMSDAY_PALETTE.stormCyan} opacity={0.42} />
      {/* Cyan arcs */}
      <path
        d={`M -26 -62 Q 0 ${(-74 + Math.sin(frame * 0.4) * 5).toFixed(1)} 28 -64`}
        fill="none"
        stroke={DOOMSDAY_PALETTE.stormCyan}
        strokeWidth={3.2}
        strokeLinecap="round"
      />
    </g>
  );

  const leftArm: ArmPoseSpec =
    pose === "odinforce_charge"
      ? { upperDeg: 144, foreDeg: -38, handDeg: 12, grip: "fist" }
      : pose === "freeze_shock"
        ? { upperDeg: 128, foreDeg: -52, handDeg: 10, grip: "open" }
        : pose === "knockback"
          ? { upperDeg: -145, foreDeg: 35, handDeg: 15, grip: "open" }
          : { upperDeg: 118, foreDeg: -22, handDeg: 8, grip: "fist" };

  const rightArm: ArmPoseSpec =
    pose === "odinforce_charge"
      ? { upperDeg: -38, foreDeg: -42, handDeg: -8, grip: "grip_weapon" }
      : pose === "freeze_shock"
        ? { upperDeg: 52, foreDeg: 36, handDeg: -10, grip: "grip_weapon" }
        : pose === "knockback"
          ? { upperDeg: -26, foreDeg: -22, handDeg: -10, grip: "grip_weapon" }
          : { upperDeg: 58, foreDeg: 28, handDeg: -12, grip: "grip_weapon" };

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(4)})`}>
      {showLowerBody && showShadow ? (
        <ellipse cx={0} cy={222} rx={92} ry={20} fill="rgba(16, 10, 26, 0.36)" />
      ) : null}

      {/* Back-layer Cape if front view */}
      {!isBack34 ? (
        <g transform={`rotate(${capeSway.toFixed(2)}, 0, -104)`}>
          <ShadowEdgePath
            d="M -60 -108 L -98 156 Q 0 184 98 156 L 60 -108 Z"
            fill={DOOMSDAY_PALETTE.thorCapeShadow}
            baseWidth={4.2}
          />
          <path d="M -52 -102 L -84 148 Q -20 168 12 162 L -8 -104 Z" fill={DOOMSDAY_PALETTE.thorCapeLit} opacity={0.85} />
        </g>
      ) : null}

      {/* Grounded Contoured Legs & Boots */}
      {showLowerBody ? (
        <g>
          <ContouredBootLeg
            side="left"
            hipX={-24}
            hipY={18}
            pantsColor="#171C24"
            pantsShade="#0E1218"
            greaveColor="#2B3642"
            greaveShade="#182028"
            bootColor="#1D1614"
            hasGreave={true}
          />
          <ContouredBootLeg
            side="right"
            hipX={24}
            hipY={18}
            pantsColor="#171C24"
            pantsShade="#0E1218"
            greaveColor="#2B3642"
            greaveShade="#182028"
            bootColor="#1D1614"
            hasGreave={true}
          />
        </g>
      ) : null}

      <g transform={`translate(0, 6) scale(${(1 + breath).toFixed(4)}) translate(0, -6)`}>
        {/* Sleeveless dark-slate Asgardian battle vest (#1E262E / #10151A) */}
        <ShadowEdgePath
          d="M -60 -108 Q 0 -124 60 -108 L 44 22 L -44 22 Z"
          fill={DOOMSDAY_PALETTE.thorVestLit}
          baseWidth={4.4}
        />
        <path d="M 6 -112 L 56 -104 L 42 20 L 6 20 Z" fill={DOOMSDAY_PALETTE.thorVestShadow} opacity={0.75} />

        {/* 6 Circular Metallic Chest Discs (#6A8194 / #25303A) in front view */}
        {!isBack34 ? (
          <g>
            {[
              [-24, -84],
              [24, -84],
              [-22, -46],
              [22, -46],
              [-19, -10],
              [19, -10],
            ].map(([dx, dy], idx) => (
              <g key={`td-${idx}`} transform={`translate(${dx}, ${dy})`}>
                <circle cx={0} cy={0} r={10.5} fill={DOOMSDAY_PALETTE.thorDiscShadow} {...variableInkStyle(2.6)} />
                <circle cx={-1.5} cy={-1.5} r={7} fill={DOOMSDAY_PALETTE.thorDiscLit} />
              </g>
            ))}
          </g>
        ) : null}

        {/* Thicker muscular shoulders & arms + dark leather forearm bracers */}
        <ArticulatedTwoSegmentArm
          side="left"
          shoulderX={-62}
          shoulderY={-94}
          spec={leftArm}
          upperColor={DOOMSDAY_PALETTE.thorSkin}
          upperShade={DOOMSDAY_PALETTE.thorSkinShade}
          forearmColor="#281F1A"
          forearmShade="#18120E"
          handColor={DOOMSDAY_PALETTE.thorSkin}
          cuffColor={DOOMSDAY_PALETTE.thorDiscLit}
          thickness={22}
        />
        <ArticulatedTwoSegmentArm
          side="right"
          shoulderX={62}
          shoulderY={-94}
          spec={rightArm}
          upperColor={DOOMSDAY_PALETTE.thorSkin}
          upperShade={DOOMSDAY_PALETTE.thorSkinShade}
          forearmColor="#281F1A"
          forearmShade="#18120E"
          handColor={DOOMSDAY_PALETTE.thorSkin}
          cuffColor={DOOMSDAY_PALETTE.thorDiscLit}
          thickness={22}
          childrenAtHand={stormbreakerProp}
        />

        {/* Back_34 foreground cape sweep across shoulders/back */}
        {isBack34 ? (
          <g transform={`rotate(${capeSway.toFixed(2)}, 0, -104)`}>
            <ShadowEdgePath
              d="M -62 -110 Q 0 -100 58 -108 L 88 164 Q 0 188 -92 164 Z"
              fill={DOOMSDAY_PALETTE.thorCapeLit}
              baseWidth={4.4}
            />
            <path d="M 10 -104 L 54 -106 L 82 158 Q 40 172 10 172 Z" fill={DOOMSDAY_PALETTE.thorCapeShadow} opacity={0.82} />
          </g>
        ) : null}

        {/* High collar + thick neck */}
        <ShadowEdgePath d="M -25 -134 L 25 -134 L 29 -104 L -29 -104 Z" fill={DOOMSDAY_PALETTE.thorSkinShade} baseWidth={3.4} />
        <ShadowEdgePath d="M -38 -116 Q 0 -98 38 -116 L 32 -98 Q 0 -84 -32 -98 Z" fill={DOOMSDAY_PALETTE.thorVestShadow} baseWidth={3} />

        {/* Head */}
        <g transform={`rotate(${(Math.sin(frame * 0.05) * 1.4).toFixed(2)}, 0, -120)`}>
          {isBack34 ? (
            /* Dramatic 3/4 back profile showing cropped hair, jawline, and beard edge */
            <g>
              <ShadowEdgePath
                d="M -36 -196 C -40 -244 40 -244 38 -196 C 36 -152 20 -132 0 -132 C -22 -132 -34 -152 -36 -196 Z"
                fill={DOOMSDAY_PALETTE.thorHairLit}
                baseWidth={4.2}
              />
              {/* Cheek & ear peeking on 3/4 right */}
              <ShadowEdgePath
                d="M 12 -198 C 36 -198 40 -158 20 -140 L 6 -140 Z"
                fill={DOOMSDAY_PALETTE.thorSkin}
                baseWidth={3.2}
              />
              <path d="M 10 -164 L 30 -158 L 22 -136 L 6 -136 Z" fill={DOOMSDAY_PALETTE.thorBeard} stroke={WARM_INK} strokeWidth={2.5} />
              <ShadowEdgeEllipse cx={8} cy={-176} rx={7} ry={11} fill={DOOMSDAY_PALETTE.thorSkin} baseWidth={2.8} />
            </g>
          ) : (
            <g>
              <ShadowEdgeEllipse cx={-47} cy={-184} rx={8.5} ry={13} fill={DOOMSDAY_PALETTE.thorSkin} baseWidth={3} />
              <ShadowEdgeEllipse cx={47} cy={-184} rx={8.5} ry={13} fill={DOOMSDAY_PALETTE.thorSkinShade} baseWidth={3} />
              {/* Broader square Asgardian jaw */}
              <ShadowEdgePath
                d="M -45 -198 C -46 -244 46 -244 45 -198 L 43 -150 L 24 -128 L -24 -128 L -43 -150 Z"
                fill={DOOMSDAY_PALETTE.thorSkin}
                baseWidth={4.4}
              />
              {/* Full trimmed beard (#3D2B1E) */}
              <ShadowEdgePath
                d="M -42 -172 L -38 -144 L -20 -126 L 20 -126 L 38 -144 L 42 -172 Q 20 -164 0 -166 Q -20 -164 -42 -172 Z"
                fill={DOOMSDAY_PALETTE.thorBeard}
                baseWidth={3.4}
              />
              {/* Shorter cropped dirty-blonde/brown hair */}
              <ShadowEdgePath
                d="M -46 -200 C -48 -244 48 -244 46 -200 C 30 -216 12 -218 -6 -212 C -24 -218 -36 -212 -46 -200 Z"
                fill={DOOMSDAY_PALETTE.thorHairLit}
                baseWidth={3.6}
              />
              <path d="M -24 -226 Q 0 -236 24 -222" fill="none" stroke={DOOMSDAY_PALETTE.thorHairShade} strokeWidth={4.5} strokeLinecap="round" />

              {/* Stern focused almond eyes (no wide O_O cartoon circles) + furrowed brow ridge */}
              {[-17, 17].map((ex, i) =>
                blinking ? (
                  <line key={`teye-${i}`} x1={ex - 8} y1={-188} x2={ex + 8} y2={-188} stroke={WARM_INK} strokeWidth={3} strokeLinecap="round" />
                ) : (
                  <g key={`teye-${i}`}>
                    <path
                      d={
                        pose === "freeze_shock"
                          ? `M ${ex - 11} -188 Q ${ex} -202 ${ex + 11} -188 Q ${ex} -174 ${ex - 11} -188 Z`
                          : `M ${ex - 11} -188 Q ${ex} -196 ${ex + 11} -188 Q ${ex} -180 ${ex - 11} -188 Z`
                      }
                      fill="#FFFDF8"
                      stroke={WARM_INK}
                      strokeWidth={2.6}
                    />
                    <circle
                      cx={ex + gx * 0.6}
                      cy={-188 + gy * 0.6}
                      r={(pose === "freeze_shock" ? 5.6 : 4.4) * clamp(pupilScale, 0.4, 1.2)}
                      fill={odinforceMode ? DOOMSDAY_PALETTE.odinGold : "#38BDF8"}
                      stroke={WARM_INK}
                      strokeWidth={1.4}
                    />
                    <circle
                      cx={ex + gx * 0.7}
                      cy={-188 + gy * 0.7}
                      r={2.5 * clamp(pupilScale, 0.36, 1.2)}
                      fill={WARM_INK}
                    />
                    <circle cx={ex + gx * 0.5 - 1.5} cy={-190 + gy * 0.5} r={1.6} fill="#FFFFFF" />
                  </g>
                )
              )}
              <path d={buildWedgeBrowPath("left", expression, { cx: -17, cy: -199, width: 26, thickness: 7 })} fill={DOOMSDAY_PALETTE.thorHairShade} />
              <path d={buildWedgeBrowPath("right", expression, { cx: 17, cy: -199, width: 26, thickness: 7 })} fill={DOOMSDAY_PALETTE.thorHairShade} />

              {/* Mouth */}
              <path
                d={buildCartoonMouthSpec(expression, { cx: 0, cy: -152, width: 24, talkOpen: pose === "freeze_shock" ? 0.35 : 0 }).d}
                fill={pose === "freeze_shock" ? "#431420" : "none"}
                stroke={WARM_INK}
                strokeWidth={3}
                strokeLinecap="round"
              />
            </g>
          )}
        </g>

        {/* Multi-branch Golden-Amber Odinforce Lightning Whips (#FFD45C / #FFF4C2 / #FF9524) */}
        {odinforceMode ? (
          <g>
            {[
              "M -68 -104 L -96 -144 L -74 -158 L -116 -222 M -96 -144 L -126 -152",
              "M 66 -98 L 108 -142 L 84 -162 L 128 -236 M 108 -142 L 142 -156",
              "M -78 36 L -120 92 L -94 114 L -134 168 M -120 92 L -142 80",
              "M 72 24 L 116 78 L 90 104 L 132 158 M 116 78 L 142 66",
              "M -4 -248 L -34 -310 L 14 -326 L -20 -392 M -34 -310 L -64 -332",
              "M -112 -118 Q -138 -62 -108 -14 L -144 38",
              "M 102 -136 Q 134 -88 112 -32 L 148 16",
            ].map((arcD, idx) => {
              const pulse = 0.68 + 0.32 * Math.sin(frame * 0.42 + idx * 1.4);
              const shiftX = Math.sin(frame * 0.35 + idx) * 4;
              return (
                <g key={`odin-${idx}`} transform={`translate(${shiftX.toFixed(1)}, 0)`} opacity={pulse}>
                  <path d={arcD} fill="none" stroke={DOOMSDAY_PALETTE.odinAmber} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={0.62} />
                  <path d={arcD} fill="none" stroke={DOOMSDAY_PALETTE.odinGold} strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" />
                  <path d={arcD} fill="none" stroke={DOOMSDAY_PALETTE.odinCore} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
                </g>
              );
            })}
            <circle cx={-108} cy={-18} r={24} fill={DOOMSDAY_PALETTE.odinGold} opacity={0.34} />
          </g>
        ) : null}
      </g>
    </g>
  );
};

/* ============================================================================
 * 4. STEVE ROGERS MOVIE RIG (DOMESTICATED DOOMSDAY LOOK + CRACKED MJOLNIR)
 * ============================================================================ */

export interface SteveRogersMovieRigProps {
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  expression?: BrowExpression;
  gazeX?: number;
  gazeY?: number;
  blinkSeed?: number;
  showLowerBody?: boolean;
  showShadow?: boolean;
}

/**
 * Domesticated Doomsday Steve Rogers Rig (NOT a Cap suit):
 * Swept-back medium brown hair (#5A4232), full trimmed beard (#3D2B1F),
 * matte charcoal-black crewneck T-shirt (#1E2025 / #111317), espresso-brown cargo trousers
 * (#3B3028 / #261E19) with side thigh pockets, black belt, lace-up boots,
 * and right hand gripping cracked Mjolnir (#7A8085 + spiderweb fracture lines #222528).
 */
export const SteveRogersMovieRig: React.FC<SteveRogersMovieRigProps> = ({
  frame,
  x = 710,
  y = 1235,
  scale = 1,
  expression = "worried",
  gazeX = -1,
  gazeY = -2,
  blinkSeed = 53,
  showLowerBody = true,
  showShadow = true,
}) => {
  const blinking = isBlinking(frame, blinkSeed);
  const breath = Math.sin(frame * 0.075 + 0.8) * 0.014;
  const gx = clamp(gazeX, -5, 5);
  const gy = clamp(gazeY, -4, 4);

  const crackedMjolnir = (
    <g transform="translate(4, 18) rotate(-26)">
      {/* Leather wrist strap */}
      <path d="M 0 -22 Q 14 -32 10 -14" fill="none" stroke="#4A2D18" strokeWidth={3.2} strokeLinecap="round" />
      {/* Leather-wrapped handle */}
      <ShadowEdgeRect x={-4.5} y={-24} width={9} height={54} rx={3} fill="#54341C" baseWidth={2.6} />
      {/* Cracked Uru head (#7A8085) */}
      <ShadowEdgeRect x={-26} y={24} width={52} height={32} rx={5} fill={DOOMSDAY_PALETTE.mjolnirUru} baseWidth={3.4} />
      <rect x={-24} y={26} width={48} height={10} rx={3} fill={DOOMSDAY_PALETTE.mjolnirUruLit} opacity={0.55} />
      {/* Spiderweb fracture lines (#222528) */}
      <path
        d="M -16 26 L -4 38 L 12 31 M -4 38 L -8 54 M -4 38 L 16 50 M -22 44 L -10 40"
        fill="none"
        stroke={DOOMSDAY_PALETTE.mjolnirCrack}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(-2.5) scale(${scale.toFixed(4)})`}>
      {showLowerBody && showShadow ? (
        <ellipse cx={0} cy={222} rx={86} ry={18} fill="rgba(16, 10, 26, 0.36)" />
      ) : null}

      {/* Espresso-brown cargo trousers (#3B3028 / #261E19) with side thigh pockets & black lace-up boots */}
      {showLowerBody ? (
        <g>
          <ContouredBootLeg
            side="left"
            hipX={-24}
            hipY={18}
            strideX={-8}
            pantsColor={DOOMSDAY_PALETTE.steveCargoLit}
            pantsShade={DOOMSDAY_PALETTE.steveCargoShadow}
            greaveColor={DOOMSDAY_PALETTE.steveCargoLit}
            greaveShade={DOOMSDAY_PALETTE.steveCargoShadow}
            bootColor="#18191C"
            hasGreave={false}
          />
          <ContouredBootLeg
            side="right"
            hipX={22}
            hipY={18}
            strideX={6}
            pantsColor={DOOMSDAY_PALETTE.steveCargoLit}
            pantsShade={DOOMSDAY_PALETTE.steveCargoShadow}
            greaveColor={DOOMSDAY_PALETTE.steveCargoLit}
            greaveShade={DOOMSDAY_PALETTE.steveCargoShadow}
            bootColor="#18191C"
            hasGreave={false}
          />
          {/* Side thigh cargo pockets */}
          <ShadowEdgeRect x={-48} y={42} width={16} height={32} rx={3} fill={DOOMSDAY_PALETTE.steveCargoShadow} baseWidth={2.6} />
          <ShadowEdgeRect x={28} y={42} width={16} height={32} rx={3} fill={DOOMSDAY_PALETTE.steveCargoShadow} baseWidth={2.6} />
        </g>
      ) : null}

      <g transform={`translate(0, 6) scale(${(1 + breath).toFixed(4)}) translate(0, -6)`}>
        {/* Black leather belt */}
        <ShadowEdgeRect x={-38} y={2} width={76} height={18} rx={4} fill="#141518" baseWidth={3} />
        <rect x={-9} y={4} width={18} height={14} rx={2.5} fill="#8A929A" {...variableInkStyle(2)} />

        {/* Matte charcoal-black crewneck T-shirt (#1E2025 / #111317) */}
        <ShadowEdgePath
          d="M -50 -106 Q 0 -118 50 -106 L 38 4 L -38 4 Z"
          fill={DOOMSDAY_PALETTE.steveTeeLit}
          baseWidth={4.2}
        />
        <path d="M 6 -108 L 46 -102 L 36 2 L 6 2 Z" fill={DOOMSDAY_PALETTE.steveTeeShadow} opacity={0.78} />
        {/* Crewneck collar ring */}
        <path d="M -20 -110 Q 0 -92 20 -110" fill="none" stroke={WARM_INK} strokeWidth={6} strokeLinecap="round" />

        {/* Distinct 3/4 stance: left arm relaxed, right arm angled forward gripping cracked Mjolnir */}
        <ArticulatedTwoSegmentArm
          side="left"
          shoulderX={-48}
          shoulderY={-94}
          spec={{ upperDeg: 112, foreDeg: -16, handDeg: 8, grip: "fist" }}
          upperColor={DOOMSDAY_PALETTE.steveTeeLit}
          upperShade={DOOMSDAY_PALETTE.steveTeeShadow}
          forearmColor={DOOMSDAY_PALETTE.thorSkin}
          forearmShade={DOOMSDAY_PALETTE.thorSkinShade}
          handColor={DOOMSDAY_PALETTE.thorSkin}
          thickness={16}
        />
        <ArticulatedTwoSegmentArm
          side="right"
          shoulderX={48}
          shoulderY={-94}
          spec={{ upperDeg: 78, foreDeg: 38, handDeg: -16, grip: "grip_weapon" }}
          upperColor={DOOMSDAY_PALETTE.steveTeeLit}
          upperShade={DOOMSDAY_PALETTE.steveTeeShadow}
          forearmColor={DOOMSDAY_PALETTE.thorSkin}
          forearmShade={DOOMSDAY_PALETTE.thorSkinShade}
          handColor={DOOMSDAY_PALETTE.thorSkin}
          thickness={16}
          childrenAtHand={crackedMjolnir}
        />

        {/* Shaded leaner neck */}
        <ShadowEdgePath d="M -16 -134 L 16 -134 L 20 -106 L -20 -106 Z" fill={DOOMSDAY_PALETTE.thorSkinShade} baseWidth={3.2} />

        {/* Leaner Head + Longer Swept-Back Shoulder-Skimming Brown Hair */}
        <g transform={`rotate(${(Math.sin(frame * 0.045) * 1.4).toFixed(2)}, 0, -120)`}>
          {/* Shoulder-skimming back locks framing ears */}
          <ShadowEdgePath
            d="M -46 -202 C -50 -164 -48 -134 -38 -114 L 38 -114 C 48 -134 50 -164 46 -202 Z"
            fill={DOOMSDAY_PALETTE.steveHair}
            baseWidth={3.4}
          />
          <ShadowEdgeEllipse cx={-40} cy={-184} rx={7} ry={11} fill={DOOMSDAY_PALETTE.thorSkin} baseWidth={2.8} />
          <ShadowEdgeEllipse cx={40} cy={-184} rx={7} ry={11} fill={DOOMSDAY_PALETTE.thorSkinShade} baseWidth={2.8} />
          {/* Slightly leaner jaw */}
          <ShadowEdgePath
            d="M -37 -196 C -38 -240 38 -240 37 -196 C 35 -154 20 -132 0 -130 C -20 -132 -35 -154 -37 -196 Z"
            fill={DOOMSDAY_PALETTE.thorSkin}
            baseWidth={4}
          />
          {/* Full trimmed beard (#3D2B1F) */}
          <ShadowEdgePath
            d="M -33 -172 C -31 -144 -15 -128 0 -128 C 15 -128 31 -144 33 -172 Q 17 -164 0 -166 Q -17 -164 -33 -172 Z"
            fill={DOOMSDAY_PALETTE.steveBeard}
            baseWidth={3.2}
          />
          {/* Swept-back medium brown hair (#5A4232) */}
          <ShadowEdgePath
            d="M -40 -194 C -44 -250 44 -250 40 -194 C 24 -216 6 -220 -12 -214 C -26 -220 -36 -210 -40 -194 Z"
            fill={DOOMSDAY_PALETTE.steveHair}
            baseWidth={3.6}
          />
          <path d="M -26 -228 Q 0 -240 26 -224" fill="none" stroke={DOOMSDAY_PALETTE.steveHairLit} strokeWidth={4.5} strokeLinecap="round" />

          {/* Focused worried eyes (almond, NOT wide round O_O circles) */}
          {[-14, 14].map((ex, i) =>
            blinking ? (
              <line key={`seye-${i}`} x1={ex - 7} y1={-188} x2={ex + 7} y2={-188} stroke={WARM_INK} strokeWidth={2.8} strokeLinecap="round" />
            ) : (
              <g key={`seye-${i}`}>
                <path
                  d={`M ${ex - 9.5} -188 Q ${ex} -196 ${ex + 9.5} -188 Q ${ex} -180 ${ex - 9.5} -188 Z`}
                  fill="#FFFDF8"
                  stroke={WARM_INK}
                  strokeWidth={2.4}
                />
                <circle cx={ex + gx * 0.6} cy={-188 + gy * 0.6} r={4.2} fill="#3B82F6" />
                <circle cx={ex + gx * 0.7} cy={-188 + gy * 0.7} r={2.2} fill={WARM_INK} />
                <circle cx={ex + gx * 0.5 - 1.5} cy={-190 + gy * 0.5} r={1.4} fill="#FFFFFF" />
              </g>
            )
          )}
          <path d={buildWedgeBrowPath("left", expression, { cx: -14, cy: -202, width: 22, thickness: 5.5 })} fill={DOOMSDAY_PALETTE.steveHair} />
          <path d={buildWedgeBrowPath("right", expression, { cx: 14, cy: -202, width: 22, thickness: 5.5 })} fill={DOOMSDAY_PALETTE.steveHair} />
          <path d={buildCartoonMouthSpec(expression, { cx: 0, cy: -152, width: 20, talkOpen: 0 }).d} fill="none" stroke={WARM_INK} strokeWidth={2.8} strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
 * 5. PROCEDURAL YGGDRASIL BACKDROP & DOOMSDAY STORY PROPS
 * ============================================================================ */

export interface YggdrasilBackdropProps {
  frame: number;
  corruption: number;
  horizonY?: number;
}

/**
 * Procedural Yggdrasil Backdrop SVG:
 * Deep cosmic teal-black nebula clouds (>= 160px overscan rect, overflow="visible")
 * framing a glowing twisted World Tree trunk, radiant canopy branches, and perspective
 * cosmic root floor (y = 1380..1460), shifting smoothly from emerald (#2AF598) to
 * dead violet-purple (#6B3FA0) via `interpolateColors` + `Math.sin` (zero strobes).
 */
export const YggdrasilBackdrop: React.FC<YggdrasilBackdropProps> = ({
  frame,
  corruption,
  horizonY = 1448,
}) => {
  const uid = useId().replace(/:/g, "");
  const c = clamp(corruption, 0, 1);

  const glowColor = interpolateColors(c, [0, 0.5, 1], ["#2AF598", "#1D8B6E", "#6B3FA0"]);
  const skyMid = interpolateColors(c, [0, 0.5, 1], ["#0A2B2E", "#0B1E2E", "#190F2E"]);
  const trunkColor = interpolateColors(c, [0, 1], ["#1C4E3C", "#241936"]);
  const deckTop = interpolateColors(c, [0, 1], ["#144E42", "#2D1B4E"]);
  const deckBot = "#070912";
  const breathPulse = 0.72 + 0.28 * Math.sin(frame * 0.065);

  return (
    <g>
      <defs>
        <linearGradient id={`ygSky-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#050B14" />
          <stop offset="52%" stopColor={skyMid} />
          <stop offset="100%" stopColor="#080814" />
        </linearGradient>
        <radialGradient id={`ygNebula-${uid}`} cx="50%" cy="38%" r="58%">
          <stop offset="0%" stopColor={glowColor} stopOpacity={0.34 * breathPulse} />
          <stop offset="58%" stopColor={glowColor} stopOpacity={0.12 * breathPulse} />
          <stop offset="100%" stopColor="#050B14" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`ygDeck-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={deckTop} />
          <stop offset="100%" stopColor={deckBot} />
        </linearGradient>
      </defs>

      {/* >=160px overscan backdrop rect so computeShotCamera pans never expose border slivers */}
      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#ygSky-${uid})`} />
      <ellipse cx={540} cy={620} rx={680} ry={620} fill={`url(#ygNebula-${uid})`} />

      {/* Cosmic starfield & subtle nebula wisps */}
      {Array.from({ length: 24 }).map((_, i) => {
        const sx = ((i * 193 + 60) % 1240) - 80;
        const sy = ((i * 149 + 40) % 1180) - 40;
        const twinkle = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(frame * 0.08 + i * 1.1));
        return <circle key={`ys-${i}`} cx={sx} cy={sy} r={2 + (i % 3) * 1.3} fill={i % 3 === 0 ? glowColor : "#E2E8F0"} opacity={twinkle} />;
      })}

      {/* Organic Gnarled Twisted Yggdrasil Trunk, Root Buttresses & Multi-Branch Cosmic Canopy */}
      <g>
        {/* Misty cosmic canopy glows behind upper boughs */}
        <ellipse cx={300} cy={270} rx={360} ry={190} fill={glowColor} opacity={0.11 * breathPulse} />
        <ellipse cx={780} cy={250} rx={360} ry={190} fill={glowColor} opacity={0.11 * breathPulse} />

        {/* Layered organic multi-branch timeline boughs */}
        {[
          { d: "M 540 560 C 440 430 280 350 -40 200", w: 22 },
          { d: "M 540 530 C 460 360 360 180 240 -60", w: 20 },
          { d: "M 540 520 C 620 350 720 170 840 -60", w: 20 },
          { d: "M 540 570 C 640 430 810 340 1120 190", w: 22 },
          { d: "M 420 430 C 260 440 120 490 -60 540", w: 12 },
          { d: "M 660 430 C 820 440 960 480 1140 530", w: 12 },
          { d: "M 350 320 C 290 220 200 130 90 20", w: 10 },
          { d: "M 730 320 C 790 210 890 120 1010 10", w: 10 },
        ].map((b, idx) => (
          <g key={`yb-${idx}`}>
            <path d={b.d} fill="none" stroke={WARM_INK} strokeWidth={b.w + 9} strokeLinecap="round" />
            <path d={b.d} fill="none" stroke={trunkColor} strokeWidth={b.w} strokeLinecap="round" />
            <path
              d={b.d}
              fill="none"
              stroke={glowColor}
              strokeWidth={Math.max(4, b.w * 0.36)}
              strokeLinecap="round"
              strokeDasharray={c > 0.72 ? "38 14 18 10" : undefined}
              opacity={lerp(0.88, 0.56, c)}
            />
          </g>
        ))}

        {/* Gnarled, tapered twisted World Tree trunk + sprawling root buttresses anchoring into floor */}
        <ShadowEdgePath
          d="M 270 1460 Q 415 1370 435 1190 Q 470 960 445 730 Q 430 590 485 510 Q 540 440 595 510 Q 650 590 635 730 Q 610 960 645 1190 Q 665 1370 810 1460 Q 640 1440 540 1456 Q 440 1440 270 1460 Z"
          fill={trunkColor}
          baseWidth={5.2}
        />
        {/* Sprawling foreground root buttresses */}
        <ShadowEdgePath
          d="M 460 1260 Q 375 1375 190 1472 L 295 1480 Q 425 1395 495 1300 Z"
          fill={trunkColor}
          baseWidth={4.2}
        />
        <ShadowEdgePath
          d="M 620 1260 Q 705 1375 890 1472 L 785 1480 Q 655 1395 585 1300 Z"
          fill={trunkColor}
          baseWidth={4.2}
        />
        {/* Twisted bark ridges & luminous timeline veins */}
        <path
          d="M 380 1452 Q 465 1310 478 1090 Q 515 860 490 640 Q 496 540 538 485 M 700 1452 Q 615 1310 596 1090 Q 560 860 584 640 Q 578 540 542 490 M 540 1444 Q 520 1180 546 920 Q 566 720 536 530"
          fill="none"
          stroke={glowColor}
          strokeWidth={5.5}
          strokeLinecap="round"
          opacity={0.78 * breathPulse}
        />
      </g>

      {/* Lowered Perspective Cosmic Root Floor (horizonY in [1380..1460]) */}
      <g>
        <rect x={-200} y={horizonY} width={1480} height={800} fill={`url(#ygDeck-${uid})`} />
        {/* Horizon glow rim bar (top edge = horizonY - 6) */}
        <rect x={-200} y={horizonY - 6} width={1480} height={12} fill={glowColor} opacity={0.82} />
        {/* Perspective cosmic root lines */}
        {[-520, -280, -100, 100, 280, 520].map((off, i) => (
          <line
            key={`yr-${i}`}
            x1={540 + off * 0.35}
            y1={horizonY}
            x2={540 + off * 1.9}
            y2={2040}
            stroke={glowColor}
            strokeWidth={3}
            opacity={0.32}
          />
        ))}
      </g>
    </g>
  );
};

/** Glowing emerald World Heart cosmic orb extracted in Beat 3. */
export const WorldHeartOrbProp: React.FC<{
  frame: number;
  x: number;
  y: number;
  scale?: number;
}> = ({ frame, x, y, scale = 1 }) => {
  const pulse = 1 + 0.08 * Math.sin(frame * 0.24);
  const rot = (frame * 3.5) % 360;
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${(scale * pulse).toFixed(4)})`}>
      <circle cx={0} cy={0} r={68} fill="#2AF598" opacity={0.28} />
      <circle cx={0} cy={0} r={42} fill="#10B981" opacity={0.56} />
      <g transform={`rotate(${rot.toFixed(1)})`}>
        <ellipse cx={0} cy={0} rx={52} ry={18} fill="none" stroke="#A7F3D0" strokeWidth={3.5} opacity={0.8} />
        <ellipse cx={0} cy={0} rx={18} ry={52} fill="none" stroke="#35FF6A" strokeWidth={3.5} opacity={0.8} />
      </g>
      <circle cx={0} cy={0} r={24} fill="#35FF6A" stroke={WARM_INK} strokeWidth={3.8} />
      <circle cx={-6} cy={-6} r={9} fill="#ECFFF5" />
    </g>
  );
};

/** Shattered, dimmed Iron Man helmet littering Battleworld wasteland in Beat 5B (with optional dying arc glow). */
export const ShatteredIronManHelmetProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotateDeg?: number;
  dyingArcGlow?: boolean;
  frame?: number;
}> = ({ x, y, scale = 1, rotateDeg = -14, dyingArcGlow = false, frame = 0 }) => {
  const arcAlpha = dyingArcGlow ? 0.35 + 0.35 * Math.sin(frame * 0.25 + x * 0.1) : 0;
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rotateDeg}) scale(${scale.toFixed(3)})`}>
      {dyingArcGlow ? (
        <circle cx={0} cy={-4} r={34} fill="#38BDF8" opacity={arcAlpha * 0.38} />
      ) : null}
      <ShadowEdgePath
        d="M -28 -20 C -26 -38 26 -38 28 -20 L 24 14 L 10 26 L -10 26 L -24 14 Z"
        fill="#5C191A"
        baseWidth={3.2}
      />
      <path d="M -18 -14 L 18 -14 L 14 14 L 6 22 L -6 22 L -14 14 Z" fill="#8C6E2E" stroke={WARM_INK} strokeWidth={2.2} />
      {/* Eye slits (dimmed or dying cyan arc flicker) + jagged fracture */}
      <rect x={-15} y={-6} width={10} height={4} rx={1} fill={dyingArcGlow ? "#38BDF8" : "#0F1115"} opacity={dyingArcGlow ? arcAlpha + 0.25 : 1} />
      <rect x={5} y={-6} width={10} height={4} rx={1} fill={dyingArcGlow ? "#38BDF8" : "#0F1115"} opacity={dyingArcGlow ? arcAlpha * 0.7 : 1} />
      <path d="M -12 -30 L 0 -10 L 14 16" fill="none" stroke={WARM_INK} strokeWidth={2.8} strokeLinecap="round" />
    </g>
  );
};

/** Fiery blue-white arc-reactor pod streaking across the upper Battleworld sky in Beat 6A. */
export const ArcReactorPodStreakProp: React.FC<{
  frame: number;
  x: number;
  y: number;
  scale?: number;
}> = ({ frame, x, y, scale = 1 }) => {
  const shimmer = 0.8 + 0.2 * Math.sin(frame * 0.45);
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(-16) scale(${scale.toFixed(3)})`}>
      {/* Outer fiery atmospheric plasma wake */}
      <path
        d="M -410 -4 Q -170 -26 -14 -22 L -8 22 Q -170 26 -410 4 Z"
        fill="#0EA5E9"
        opacity={0.34 * shimmer}
      />
      {/* Tapered fiery blue-white plasma contrail */}
      <path
        d="M -330 0 L -16 -14 L -16 14 Z"
        fill="#38BDF8"
        opacity={0.68 * shimmer}
      />
      <path
        d="M -220 0 L -12 -7 L -12 7 Z"
        fill="#E0F2FE"
        opacity={0.95 * shimmer}
      />
      {/* Trailing arc sparks */}
      {[
        [-140, -16, 4.5],
        [-205, 14, 3.8],
        [-270, -9, 3.2],
        [-105, 18, 4.0],
      ].map(([sx, sy, sr], idx) => (
        <circle
          key={`ps-${idx}`}
          cx={sx + Math.sin(frame * 0.4 + idx) * 6}
          cy={sy}
          r={sr}
          fill="#BAE6FD"
          opacity={0.78 * shimmer}
        />
      ))}
      {/* Fiery bow shock cone */}
      <path
        d="M 10 -24 Q 48 0 10 24"
        fill="none"
        stroke="#E0F2FE"
        strokeWidth={5}
        strokeLinecap="round"
        opacity={0.85 * shimmer}
      />
      {/* Armored escape pod capsule */}
      <ShadowEdgePath
        d="M -26 -14 L 22 -11 Q 44 0 22 11 L -26 14 Z"
        fill="#CBD5E1"
        baseWidth={3}
      />
      {/* Glowing blue-white arc core */}
      <circle cx={14} cy={0} r={11} fill="#38BDF8" opacity={0.65} />
      <circle cx={14} cy={0} r={8.5} fill="#38BDF8" stroke={WARM_INK} strokeWidth={2} />
      <circle cx={14} cy={0} r={4.5} fill="#FFFFFF" />
    </g>
  );
};
