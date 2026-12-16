import React, { useId } from "react";
import { CinemaMaterialDefs, cinemaMaterialIds } from "./CinemaFXLayer";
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

export const NET_PALETTE = {
  ink: WARM_INK,
  skinBase: "#F1B892",
  skinLit: "#FAD0B4",
  skinShade: "#D18D66",
  blush: "#F08080",
  hairDark: "#1E1B2E",
  hoodieTeal: "#0D9488",
  hoodieShade: "#0F766E",
  hoodieAccent: "#FDE047",
  medicScrubs: "#0284C7",
  medicShade: "#0369A1",
  engineerVest: "#F59E0B",
  engineerShade: "#D97706",
  neighborRust: "#BE123C",
  neighborShade: "#881337",
  hairAuburn: "#7C2D12",
  jeansDark: "#1E293B",
  shoeAmber: "#D97706",
  alertRed: "#EF4444",
  fiberCyan: "#38BDF8",
  gridGreen: "#34D399",
} as const;

export type CitizenRole = "citizen" | "medic" | "engineer" | "neighbor";

/** Soft feathered radial floor contact shadow for smooth 2.5D grounding. */
export const SoftContactShadow: React.FC<{
  cx?: number;
  cy?: number;
  rx?: number;
  ry?: number;
  opacity?: number;
}> = ({ cx = 0, cy = 224, rx = 95, ry = 22, opacity = 0.56 }) => {
  const uid = useId().replace(/:/g, "");
  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id={`scs-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#020617" stopOpacity={opacity} />
          <stop offset="60%" stopColor="#020617" stopOpacity={opacity * 0.45} />
          <stop offset="100%" stopColor="#020617" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#scs-${uid})`} />
    </g>
  );
};

/** Subtle diagonal glossy glass sheen overlay for phone, ATM, and monitor screens. */
export const GlassSheenStrip: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  opacity?: number;
}> = ({ x, y, w, h, opacity = 0.16 }) => (
  <polygon
    points={`${x + w * 0.12},${y} ${x + w * 0.44},${y} ${x + w * 0.18},${y + h} ${x},${y + h}`}
    fill={`rgba(255, 255, 255, ${opacity})`}
    pointerEvents="none"
  />
);

/** Subtle extruded 2.5D depth side & top bevel panel attached to any boxy prop. */
export const ExtrudedDepthShell: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  depthX?: number;
  depthY?: number;
  sideColor?: string;
  topColor?: string;
}> = ({ x, y, w, h, depthX = 16, depthY = -12, sideColor = "#0F172A", topColor = "#475569" }) => (
  <g pointerEvents="none">
    <polygon
      points={`${x},${y} ${x + depthX},${y + depthY} ${x + w + depthX},${y + depthY} ${x + w},${y}`}
      fill={topColor}
      stroke={WARM_INK}
      strokeWidth={3}
      strokeLinejoin="round"
    />
    <polygon
      points={`${x + w},${y} ${x + w + depthX},${y + depthY} ${x + w + depthX},${y + h + depthY} ${x + w},${y + h}`}
      fill={sideColor}
      stroke={WARM_INK}
      strokeWidth={3}
      strokeLinejoin="round"
    />
  </g>
);
export type CitizenFacing = "left" | "right" | "front";
export type CitizenPose =
  | "hold_dead_phone"
  | "check_pocket"
  | "lean_over_counter"
  | "hands_on_head"
  | "open_wave_clean"
  | "shock_hands"
  | "shake_fist"
  | "write_clipboard"
  | "hold_walkie"
  | "hold_flyer"
  | "pull_lever"
  | "thumbs_up_wave";

interface ArmSpec {
  upperDeg: number;
  foreDeg: number;
  handDeg: number;
  palmOpen: boolean;
}

const getCitizenArmSpec = (side: "left" | "right", pose: CitizenPose, frame: number): ArmSpec => {
  const sway = Math.sin(frame * 0.12 + (side === "left" ? 0 : 1.4)) * 4;
  switch (pose) {
    case "hold_dead_phone":
      return side === "left"
        ? { upperDeg: 132 + sway * 0.3, foreDeg: -38, handDeg: 10, palmOpen: false }
        : { upperDeg: 38, foreDeg: -72, handDeg: -12, palmOpen: false };
    case "check_pocket":
      return side === "left"
        ? { upperDeg: 112 + sway * 0.3, foreDeg: -42, handDeg: 8, palmOpen: true }
        : { upperDeg: 68 + Math.sin(frame * 0.28) * 6, foreDeg: 22, handDeg: -6, palmOpen: true };
    case "lean_over_counter":
      return side === "left"
        ? { upperDeg: 138, foreDeg: -64, handDeg: 14, palmOpen: true }
        : { upperDeg: 22 + sway * 0.2, foreDeg: -26, handDeg: -10, palmOpen: true };
    case "hands_on_head":
      return side === "left"
        ? { upperDeg: 228 + sway * 0.25, foreDeg: 74, handDeg: -12, palmOpen: true }
        : { upperDeg: -48 - sway * 0.25, foreDeg: -74, handDeg: 12, palmOpen: true };
    case "open_wave_clean":
      return side === "left"
        ? { upperDeg: 122 + sway * 0.3, foreDeg: -38, handDeg: 10, palmOpen: true }
        : { upperDeg: -14 + Math.sin(frame * 0.22) * 7, foreDeg: -34, handDeg: -10, palmOpen: true };
    case "shock_hands":
      return side === "left"
        ? { upperDeg: 214 + sway * 0.4, foreDeg: 46, handDeg: -10, palmOpen: true }
        : { upperDeg: -34 - sway * 0.4, foreDeg: -46, handDeg: 10, palmOpen: true };
    case "shake_fist":
      return side === "left"
        ? { upperDeg: 130 + sway * 0.3, foreDeg: -36, handDeg: 12, palmOpen: false }
        : { upperDeg: -38 + Math.sin(frame * 0.42) * 14, foreDeg: -58, handDeg: -12, palmOpen: false };
    case "write_clipboard":
      return side === "left"
        ? { upperDeg: 134, foreDeg: -76, handDeg: 14, palmOpen: false }
        : { upperDeg: 34 + Math.sin(frame * 0.48) * 9, foreDeg: -82, handDeg: -16, palmOpen: false };
    case "hold_walkie":
      return side === "left"
        ? { upperDeg: 128 + sway * 0.3, foreDeg: -32, handDeg: 8, palmOpen: false }
        : { upperDeg: -14 + sway * 0.25, foreDeg: -84, handDeg: -14, palmOpen: false };
    case "hold_flyer":
      return side === "left"
        ? { upperDeg: 128 + sway * 0.25, foreDeg: -38, handDeg: 10, palmOpen: false }
        : { upperDeg: 24 + sway * 0.25, foreDeg: -66, handDeg: -10, palmOpen: false };
    case "pull_lever":
      return side === "left"
        ? { upperDeg: 145, foreDeg: -55, handDeg: 10, palmOpen: false }
        : { upperDeg: -22 + Math.sin(frame * 0.22) * 16, foreDeg: -42, handDeg: -10, palmOpen: false };
    case "thumbs_up_wave":
    default:
      return side === "left"
        ? { upperDeg: 124 + sway * 0.3, foreDeg: -40, handDeg: 12, palmOpen: true }
        : { upperDeg: -16 + Math.sin(frame * 0.22) * 7, foreDeg: -36, handDeg: -12, palmOpen: true };
  }
};

const CitizenArm: React.FC<{
  side: "left" | "right";
  shoulderX: number;
  shoulderY: number;
  spec: ArmSpec;
  sleeveColor: string;
  sleeveShade: string;
  cuffColor: string;
}> = ({ side, shoulderX, shoulderY, spec, sleeveColor, sleeveShade, cuffColor }) => {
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
      <path d={armD} fill="none" stroke={WARM_INK} strokeWidth={23} strokeLinecap="round" strokeLinejoin="round" transform="translate(3.5, 4.2)" />
      <path d={armD} fill="none" stroke={WARM_INK} strokeWidth={21.5} strokeLinecap="round" strokeLinejoin="round" />
      <path d={armD} fill="none" stroke={sleeveShade} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
      <path d={armD} fill="none" stroke={sleeveColor} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      <g transform={`translate(${wristX.toFixed(1)}, ${wristY.toFixed(1)}) rotate(${cuffDeg.toFixed(1)})`}>
        <ShadowEdgeRect x={-9} y={-5.5} width={18} height={11} rx={4} fill={cuffColor} baseWidth={2.6} />
      </g>
      <g transform={`translate(${handX.toFixed(1)}, ${handY.toFixed(1)}) rotate(${handDeg.toFixed(1)})`}>
        {spec.palmOpen ? (
          <ShadowEdgePath
            d={`M ${-9 * dir} -7 Q ${-2 * dir} -16 ${8 * dir} -11 Q ${12 * dir} -7 ${9 * dir} -2 L ${18 * dir} -3 Q ${22 * dir} 1 ${15 * dir} 5 L ${14 * dir} 10 Q ${4 * dir} 14 ${-9 * dir} 8 Z`}
            fill={NET_PALETTE.skinBase}
            baseWidth={3.2}
          />
        ) : (
          <ShadowEdgeEllipse cx={0} cy={0} rx={11} ry={9.5} fill={NET_PALETTE.skinBase} baseWidth={3.2} />
        )}
      </g>
    </g>
  );
};

const CitizenEyePair: React.FC<{
  leftX: number;
  rightX: number;
  y: number;
  gx: number;
  gy: number;
  squint?: number;
  pupilScale?: number;
  blink: boolean;
  expression: BrowExpression;
  browY: number;
}> = ({ leftX, rightX, y, gx, gy, squint = 0, pupilScale = 1, blink, expression, browY }) => {
  const uid = useId().replace(/:/g, "");
  const rx = 14.5;
  const ry = 16.5;
  const sq = clamp(squint, 0, 0.72);
  const ps = clamp(pupilScale, 0.45, 1.15);

  return (
    <g>
      <defs>
        {[
          { cx: leftX, side: "left" as const },
          { cx: rightX, side: "right" as const },
        ].map(({ cx, side }) => (
          <clipPath key={`nclip-${side}`} id={`ns-eye-${uid}-${side}`}>
            <ellipse cx={cx} cy={y} rx={rx} ry={ry} />
          </clipPath>
        ))}
      </defs>
      {[
        { cx: leftX, side: "left" as const },
        { cx: rightX, side: "right" as const },
      ].map(({ cx, side }) => (
        <g key={`neye-${side}`}>
          {blink ? (
            <path d={`M ${(cx - rx).toFixed(1)} ${y} Q ${cx} ${y + 6} ${(cx + rx).toFixed(1)} ${y}`} fill="none" stroke={WARM_INK} strokeWidth={4.8} strokeLinecap="round" />
          ) : (
            <g>
              <ShadowEdgeEllipse cx={cx} cy={y} rx={rx} ry={ry} fill="#FFFDF8" baseWidth={3.2} />
              <g clipPath={`url(#ns-eye-${uid}-${side})`}>
                <circle cx={cx + gx} cy={y + gy} r={7.2 * ps} fill="#0284C7" />
                <circle cx={cx + gx} cy={y + gy} r={4.2 * ps} fill={WARM_INK} />
                <circle cx={cx + gx - 2.6} cy={y + gy - 3.2} r={2.5} fill="#FFFFFF" />
                <circle cx={cx + gx + 2.4} cy={y + gy + 2.6} r={1.3} fill="#FFFFFF" />
                {sq > 0.02 ? (
                  <g>
                    <path
                      d={`M ${(cx - rx - 4).toFixed(1)} ${(y - ry - 4).toFixed(1)} L ${(cx + rx + 4).toFixed(1)} ${(y - ry - 4).toFixed(1)} L ${(cx + rx + 4).toFixed(1)} ${(y - ry + ry * (0.45 + 0.85 * sq)).toFixed(1)} Q ${cx} ${(y - ry + ry * (0.62 + 1.05 * sq)).toFixed(1)} ${(cx - rx - 4).toFixed(1)} ${(y - ry + ry * (0.45 + 0.85 * sq)).toFixed(1)} Z`}
                      fill={NET_PALETTE.skinBase}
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
                          fill={NET_PALETTE.skinBase}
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
          <path d={buildWedgeBrowPath(side, expression, { cx, cy: browY, width: 27, thickness: 7 })} fill={NET_PALETTE.hairDark} />
        </g>
      ))}
    </g>
  );
};

export interface CitizenHeroRigProps {
  frame: number;
  role?: CitizenRole;
  pose?: CitizenPose;
  expression?: BrowExpression;
  facing?: CitizenFacing;
  gazeX?: number;
  gazeY?: number;
  squint?: number;
  pupilScale?: number;
  headTiltDeg?: number;
  talkOpen?: number;
  browLift?: number;
  blinkSeed?: number;
  showLowerBody?: boolean;
  showShadow?: boolean;
  x?: number;
  y?: number;
  scale?: number;
  rotationDeg?: number;
}

/**
 * Articulated Rover-grade Citizen / Medic / Engineer rig with clip-masked curved eyelids,
 * dynamic pupils, cel cheek blush, role headgear/tools, fabric cel-shading, and staggered blinks.
 */
export const CitizenHeroRig: React.FC<CitizenHeroRigProps> = ({
  frame,
  role = "citizen",
  pose = "hold_dead_phone",
  expression = "worried",
  facing = "right",
  gazeX = 0,
  gazeY = 0,
  squint = 0,
  pupilScale = 1,
  headTiltDeg = 0,
  talkOpen = 0,
  browLift = 0,
  blinkSeed = 17,
  showLowerBody = true,
  showShadow = true,
  x = 0,
  y = 0,
  scale = 1,
  rotationDeg = 0,
}) => {
  const uid = useId().replace(/:/g, "");
  const mat = cinemaMaterialIds(uid);
  const blinking = isBlinking(frame, blinkSeed);
  const breath = Math.sin(frame * 0.09) * 0.014;
  const clampedTilt = clamp(headTiltDeg + Math.sin(frame * 0.06) * 1.4, -7, 7);
  const gx = clamp(gazeX, -5, 5);
  const gy = clamp(gazeY, -4, 4);
  const effectiveBrowY = -212 - clamp(browLift, 0, 4);

  const leftArm = getCitizenArmSpec("left", pose, frame);
  const rightArm = getCitizenArmSpec("right", pose, frame);

  const dirSign = facing === "left" ? -1 : 1;
  const mouthCenter = facing === "front" ? 0 : 4 * dirSign;
  const mouthSpec = buildCartoonMouthSpec(expression, { cx: mouthCenter, cy: -165, width: 30, talkOpen });
  const leftEyeX = facing === "front" ? -19 : -13 * dirSign;
  const rightEyeX = facing === "front" ? 19 : 21 * dirSign;

  const torsoMain =
    role === "medic"
      ? NET_PALETTE.medicScrubs
      : role === "engineer"
        ? NET_PALETTE.engineerVest
        : role === "neighbor"
          ? NET_PALETTE.neighborRust
          : NET_PALETTE.hoodieTeal;
  const torsoShade =
    role === "medic"
      ? NET_PALETTE.medicShade
      : role === "engineer"
        ? NET_PALETTE.engineerShade
        : role === "neighbor"
          ? NET_PALETTE.neighborShade
          : NET_PALETTE.hoodieShade;
  const cuff =
    role === "medic" ? "#E0F2FE" : role === "engineer" ? "#FEF08A" : role === "neighbor" ? "#FECDD3" : "#334155";

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rotationDeg.toFixed(2)}) scale(${scale.toFixed(4)})`}>
      <CinemaMaterialDefs uid={uid} />
      {showLowerBody && showShadow ? <SoftContactShadow cx={4} cy={224} rx={96} ry={22} opacity={0.62} /> : null}

      {showLowerBody ? (
        <g>
          <ShadowEdgePath d="M -36 16 L -10 18 L -14 168 L -40 168 Z" fill={NET_PALETTE.jeansDark} baseWidth={4} />
          <ShadowEdgePath d="M -44 170 L -12 170 L -6 212 Q -34 222 -62 210 Q -58 184 -44 170 Z" fill={NET_PALETTE.shoeAmber} baseWidth={4.2} />
          <ShadowEdgePath d="M 10 18 L 36 16 L 40 168 L 14 168 Z" fill={NET_PALETTE.jeansDark} baseWidth={4} />
          <ShadowEdgePath d="M 12 170 L 44 170 Q 58 184 62 210 Q 34 222 6 212 Z" fill={NET_PALETTE.shoeAmber} baseWidth={4.2} />
        </g>
      ) : null}

      <CitizenArm side="left" shoulderX={-50} shoulderY={-106} spec={leftArm} sleeveColor={torsoMain} sleeveShade={torsoShade} cuffColor={cuff} />

      <g transform={`scale(1, ${(1 + breath).toFixed(4)})`}>
        <ShadowEdgePath d="M -48 -118 Q 0 -128 48 -118 L 44 18 Q 0 24 -44 18 Z" fill={torsoMain} baseWidth={4.4} />
        <path d="M -48 -118 Q 0 -128 48 -118 L 44 18 Q 0 24 -44 18 Z" fill={`url(#${mat.fabric})`} pointerEvents="none" />
        <path d="M 4 -116 L 44 -114 L 40 14 L 8 16 Z" fill={torsoShade} opacity={0.45} />
        <path d="M -36 -110 Q -28 -68 -32 -12" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={5} strokeLinecap="round" />
        {role === "medic" ? (
          <g>
            <path d="M -22 -118 Q -28 -68 0 -64 Q 28 -68 22 -118" fill="none" stroke="#E2E8F0" strokeWidth={6} strokeLinecap="round" />
            <circle cx={0} cy={-62} r={9} fill="#94A3B8" stroke={WARM_INK} strokeWidth={3} />
          </g>
        ) : role === "engineer" ? (
          <g>
            <rect x={-42} y={-86} width={84} height={14} rx={3} fill="#FEF08A" stroke={WARM_INK} strokeWidth={2.5} />
            <rect x={-40} y={-40} width={80} height={14} rx={3} fill="#FEF08A" stroke={WARM_INK} strokeWidth={2.5} />
          </g>
        ) : role === "neighbor" ? (
          <g>
            <path d="M -22 -118 Q 0 -98 22 -118" fill="none" stroke="#FDA4AF" strokeWidth={8} strokeLinecap="round" />
            <rect x={-30} y={-56} width={60} height={6} rx={3} fill="rgba(255,255,255,0.18)" />
          </g>
        ) : (
          <g>
            <line x1={-12} y1={-114} x2={-12} y2={-62} stroke="#FEF08A" strokeWidth={4} strokeLinecap="round" />
            <line x1={12} y1={-114} x2={12} y2={-62} stroke="#FEF08A" strokeWidth={4} strokeLinecap="round" />
            <ShadowEdgePath d="M -32 -44 L 32 -44 L 38 6 L -38 6 Z" fill={torsoShade} baseWidth={3} />
          </g>
        )}
      </g>

      <CitizenArm side="right" shoulderX={50} shoulderY={-106} spec={rightArm} sleeveColor={torsoMain} sleeveShade={torsoShade} cuffColor={cuff} />

      {/* Handheld Role/Pose Props */}
      {pose === "hold_dead_phone" ? (
        <g transform="translate(80, -82) rotate(12)">
          <ShadowEdgeRect x={-16} y={-28} width={32} height={56} rx={6} fill="#1E293B" baseWidth={3} />
          <rect x={-12} y={-22} width={24} height={42} rx={3} fill="#0F172A" />
          <line x1={-7} y1={-8} x2={7} y2={6} stroke="#EF4444" strokeWidth={3.2} strokeLinecap="round" />
          <line x1={7} y1={-8} x2={-7} y2={6} stroke="#EF4444" strokeWidth={3.2} strokeLinecap="round" />
        </g>
      ) : null}

      {pose === "write_clipboard" ? (
        <g transform="translate(-52, -74) rotate(-8)">
          <ShadowEdgeRect x={-26} y={-34} width={52} height={68} rx={5} fill="#92400E" baseWidth={3} />
          <rect x={-20} y={-24} width={40} height={52} rx={2} fill="#F8FAFC" stroke={WARM_INK} strokeWidth={2} />
          <line x1={-13} y1={-12} x2={13} y2={-12} stroke="#38BDF8" strokeWidth={3} />
          <line x1={-13} y1={-1} x2={9} y2={-1} stroke="#64748B" strokeWidth={2.5} />
          <line x1={-13} y1={10} x2={12} y2={10} stroke="#EF4444" strokeWidth={2.5} />
        </g>
      ) : null}

      {pose === "hold_walkie" ? (
        <g transform="translate(76, -98)">
          <line x1={0} y1={-24} x2={0} y2={-58} stroke={WARM_INK} strokeWidth={4} strokeLinecap="round" />
          <ShadowEdgeRect x={-14} y={-24} width={28} height={48} rx={5} fill="#334155" baseWidth={3} />
          <rect x={-8} y={-16} width={16} height={14} rx={2} fill="#FACC15" />
          <path d="M 16 -52 Q 28 -44 16 -36" fill="none" stroke="#FDE047" strokeWidth={3} strokeLinecap="round" />
        </g>
      ) : null}

      {pose === "hold_flyer" ? (
        <g transform="translate(78, -82) rotate(-10)">
          <ShadowEdgeRect x={-28} y={-34} width={56} height={68} rx={4} fill="#FEF3C7" baseWidth={3} />
          <rect x={-20} y={-24} width={40} height={10} rx={2} fill="#0F766E" />
          <line x1={-20} y1={-4} x2={20} y2={-4} stroke="#475569" strokeWidth={3} />
          <line x1={-20} y1={8} x2={14} y2={8} stroke="#475569" strokeWidth={3} />
          <line x1={-20} y1={20} x2={18} y2={20} stroke="#475569" strokeWidth={3} />
        </g>
      ) : null}

      {/* Shaded Neck Bridge */}
      <ShadowEdgePath d="M -18 -144 L 18 -144 L 22 -118 L -22 -118 Z" fill={NET_PALETTE.skinBase} baseWidth={3.6} />
      <path d="M -18 -144 Q 0 -132 18 -144 L 18 -134 Q 0 -122 -18 -134 Z" fill={NET_PALETTE.skinShade} opacity={0.58} />

      {/* Head Group */}
      <g transform={`rotate(${clampedTilt.toFixed(2)} 0 -144)`}>
        <ShadowEdgeEllipse cx={-56 * dirSign * (facing === "front" ? 1 : 0.85)} cy={-188} rx={12} ry={16} fill={NET_PALETTE.skinBase} baseWidth={3.4} />
        <ShadowEdgeEllipse cx={56 * dirSign * (facing === "front" ? 1 : 0.9)} cy={-188} rx={12} ry={16} fill={NET_PALETTE.skinBase} baseWidth={3.4} />
        <ShadowEdgeEllipse cx={0} cy={-194} rx={58} ry={54} fill={NET_PALETTE.skinBase} baseWidth={4.4} shadowFactor={2.0} />
        <path d="M -42 -214 Q 0 -244 42 -214 Q 16 -234 -18 -232 Z" fill={NET_PALETTE.skinLit} opacity={0.62} />

        {/* Rose Cheek Blush + Curved Nose */}
        <ellipse cx={leftEyeX - 8} cy={-174} rx={10} ry={5.5} fill={NET_PALETTE.blush} opacity={0.44} />
        <ellipse cx={rightEyeX + 8} cy={-174} rx={10} ry={5.5} fill={NET_PALETTE.blush} opacity={0.44} />
        <path
          d={`M ${(2 * dirSign).toFixed(1)} -194 Q ${(9 * dirSign).toFixed(1)} -182 ${(2 * dirSign).toFixed(1)} -177`}
          fill="none"
          stroke={NET_PALETTE.skinShade}
          strokeWidth={3.6}
          strokeLinecap="round"
        />

        {/* Hair Silhouette OR Role Headgear */}
        <ShadowEdgePath
          d="M -60 -208 Q -58 -266 0 -266 Q 58 -266 60 -208 Q 28 -226 0 -216 Q -28 -226 -60 -208 Z"
          fill={role === "neighbor" ? NET_PALETTE.hairAuburn : NET_PALETTE.hairDark}
          baseWidth={3.4}
        />
        {role === "engineer" ? (
          <g>
            <ShadowEdgePath d="M -64 -216 Q -56 -278 0 -280 Q 56 -278 64 -216 Z" fill="#FACC15" baseWidth={4} />
            <ShadowEdgeRect x={-68} y={-224} width={136} height={14} rx={6} fill="#EAB308" baseWidth={3.2} />
            <rect x={-12} y={-274} width={24} height={34} rx={4} fill="#FEF08A" stroke={WARM_INK} strokeWidth={2.5} />
          </g>
        ) : role === "medic" ? (
          <g>
            <ShadowEdgePath d="M -58 -216 Q -48 -266 0 -268 Q 48 -266 58 -216 Z" fill="#0EA5E9" baseWidth={3.8} />
            <rect x={-12} y={-252} width={24} height={8} rx={2} fill="#FFFFFF" />
            <rect x={-4} y={-260} width={8} height={24} rx={2} fill="#FFFFFF" />
          </g>
        ) : role === "neighbor" ? (
          <path d="M -44 -244 Q -16 -276 14 -258 Q 38 -276 52 -236" fill="none" stroke={NET_PALETTE.hairAuburn} strokeWidth={10} strokeLinecap="round" />
        ) : (
          <path d="M -32 -254 Q -10 -274 8 -258 Q 28 -276 42 -246" fill="none" stroke={NET_PALETTE.hairDark} strokeWidth={8} strokeLinecap="round" />
        )}

        <CitizenEyePair
          leftX={leftEyeX}
          rightX={rightEyeX}
          y={-194}
          gx={gx}
          gy={gy}
          squint={squint}
          pupilScale={pupilScale}
          blink={blinking}
          expression={expression}
          browY={effectiveBrowY}
        />
        <path d={mouthSpec.d} fill={mouthSpec.fill} stroke={WARM_INK} strokeWidth={3.8} strokeLinecap="round" />
      </g>
    </g>
  );
};

/** Global Network Sphere Cracking Into Offline Red Signal Nodes */
export const GlobalNetworkGlobeProp: React.FC<{
  x: number;
  y: number;
  radius: number;
  frame: number;
  offlineRatio?: number;
}> = ({ x, y, radius, frame, offlineRatio = 1 }) => {
  const uid = useId().replace(/:/g, "");
  const R = radius;
  const pulse = 1 + Math.sin(frame * 0.16) * 0.025;
  const ringColor = offlineRatio > 0.5 ? "#EF4444" : "#38BDF8";

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${pulse.toFixed(4)})`}>
      <circle cx={0} cy={0} r={R * 1.26} fill={offlineRatio > 0.5 ? "rgba(239, 68, 68, 0.18)" : "rgba(56, 189, 248, 0.2)"} />
      <defs>
        <clipPath id={`netGlobe-${uid}`}>
          <circle cx={0} cy={0} r={R} />
        </clipPath>
        <radialGradient id={`netShade-${uid}`} cx="34%" cy="30%" r="72%">
          <stop offset="0%" stopColor="rgba(147, 197, 253, 0.28)" />
          <stop offset="55%" stopColor="rgba(15, 23, 42, 0)" />
          <stop offset="100%" stopColor="rgba(2, 6, 23, 0.65)" />
        </radialGradient>
      </defs>
      <ShadowEdgeEllipse cx={0} cy={0} rx={R} ry={R} fill="#0F172A" baseWidth={4.5} />
      <g clipPath={`url(#netGlobe-${uid})`}>
        {/* Latitude & Longitude Grid */}
        <ellipse cx={0} cy={0} rx={R * 0.48} ry={R} fill="none" stroke="#1E3A8A" strokeWidth={3} />
        <line x1={-R} y1={0} x2={R} y2={0} stroke="#1E3A8A" strokeWidth={3} />
        <line x1={-R} y1={-R * 0.48} x2={R} y2={-R * 0.48} stroke="#1E3A8A" strokeWidth={2.5} />
        <line x1={-R} y1={R * 0.48} x2={R} y2={R * 0.48} stroke="#1E3A8A" strokeWidth={2.5} />
        {/* Organic Landmasses */}
        <path d={`M ${-R * 0.65} ${-R * 0.35} Q ${-R * 0.22} ${-R * 0.55} ${-R * 0.12} ${-R * 0.15} Q ${-R * 0.38} ${R * 0.18} ${-R * 0.6} ${-R * 0.05} Z`} fill="#1E40AF" />
        <path d={`M ${R * 0.14} ${-R * 0.45} Q ${R * 0.62} ${-R * 0.38} ${R * 0.56} ${R * 0.18} Q ${R * 0.22} ${R * 0.12} ${R * 0.14} ${-R * 0.45} Z`} fill="#1D4ED8" />
        {/* Soft Spherical 3D Limb Shading */}
        <circle cx={0} cy={0} r={R} fill={`url(#netShade-${uid})`} />
        {/* Fiber Network Nodes + Red Offline Fracture Arc */}
        {[
          [-R * 0.42, -R * 0.18],
          [R * 0.34, -R * 0.22],
          [-R * 0.1, R * 0.36],
          [R * 0.42, R * 0.28],
        ].map(([nx, ny], idx) => (
          <circle key={`fn-${idx}`} cx={nx} cy={ny} r={10} fill={ringColor} stroke={WARM_INK} strokeWidth={2.5} />
        ))}
        <polyline
          points={`${-R * 0.42},${-R * 0.18} 0,${-R * 0.05} ${R * 0.34},${-R * 0.22} ${R * 0.42},${R * 0.28}`}
          fill="none"
          stroke={ringColor}
          strokeWidth={4.5}
          strokeDasharray="10 8"
        />
        {offlineRatio > 0.4 ? (
          <path
            d={`M ${-R * 0.38} ${-R * 0.46} L ${-R * 0.05} ${-R * 0.08} L ${R * 0.22} ${-R * 0.16} L ${R * 0.48} ${R * 0.42}`}
            fill="none"
            stroke="#EF4444"
            strokeWidth={7}
            strokeLinecap="round"
          />
        ) : null}
      </g>
      <circle cx={0} cy={0} r={R} fill="none" stroke={WARM_INK} strokeWidth={4.5} />
    </g>
  );
};

/** Offline ATM Terminal Flashing Red OUT OF CASH (Brushed Steel Bezel) */
export const OfflineAtmKioskProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
}> = ({ x, y, scale = 1, frame }) => {
  const uid = useId().replace(/:/g, "");
  const mat = cinemaMaterialIds(uid);
  const blinkOn = Math.floor(frame / 10) % 2 === 0;
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <CinemaMaterialDefs uid={uid} metalLight="#64748B" metalDark="#1E293B" />
      <SoftContactShadow cx={10} cy={4} rx={125} ry={22} opacity={0.65} />
      <ExtrudedDepthShell x={-110} y={-280} w={220} h={280} depthX={18} depthY={-14} sideColor="#1E293B" topColor="#64748B" />
      <ShadowEdgeRect x={-110} y={-280} width={220} height={280} rx={16} fill={`url(#${mat.metal})`} baseWidth={4.5} />
      <rect x={-106} y={-276} width={212} height={272} rx={14} fill={`url(#${mat.metalStreaks})`} pointerEvents="none" />
      <ShadowEdgeRect x={-90} y={-255} width={180} height={112} rx={10} fill="#0F172A" baseWidth={3.6} />
      <rect x={-80} y={-245} width={160} height={92} rx={6} fill={blinkOn ? "#991B1B" : "#450A0A"} />
      <GlassSheenStrip x={-80} y={-245} w={160} h={92} opacity={0.14} />
      <text
        x={0}
        y={-205}
        textAnchor="middle"
        fontFamily="ArchivoBlack, Impact, sans-serif"
        fontSize={18}
        fontWeight={900}
        fill="#FFFFFF"
      >
        OUT OF CASH
      </text>
      <text x={0} y={-174} textAnchor="middle" fontFamily="monospace" fontSize={14} fontWeight={700} fill="#FCA5A5">
        NETWORK DOWN
      </text>
      {/* Keypad & Jammed Card Reader */}
      <ShadowEdgeRect x={-76} y={-122} width={96} height={64} rx={6} fill="#475569" baseWidth={3} />
      <ShadowEdgeRect x={34} y={-116} width={44} height={50} rx={6} fill="#1E293B" baseWidth={3} />
      <circle cx={56} cy={-96} r={7} fill="#EF4444" />
      <ShadowEdgeRect x={-70} y={-40} width={140} height={20} rx={4} fill="#0F172A" baseWidth={3} />
      {/* Crumpled Declined Slips on Floor */}
      <polygon points="-135,-4 -105,-8 -95,4 -125,9" fill="#E2E8F0" stroke={WARM_INK} strokeWidth={2} />
      <polygon points="88,-6 118,-2 112,10 82,6" fill="#CBD5E1" stroke={WARM_INK} strokeWidth={2} />
    </g>
  );
};

/** Overloaded Brushed-Steel Data-Center Server Rack Flashing Crimson 503 Overload */
export const ServerRackProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
  alertMode?: boolean;
}> = ({ x, y, scale = 1, frame, alertMode = true }) => {
  const uid = useId().replace(/:/g, "");
  const mat = cinemaMaterialIds(uid);
  return (
  <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
    <CinemaMaterialDefs uid={uid} metalLight="#334155" metalDark="#0F172A" />
    <SoftContactShadow cx={8} cy={6} rx={120} ry={22} opacity={0.62} />
    <ExtrudedDepthShell x={-105} y={-320} w={210} h={320} depthX={16} depthY={-12} sideColor="#0F172A" topColor="#334155" />
    <ShadowEdgeRect x={-105} y={-320} width={210} height={320} rx={14} fill={`url(#${mat.metal})`} baseWidth={4.5} />
    <rect x={-101} y={-316} width={202} height={312} rx={12} fill={`url(#${mat.metalStreaks})`} pointerEvents="none" />
    {[0, 1, 2, 3, 4].map((slot) => {
      const sy = -292 + slot * 58;
      const ledFlash = ((frame + slot * 5) % 12) < 6;
      return (
        <g key={`blade-${slot}`}>
          <ShadowEdgeRect x={-85} y={sy} width={170} height={42} rx={6} fill="#0F172A" baseWidth={2.8} />
          <line x1={-70} y1={sy + 21} x2={15} y2={sy + 21} stroke="#334155" strokeWidth={6} strokeLinecap="round" />
          <circle cx={42} cy={sy + 21} r={6} fill={alertMode ? (ledFlash ? "#EF4444" : "#7F1D1D") : "#34D399"} />
          <circle cx={64} cy={sy + 21} r={6} fill={alertMode ? "#F59E0B" : "#38BDF8"} />
        </g>
      );
    })}
    <GlassSheenStrip x={-105} y={-320} w={210} h={320} opacity={0.11} />
  </g>
  );
};

/** 2.5D Tilted Smartphone Displaying Frozen Buffering Social Video Feed */
export const FrozenFeedPhoneProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
}> = ({ x, y, scale = 1, frame }) => {
  const spinDeg = (frame * 12) % 360;
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(-4) scale(${scale.toFixed(3)})`}>
      <SoftContactShadow cx={10} cy={228} rx={145} ry={24} opacity={0.5} />
      <ExtrudedDepthShell x={-130} y={-215} w={260} h={430} depthX={16} depthY={-12} sideColor="#0F172A" topColor="#475569" />
      <ShadowEdgeRect x={-130} y={-215} width={260} height={430} rx={26} fill="#1E293B" baseWidth={4.6} />
      <rect x={-110} y={-188} width={220} height={376} rx={14} fill="#0F172A" />
      {/* Frozen Video Frame + Cracked Red Wifi Banner */}
      <rect x={-96} y={-140} width={192} height={210} rx={10} fill="#1E293B" />
      <g transform={`translate(0, -36) rotate(${spinDeg})`}>
        <circle cx={0} cy={0} r={38} fill="none" stroke="#38BDF8" strokeWidth={8} strokeDasharray="145 75" strokeLinecap="round" />
      </g>
      <rect x={-96} y={88} width={192} height={58} rx={10} fill="#7F1D1D" stroke="#EF4444" strokeWidth={2.5} />
      <text x={0} y={124} textAnchor="middle" fontFamily="ArchivoBlack, Impact, sans-serif" fontSize={20} fontWeight={900} fill="#FFFFFF">
        FEED FROZEN
      </text>
      <GlassSheenStrip x={-110} y={-188} w={220} h={376} opacity={0.14} />
    </g>
  );
};

/** 2.5D Grocery Store Checkout Counter with Conveyer Items + Declined Terminal */
export const GroceryCheckoutProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
}> = ({ x, y, scale = 1, frame }) => {
  const spinDeg = (frame * 15) % 360;
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <SoftContactShadow cx={0} cy={14} rx={260} ry={26} opacity={0.62} />
      {/* 2.5D Checkout Counter Cabinet & Conveyor Belt */}
      <ExtrudedDepthShell x={-230} y={-140} w={460} h={140} depthX={20} depthY={-16} sideColor="#1E293B" topColor="#64748B" />
      <ShadowEdgeRect x={-230} y={-140} width={460} height={140} rx={10} fill="#334155" baseWidth={4.4} />
      <rect x={-215} y={-142} width={310} height={24} rx={4} fill="#0F172A" stroke={WARM_INK} strokeWidth={3} />
      {/* Groceries: Milk Carton, French Bread & Box */}
      <ShadowEdgeRect x={-185} y={-222} width={52} height={78} rx={4} fill="#E0F2FE" baseWidth={3} />
      <ShadowEdgePath d="M -185 -222 L -159 -244 L -133 -222 Z" fill="#38BDF8" baseWidth={2.8} />
      <ShadowEdgeEllipse cx={-82} cy={-166} rx={44} ry={20} fill="#F59E0B" baseWidth={3} />
      <ShadowEdgeRect x={-22} y={-208} width={68} height={64} rx={6} fill="#10B981" baseWidth={3} />
      {/* Extruded Card Reader Flashing DECLINED */}
      <g transform="translate(135, -240)">
        <ExtrudedDepthShell x={-72} y={-95} w={144} h={195} depthX={12} depthY={-10} sideColor="#0F172A" topColor="#475569" />
        <ShadowEdgeRect x={-72} y={-95} width={144} height={195} rx={16} fill="#334155" baseWidth={3.8} />
        <rect x={-56} y={-76} width={112} height={76} rx={8} fill="#7F1D1D" stroke={WARM_INK} strokeWidth={2.5} />
        <text x={0} y={-40} textAnchor="middle" fontFamily="ArchivoBlack, Impact, sans-serif" fontSize={18} fontWeight={900} fill="#FFFFFF">
          DECLINED
        </text>
        <text x={0} y={-16} textAnchor="middle" fontFamily="monospace" fontSize={12} fontWeight={700} fill="#FECACA">
          NO AUTH
        </text>
        <g transform={`translate(0, 44) rotate(${spinDeg})`}>
          <circle cx={0} cy={0} r={22} fill="none" stroke="#94A3B8" strokeWidth={5} strokeDasharray="85 45" strokeLinecap="round" />
        </g>
        <GlassSheenStrip x={-56} y={-76} w={112} h={76} opacity={0.18} />
      </g>
    </g>
  );
};

/** 2.5D Rideshare App Phone Showing 0 Drivers on City Map */
export const RideshareDeadMapProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
}> = ({ x, y, scale = 1, frame }) => {
  const pulse = 1 + Math.sin(frame * 0.25) * 0.08;
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(3) scale(${scale.toFixed(3)})`}>
      <SoftContactShadow cx={8} cy={225} rx={145} ry={24} opacity={0.52} />
      <ExtrudedDepthShell x={-135} y={-215} w={270} h={430} depthX={16} depthY={-12} sideColor="#0F172A" topColor="#475569" />
      <ShadowEdgeRect x={-135} y={-215} width={270} height={430} rx={26} fill="#1E293B" baseWidth={4.6} />
      <rect x={-115} y={-188} width={230} height={376} rx={14} fill="#0F172A" />
      {/* Grey City Street Grid */}
      <g stroke="#334155" strokeWidth={6}>
        <line x1={-110} y1={-90} x2={110} y2={-40} />
        <line x1={-110} y1={15} x2={110} y2={75} />
        <line x1={-45} y1={-180} x2={-15} y2={180} />
        <line x1={48} y1={-180} x2={22} y2={180} />
      </g>
      <circle cx={0} cy={-24} r={54 * pulse} fill="rgba(239, 68, 68, 0.22)" stroke="#EF4444" strokeWidth={4} />
      <rect x={-96} y={92} width={192} height={60} rx={10} fill="#7F1D1D" stroke="#EF4444" strokeWidth={2.5} />
      <text x={0} y={120} textAnchor="middle" fontFamily="ArchivoBlack, Impact, sans-serif" fontSize={18} fontWeight={900} fill="#FFFFFF">
        0 RIDES NEARBY
      </text>
      <text x={0} y={142} textAnchor="middle" fontFamily="monospace" fontSize={12} fontWeight={700} fill="#FECACA">
        DISPATCH OFFLINE
      </text>
      <GlassSheenStrip x={-115} y={-188} w={230} h={376} opacity={0.14} />
    </g>
  );
};

/** 2.5D Pharmacy Barcode Scanner + Pill Bottle Locked Counter */
export const PharmacyScannerProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
}> = ({ x, y, scale = 1, frame }) => {
  const laserOpacity = 0.55 + Math.sin(frame * 0.45) * 0.35;
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <SoftContactShadow cx={0} cy={12} rx={245} ry={24} opacity={0.58} />
      <ExtrudedDepthShell x={-210} y={-120} w={420} h={120} depthX={18} depthY={-14} sideColor="#0F172A" topColor="#64748B" />
      <ShadowEdgeRect x={-210} y={-120} width={420} height={120} rx={10} fill="#334155" baseWidth={4.2} />
      {/* Prescription Pill Bottle */}
      <g transform="translate(-82, -168)">
        <ShadowEdgeRect x={-32} y={-48} width={64} height={96} rx={8} fill="#F97316" baseWidth={3.4} />
        <ShadowEdgeRect x={-36} y={-68} width={72} height={22} rx={4} fill="#F8FAFC" baseWidth={3} />
        <rect x={-24} y={-24} width={48} height={48} rx={3} fill="#FFFFFF" />
        <line x1={-16} y1={-8} x2={16} y2={-8} stroke="#334155" strokeWidth={4} />
        <line x1={-16} y1={8} x2={12} y2={8} stroke="#EF4444" strokeWidth={4} />
      </g>
      {/* Red Barcode Laser Beam + Locked Monitor */}
      <line x1={-46} y1={-168} x2={26} y2={-196} stroke="#EF4444" strokeWidth={5} opacity={laserOpacity} strokeLinecap="round" />
      <g transform="translate(115, -245)">
        <ExtrudedDepthShell x={-96} y={-76} w={192} h={132} depthX={12} depthY={-10} sideColor="#0F172A" topColor="#475569" />
        <ShadowEdgeRect x={-96} y={-76} width={192} height={132} rx={14} fill="#1E293B" baseWidth={4} />
        <rect x={-80} y={-60} width={160} height={100} rx={8} fill="#7F1D1D" />
        <text x={0} y={-12} textAnchor="middle" fontFamily="ArchivoBlack, Impact, sans-serif" fontSize={22} fontWeight={900} fill="#FFFFFF">
          DB LOCKED
        </text>
        <text x={0} y={18} textAnchor="middle" fontFamily="monospace" fontSize={13} fontWeight={700} fill="#FECACA">
          SCAN ERROR
        </text>
        <GlassSheenStrip x={-80} y={-60} w={160} h={100} opacity={0.16} />
      </g>
    </g>
  );
};

/** Popping Rover Comic "HIT LIKE!" Thumbs-Up Pill Synced to Spoken "Hit like" */
export const HitLikeBadgeProp: React.FC<{
  x: number;
  y: number;
  frame: number;
  triggerFrame: number;
}> = ({ x, y, frame, triggerFrame }) => {
  if (frame < triggerFrame) return null;
  const pop = popOvershoot(frame, triggerFrame, 12);
  const pulse = 1 + Math.sin((frame - triggerFrame) * 0.25) * 0.035;
  return (
    <g transform={`translate(${x}, ${y}) scale(${(pop * pulse).toFixed(4)})`}>
      <circle cx={0} cy={0} r={126} fill="rgba(82, 229, 168, 0.26)" />
      <ShadowEdgeRect x={-118} y={-76} width={236} height={152} rx={36} fill="#10B981" baseWidth={5} />
      <rect x={-106} y={-64} width={212} height={128} rx={28} fill="#059669" />
      <g transform="translate(-44, 6)">
        <ShadowEdgeRect x={-32} y={-14} width={18} height={42} rx={5} fill="#FEF08A" baseWidth={3.2} />
        <ShadowEdgePath
          d="M -12 -14 L -2 -44 Q 6 -52 14 -42 L 10 -18 L 32 -18 Q 40 -14 38 -4 L 34 18 Q 30 28 18 28 L -12 28 Z"
          fill="#FFFFFF"
          baseWidth={3.6}
        />
      </g>
      <text x={46} y={-6} textAnchor="middle" fontFamily="ArchivoBlack, Anton, Impact, sans-serif" fontSize={36} fontWeight={900} fill="#FFFFFF" stroke={WARM_INK} strokeWidth={5} paintOrder="stroke">
        HIT
      </text>
      <text x={46} y={38} textAnchor="middle" fontFamily="ArchivoBlack, Anton, Impact, sans-serif" fontSize={36} fontWeight={900} fill="#FEF08A" stroke={WARM_INK} strokeWidth={5} paintOrder="stroke">
        LIKE!
      </text>
      {[
        [-112, -72],
        [112, -72],
        [-112, 72],
        [112, 72],
      ].map(([sx, sy], idx) => (
        <polygon key={`lksp-${idx}`} points={`${sx},${sy - 14} ${sx + 4},${sy - 4} ${sx + 14},${sy} ${sx + 4},${sy + 4} ${sx},${sy + 14} ${sx - 4},${sy + 4} ${sx - 14},${sy} ${sx - 4},${sy - 4}`} fill="#FEF08A" stroke={WARM_INK} strokeWidth={2} />
      ))}
    </g>
  );
};
