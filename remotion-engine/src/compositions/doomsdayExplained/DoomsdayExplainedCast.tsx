import React, { useId } from "react";
import {
  GodLokiMovieRig,
  WorldHeartOrbProp,
} from "../../explainer25d/puppets/DoomsdayRigs";
import {
  NOIR_INK_CONTOUR,
  NoirActionSmearArc,
  NoirAmbientShadow,
  computeFollowThroughLag,
  computeImpactShake,
} from "../../explainer25d/puppets/noirMotionV2";
import {
  NoirArticulatedArmIK,
  NoirLayeredHairPack,
} from "../../explainer25d/puppets/NoirAnatomyKit";
import {
  NoirImpactFlash,
  NoirVisemeMouth,
  computeDynamicLightVector,
  computeSteppedFrame,
  lookupPrebakedViseme,
  type ComputedLightVector,
  type NoirMouthMood,
  type VisemeId,
  type VisemeSpan,
} from "../../explainer25d/puppets/noirShotKit";
import { clamp, isBlinking } from "../../explainer25d/puppets/puppetCraft";

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

function defaultLight(
  tone: "amber" | "cyan" | "emerald" | "electricBlue" | "crimson",
  side: "left" | "right" = "right",
): ComputedLightVector {
  return computeDynamicLightVector(
    { x: side === "left" ? 260 : 1660, y: 260, tone, intensity: 1 },
    960,
    540,
  );
}

function getViseme(
  frame: number,
  spans: readonly VisemeSpan[] | undefined,
  active?: boolean,
): VisemeId {
  if (!active || !spans) return "X";
  return lookupPrebakedViseme(spans, frame);
}

/** Smooth continuous breathing + subtle head micro-life helper */
function computeMicroLife(frame: number, seed = 0) {
  const actF = computeSteppedFrame(frame, 2);
  const breathY = Math.sin(frame * 0.065 + seed) * 2.8;
  const breathScale = 1 + Math.sin(frame * 0.065 + seed) * 0.008;
  const headBobY = Math.sin(frame * 0.065 + seed - 0.5) * 1.8;
  const headTilt = Math.sin(frame * 0.042 + seed * 1.7) * 1.1;
  return { actF, breathY, breathScale, headBobY, headTilt };
}

/* ============================================================================
 * 1. DOCTOR DOOM — GRAPHIC-NOVEL BENCHMARK RIG
 *    (Masked, Cracking, Scarred Unmasked Tony, Hooded Shadow, God Emperor)
 *    - ZERO T-Rex stub arms on chest; broad armored shoulders drop off-frame!
 *    - Contoured multi-layer burn/scar tissue (ZERO cartoon + + + stitches!)
 *    - 4-layer chiaroscuro shading + layered metallic pauldrons + draped cloak
 * ============================================================================ */

export interface DoctorDoomCastProps {
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  mode?: "masked" | "cracking" | "scarred" | "hooded_shadow" | "god_emperor";
  pose?: "menace" | "rip_heart" | "blade_strike" | "blast" | "enthroned" | "unmasked_whisper";
  bladeDir?: "left" | "right";
  light?: ComputedLightVector;
  gazeX?: number;
  gazeY?: number;
  eyeFlare?: number;
  speaking?: boolean;
  visemeSpans?: readonly VisemeSpan[];
  triggerFrame?: number;
  flipX?: boolean;
  mood?: NoirMouthMood;
}

export const DoctorDoomCast: React.FC<DoctorDoomCastProps> = ({
  frame,
  x = 960,
  y = 610,
  scale = 1,
  mode = "masked",
  pose = "menace",
  bladeDir = "right",
  light,
  gazeX = 0,
  gazeY = 0,
  eyeFlare = 1.0,
  speaking = false,
  visemeSpans,
  triggerFrame = 0,
  flipX = false,
  mood = "stern",
}) => {
  const uid = sanitizeId(useId());
  const ml = computeMicroLife(frame, 0.3);
  const lv = light ?? defaultLight(mode === "scarred" ? "amber" : mode === "god_emperor" ? "emerald" : "emerald", "right");
  const isGod = mode === "god_emperor";
  const isScarred = mode === "scarred" || pose === "unmasked_whisper";
  const capeLag = (computeFollowThroughLag(frame, 30, triggerFrame, 3, "capeSettle") - 0.5) * 6;
  const eyePulse = (0.82 + 0.18 * Math.sin(frame * 0.14)) * eyeFlare;
  const viseme = getViseme(frame, visemeSpans, speaking);
  const blinking = isScarred && pose !== "unmasked_whisper" && isBlinking(ml.actF, 13);

  const hoodLit = isGod ? "#F2EFE8" : "#1D5E2C";
  const hoodMid = isGod ? "#D9D3C7" : "#113E1D";
  const hoodDark = isGod ? "#8F887A" : "#071E0D";
  const tunicLit = isGod ? "#ECE8DF" : "#1F6630";
  const tunicMid = isGod ? "#CFC8B8" : "#12421E";
  const tunicDark = isGod ? "#7D7668" : "#071E0E";
  const claspLit = isGod ? "#F4CF72" : "#DCE4EA";
  const claspMid = isGod ? "#C29638" : "#9AA6B0";
  const claspDark = isGod ? "#6E5118" : "#444F58";
  const rim = isGod ? "#E9D18B" : lv.accentHex;
  const gx = clamp(gazeX, -5, 5);
  const gy = clamp(gazeY, -4, 4);

  return (
    <g
      transform={`translate(${x.toFixed(1)} ${(y + ml.breathY * 0.6).toFixed(1)}) scale(${(flipX ? -scale : scale).toFixed(3)} ${scale.toFixed(3)})`}
    >
      <defs>
        <linearGradient id={`dm-skin-${uid}`} x1="0%" y1="10%" x2="100%" y2="88%">
          <stop offset="0%" stopColor="#EC9C5E" />
          <stop offset="38%" stopColor="#B8643A" />
          <stop offset="68%" stopColor="#5E2918" />
          <stop offset="100%" stopColor="#140906" />
        </linearGradient>
        <linearGradient id={`dm-mask-${uid}`} x1="0%" y1="0%" x2="100%" y2="90%">
          <stop offset="0%" stopColor="#94A0AA" />
          <stop offset="28%" stopColor="#5B6670" />
          <stop offset="56%" stopColor="#2A3138" />
          <stop offset="100%" stopColor="#0E1216" />
        </linearGradient>
        <linearGradient id={`dm-pauld-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={isGod ? "#F5D782" : "#B8C4CE"} />
          <stop offset="48%" stopColor={isGod ? "#B68C32" : "#5F6C77"} />
          <stop offset="100%" stopColor={isGod ? "#594112" : "#1C2228"} />
        </linearGradient>
        <linearGradient id={`dm-cloak-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={hoodLit} />
          <stop offset="42%" stopColor={hoodMid} />
          <stop offset="100%" stopColor={hoodDark} />
        </linearGradient>
        <radialGradient id={`dm-eye-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#4ADE80" stopOpacity={clamp(0.85 * eyePulse, 0, 1)} />
          <stop offset="45%" stopColor="#10B981" stopOpacity={clamp(0.32 * eyePulse, 0, 1)} />
          <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`dm-burn-${uid}`} cx="40%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#6E1E19" stopOpacity={0.78} />
          <stop offset="65%" stopColor="#3B100E" stopOpacity={0.48} />
          <stop offset="100%" stopColor="#260A09" stopOpacity={0} />
        </radialGradient>
        <clipPath id={`dm-face-${uid}`}>
          <path d="M -98 -138 C -106 -228 106 -228 98 -138 L 94 -24 Q 84 68 42 96 L 0 112 L -42 96 Q -84 68 -94 -24 Z" />
        </clipPath>
        <pattern id={`dm-quilt-${uid}`} width="28" height="28" patternUnits="userSpaceOnUse">
          <rect width="28" height="28" fill={tunicMid} />
          <path d="M 0 0 L 28 0 M 0 0 L 0 28" stroke={tunicDark} strokeWidth="3.5" opacity="0.65" />
          <path d="M 2 2 L 26 2" stroke={tunicLit} strokeWidth="1.5" opacity="0.35" />
        </pattern>
      </defs>

      {/* Massive sweeping cape behind broad armored shoulders (with 3f lag) */}
      <g transform={`rotate(${(capeLag * 0.25).toFixed(2)} 0 40)`}>
        <path
          d={isGod
            ? "M -420 520 Q -360 110 -178 26 L 178 26 Q 360 110 420 520 Z"
            : "M -380 520 Q -330 118 -166 32 L 166 32 Q 330 118 380 520 Z"}
          fill={hoodDark}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={6}
        />
        {/* Sculpted heavy fabric folds (left lit, center shadow, right deep) */}
        <path d="M -365 516 Q -318 134 -158 40 L -112 516 Z" fill={hoodLit} opacity={0.94} />
        <path d="M -230 516 Q -208 210 -128 60 L -74 516 Z" fill={hoodMid} opacity={0.86} />
        <path d="M -185 110 L -246 510 M -120 130 L -150 510 M 140 120 L 185 510 M 210 140 L 290 510" fill="none" stroke={NOIR_INK_CONTOUR} strokeWidth={5} opacity={0.55} />
        {/* Sharp directional rim highlight on outer cape edge */}
        <path d="M -358 502 Q -314 130 -160 36" fill="none" stroke={rim} strokeWidth={6} strokeLinecap="round" opacity={0.78} />
        <path d="M 164 38 Q 318 132 362 504" fill="none" stroke={isGod ? "#FDE68A" : rim} strokeWidth={4} strokeLinecap="round" opacity={0.42} />
      </g>

      {/* Broad armored chest/torso dropping smoothly off the bottom of frame (NO folded stub arms!) */}
      <g transform={`translate(0 ${ml.breathY.toFixed(1)}) scale(${ml.breathScale.toFixed(4)})`}>
        <path
          d="M -310 520 Q -286 150 -146 42 L 146 42 Q 286 150 310 520 Z"
          fill={`url(#dm-quilt-${uid})`}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        {/* Core chiaroscuro right-side torso shadow plane */}
        <path
          d="M 8 42 L 146 42 Q 286 150 310 520 L -24 520 Z"
          fill="#070A0C"
          opacity={isGod ? 0.34 : 0.62}
        />
        {/* Armored chestplate V-panel + vertical rib seams */}
        <path d="M -112 96 L 0 218 L 112 96 L 146 390 L 0 430 L -146 390 Z" fill={tunicMid} stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} opacity={0.72} />
        <path d="M -92 128 L -62 390 M 92 128 L 62 390" stroke={isGod ? "#C29638" : "#0A2A14"} strokeWidth={5} opacity={0.72} />
        {/* Heavy gold/emerald belt peeking low on torso */}
        <rect x={-166} y={372} width={332} height={46} rx={8} fill="#14181D" stroke={NOIR_INK_CONTOUR} strokeWidth={5} />
        <rect x={-48} y={364} width={96} height={62} rx={8} fill={claspMid} stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />

        {/* Broad Layered Metallic Pauldrons extending down into upper arms off-frame */}
        {[-1, 1].map((side) => (
          <g key={side} transform={`scale(${side} 1)`}>
            {/* Upper arm sleeve descending boldly down off-frame */}
            <path d="M 164 114 Q 252 142 308 320 L 336 520 L 204 520 L 182 280 Z" fill={tunicMid} stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} />
            <path d="M 224 148 Q 272 220 302 518" fill="none" stroke={side < 0 ? rim : tunicDark} strokeWidth={6} opacity={side < 0 ? 0.65 : 0.7} />
            {/* Heavy beveled steel/gold layered pauldron */}
            <path d="M 110 56 Q 214 26 286 116 L 266 198 Q 186 168 106 132 Z" fill={`url(#dm-pauld-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} strokeLinejoin="round" />
            <path d="M 134 118 Q 212 96 266 162 L 248 214 Q 184 188 124 162 Z" fill={`url(#dm-pauld-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} strokeLinejoin="round" opacity={0.94} />
            {/* Pauldron ridge bevel + metallic rivets */}
            <path d="M 138 68 Q 204 48 264 118" fill="none" stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" opacity={0.45} />
            {[146, 186, 226].map((rx, idx) => (
              <circle key={rx} cx={rx} cy={90 + idx * 18} r={5} fill="#0F1419" stroke={claspLit} strokeWidth={1.6} />
            ))}
          </g>
        ))}

        {/* Deep armored collar & silver chainmail neck armor */}
        <path d="M -134 12 Q 0 68 134 12 L 154 112 Q 0 162 -154 112 Z" fill="#181D22" stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} />
        <path d="M -86 -8 Q 0 30 86 -8 L 96 86 Q 0 120 -96 86 Z" fill="#6F7A83" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
        {/* Tight staggered chainmail ring rows */}
        <g stroke={NOIR_INK_CONTOUR} strokeWidth={2.2} fill="none" opacity={0.55}>
          {[-64, -42, -20, 2, 24, 46, 68].map((cx) => (
            <path key={cx} d={`M ${cx - 8} 18 Q ${cx} 28 ${cx + 8} 18 M ${cx - 8} 38 Q ${cx} 48 ${cx + 8} 38 M ${cx - 8} 58 Q ${cx} 68 ${cx + 8} 58 M ${cx - 8} 76 Q ${cx} 86 ${cx + 8} 76`} />
          ))}
        </g>
        <path d="M -86 10 Q -36 30 -6 24" fill="none" stroke="#DCE4EA" strokeWidth={3.5} opacity={0.55} />

        {/* Ambient occlusion cast under hood & chin */}
        <NoirAmbientShadow cx={0} cy={84} rx={124} ry={24} blurStdDev={11} opacity={0.72} />

        {/* Ornate Cape Clasps / Medallions + Draped Heavy Metallic Chain */}
        <path d="M -132 106 Q 0 184 132 106" fill="none" stroke={NOIR_INK_CONTOUR} strokeWidth={18} strokeLinecap="round" />
        <path d="M -132 106 Q 0 184 132 106" fill="none" stroke={claspMid} strokeWidth={11} strokeLinecap="round" />
        <path d="M -132 106 Q 0 184 132 106" fill="none" stroke={claspLit} strokeWidth={4} strokeDasharray="12 10" strokeLinecap="round" />
        {[-134, 134].map((bx) => (
          <g key={bx} transform={`translate(${bx} 102)`}>
            <circle r={32} fill={claspDark} stroke={NOIR_INK_CONTOUR} strokeWidth={5} />
            <circle r={24} fill={claspMid} stroke={NOIR_INK_CONTOUR} strokeWidth={3} />
            <circle r={13} fill={isGod ? "#10B981" : "#3A444D"} stroke={claspLit} strokeWidth={2.5} />
            <path d="M -16 -12 Q -6 -22 8 -18" fill="none" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.58} />
          </g>
        ))}

        {/* Action prop overlays ONLY when pose specifically needs energy/heart/blade (clean sweeping forearm entering from off-frame!) */}
        {pose === "rip_heart" && (
          <g transform="translate(0 180)">
            <WorldHeartOrbProp frame={frame} x={0} y={0} scale={1.15} />
          </g>
        )}
        {pose === "blade_strike" && (
          bladeDir === "left" ? (
            <g transform="translate(-148 118) rotate(168)">
              <polygon points="0,-19 360,-6 410,0 360,6 0,19" fill="#2EE59D" stroke="#FFFFFF" strokeWidth={2.5} opacity={0.94} />
              <polygon points="0,-8 340,-2 385,0 340,2 0,8" fill="#E8FFF5" />
              <NoirActionSmearArc frame={frame} triggerFrame={triggerFrame + 2} startX={-40} startY={-110} endX={320} endY={20} color="#2EE59D" strokeWidth={26} />
            </g>
          ) : (
            <g transform="translate(220 96) rotate(-26)">
              <polygon points="0,-18 280,-5 320,0 280,5 0,18" fill="#2EE59D" stroke="#FFFFFF" strokeWidth={2.5} opacity={0.9} />
              <polygon points="0,-8 260,-2 290,0 260,2 0,8" fill="#E8FFF5" />
              <NoirActionSmearArc frame={frame} triggerFrame={triggerFrame + 2} startX={-40} startY={-110} endX={270} endY={20} color="#2EE59D" strokeWidth={26} />
            </g>
          )
        )}
        {pose === "blast" && (
          <g transform="translate(224 148)">
            <circle r={68} fill={`url(#dm-eye-${uid})`} />
            <circle r={18} fill="#D1FAE5" stroke="#2EE59D" strokeWidth={4} />
          </g>
        )}

        {/* Head + Sculpted Pointed Hood */}
        <g transform={`translate(0 ${(-92 + ml.headBobY).toFixed(1)}) rotate(${ml.headTilt.toFixed(2)})`}>
          {/* Deep shadowed outer pointed hood */}
          <path
            d="M -164 114 C -202 -46 -166 -248 -6 -292 C 154 -248 202 -46 164 114 C 128 148 88 156 0 156 C -88 156 -128 148 -164 114 Z"
            fill={`url(#dm-cloak-${uid})`}
            stroke={NOIR_INK_CONTOUR}
            strokeWidth={6}
          />
          {/* Deep dark inner cowl cavity framing the face */}
          <path
            d="M -118 96 C -144 -58 -114 -216 0 -248 C 114 -216 144 -58 118 96 Z"
            fill="#070A09"
            stroke={NOIR_INK_CONTOUR}
            strokeWidth={4}
          />
          {/* Hood brow fold + directional inner rim light */}
          <path d="M -146 92 C -174 -48 -142 -218 -14 -270" fill="none" stroke={isGod ? "#FDE68A" : "#EC9C5E"} strokeWidth={6} strokeLinecap="round" opacity={isScarred ? 0.62 : 0.36} />
          <path d="M 18 -270 C 138 -220 176 -52 146 92" fill="none" stroke={rim} strokeWidth={5} strokeLinecap="round" opacity={0.55} />

          {mode === "hooded_shadow" ? (
            <g>
              <path d="M -94 40 Q -62 -16 -38 -140 M 94 40 Q 62 -16 38 -140" fill="none" stroke="#1E2822" strokeWidth={5} opacity={0.45} />
              {[-44, 44].map((ex) => (
                <g key={ex}>
                  <circle cx={ex} cy={-38} r={42} fill={`url(#dm-eye-${uid})`} />
                  <path d={`M ${ex - 24} -38 Q ${ex} -48 ${ex + 24} -38 Q ${ex} -27 ${ex - 24} -38 Z`} fill="#05170B" stroke="#2EE59D" strokeWidth={1.6} />
                  <circle cx={ex} cy={-38} r={6.5} fill="#4ADE80" />
                  <circle cx={ex - 2} cy={-40} r={2.4} fill="#FFFFFF" />
                </g>
              ))}
            </g>
          ) : isScarred ? (
            /* === UNMASKED SCARRED STARK-DOOM FACE (ZERO cartoon stitches, ZERO flat oval!) === */
            <g>
              {/* Sculpted jawline & angular cheekbones */}
              <path
                d="M -98 -138 C -106 -228 106 -228 98 -138 L 94 -24 Q 84 68 42 96 L 0 112 L -42 96 Q -84 68 -94 -24 Z"
                fill={`url(#dm-skin-${uid})`}
                stroke={NOIR_INK_CONTOUR}
                strokeWidth={5.2}
                strokeLinejoin="round"
              />
              <g clipPath={`url(#dm-face-${uid})`}>
                {/* Warm amber side-key carving temple, cheekbone ridge, and jaw plane */}
                <path d="M -104 -170 Q -54 -172 -28 -88 Q -74 -52 -36 16 Q -78 36 -38 112 L -116 112 Z" fill="#F2A466" opacity={0.68} />
                <path d="M -92 -118 Q -80 -38 -62 28 Q -44 74 -22 104" fill="none" stroke="#FCD3A1" strokeWidth={5.5} strokeLinecap="round" opacity={0.42} />
                {/* Hard chiaroscuro half-face shadow carving right socket, cheek hollow & jaw */}
                <path d="M -6 -218 Q 22 -136 4 -66 Q 30 -24 14 14 Q 36 56 8 118 L 118 118 L 118 -218 Z" fill="#120805" opacity={0.78} />

                {/* Contoured multi-layer burn / scar tissue across left brow, cheekbone & jaw (NO cartoon lightning bolt / NO + + + stitches!) */}
                <ellipse cx={-48} cy={-48} rx={48} ry={88} fill={`url(#dm-burn-${uid})`} />
                <path
                  d="M -42 -152 Q -36 -116 -46 -84 Q -32 -44 -48 -6 Q -28 24 -36 68 Q -22 92 -28 112"
                  fill="none"
                  stroke="#3E0F0D"
                  strokeWidth={22}
                  strokeLinecap="round"
                  opacity={0.55}
                />
                <path
                  d="M -44 -148 Q -38 -116 -48 -84 Q -34 -44 -44 -8 Q -30 24 -34 66"
                  fill="none"
                  stroke="#7E251F"
                  strokeWidth={8.5}
                  strokeLinecap="round"
                  opacity={0.74}
                />
                {/* Subtle raised scar ridge catchlight */}
                <path
                  d="M -47 -136 Q -42 -108 -51 -84 Q -39 -52 -47 -18"
                  fill="none"
                  stroke="#D98A68"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  opacity={0.55}
                />
                {/* Secondary branching burn creases across left cheek */}
                <path d="M -66 -12 Q -52 6 -42 26 M -72 18 Q -58 28 -44 40 M -34 -102 Q -18 -96 -8 -84" fill="none" stroke="#4D1512" strokeWidth={3.2} strokeLinecap="round" opacity={0.62} />

                {/* Layered dark swept RDJ hair tucked naturally under hood brim — covers upper forehead cleanly! */}
                <path
                  d="M -118 -78 C -126 -248 126 -248 118 -78 C 96 -122 72 -146 48 -140 Q 18 -164 -6 -136 Q -34 -166 -72 -140 C -92 -128 -104 -110 -118 -78 Z"
                  fill="#140E0C"
                  stroke={NOIR_INK_CONTOUR}
                  strokeWidth={4}
                />
                <path d="M -82 -148 Q -32 -184 18 -162 M -44 -166 Q 10 -192 64 -160 M -88 -126 Q -54 -152 -20 -138" fill="none" stroke="#5A4A42" strokeWidth={4} strokeLinecap="round" opacity={0.72} />

                {/* Brow ridge cast shadow */}
                <path d="M -94 -66 Q -46 -56 -8 -58 Q 36 -56 94 -68 L 94 -42 Q 0 -30 -94 -42 Z" fill="#0F0705" opacity={0.56} />
              </g>

              {/* Sculpted natural goatee & mustache (stern grim expression, zero smile!) */}
              <path
                d="M -42 40 Q -20 32 0 36 Q 20 32 42 40 L 38 48 Q 0 42 -38 48 Z"
                fill="#16100E"
                opacity={0.94}
              />
              <path
                d="M -32 58 Q -28 92 -14 104 L 0 109 L 14 104 Q 28 92 32 58 Q 16 70 0 72 Q -16 70 -32 58 Z"
                fill="#150F0D"
                opacity={0.92}
              />
              <path d="M -34 62 Q -26 90 -10 100" fill="none" stroke="#6E4E3E" strokeWidth={2.5} strokeLinecap="round" opacity={0.45} />
              {/* Chin stubble contour */}
              <path d="M -84 22 Q -72 72 -40 94" fill="none" stroke="#1E1412" strokeWidth={3} strokeDasharray="3 5" opacity={0.5} />

              {/* Expressive narrowed almond eyes + intense recessed #35FF6A glow */}
              {[-42, 42].map((ex) => (
                <g key={ex}>
                  <circle cx={ex} cy={-36} r={48} fill={`url(#dm-eye-${uid})`} />
                  {blinking ? (
                    <path d={`M ${ex - 24} -35 Q ${ex} -26 ${ex + 24} -35`} fill="none" stroke={NOIR_INK_CONTOUR} strokeWidth={5} strokeLinecap="round" />
                  ) : (
                    <>
                      <path
                        d={`M ${ex - 26} -36 Q ${ex} -48 ${ex + 26} -36 Q ${ex} -24 ${ex - 26} -36 Z`}
                        fill="#05130A"
                        stroke={NOIR_INK_CONTOUR}
                        strokeWidth={4}
                      />
                      <circle cx={ex + gx * 0.9} cy={-35 + gy * 0.7} r={9.2} fill="#0A5E2C" stroke="#4ADE80" strokeWidth={2.4} />
                      <circle cx={ex + gx * 0.95} cy={-35 + gy * 0.7} r={5.2} fill="#4ADE80" />
                      <circle cx={ex + gx} cy={-35 + gy * 0.7} r={2.3} fill="#031C0D" />
                      <circle cx={ex + gx - 2.6} cy={-38 + gy} r={2.2} fill="#FFFFFF" />
                    </>
                  )}
                  <path
                    d={ex < 0
                      ? "M -76 -58 Q -44 -54 -14 -45 L -18 -36 Q -48 -46 -74 -48 Z"
                      : "M 76 -58 Q 44 -54 14 -45 L 18 -36 Q 48 -46 74 -48 Z"}
                    fill="#16100E"
                  />
                </g>
              ))}

              {/* Sculpted nose bridge with shadow wing & amber catchlight */}
              <path d="M -2 -34 L -6 4 L 8 16 L -4 24" fill="none" stroke="#36160E" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
              <path d="M -6 -28 L -10 2 L -2 12" fill="none" stroke="#F8C894" strokeWidth={2.2} strokeLinecap="round" opacity={0.48} />

              {/* Integrated viseme lip-sync mouth */}
              <g transform="translate(0 54)">
                <NoirVisemeMouth viseme={viseme} mood={mood} scale={0.96} />
              </g>
            </g>
          ) : (
            /* === SCULPTED GUNMETAL / BEVELED IRON MASK === */
            <g>
              <path
                d="M -98 -150 C -106 -228 106 -228 98 -150 L 92 -14 L 54 78 L 0 98 L -54 78 L -92 -14 Z"
                fill={`url(#dm-mask-${uid})`}
                stroke={NOIR_INK_CONTOUR}
                strokeWidth={5.8}
                strokeLinejoin="round"
              />
              {/* Hard chiaroscuro right mask shadow */}
              <path d="M 2 -214 C 58 -214 100 -184 98 -150 L 92 -14 L 54 78 L 0 98 Z" fill="#0B0E12" opacity={0.62} />
              {/* Sculpted cheekbone bevel planes & brow ridge */}
              <path d="M -86 -108 L -16 -80 L 16 -80 L 86 -108 L 78 -72 L 16 -52 L -16 -52 L -78 -72 Z" fill="#1C2228" opacity={0.68} />
              <path d="M -82 -114 L -16 -86 L 16 -86 L 82 -114" fill="none" stroke="#CBD5E1" strokeWidth={3} opacity={0.6} />
              {/* Sharp steel left cheek bevel + side nose plate */}
              <polygon points="-86,-22 -42,8 -54,68 -84,2" fill="#8A96A0" opacity={0.34} />
              <polygon points="-16,-80 16,-80 12,12 -12,12" fill="#47535D" stroke={NOIR_INK_CONTOUR} strokeWidth={3} />
              <line x1={-5} y1={-76} x2={-5} y2={8} stroke="#DCE4EA" strokeWidth={2.2} opacity={0.6} />
              {/* Cheek vents & rivets */}
              <path d="M -72 -12 L -56 26 M -62 -16 L -46 22 M 72 -12 L 56 26 M 62 -16 L 46 22" stroke={NOIR_INK_CONTOUR} strokeWidth={3.8} strokeLinecap="round" />
              {[-76, 76].map((rx) => (
                <circle key={rx} cx={rx} cy={-124} r={4.5} fill="#0E1216" stroke="#9AA6B0" strokeWidth={1.6} />
              ))}
              {/* Recessed beveled mouth grille */}
              <polygon points="-46,16 46,16 38,70 -38,70" fill="#0B0E12" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
              <polygon points="-42,20 42,20 35,66 -35,66" fill="none" stroke="#6F7A83" strokeWidth={2} opacity={0.55} />
              {[-28, -14, 0, 14, 28].map((rx) => (
                <g key={rx}>
                  <line x1={rx} y1={22} x2={rx * 0.85} y2={64} stroke="#1E252B" strokeWidth={7} />
                  <line x1={rx - 1.5} y1={22} x2={rx * 0.85 - 1.5} y2={64} stroke="#8F9BA4" strokeWidth={2.8} strokeLinecap="round" />
                </g>
              ))}
              {/* Deep recessed glowing emerald eye slits */}
              {[-44, 44].map((ex, idx) => (
                <g key={ex}>
                  <circle cx={ex} cy={-54} r={44} fill={`url(#dm-eye-${uid})`} />
                  <polygon
                    points={idx === 0
                      ? `${ex - 30},-68 ${ex + 22},-56 ${ex + 18},-38 ${ex - 26},-42`
                      : `${ex - 22},-56 ${ex + 30},-68 ${ex + 26},-42 ${ex - 18},-38`}
                    fill="#030B06"
                    stroke={NOIR_INK_CONTOUR}
                    strokeWidth={3.5}
                  />
                  <ellipse cx={ex + gx * 0.4} cy={-52 + gy * 0.3} rx={10} ry={5.2} fill="#35FF6A" opacity={clamp(eyePulse, 0.45, 1)} />
                  <ellipse cx={ex - 2 + gx * 0.4} cy={-53 + gy * 0.3} rx={4.2} ry={2.2} fill="#ECFFF5" />
                </g>
              ))}
              {mode === "cracking" && (
                <g>
                  {/* Deep dark structural fracture cleft peeking through shattered iron plate */}
                  <polygon
                    points="-64,-166 -26,-116 -44,-54 2,14 28,-46 -12,-106 -52,-162"
                    fill="#070A0D"
                    stroke={NOIR_INK_CONTOUR}
                    strokeWidth={3}
                  />
                  {/* Faint burnt skin & glowing eye-glint peeking inside fracture */}
                  <polygon points="-50,-142 -26,-106 -34,-68 -18,-96" fill="#7E251F" opacity={0.72} />
                  {/* Beveled sheared steel shard edges */}
                  <path
                    d="M -66 -166 L -28 -116 L -46 -52 L 2 16 L 34 -56 L 60 -128"
                    fill="none"
                    stroke="#DCE4EA"
                    strokeWidth={3.2}
                    strokeLinejoin="round"
                    opacity={0.9}
                  />
                  {/* Pulling-apart steel shard fragment shifting slightly right/up */}
                  <g transform="translate(8 -6) rotate(4 28 -88)">
                    <polygon
                      points="-12,-128 52,-136 44,-66 -2,-78 -20,-102"
                      fill={`url(#dm-mask-${uid})`}
                      stroke={NOIR_INK_CONTOUR}
                      strokeWidth={3.6}
                    />
                    <path d="M -8 -124 L 46 -132" stroke="#E2E8F0" strokeWidth={2.5} opacity={0.78} />
                  </g>
                  {/* Branching cyan/white Odinforce stress arcs tearing out of the crack */}
                  {[
                    "M -36 -110 L -78 -144 L -62 -170 M -78 -144 L -108 -134",
                    "M -22 -72 L 18 -108 L 56 -96 M 18 -108 L 32 -148",
                    "M -12 -18 L -66 12 L -94 -8 M -12 -18 L 28 38 L 62 18",
                  ].map((arcD, idx) => (
                    <g key={arcD} opacity={0.72 + 0.28 * Math.sin(frame * 0.55 + idx * 1.9)}>
                      <path d={arcD} fill="none" stroke="#38E8FF" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={0.45} />
                      <path d={arcD} fill="none" stroke="#7DD3FC" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
                      <path d={arcD} fill="none" stroke="#FFFFFF" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                  ))}
                </g>
              )}
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
 * 1B. FALLING IRON MASK PROP
 * ============================================================================ */

export const FallingIronMaskProp: React.FC<{
  frame: number;
  x: number;
  y: number;
  scale?: number;
  rotationDeg?: number;
  glowStrength?: number;
}> = ({ frame, x, y, scale = 1, rotationDeg = 0, glowStrength = 1 }) => {
  const uid = sanitizeId(useId());
  const pulse = 0.72 + 0.28 * Math.sin(frame * 0.45);
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rotationDeg.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <defs>
        <linearGradient id={`fim-steel-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#B8C4CE" />
          <stop offset="38%" stopColor="#5B6670" />
          <stop offset="72%" stopColor="#262D34" />
          <stop offset="100%" stopColor="#0C1014" />
        </linearGradient>
        <radialGradient id={`fim-glow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#38E8FF" stopOpacity={clamp(0.75 * glowStrength, 0, 1)} />
          <stop offset="55%" stopColor="#0EA5E9" stopOpacity={clamp(0.28 * glowStrength, 0, 1)} />
          <stop offset="100%" stopColor="#0EA5E9" stopOpacity={0} />
        </radialGradient>
      </defs>
      {glowStrength > 0.05 && <circle r={126} fill={`url(#fim-glow-${uid})`} opacity={pulse * 0.7} />}
      <path
        d="M -92 -136 C -100 -212 100 -212 92 -136 L 86 -12 L 50 74 L 0 92 L -50 74 L -86 -12 Z"
        fill="#0A0E12"
        transform="translate(-10 8)"
      />
      <path
        d="M -94 -138 C -102 -214 58 -216 90 -158 L 76 -126 L 90 -106 L 86 -12 L 50 74 L 0 94 L -50 74 L -86 -12 Z"
        fill={`url(#fim-steel-${uid})`}
        stroke={NOIR_INK_CONTOUR}
        strokeWidth={5.2}
        strokeLinejoin="round"
      />
      <path d="M 4 -204 C 52 -200 72 -180 86 -156 L 76 -126 L 88 -104 L 84 -12 L 50 74 L 0 94 Z" fill="#0B0F14" opacity={0.58} />
      <path d="M -82 -102 L -16 -76 L 16 -76 L 78 -100 L 70 -66 L 16 -48 L -16 -48 L -74 -66 Z" fill="#182028" opacity={0.72} />
      <polygon points="-16,-76 16,-76 12,14 -12,14" fill="#46525C" stroke={NOIR_INK_CONTOUR} strokeWidth={2.8} />
      <line x1={-4} y1={-72} x2={-4} y2={10} stroke="#E2E8F0" strokeWidth={2.4} opacity={0.65} />
      <polygon points="-44,18 44,18 36,68 -36,68" fill="#0B0E12" stroke={NOIR_INK_CONTOUR} strokeWidth={4} />
      {[-26, -13, 0, 13, 26].map((rx) => (
        <line key={rx} x1={rx} y1={22} x2={rx * 0.85} y2={62} stroke="#8F9BA4" strokeWidth={3.2} strokeLinecap="round" />
      ))}
      <polygon points="-70,-62 -22,-50 -26,-34 -66,-38" fill="#020508" stroke="#94A3B8" strokeWidth={1.6} />
      <polygon points="22,-50 70,-62 66,-38 26,-34" fill="#020508" stroke="#94A3B8" strokeWidth={1.6} />
      <path d="M -52 -152 L -24 -102 L -36 -54 L 6 12" fill="none" stroke="#E2E8F0" strokeWidth={3} strokeLinejoin="round" opacity={0.85} />
      {glowStrength > 0.1 && (
        <path
          d="M -24 -102 L 18 -134 M -36 -54 L -84 -42 M 6 12 L 42 46"
          fill="none"
          stroke="#38E8FF"
          strokeWidth={3.2}
          strokeLinecap="round"
          opacity={pulse}
        />
      )}
    </g>
  );
};

/* ============================================================================
 * 2. EARTH-1127 METALLIC SPIDER-MAN — ATHLETIC 3/4 SCULPTED COMIC RIG
 *    (Zero bell-curve torso / zero stick arms!)
 * ============================================================================ */

export const MetallicSpiderManCast: React.FC<{
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  metallic?: boolean;
  pose?: "swing" | "block" | "web_shoot" | "stasis" | "rooftop_crouch" | "macro_lenses";
  commBlink?: boolean;
  light?: ComputedLightVector;
}> = ({ frame, x = 960, y = 590, scale = 1, metallic = true, pose = "swing", commBlink = false, light }) => {
  const uid = sanitizeId(useId());
  const ml = computeMicroLife(frame, 1.1);
  const lv = light ?? defaultLight("cyan", "right");
  const suitLit = metallic ? "#4C637E" : "#1D4ED8";
  const suitMid = metallic ? "#23344A" : "#17378C";
  const suitDark = metallic ? "#0F1724" : "#0D1E4F";
  const redArmorLit = metallic ? "#991B1B" : "#C82834";
  const redArmorDark = metallic ? "#3F0909" : "#6E131B";
  const webStroke = metallic ? "#B8C6D6" : "#0F1218";

  if (pose === "macro_lenses") {
    const sheen = Math.sin(frame * 0.08) * 140;
    return (
      <g transform={`translate(${x.toFixed(1)} ${(y + ml.breathY * 0.35).toFixed(1)}) scale(${(scale * 1.42).toFixed(3)})`}>
        <defs>
          <linearGradient id={`spm-macro-red-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={metallic ? "#7F1D1D" : "#B91C1C"} />
            <stop offset="55%" stopColor={metallic ? "#3F0909" : "#7F1D1D"} />
            <stop offset="100%" stopColor="#140406" />
          </linearGradient>
          <linearGradient id={`spm-lens-ref-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E0F7FF" />
            <stop offset="46%" stopColor={metallic ? "#7DD3FC" : "#F8FAFC"} />
            <stop offset="100%" stopColor={metallic ? "#1E3A8A" : "#CBD5E1"} />
          </linearGradient>
        </defs>
        {/* Ultra-tight mask fill with metallic web-seam grid */}
        <path d="M -290 -180 C -260 -320 260 -320 290 -180 L 250 180 Q 0 280 -250 180 Z" fill={`url(#spm-macro-red-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={7} />
        <g stroke={webStroke} strokeWidth={3.6} fill="none" opacity={0.68}>
          <path d="M 0 -290 L 0 250 M -120 -270 L 0 -10 L 120 -270 M -240 -190 L 0 -10 L 240 -190 M -280 -20 L 0 -10 L 280 -20 M -240 130 L 0 -10 L 240 130" />
          <ellipse cx={0} cy={-10} rx={98} ry={88} />
          <ellipse cx={0} cy={-10} rx={182} ry={162} />
          <ellipse cx={0} cy={-10} rx={256} ry={222} />
        </g>
        {/* Reflective angular twin lenses showing ruined skyline + moving amber specular sweep */}
        {[-1, 1].map((side) => (
          <g key={side} transform={`scale(${side} 1)`}>
            <polygon points="24,18 52,-76 238,-146 218,-18 118,28" fill="#0B1118" stroke={NOIR_INK_CONTOUR} strokeWidth={9} strokeLinejoin="round" />
            <polygon points="36,10 60,-66 222,-128 204,-24 116,18" fill={`url(#spm-lens-ref-${uid})`} />
            {/* Tiny ruined skyline reflection inside chrome lens */}
            <path d="M 48 6 L 78 -36 L 98 -18 L 122 -52 L 146 -22 L 176 -62 L 204 -24 L 116 18 Z" fill="#1E293B" opacity={0.48} />
            <path d="M 88 -12 L 152 -24" stroke="#FFAE42" strokeWidth={5} opacity={0.68} />
            <line x1={82 + sheen * 0.16} y1={-88} x2={140 + sheen * 0.16} y2={24} stroke="#FFFFFF" strokeWidth={11} opacity={0.55} />
          </g>
        ))}
        {/* Sharp rim sweep */}
        <path d="M -278 -172 C -244 -282 -104 -304 0 -304" fill="none" stroke={lv.accentHex} strokeWidth={8} strokeLinecap="round" opacity={0.8} />
      </g>
    );
  }

  if (pose === "rooftop_crouch") {
    return (
      <g transform={`translate(${x.toFixed(1)} ${(y + 60 + ml.breathY * 0.4).toFixed(1)}) scale(${scale.toFixed(3)})`}>
        {/* Concrete ledge edge silhouette */}
        <path d="M -520 190 L 520 165 L 540 280 L -520 280 Z" fill="#090D16" stroke={NOIR_INK_CONTOUR} strokeWidth={6} />
        <line x1={-520} y1={190} x2={520} y2={165} stroke={lv.accentHex} strokeWidth={4.5} opacity={0.72} />
        {/* Low coiled crouched Spider-Man silhouette */}
        <path d="M -180 178 Q -152 38 -52 24 L 68 48 Q 162 72 178 172 L 118 176 L 92 108 L 28 118 L 12 176 L -64 176 L -84 112 L -128 178 Z" fill={suitDark} stroke={NOIR_INK_CONTOUR} strokeWidth={6} strokeLinejoin="round" />
        <path d="M -126 62 Q -56 -28 58 18 L 112 94 L 18 122 L -92 98 Z" fill={redArmorLit} stroke={NOIR_INK_CONTOUR} strokeWidth={5} />
        <path d="M -124 62 Q -68 -18 32 -4" fill="none" stroke={lv.accentHex} strokeWidth={6} strokeLinecap="round" opacity={0.82} />
        {/* Hands planted sharply on ledge */}
        <ellipse cx={-38} cy={176} rx={26} ry={14} fill={redArmorLit} stroke={NOIR_INK_CONTOUR} strokeWidth={4} />
        <ellipse cx={68} cy={172} rx={26} ry={14} fill={redArmorDark} stroke={NOIR_INK_CONTOUR} strokeWidth={4} />
        {/* Turned focused head staring diagonally out over skyline */}
        <g transform={`translate(-18 -24) rotate(-8)`}>
          <path d="M -68 -56 C -76 -128 76 -128 68 -56 L 62 0 Q 48 56 0 70 Q -48 56 -62 0 Z" fill={redArmorLit} stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} />
          <path d="M 4 -116 C 48 -114 70 -84 68 -56 L 62 0 Q 48 56 0 70 Z" fill="#0B0608" opacity={0.48} />
          <polygon points="-58,-44 -8,-20 -18,6 -52,-8" fill="#E0F7FF" stroke={NOIR_INK_CONTOUR} strokeWidth={3.5} />
          <polygon points="58,-44 8,-20 18,6 52,-8" fill="#BAE6FD" stroke={NOIR_INK_CONTOUR} strokeWidth={3.5} />
        </g>
        {/* Crisp trailing taut web-line anchored toward sky */}
        <line x1={88} y1={110} x2={520} y2={-420} stroke="#CBD5E1" strokeWidth={3.8} opacity={0.55} />
      </g>
    );
  }

  return (
    <g transform={`translate(${x.toFixed(1)} ${(y + ml.breathY).toFixed(1)}) rotate(${pose === "swing" ? -16 + Math.sin(frame * 0.08) * 3 : pose === "web_shoot" ? -6 : 0}) scale(${scale.toFixed(3)})`}>
      <defs>
        <linearGradient id={`spm-armor-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={suitLit} />
          <stop offset="48%" stopColor={suitMid} />
          <stop offset="100%" stopColor={suitDark} />
        </linearGradient>
        <linearGradient id={`spm-red-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={redArmorLit} />
          <stop offset="100%" stopColor={redArmorDark} />
        </linearGradient>
      </defs>

      {/* Athletic broad V-taper muscular comic torso */}
      <path
        d="M -212 126 Q -182 40 -88 26 L 88 26 Q 182 40 212 126 L 164 352 L 138 480 L -138 480 L -164 352 Z"
        fill={`url(#spm-armor-${uid})`}
        stroke={NOIR_INK_CONTOUR}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      {/* Chiaroscuro shadow half */}
      <path d="M 10 26 L 88 26 Q 182 40 212 126 L 164 352 L 138 480 L -14 480 Z" fill="#070B12" opacity={0.48} />
      {/* Segmented pectoral & crimson metallic V-yoke armor plates */}
      <path d="M -186 122 Q -96 62 0 92 Q 96 62 186 122 L 146 232 L 0 268 L -146 232 Z" fill={`url(#spm-red-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} opacity={0.94} />
      <path d="M -138 112 Q -68 170 0 192 Q 68 170 138 112" fill="none" stroke={webStroke} strokeWidth={2.4} opacity={0.55} />
      <path d="M -92 232 L -70 430 M 92 232 L 70 430 M -58 308 L 58 308 M -48 368 L 48 368" fill="none" stroke={NOIR_INK_CONTOUR} strokeWidth={3.5} opacity={0.7} />
      {/* Razor-sharp rim highlight along left lat & deltoid */}
      <path d="M -204 128 Q -176 48 -84 32" fill="none" stroke={lv.accentHex} strokeWidth={5.5} strokeLinecap="round" opacity={0.85} />
      {/* Bold sculpted graphic-novel chest spider emblem */}
      <g fill={metallic ? "#E2E8F0" : "#0A0E14"} stroke={NOIR_INK_CONTOUR} strokeWidth={2.5} strokeLinejoin="round">
        <path d="M 0 136 L -12 152 L -8 166 L 0 170 L 8 166 L 12 152 Z" />
        <ellipse cx={0} cy={190} rx={13} ry={22} />
        <path d="M -10 152 L -46 112 L -82 140 L -46 128 L -16 160 Z M 10 152 L 46 112 L 82 140 L 46 128 L 16 160 Z" />
        <path d="M -12 162 L -56 146 L -88 184 L -50 160 L -14 170 Z M 12 162 L 56 146 L 88 184 L 50 160 L 14 170 Z" />
        <path d="M -12 178 L -52 198 L -78 248 L -42 208 L -10 186 Z M 12 178 L 52 198 L 78 248 L 42 208 L 10 186 Z" />
        <path d="M -8 194 L -32 232 L -42 276 L -22 236 L -4 202 Z M 8 194 L 32 232 L 42 276 L 22 236 L 4 202 Z" />
      </g>

      {/* Broad outward descending athletic shoulders & upper arms (ZERO tiny chest stub arms!) */}
      {pose === "swing" ? (
        <g>
          {/* Left arm sweeping outward down off-frame */}
          <path d="M -184 114 Q -248 164 -268 350 L -252 490 L -180 490 L -168 250 Z" fill={`url(#spm-armor-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} />
          <path d="M -234 152 Q -256 260 -248 484" fill="none" stroke={lv.accentHex} strokeWidth={4.5} opacity={0.62} />
          {/* Right arm extended heroically upward gripping swinging web cable */}
          <path d="M 182 118 Q 254 88 274 -36 L 236 -52 Q 204 44 156 112 Z" fill={`url(#spm-red-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} />
          <ellipse cx={256} cy={-44} rx={22} ry={18} fill={redArmorLit} stroke={NOIR_INK_CONTOUR} strokeWidth={4} />
          <line x1={258} y1={-56} x2={490} y2={-540} stroke="#E2E8F0" strokeWidth={5.5} strokeLinecap="round" opacity={0.92} />
        </g>
      ) : pose === "web_shoot" ? (
        <g>
          {/* Twin forearms firing twin animated web-lines diagonally toward incoming gliders! */}
          <path d="M -182 116 L -312 152 L -304 198 L -166 184 Z" fill={`url(#spm-red-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} />
          <path d="M -312 152 L -352 140 L -348 164 L -312 184 Z" fill={redArmorLit} stroke={NOIR_INK_CONTOUR} strokeWidth={4} />
          <path d="M -352 148 Q -560 40 -920 -180" fill="none" stroke="#E0F2FE" strokeWidth={6.5} strokeLinecap="round" opacity={0.94} />
          <path d="M -352 148 Q -560 40 -920 -180" fill="none" stroke="#38E8FF" strokeWidth={3} strokeDasharray="24 14" strokeDashoffset={-frame * 12} strokeLinecap="round" opacity={0.78} />
          <path d="M 184 118 L 316 86 L 308 134 L 166 174 Z" fill={suitDark} stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} />
          <path d="M 316 86 L 354 70 L 350 96 L 312 114 Z" fill={redArmorDark} stroke={NOIR_INK_CONTOUR} strokeWidth={4} />
          <path d="M 352 78 Q 580 -38 960 -240" fill="none" stroke="#E0F2FE" strokeWidth={6} strokeLinecap="round" opacity={0.92} />
          <path d="M 352 78 Q 580 -38 960 -240" fill="none" stroke="#38E8FF" strokeWidth={2.5} strokeDasharray="22 14" strokeDashoffset={-frame * 12} strokeLinecap="round" opacity={0.72} />
        </g>
      ) : (
        <g>
          {/* Weightless stasis / block wide shoulders dropping cleanly off-frame */}
          <path d="M -184 114 Q -246 168 -254 490 L -178 490 L -162 248 Z" fill={`url(#spm-armor-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} />
          <path d="M 184 114 Q 246 168 254 490 L 178 490 L 162 248 Z" fill={suitDark} stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} />
        </g>
      )}

      {/* Muscular Neck & Collar Seam */}
      <path d="M -52 -16 L 52 -16 L 64 52 Q 0 72 -64 52 Z" fill={redArmorLit} stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />

      {/* Wider Sculpted Heroic Spider-Man Head (ZERO tall oval egg!) */}
      <g transform={`translate(0 ${(-92 + ml.headBobY).toFixed(1)}) rotate(${ml.headTilt.toFixed(2)})`}>
        <path
          d="M -96 -92 C -106 -188 106 -188 96 -92 L 88 -6 Q 68 78 0 100 Q -68 78 -88 -6 Z"
          fill={`url(#spm-red-${uid})`}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={5.8}
        />
        {/* Half-face dramatic chiaroscuro shadow */}
        <path d="M 4 -174 C 66 -172 98 -134 96 -92 L 88 -6 Q 68 78 0 100 Z" fill="#0B0608" opacity={0.48} />
        {/* Crisp radial metallic web-line shading */}
        <g stroke={webStroke} strokeWidth={2.3} fill="none" opacity={0.62}>
          <path d="M 0 -164 L 0 98 M -46 -150 L 0 -30 L 46 -150 M -88 -88 L 0 -30 L 88 -88 M -90 -18 L 0 -30 L 90 -18 M -68 44 L 0 -30 L 68 44" />
          <ellipse cx={0} cy={-30} rx={38} ry={44} />
          <ellipse cx={0} cy={-30} rx={72} ry={82} />
        </g>
        {/* Sharp swept specular mask rim */}
        <path d="M -88 -90 C -94 -158 -40 -178 0 -178" fill="none" stroke={lv.accentHex} strokeWidth={5} strokeLinecap="round" opacity={0.85} />
        {/* Aggressive sharp angled reflective graphic-novel lenses */}
        {[-44, 44].map((ex, i) => (
          <g key={ex}>
            <polygon
              points={i === 0
                ? `${ex - 40},-74 ${ex + 26},-42 ${ex + 12},-6 ${ex - 34},-20`
                : `${ex + 40},-74 ${ex - 26},-42 ${ex - 12},-6 ${ex + 34},-20`}
              fill="#0B1118"
              stroke={NOIR_INK_CONTOUR}
              strokeWidth={4}
            />
            <polygon
              points={i === 0
                ? `${ex - 32},-66 ${ex + 20},-40 ${ex + 9},-13 ${ex - 27},-23`
                : `${ex + 32},-66 ${ex - 20},-40 ${ex - 9},-13 ${ex + 27},-23`}
              fill={metallic ? "#E0F7FF" : "#F8FAFC"}
            />
            <path
              d={i === 0 ? `M ${ex - 24} -54 L ${ex + 8} -38` : `M ${ex + 24} -54 L ${ex - 8} -38`}
              stroke={metallic ? "#38E8FF" : "#FFFFFF"}
              strokeWidth={4.5}
              strokeLinecap="round"
              opacity={0.92}
            />
          </g>
        ))}
        {commBlink && (
          <g transform="translate(88 -18)">
            <circle r={16 + Math.sin(frame * 0.4) * 5} fill="#FFAE42" opacity={0.45} />
            <circle r={6} fill="#FEF08A" stroke={NOIR_INK_CONTOUR} strokeWidth={2} />
          </g>
        )}
      </g>
    </g>
  );
};

/* ============================================================================
 * 3. LOKI ON YGGDRASIL — GNARLED ROOTS, METALLIC HORNS & GLOWING CHEST WOUND
 * ============================================================================ */

export const LokiCameoCast: React.FC<{
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  alive?: boolean;
}> = ({ frame, x = 960, y = 600, scale = 1.6, alive = false }) => {
  const pulse = 0.72 + 0.28 * Math.sin(frame * 0.14);
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      {/* Entangling organic gnarled Yggdrasil roots hugging behind & across Loki */}
      <g stroke={NOIR_INK_CONTOUR} strokeLinecap="round" fill="none">
        <path d="M -290 -240 C -180 -120 -130 -40 -170 280" strokeWidth={34} />
        <path d="M -290 -240 C -180 -120 -130 -40 -170 280" stroke="#2D224A" strokeWidth={24} />
        <path d="M 290 -220 C 175 -110 135 -20 182 280" strokeWidth={34} />
        <path d="M 290 -220 C 175 -110 135 -20 182 280" stroke="#241B3E" strokeWidth={24} />
        <path d="M -250 -200 C -160 -100 -124 -30 -158 260" stroke={alive ? "#2EE59D" : "#6B5EA8"} strokeWidth={4} opacity={0.75 * pulse} />
        <path d="M 250 -180 C 155 -90 128 -20 164 260" stroke={alive ? "#2EE59D" : "#6B5EA8"} strokeWidth={4} opacity={0.75 * pulse} />
      </g>
      <GodLokiMovieRig
        frame={frame}
        x={0}
        y={10}
        scale={scale}
        state={alive ? "alive" : "petrified_bark"}
        pose={alive ? "throne_sit" : "chest_torn"}
        showLowerBody={false}
        showShadow={false}
      />
      {/* Forefront overlapping gnarled vines across torso + luminous cracked chest wound glow */}
      {alive ? (
        <g pointerEvents="none">
          {[0, 1, 2].map((i) => {
            const wave = Math.sin(frame * 0.08 + i * 2.1) * 18;
            const d = `M ${-220 + i * 24} ${-30 + i * 18} C ${-90} ${-110 + wave + i * 16}, ${80} ${-20 - wave}, ${220 - i * 18} ${-46 + i * 20}`;
            return (
              <g key={i}>
                <path d={d} fill="none" stroke="#10B981" strokeWidth={9 - i * 2} strokeLinecap="round" opacity={0.28 * pulse} />
                <path d={d} fill="none" stroke="#34D399" strokeWidth={3.2 - i * 0.6} strokeLinecap="round" opacity={0.82 * pulse} />
                <path d={d} fill="none" stroke="#ECFDF5" strokeWidth={1.1} strokeLinecap="round" opacity={0.88} />
              </g>
            );
          })}
        </g>
      ) : (
        <g pointerEvents="none">
          <circle cx={0} cy={-64} r={76} fill="#10B981" opacity={0.22 * pulse} />
          <path d="M -165 -26 Q -94 34 -42 -48 M 168 -18 Q 92 42 40 -42" fill="none" stroke={NOIR_INK_CONTOUR} strokeWidth={18} strokeLinecap="round" />
          <path d="M -165 -26 Q -94 34 -42 -48 M 168 -18 Q 92 42 40 -42" fill="none" stroke="#251D3D" strokeWidth={11} strokeLinecap="round" />
          <path d="M -150 -20 Q -92 28 -48 -42 M 150 -14 Q 90 36 46 -36" fill="none" stroke="#2EE59D" strokeWidth={3} opacity={0.72 * pulse} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

/* ============================================================================
 * 4. SCOTT LANG — MACRO CRACKED ANT-MAN HELMET (HUMAN EYE UNDER SHATTERED VISOR)
 * ============================================================================ */

export const ScottLangCast: React.FC<{
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  light?: ComputedLightVector;
}> = ({ frame, x = 960, y = 560, scale = 1, light }) => {
  const uid = sanitizeId(useId());
  const ml = computeMicroLife(frame, 2.2);
  const lv = light ?? defaultLight("amber", "right");
  const wave = 0.6 + 0.4 * Math.sin(frame * 0.35);

  return (
    <g transform={`translate(${x.toFixed(1)} ${(y + ml.breathY).toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <defs>
        <linearGradient id={`am-metal-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="38%" stopColor="#475569" />
          <stop offset="72%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0B0F17" />
        </linearGradient>
        <linearGradient id={`am-lens-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF5252" />
          <stop offset="52%" stopColor="#991B1B" />
          <stop offset="100%" stopColor="#3B0709" />
        </linearGradient>
        <radialGradient id={`am-coreglow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFAE42" stopOpacity={0.62} />
          <stop offset="100%" stopColor="#FFAE42" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Broad armored shoulders + thick armored neck seamlessly joining helmet (NO floating robot head!) */}
      <path d="M -350 480 Q -286 196 -136 142 L 136 142 Q 286 196 350 480 Z" fill="#7F1D1D" stroke={NOIR_INK_CONTOUR} strokeWidth={6} />
      <path d="M -18 142 L 136 142 Q 286 196 350 480 L -38 480 Z" fill="#2A0B0D" opacity={0.68} />
      <path d="M -178 168 L -116 460 M 178 168 L 116 460" stroke="#94A3B8" strokeWidth={10} opacity={0.62} />
      {/* Armored ribbed neck collar bridge */}
      <path d="M -98 92 L 98 92 L 122 184 Q 0 218 -122 184 Z" fill="#202630" stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} />
      <path d="M -82 128 Q 0 156 82 128 M -94 156 Q 0 186 94 156" stroke="#64748B" strokeWidth={4} opacity={0.65} />

      {/* Detailed Ant-Man Macro Helmet tilted subtly -5deg for tension */}
      <g transform={`translate(0 ${(-32 + ml.headBobY).toFixed(1)}) rotate(${(-5 + ml.headTilt * 0.6).toFixed(2)})`}>
        {/* Warm amber core rim glow bathing helmet edge */}
        <ellipse cx={-120} cy={-40} rx={175} ry={190} fill={`url(#am-coreglow-${uid})`} opacity={0.56} />

        {/* Outer sculpted helmet dome */}
        <path
          d="M -154 -84 C -164 -252 164 -252 154 -84 L 138 78 L 88 158 L 0 182 L -88 158 L -138 78 Z"
          fill={`url(#am-metal-${uid})`}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={6.5}
          strokeLinejoin="round"
        />
        {/* Sculpted dark shadow plane on right side */}
        <path d="M 10 -226 C 98 -222 156 -172 154 -84 L 138 78 L 88 158 L 0 182 Z" fill="#080B10" opacity={0.54} />
        {/* Red metallic forehead armor stripe + rivets */}
        <path d="M -38 -232 L 38 -232 L 26 -72 L -26 -72 Z" fill="#991B1B" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
        <line x1={0} y1={-228} x2={0} y2={-78} stroke="#FCA5A5" strokeWidth={2.5} opacity={0.4} />
        {[-118, 118].map((rx) => (
          <path key={rx} d={`M ${rx} -144 L ${rx * 0.85} -68`} stroke="#CBD5E1" strokeWidth={4} opacity={0.55} />
        ))}
        {/* Side breathing intake grilles */}
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${s * 124} 58) rotate(${s * 18})`}>
            <rect x={-26} y={-44} width={52} height={88} rx={10} fill="#0F141B" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
            {[-26, -8, 10, 28].map((gy) => (
              <line key={gy} x1={-18} y1={gy} x2={18} y2={gy} stroke="#94A3B8" strokeWidth={4} strokeLinecap="round" />
            ))}
          </g>
        ))}

        {/* Layered silver mandible jaw guard & chin regulator */}
        <path d="M -116 42 L -56 122 L 0 132 L 56 122 L 116 42 L 106 116 L 62 170 L 0 184 L -62 170 L -106 116 Z" fill="#7B8894" stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} strokeLinejoin="round" />
        <path d="M -68 92 L 0 112 L 68 92 M -56 122 L 0 140 L 56 122" fill="none" stroke="#1E293B" strokeWidth={4} />
        <rect x={-26} y={138} width={52} height={26} rx={5} fill="#0F141B" stroke={NOIR_INK_CONTOUR} strokeWidth={3.5} />
        {[-14, 0, 14].map((vx) => (
          <line key={vx} x1={vx} y1={142} x2={vx} y2={160} stroke="#CBD5E1" strokeWidth={2.5} />
        ))}

        {/* Right crimson lens (intact with hard specular slash) */}
        <polygon points="18,-56 122,-84 128,-10 30,22" fill={`url(#am-lens-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} strokeLinejoin="round" />
        <path d="M 38 -52 L 106 -70" stroke="#FECACA" strokeWidth={4.5} strokeLinecap="round" opacity={0.65} />

        {/* Left lens SHATTERED OPEN exposing Scott's determined half-lit human eye, brow & cheekbone! */}
        <polygon points="-18,-56 -122,-84 -128,-10 -30,22" fill="#2A1812" stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} strokeLinejoin="round" />
        <polygon points="-24,-48 -114,-74 -116,-14 -34,14" fill="#E09A70" />
        <polygon points="-24,-48 -60,-58 -66,4 -34,14" fill="#4A2116" opacity={0.6} />
        {/* Brow shadow + realistic narrowed human eye */}
        <path d="M -112 -52 Q -74 -44 -36 -38 L -38 -28 Q -76 -36 -110 -40 Z" fill="#241610" />
        <path d="M -104 -22 Q -74 -34 -42 -22 Q -74 -10 -104 -22 Z" fill="#F8FAFC" stroke={NOIR_INK_CONTOUR} strokeWidth={3.5} />
        <circle cx={-70} cy={-22} r={8.2} fill="#2563EB" />
        <circle cx={-70} cy={-22} r={4.0} fill="#0F172A" />
        <circle cx={-73} cy={-25} r={2.2} fill="#FFFFFF" />
        {/* Subtle translucent crimson glass shards clinging organically to rim (NO bright yellow X!) */}
        <polygon points="-122,-84 -86,-74 -110,-30" fill="#B91C1C" opacity={0.78} stroke={NOIR_INK_CONTOUR} strokeWidth={2.2} />
        <polygon points="-18,-56 -46,-64 -26,-16" fill="#991B1B" opacity={0.82} stroke={NOIR_INK_CONTOUR} strokeWidth={2.2} />
        <polygon points="-128,-10 -98,-18 -116,8" fill="#DC2626" opacity={0.76} />
        <path d="M -86 -74 L -110 -30 M -46 -64 L -26 -16" fill="none" stroke="#FECACA" strokeWidth={2} opacity={0.85} />

        {/* Razor directional amber rim highlight */}
        <path d="M -146 -84 C -154 -208 -74 -236 -10 -238" fill="none" stroke={lv.accentHex} strokeWidth={6} strokeLinecap="round" opacity={0.85} />
      </g>

      {/* Subtle dying Cassie call audio waveform near bottom left */}
      <g transform="translate(-310 175)" opacity={wave}>
        {[-32, -16, 0, 16, 32].map((ox, i) => {
          const h = 14 + ((i * 19 + Math.floor(frame * 0.6)) % 46);
          return <rect key={ox} x={ox} y={-h * 0.5} width={7} height={h} rx={3.5} fill="#FFAE42" />;
        })}
      </g>
    </g>
  );
};

/* ============================================================================
 * 5. CYCLOPS — SCULPTED 3/4 JAW, TACTICAL ARMOR & ROARING MULTI-LAYER RUBY BLAST
 * ============================================================================ */

export const CyclopsCast: React.FC<{
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  blasting?: boolean;
  light?: ComputedLightVector;
}> = ({ frame, x = 560, y = 590, scale = 1, blasting = true, light }) => {
  const uid = sanitizeId(useId());
  const ml = computeMicroLife(frame, 0.9);
  const lv = light ?? defaultLight("crimson", "right");
  const surge = 0.85 + 0.15 * Math.sin(frame * 0.65);

  return (
    <g transform={`translate(${x.toFixed(1)} ${(y + ml.breathY).toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <defs>
        <linearGradient id={`cy-skin-${uid}`} x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#F5A6A6" />
          <stop offset="35%" stopColor="#C8825E" />
          <stop offset="72%" stopColor="#6E3A26" />
          <stop offset="100%" stopColor="#1D0D0A" />
        </linearGradient>
        <linearGradient id={`cy-beam-o-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FF1E42" stopOpacity={0.95} />
          <stop offset="50%" stopColor="#DC2626" stopOpacity={0.78} />
          <stop offset="100%" stopColor="#7F1D1D" stopOpacity={0.1} />
        </linearGradient>
        <linearGradient id={`cy-beam-c-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="35%" stopColor="#FFE4E6" />
          <stop offset="100%" stopColor="#FF3355" stopOpacity={0.4} />
        </linearGradient>
        <radialGradient id={`cy-flare-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="30%" stopColor="#FF3355" stopOpacity={0.85} />
          <stop offset="100%" stopColor="#FF3355" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Broad X-Men Tactical Armored Torso */}
      <path d="M -230 460 Q -200 112 -98 30 L 98 30 Q 200 112 230 460 Z" fill="#172554" stroke={NOIR_INK_CONTOUR} strokeWidth={6} />
      <path d="M 8 30 L 98 30 Q 200 112 230 460 L -24 460 Z" fill="#0A1026" opacity={0.62} />
      {/* Layered yellow tactical X-harness straps + chest X buckle */}
      <path d="M -126 68 L 116 340 M 126 68 L -116 340" stroke={NOIR_INK_CONTOUR} strokeWidth={34} strokeLinecap="round" />
      <path d="M -126 68 L 116 340 M 126 68 L -116 340" stroke="#D4A017" strokeWidth={22} strokeLinecap="round" />
      <circle cx={0} cy={196} r={34} fill="#1E293B" stroke="#D4A017" strokeWidth={7} />
      <path d="M -18 178 L 18 214 M 18 178 L -18 214" stroke="#FF3355" strokeWidth={8} strokeLinecap="round" />
      {/* Crimson blast rim spilling onto shoulder */}
      <path d="M 96 32 Q 194 114 224 420" fill="none" stroke="#FF3355" strokeWidth={7} opacity={0.82} />

      {/* Thick neck + sculpted angular 3/4 jaw */}
      <path d="M -46 -18 L 46 -18 L 54 48 L -54 48 Z" fill="#6E3A26" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
      <g transform={`translate(0 ${(-92 + ml.headBobY).toFixed(1)}) rotate(${(blasting ? -3 : 0) + ml.headTilt * 0.5})`}>
        <path d="M -90 -116 C -98 -216 98 -216 90 -116 L 86 -16 L 52 72 L 0 98 L -52 72 L -86 -16 Z" fill={`url(#cy-skin-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} />
        {/* Dramatic half-face ruby lit shadow */}
        <path d="M -92 -112 L -14 -112 L -20 96 L -52 72 L -86 -16 Z" fill="#180908" opacity={0.56} />
        <NoirLayeredHairPack style="swept_noir" frame={frame} baseColor="#3B2418" litColor="#7D4F35" rimColor={lv.accentHex} />

        {/* Metallic Ruby-Quartz Visor Housing */}
        <path d="M -102 -78 L 100 -78 L 96 -6 L -96 -6 Z" fill="#C99714" stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} strokeLinejoin="round" />
        <path d="M -92 -68 L 90 -68 L 88 -16 L -88 -16 Z" fill="#3B060D" stroke={NOIR_INK_CONTOUR} strokeWidth={3} />
        <rect x={-86} y={-58} width={172} height={32} rx={4} fill="#FF1E42" />
        <rect x={-80} y={-50} width={160} height={14} rx={3} fill="#FFE4E6" opacity={0.85} />
        {/* Side dial housing */}
        <circle cx={-94} cy={-42} r={16} fill="#94A3B8" stroke={NOIR_INK_CONTOUR} strokeWidth={3.5} />
        <circle cx={94} cy={-42} r={16} fill="#F8FAFC" stroke="#FF3355" strokeWidth={4} />

        {/* Fierce grimacing comic-noir roar mouth (angled fangs + recessed shadow) */}
        <path d="M -38 38 Q 0 26 38 38 L 32 62 Q 0 54 -32 62 Z" fill="#26080B" stroke={NOIR_INK_CONTOUR} strokeWidth={4.2} strokeLinejoin="round" />
        <path d="M -32 39 Q 0 32 32 39 L 28 48 Q 0 44 -28 48 Z" fill="#F4F0E8" />
        <path d="M -24 58 Q 0 53 24 58" stroke="#CBD5E1" strokeWidth={3} strokeLinecap="round" />
        <path d="M -54 22 Q -42 36 -38 56 M 54 22 Q 42 36 38 56" fill="none" stroke="#4D1A12" strokeWidth={3} strokeLinecap="round" opacity={0.62} />

        {/* Roaring Multi-Layer Ruby Optic Blast + Crackling Energy + Sparks */}
        {blasting && (
          <g transform="translate(26 -42)">
            <circle cx={0} cy={0} r={140 * surge} fill={`url(#cy-flare-${uid})`} />
            {/* Wide distortion aura */}
            <polygon points={`0,-34 1560,${-270 * surge} 1560,${270 * surge} 0,34`} fill={`url(#cy-beam-o-${uid})`} opacity={0.58} />
            {/* Core intense crimson beam */}
            <polygon points={`0,-22 1560,${-145 * surge} 1560,${145 * surge} 0,22`} fill="#FF1E42" opacity={0.94} />
            {/* White-hot plasma streak */}
            <polygon points={`0,-10 1560,${-44 * surge} 1560,${44 * surge} 0,10`} fill={`url(#cy-beam-c-${uid})`} />
            {/* Crackling ruby lightning filaments wrapping beam */}
            <path d={`M 18 -12 L 220 ${-48 + Math.sin(frame * 0.8) * 18} L 460 12 L 740 ${-82 + Math.cos(frame * 0.7) * 20} L 1060 28 L 1460 -110`} fill="none" stroke="#FFE4E6" strokeWidth={5} strokeLinecap="round" opacity={0.85} />
            <path d={`M 24 14 L 260 ${44 + Math.cos(frame * 0.9) * 16} L 540 -24 L 840 ${76 + Math.sin(frame * 0.6) * 18} L 1220 -36 L 1520 96`} fill="none" stroke="#FFAE42" strokeWidth={4} strokeLinecap="round" opacity={0.78} />
            {/* Bursting flying impact sparks */}
            {Array.from({ length: 12 }).map((_, i) => {
              const sx = 60 + ((i * 119 + frame * 22) % 980);
              const sy = (Math.sin(i * 2.1 + frame * 0.3) * (35 + i * 8));
              return <line key={i} x1={sx} y1={sy} x2={sx + 34} y2={sy * 1.12} stroke="#FEF08A" strokeWidth={3.5} strokeLinecap="round" opacity={0.85} />;
            })}
          </g>
        )}
      </g>
    </g>
  );
};

/* ============================================================================
 * 6. STASIS POD HEROES — BEVELED GLASS CYLINDERS + COSTUMED SILHOUETTES (ZERO BOWLING PINS!)
 * ============================================================================ */

export type StasisHeroKey =
  | "strange"
  | "wong"
  | "wanda"
  | "captain_marvel"
  | "wolverine"
  | "monica"
  | "sam"
  | "bucky"
  | "banner"
  | "spider_man";

export const StasisPodHero: React.FC<{
  frame: number;
  hero: StasisHeroKey;
  x: number;
  y: number;
  scale?: number;
  accent?: string;
}> = ({ frame, hero, x, y, scale = 1, accent = "#2EE59D" }) => {
  const uid = sanitizeId(useId());
  const pulse = 0.72 + 0.28 * Math.sin(frame * 0.08 + x * 0.01);
  const floatY = Math.sin(frame * 0.055 + x * 0.02) * 8;
  const armSway = Math.sin(frame * 0.045 + x * 0.015) * 4;

  const paletteMap: Record<
    Exclude<StasisHeroKey, "spider_man">,
    { suitLit: string; suitMid: string; suitDark: string; skinLit: string; skinDark: string; trim: string; hair: string; legLit: string }
  > = {
    strange: { suitLit: "#2563EB", suitMid: "#1E3A8A", suitDark: "#0F1D4A", skinLit: "#E2A684", skinDark: "#6E3F2A", trim: "#F59E0B", hair: "#1E1918", legLit: "#1E293B" },
    wong: { suitLit: "#B45309", suitMid: "#78350F", suitDark: "#3B1806", skinLit: "#D69E74", skinDark: "#6E4326", trim: "#FBBF24", hair: "#2B1B12", legLit: "#3F1D0E" },
    wanda: { suitLit: "#DC2626", suitMid: "#991B1B", suitDark: "#3B070B", skinLit: "#F0C4A8", skinDark: "#7D4E3B", trim: "#FB7185", hair: "#6B1D14", legLit: "#450A0A" },
    captain_marvel: { suitLit: "#DC2626", suitMid: "#1D4ED8", suitDark: "#0F225C", skinLit: "#F2CCB0", skinDark: "#8A563C", trim: "#FDE047", hair: "#E5C158", legLit: "#1E3A8A" },
    wolverine: { suitLit: "#EAB308", suitMid: "#B8860B", suitDark: "#453004", skinLit: "#E2A27A", skinDark: "#6E3E26", trim: "#1E3A8A", hair: "#101E44", legLit: "#172554" },
    monica: { suitLit: "#E2E8F0", suitMid: "#94A3B8", suitDark: "#1E293B", skinLit: "#8B5A3C", skinDark: "#3B2113", trim: "#38E8FF", hair: "#1C1412", legLit: "#334155" },
    sam: { suitLit: "#F1F5F9", suitMid: "#1E3A8A", suitDark: "#0F172A", skinLit: "#8C5A3C", skinDark: "#3B2012", trim: "#EF4444", hair: "#161212", legLit: "#1E293B" },
    bucky: { suitLit: "#475569", suitMid: "#1E293B", suitDark: "#0B111C", skinLit: "#E6B496", skinDark: "#6E4432", trim: "#38E8FF", hair: "#1C1715", legLit: "#1E293B" },
    banner: { suitLit: "#22C55E", suitMid: "#15803D", suitDark: "#052E16", skinLit: "#22C55E", skinDark: "#0A3F1F", trim: "#A855F7", hair: "#0F1F14", legLit: "#581C87" },
  };

  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <defs>
        <linearGradient id={`pod-fl-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={accent} stopOpacity={0.38 * pulse} />
          <stop offset="28%" stopColor="#07221E" stopOpacity={0.62} />
          <stop offset="72%" stopColor="#051314" stopOpacity={0.82} />
          <stop offset="100%" stopColor={accent} stopOpacity={0.32 * pulse} />
        </linearGradient>
        <radialGradient id={`pod-aura-${uid}`} cx="50%" cy="42%" r="52%">
          <stop offset="0%" stopColor={accent} stopOpacity={0.34 * pulse} />
          <stop offset="100%" stopColor={accent} stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Coolant cables dangling from upper vault manifold */}
      <path d="M -68 -248 Q -98 -320 -52 -390 M 68 -248 Q 98 -320 52 -390" fill="none" stroke="#1E293B" strokeWidth={12} strokeLinecap="round" />

      {/* Beveled glass containment cylinder backdrop + internal backlight */}
      <rect x={-114} y={-232} width={228} height={464} rx={24} fill={`url(#pod-fl-${uid})`} stroke={accent} strokeWidth={4.5} />
      <ellipse cx={0} cy={-16} rx={96} ry={178} fill={`url(#pod-aura-${uid})`} />

      {/* Solid multi-tone cel-shaded costumed comic hero floating with buoyancy */}
      <g transform={`translate(0 ${floatY.toFixed(1)})`}>
        {hero === "spider_man" ? (
          <g transform="scale(0.42) translate(0 45)">
            <MetallicSpiderManCast frame={frame} x={0} y={0} scale={1} metallic={false} pose="stasis" />
          </g>
        ) : (() => {
          const p = paletteMap[hero];
          const isHulk = hero === "banner";
          const torsoW = isHulk ? 78 : 56;
          return (
            <g>
              {/* Back cloak / cape / wing silhouettes per hero */}
              {hero === "strange" && (
                <path d="M -78 -36 L -98 -164 L -32 -88 L 0 -64 L 32 -88 L 98 -164 L 78 -36 L 94 148 L 44 128 L 0 158 L -44 128 L -94 148 Z" fill="#991B1B" stroke={NOIR_INK_CONTOUR} strokeWidth={4} strokeLinejoin="round" />
              )}
              {hero === "wanda" && (
                <path d="M -56 -72 L -82 146 L -34 122 L 0 152 L 34 122 L 82 146 L 56 -72 Z" fill="#7F1D1D" stroke={NOIR_INK_CONTOUR} strokeWidth={3.5} />
              )}
              {hero === "sam" && (
                <g>
                  <path d="M -46 -40 L -102 -156 L -74 28 L -32 0 Z" fill="#CBD5E1" stroke="#3B82FF" strokeWidth={3.5} />
                  <path d="M 46 -40 L 102 -156 L 74 28 L 32 0 Z" fill="#64748B" stroke="#3B82FF" strokeWidth={3.5} />
                </g>
              )}

              {/* Solid shaded legs & boots */}
              <path d={`M ${isHulk ? -54 : -34} 28 L ${isHulk ? -62 : -40} 156 L ${isHulk ? -18 : -10} 158 L ${isHulk ? -10 : -4} 58 L 0 48 L ${isHulk ? 10 : 4} 58 L ${isHulk ? 18 : 10} 158 L ${isHulk ? 62 : 40} 156 L ${isHulk ? 54 : 34} 28 Z`} fill={p.legLit} stroke={NOIR_INK_CONTOUR} strokeWidth={3.8} strokeLinejoin="round" />
              <path d={`M 4 28 L ${isHulk ? 54 : 34} 28 L ${isHulk ? 62 : 40} 156 L ${isHulk ? 18 : 10} 158 Z`} fill="#070B12" opacity={0.42} />

              {/* Left & right solid muscular cel-shaded arms floating outward slightly */}
              <g transform={`rotate(${armSway.toFixed(1)} ${-torsoW} -58)`}>
                <path d={`M ${-torsoW} -64 Q ${-torsoW - 26} -8 ${-torsoW - 22} 66 L ${-torsoW + 2} 72 Q ${-torsoW + 6} 12 ${-torsoW + 18} -42 Z`} fill={hero === "bucky" ? "#94A3B8" : isHulk ? "#22C55E" : p.suitLit} stroke={NOIR_INK_CONTOUR} strokeWidth={3.8} />
                <circle cx={-torsoW - 10} cy={72} r={isHulk ? 19 : 13} fill={hero === "bucky" ? "#CBD5E1" : hero === "wolverine" ? "#1E3A8A" : p.skinLit} stroke={NOIR_INK_CONTOUR} strokeWidth={3.2} />
                {hero === "wolverine" && (
                  <g stroke="#F8FAFC" strokeWidth={3} strokeLinecap="round">
                    <line x1={-torsoW - 16} y1={80} x2={-torsoW - 26} y2={132} />
                    <line x1={-torsoW - 10} y1={82} x2={-torsoW - 16} y2={136} />
                    <line x1={-torsoW - 4} y1={80} x2={-torsoW - 6} y2={132} />
                  </g>
                )}
              </g>
              <g transform={`rotate(${(-armSway).toFixed(1)} ${torsoW} -58)`}>
                <path d={`M ${torsoW} -64 Q ${torsoW + 26} -8 ${torsoW + 22} 66 L ${torsoW - 2} 72 Q ${torsoW - 6} 12 ${torsoW - 18} -42 Z`} fill={isHulk ? "#15803D" : p.suitMid} stroke={NOIR_INK_CONTOUR} strokeWidth={3.8} />
                <circle cx={torsoW + 10} cy={72} r={isHulk ? 19 : 13} fill={hero === "wolverine" ? "#1E3A8A" : p.skinDark} stroke={NOIR_INK_CONTOUR} strokeWidth={3.2} />
                {hero === "wolverine" && (
                  <g stroke="#CBD5E1" strokeWidth={3} strokeLinecap="round">
                    <line x1={torsoW + 16} y1={80} x2={torsoW + 26} y2={132} />
                    <line x1={torsoW + 10} y1={82} x2={torsoW + 16} y2={136} />
                    <line x1={torsoW + 4} y1={80} x2={torsoW + 6} y2={132} />
                  </g>
                )}
              </g>

              {/* Broad multi-tone cel-shaded hero torso */}
              <path
                d={`M ${-torsoW - 8} -52 Q ${-torsoW + 12} -88 ${isHulk ? -36 : -22} -92 L ${isHulk ? 36 : 22} -92 Q ${torsoW - 12} -88 ${torsoW + 8} -52 L ${isHulk ? 56 : 40} 36 L ${isHulk ? -56 : -40} 36 Z`}
                fill={p.suitLit}
                stroke={NOIR_INK_CONTOUR}
                strokeWidth={4.2}
                strokeLinejoin="round"
              />
              {/* Right-side chiaroscuro shadow plane */}
              <path
                d={`M 4 -92 L ${isHulk ? 36 : 22} -92 Q ${torsoW - 12} -88 ${torsoW + 8} -52 L ${isHulk ? 56 : 40} 36 L -4 36 Z`}
                fill={p.suitDark}
                opacity={0.78}
              />
              {/* Hero-specific costume anatomy details */}
              {hero === "wolverine" && (
                <g>
                  {/* Blue shoulder pads + tiger stripes + red X belt */}
                  <path d="M -64 -54 L -34 -88 L -18 -56 L -48 -32 Z M 64 -54 L 34 -88 L 18 -56 L 48 -32 Z" fill="#1E3A8A" stroke={NOIR_INK_CONTOUR} strokeWidth={3} />
                  <path d="M -42 -26 L -18 -18 M -40 -4 L -16 2 M 42 -26 L 18 -18 M 40 -4 L 16 2" stroke="#0F172A" strokeWidth={5} strokeLinecap="round" />
                  <rect x={-42} y={24} width={84} height={18} rx={4} fill="#991B1B" stroke={NOIR_INK_CONTOUR} strokeWidth={3} />
                  <circle cx={0} cy={33} r={10} fill="#991B1B" stroke="#EAB308" strokeWidth={2.5} />
                </g>
              )}
              {hero === "captain_marvel" && (
                <g>
                  <path d="M -56 -56 L 0 -10 L 56 -56 L 42 22 L -42 22 Z" fill="#1D4ED8" stroke={NOIR_INK_CONTOUR} strokeWidth={2.6} />
                  <polygon points="0,-58 6,-42 24,-40 10,-28 14,-10 0,-20 -14,-10 -10,-28 -24,-40 -6,-42" fill="#FDE047" stroke={NOIR_INK_CONTOUR} strokeWidth={1.8} />
                  <circle cx={-torsoW - 10} cy={72} r={22} fill="#FDE047" opacity={0.38 * pulse} />
                  <circle cx={torsoW + 10} cy={72} r={22} fill="#FDE047" opacity={0.38 * pulse} />
                </g>
              )}
              {hero === "wanda" && (
                <g>
                  <path d="M -38 -74 L 0 -36 L 38 -74 L 30 22 L -30 22 Z" fill="#7F1D1D" stroke="#FB7185" strokeWidth={2} />
                  <circle cx={-torsoW - 10} cy={72} r={24} fill="#FF3355" opacity={0.44 * pulse} />
                  <circle cx={torsoW + 10} cy={72} r={24} fill="#FF3355" opacity={0.44 * pulse} />
                  <circle cx={-torsoW - 10} cy={72} r={9} fill="#FFE4E6" opacity={0.85} />
                  <circle cx={torsoW + 10} cy={72} r={9} fill="#FFE4E6" opacity={0.85} />
                </g>
              )}
              {hero === "strange" && (
                <g>
                  <path d="M -36 -82 L 0 -22 L 36 -82" fill="none" stroke="#F59E0B" strokeWidth={3.5} />
                  <circle cx={0} cy={-50} r={11} fill="#2EE59D" stroke="#F59E0B" strokeWidth={2.8} />
                </g>
              )}
              {hero === "wong" && (
                <g>
                  <circle cx={-torsoW - 10} cy={72} r={26} fill="none" stroke="#FFAE42" strokeWidth={3} strokeDasharray="10 6" />
                  <circle cx={torsoW + 10} cy={72} r={26} fill="none" stroke="#FFAE42" strokeWidth={3} strokeDasharray="10 6" />
                </g>
              )}
              {hero === "banner" && (
                <g>
                  {/* Sculpted massive green pec & ab planes + torn purple shorts */}
                  <path d="M -56 -48 Q -28 -26 0 -40 Q 28 -26 56 -48 M 0 -86 L 0 26" fill="none" stroke="#052E16" strokeWidth={4} opacity={0.65} />
                  <path d="M -60 22 L 60 22 L 54 68 L 28 54 L 0 70 L -28 54 L -54 68 Z" fill="#581C87" stroke={NOIR_INK_CONTOUR} strokeWidth={3.5} />
                </g>
              )}
              {hero === "bucky" && (
                <path d={`M ${-torsoW} -64 L -64 66`} stroke="#38E8FF" strokeWidth={2} opacity={0.7} />
              )}

              {/* Solid sculpted neck + shaded head */}
              <rect x={-16} y={-106} width={32} height={24} fill={p.skinDark} stroke={NOIR_INK_CONTOUR} strokeWidth={3} />
              <g transform={`translate(0 -128)`}>
                {hero === "wanda" && (
                  <path d="M -32 -12 Q -46 34 -34 74 M 32 -12 Q 46 34 34 74" stroke={p.hair} strokeWidth={14} strokeLinecap="round" fill="none" />
                )}
                {hero === "captain_marvel" && (
                  <path d="M -28 -16 Q -42 22 -30 56 M 28 -16 Q 42 22 30 56" stroke={p.hair} strokeWidth={12} strokeLinecap="round" fill="none" />
                )}
                <path d={`M ${isHulk ? -34 : -26} -14 C ${isHulk ? -36 : -28} -46 ${isHulk ? 36 : 28} -46 ${isHulk ? 34 : 26} -14 L ${isHulk ? 28 : 22} 18 Q 0 34 ${isHulk ? -28 : -22} 18 Z`} fill={p.skinLit} stroke={NOIR_INK_CONTOUR} strokeWidth={3.8} />
                <path d={`M 2 -42 C ${isHulk ? 26 : 20} -40 ${isHulk ? 34 : 26} -24 ${isHulk ? 34 : 26} -14 L ${isHulk ? 28 : 22} 18 Q 10 28 2 30 Z`} fill={p.skinDark} opacity={0.5} />
                {/* Distinct headgear / hair */}
                {hero === "wolverine" ? (
                  <g>
                    <path d="M -28 -12 C -32 -32 -48 -46 -62 -64 L -26 -38 C -10 -48 10 -48 26 -38 L 62 -64 C 48 -46 32 -32 28 -12 L 22 0 L 6 -10 L 0 2 L -6 -10 L -22 0 Z" fill="#101E44" stroke={NOIR_INK_CONTOUR} strokeWidth={3.2} />
                    <polygon points="-20,-6 -6,-2 -8,4 -18,2" fill="#F8FAFC" />
                    <polygon points="20,-6 6,-2 8,4 18,2" fill="#F8FAFC" />
                  </g>
                ) : (
                  <path d={`M ${isHulk ? -34 : -26} -12 C ${isHulk ? -36 : -28} -46 ${isHulk ? 36 : 28} -46 ${isHulk ? 34 : 26} -12 Q 0 -24 ${isHulk ? -34 : -26} -12 Z`} fill={p.hair} stroke={NOIR_INK_CONTOUR} strokeWidth={3} />
                )}
                {hero === "wanda" && (
                  <path d="M -26 -14 L -24 -44 L -8 -24 L 0 -36 L 8 -24 L 24 -44 L 26 -14" fill="#DC2626" stroke="#FF3355" strokeWidth={2.5} strokeLinejoin="round" />
                )}
                {hero === "monica" && (
                  <rect x={-22} y={-8} width={44} height={8} rx={2} fill="#38E8FF" />
                )}
                {/* Closed serene/dormant stasis eyes */}
                {hero !== "wolverine" && hero !== "monica" && (
                  <g stroke={NOIR_INK_CONTOUR} strokeWidth={2.6} strokeLinecap="round">
                    <path d="M -16 -2 Q -10 2 -4 -2" fill="none" />
                    <path d="M 4 -2 Q 10 2 16 -2" fill="none" />
                  </g>
                )}
              </g>
            </g>
          );
        })()}
      </g>

      {/* Rising emerald fluid bubbles */}
      {Array.from({ length: 8 }).map((_, i) => {
        const bx = ((i * 53) % 160) - 80;
        const by = 200 - (((i * 77) + frame * (2.2 + (i % 3) * 0.8)) % 400);
        return <circle key={i} cx={bx} cy={by} r={3 + (i % 3) * 2.2} fill={accent} opacity={0.42} />;
      })}

      {/* Specular curved glass highlight bars */}
      <line x1={-84} y1={-210} x2={-84} y2={208} stroke="#FFFFFF" strokeWidth={7} opacity={0.18} strokeLinecap="round" />
      <line x1={-66} y1={-210} x2={-66} y2={208} stroke="#FFFFFF" strokeWidth={2.5} opacity={0.28} strokeLinecap="round" />

      {/* Heavy steel containment caps & status lamps */}
      <rect x={-128} y={-250} width={256} height={34} rx={8} fill="#1E293B" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
      <rect x={-128} y={216} width={256} height={38} rx={8} fill="#1E293B" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
      <circle cx={-92} cy={235} r={6} fill={accent} opacity={pulse} />
      <circle cx={92} cy={235} r={6} fill={accent} opacity={pulse} />
    </g>
  );
};

/* ============================================================================
 * 7. SAVAGE LAND — MUSCULAR RED HULKS RIDING HORNED/ARMORED T-REX DINOSAURS
 *    (ZERO red blobs, ZERO pill arms, ZERO green canoe dinos!)
 * ============================================================================ */

export const RedHulkDinoCast: React.FC<{
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  flipX?: boolean;
}> = ({ frame, x = 960, y = 660, scale = 1, flipX = false }) => {
  const stride = Math.sin(frame * 0.24);
  const bounce = Math.abs(stride) * -10;
  return (
    <g transform={`translate(${x.toFixed(1)} ${(y + bounce).toFixed(1)}) scale(${(flipX ? -scale : scale).toFixed(3)} ${scale.toFixed(3)})`}>
      {/* Dark backlit back T-Rex leg */}
      <path
        d={`M -96 72 Q -148 118 ${-132 - stride * 26} 188 L ${-156 - stride * 34} 228 L ${-92 - stride * 36} 274 L ${-22 - stride * 36} 274 L ${-64 - stride * 26} 226 L ${-48 - stride * 18} 174 L -6 84 Z`}
        fill="#080D0B"
        stroke={NOIR_INK_CONTOUR}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />
      {/* Heavy dramatic backlit T-Rex silhouette — curved arched muscular neck, roaring deep jaw, dorsal osteoderm crest */}
      <path
        d="M -520 74 Q -360 44 -208 16 Q -62 -36 86 -38 Q 168 -44 218 -126 Q 248 -182 326 -196 Q 386 -202 422 -148 L 392 -118 Q 332 -128 296 -112 Q 332 -88 398 -68 L 372 -28 Q 292 -40 250 -64 Q 214 26 112 96 Q 4 148 -146 138 Q -346 130 -520 74 Z"
        fill="#111A16"
        stroke={NOIR_INK_CONTOUR}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      {/* Razor volcanic amber rim light tracing back, crest & brow */}
      <path
        d="M -478 66 Q -286 24 -128 -18 Q 48 -42 128 -44 Q 204 -106 244 -176 Q 324 -198 412 -148"
        fill="none"
        stroke="#FFAE42"
        strokeWidth={5.5}
        strokeLinecap="round"
        opacity={0.85}
      />
      {/* Solid jagged armored dorsal spine ridge */}
      <path
        d="M -310 24 L -286 -6 L -256 16 L -226 -16 L -190 8 L -158 -28 L -120 -6 L -84 -42 L -46 -18 L -8 -48 L 34 -24 L 78 -56 L 118 -34 L 166 -74 L 194 -58 L 222 -104"
        fill="#0A110E"
        stroke="#EA580C"
        strokeWidth={2.8}
        strokeLinejoin="round"
      />
      {/* Curved roaring fangs & glowing eye */}
      <path d="M 308 -124 L 318 -100 L 330 -122 L 344 -96 L 358 -118 L 374 -92 L 388 -114" fill="#E2E8F0" />
      <path d="M 294 -64 L 308 -86 L 324 -58 L 342 -78 L 358 -48" fill="#CBD5E1" />
      <polygon points="274,-162 308,-168 298,-146 278,-150" fill="#FDE047" />
      {/* Tiny fierce T-Rex forelimb */}
      <path d="M 122 52 L 162 84 L 196 72" fill="none" stroke="#192620" strokeWidth={18} strokeLinecap="round" />
      {/* Powerful muscular foreground T-Rex haunch, calf & 3-clawed stomp */}
      <path
        d={`M -68 58 Q -128 118 ${-74 + stride * 28} 192 L ${-4 + stride * 34} 232 L ${-24 + stride * 38} 274 L ${84 + stride * 38} 274 L ${48 + stride * 28} 226 L ${24 + stride * 22} 174 Q 44 106 16 58 Z`}
        fill="#16221C"
        stroke={NOIR_INK_CONTOUR}
        strokeWidth={5.5}
        strokeLinejoin="round"
      />
      <path d={`M -64 62 Q -114 114 ${-64 + stride * 26} 184`} fill="none" stroke="#FFAE42" strokeWidth={3.5} opacity={0.48} />

      {/* Thick dark leather reins sweeping taut from roaring jaw up to Hulk's fist */}
      <path d="M 274 -116 Q 194 -92 156 -116" fill="none" stroke="#261A14" strokeWidth={10} strokeLinecap="round" />
      <path d="M 274 -116 Q 194 -92 156 -116" fill="none" stroke="#D97706" strokeWidth={3} strokeLinecap="round" opacity={0.75} />

      {/* Massive Backlit Muscular Red Hulk Silhouette (curved traps, delts, biceps, fierce jaw — ZERO hexagon chest!) */}
      <g transform="translate(8 -124)">
        {/* Sweeping hunched trapezius, wide lats & armored waist gripping saddle */}
        <path
          d="M -112 114 Q -146 38 -128 -26 Q -108 -96 -44 -110 Q 0 -116 48 -106 Q 112 -88 134 -24 Q 148 34 102 114 Q 32 138 -36 136 Z"
          fill="#2B090A"
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={5.5}
          strokeLinejoin="round"
        />
        {/* Lit crimson pectoral & shoulder deltoid mass */}
        <path
          d="M -104 94 Q -132 32 -114 -24 Q -96 -84 -36 -96 L -8 106 Z"
          fill="#8C181C"
          opacity={0.94}
        />
        {/* Razor golden-orange fire rim along massive traps & back */}
        <path d="M -124 -22 Q -106 -90 -42 -106 Q 0 -112 38 -104" fill="none" stroke="#FDE047" strokeWidth={6} strokeLinecap="round" opacity={0.9} />
        {/* Sculpted muscular back/left arm with real curved deltoid & flexed bicep */}
        <path
          d="M -106 -42 Q -162 -28 -166 30 Q -168 72 -118 96 L -90 74 Q -122 52 -118 22 Q -114 -4 -76 -14 Z"
          fill="#991B1B"
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={5}
        />
        {/* Forward reaching muscular arm hauling reins */}
        <path
          d="M 88 -42 Q 146 -46 168 -4 L 154 22 Q 124 -6 84 6 Z"
          fill="#5B0F12"
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={5}
        />
        <circle cx={162} cy={8} r={20} fill="#7F1D1D" stroke={NOIR_INK_CONTOUR} strokeWidth={4} />
        {/* Massive thick neck & fierce shadowed angular Hulk head */}
        <path d="M -42 -162 Q -6 -196 42 -162 L 50 -98 Q 18 -64 -26 -68 L -48 -104 Z" fill="#450A0A" stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} strokeLinejoin="round" />
        <path d="M -40 -158 Q -8 -186 24 -168 L -4 -76 L -26 -68 L -46 -104 Z" fill="#B91C1C" />
        <path d="M -38 -156 Q -8 -186 22 -168" fill="none" stroke="#FDE047" strokeWidth={4} strokeLinecap="round" opacity={0.85} />
        {/* Glowing amber fierce Hulk eye slits & grit teeth */}
        <polygon points="-24,-130 -2,-120 -8,-112 -24,-116" fill="#FEF08A" />
        <polygon points="28,-130 6,-120 12,-112 28,-116" fill="#FEF08A" />
        <path d="M -18 -96 Q 2 -102 22 -96 L 18 -84 Q 0 -88 -14 -84 Z" fill="#F8FAFC" />
      </g>
    </g>
  );
};

/* ============================================================================
 * 8. STARK SOLUTIONS TONY — REFINED BENCHMARK PORTRAIT
 *    (Balanced forehead, layered tousled RDJ hair, sculpted jawline, 5-pt harness)
 * ============================================================================ */

export const StarkSolutionsTonyCast: React.FC<{
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  eyesOpen?: number;
  visorGlint?: boolean;
  tiltDeg?: number;
  speaking?: boolean;
  visemeSpans?: readonly VisemeSpan[];
  light?: ComputedLightVector;
}> = ({ frame, x = 960, y = 600, scale = 1, eyesOpen = 1, visorGlint = true, tiltDeg = -2.5, speaking = false, visemeSpans, light }) => {
  const uid = sanitizeId(useId());
  const ml = computeMicroLife(frame, 1.8);
  const lv = light ?? defaultLight("cyan", "left");
  const openAmt = clamp(eyesOpen, 0.15, 1);
  const viseme = getViseme(frame, visemeSpans, speaking);
  const blinking = openAmt > 0.7 && isBlinking(ml.actF, 29);

  return (
    <g transform={`translate(${x.toFixed(1)} ${(y + ml.breathY * 0.6).toFixed(1)}) rotate(${(tiltDeg + ml.headTilt * 0.4).toFixed(2)}) scale(${scale.toFixed(3)})`}>
      <defs>
        <linearGradient id={`tk-skin-${uid}`} x1="0%" y1="12%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#E69A6B" />
          <stop offset="46%" stopColor="#B86B43" />
          <stop offset="100%" stopColor="#2E150E" />
        </linearGradient>
        <clipPath id={`tk-face-${uid}`}>
          <path d="M -94 -120 C -98 -192 98 -192 94 -120 L 88 -26 Q 80 68 38 94 L 0 106 L -38 94 Q -80 68 -88 -26 Z" />
        </clipPath>
      </defs>

      {/* Broad Crimson-and-Charcoal Flight Suit dropping off-frame */}
      <path d="M -278 500 Q -252 146 -122 40 L 122 40 Q 252 146 278 500 Z" fill="#6E1D1B" stroke={NOIR_INK_CONTOUR} strokeWidth={6} />
      <path d="M 10 40 L 122 40 Q 252 146 278 500 L -18 500 Z" fill="#2A0908" opacity={0.62} />
      {/* Charcoal tactical shoulder armor + collar ring */}
      <path d="M -230 490 L -174 88 L -78 46 L -60 490 Z" fill="#1D222B" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
      <path d="M 230 490 L 174 88 L 78 46 L 60 490 Z" fill="#101319" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
      <path d="M -104 28 Q 0 70 104 28 L 90 88 Q 0 122 -90 88 Z" fill="#262C36" stroke={NOIR_INK_CONTOUR} strokeWidth={5} />
      {/* 5-point flight harness + silver rotary latch buckle */}
      <path d="M -128 38 L -58 46 L -30 300 L -88 300 Z M 128 38 L 58 46 L 30 300 L 88 300 Z" fill="#232833" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
      <rect x={-96} y={222} width={192} height={40} rx={6} fill="#14181F" stroke={NOIR_INK_CONTOUR} strokeWidth={4} />
      <circle cx={0} cy={242} r={38} fill="#CBD4D9" stroke={NOIR_INK_CONTOUR} strokeWidth={4.8} />
      <circle cx={0} cy={242} r={19} fill="#64707A" stroke={NOIR_INK_CONTOUR} strokeWidth={3} />
      {[-84, 84].map((lx) => (
        <rect key={lx} x={lx - 22} y={136} width={44} height={28} rx={4} fill="#DCE4EA" stroke={NOIR_INK_CONTOUR} strokeWidth={3.2} />
      ))}
      <path d="M 124 44 Q 240 144 268 460" fill="none" stroke="#38E8FF" strokeWidth={6} opacity={0.78} />

      {/* Neck bridge */}
      <path d="M -46 -18 L 46 -18 L 54 48 L -54 48 Z" fill="#9E5B3A" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
      <NoirAmbientShadow cx={0} cy={52} rx={76} ry={18} blurStdDev={8} opacity={0.55} />

      {/* Balanced Sculpted Head (NO oversized forehead!) */}
      <g transform={`translate(0 ${(-92 + ml.headBobY).toFixed(1)})`}>
        {/* Ears */}
        <ellipse cx={-94} cy={-24} rx={14} ry={26} fill="#DF9263" stroke={NOIR_INK_CONTOUR} strokeWidth={4.2} />
        <ellipse cx={94} cy={-24} rx={14} ry={26} fill="#361810" stroke={NOIR_INK_CONTOUR} strokeWidth={4.2} />

        {/* Sculpted angular RDJ jaw & cheekbones */}
        <path d="M -94 -120 C -98 -192 98 -192 94 -120 L 88 -26 Q 80 68 38 94 L 0 106 L -38 94 Q -80 68 -88 -26 Z" fill={`url(#tk-skin-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={5.2} />
        <g clipPath={`url(#tk-face-${uid})`}>
          <path d="M -100 -128 Q -48 -134 -24 -72 Q -60 -34 -34 18 Q -74 36 -40 104 L -112 104 Z" fill="#EE9E6B" opacity={0.62} />
          <path d="M 8 -184 Q 32 -104 14 -44 Q 40 -10 20 26 Q 42 62 14 114 L 116 114 L 116 -184 Z" fill="#200F0A" opacity={0.68} />
          {/* Subtle crash soot smudges blended softly */}
          <ellipse cx={-56} cy={14} rx={26} ry={11} fill="#141010" opacity={0.14} />
          <ellipse cx={46} cy={-12} rx={24} ry={9} fill="#120E0E" opacity={0.14} />
        </g>

        {/* Rich fuller layered tousled dark RDJ hair lowered nicely to shorten forehead! */}
        <path
          d="M -112 -74 C -124 -138 -116 -196 -74 -216 C -42 -232 8 -234 48 -220 C 96 -202 122 -156 112 -76 L 98 -28 L 88 -34 C 92 -66 90 -96 76 -112 C 58 -124 34 -116 14 -102 Q -4 -128 -28 -112 C -52 -124 -74 -116 -86 -98 C -94 -82 -92 -58 -88 -32 L -98 -28 Z"
          fill="#181210"
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        <path d="M -86 -124 C -62 -176 -10 -206 46 -188 M -52 -160 Q 4 -198 68 -166 M -94 -94 Q -52 -140 -12 -122 M 18 -134 Q 58 -150 92 -106" fill="none" stroke="#4D3A32" strokeWidth={5} strokeLinecap="round" opacity={0.78} />
        <path d="M 16 -226 C 72 -214 114 -172 110 -84" fill="none" stroke={lv.accentHex} strokeWidth={5.2} strokeLinecap="round" opacity={0.86} />

        {/* Narrowed expressive eyes */}
        {[-42, 42].map((ex) => (
          <g key={ex}>
            {blinking || openAmt < 0.25 ? (
              <path d={`M ${ex - 22} -24 Q ${ex} -15 ${ex + 22} -24`} fill="none" stroke={NOIR_INK_CONTOUR} strokeWidth={5} strokeLinecap="round" />
            ) : (
              <>
                <path d={`M ${ex - 24} -24 Q ${ex} ${(-24 - 12 * openAmt).toFixed(1)} ${ex + 24} -24 Q ${ex} ${(-24 + 10 * openAmt).toFixed(1)} ${ex - 24} -24 Z`} fill="#F8FAFC" stroke={NOIR_INK_CONTOUR} strokeWidth={3.8} />
                <circle cx={ex + 1} cy={-24} r={7.2} fill="#3B2316" />
                <circle cx={ex + 1} cy={-24} r={3.4} fill="#0F0B0A" />
                <circle cx={ex - 2} cy={-26.5} r={2.2} fill="#FFFFFF" />
              </>
            )}
            <path d={ex < 0 ? "M -72 -48 L -18 -40 L -22 -32 L -70 -39 Z" : "M 72 -48 L 18 -40 L 22 -32 L 70 -39 Z"} fill="#181210" />
          </g>
        ))}

        {/* Sculpted nose bridge */}
        <path d="M -2 -22 L 8 16 L -4 24" fill="none" stroke="#3B1A10" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />

        {/* Stern tight mouth & sculpted Stark goatee (zero grin!) */}
        <path d="M -40 42 Q -18 36 0 38 Q 18 36 40 42 L 36 48 Q 0 43 -36 48 Z" fill="#181210" />
        <path d="M -26 62 Q -22 88 -10 98 L 0 101 L 10 98 Q 22 88 26 62 Q 14 72 0 74 Q -14 72 -26 62 Z" fill="#181210" />
        <g transform="translate(0 54)">
          <NoirVisemeMouth viseme={viseme} mood="stern" scale={0.92} />
        </g>

        {visorGlint && (
          <g opacity={0.34}>
            <path d="M -78 -42 L 78 -42 L 68 -8 L -68 -8 Z" fill="#38E8FF" stroke="#E0F7FF" strokeWidth={2} />
            <line x1={-56} y1={-36} x2={-22} y2={-14} stroke="#FFFFFF" strokeWidth={3.5} opacity={0.78} />
          </g>
        )}
      </g>
    </g>
  );
};

/* ============================================================================
 * 9. SHARED SCULPTED COMIC-NOIR ANATOMY & LIGHTING HELPERS
 *    (Natural hairlines, sculpted jaw/nose/brows, 4-tone cel shading,
 *     ZERO egg foreheads, ZERO tiny folded T-Rex arms, ZERO floating heads!)
 * ============================================================================ */

const SculptedNose: React.FC<{
  x?: number;
  y?: number;
  length?: number;
  width?: number;
  shadowColor?: string;
  highlightColor?: string;
  opacity?: number;
}> = ({
  x = 0,
  y = -24,
  length = 42,
  width = 14,
  shadowColor = "#3B1B12",
  highlightColor = "#FBE2C6",
  opacity = 0.56,
}) => (
  <g transform={`translate(${x} ${y})`}>
    <path
      d={`M -2 0 L ${(-width * 0.4).toFixed(1)} ${(length * 0.65).toFixed(1)} L ${(width * 0.55).toFixed(1)} ${(length * 0.88).toFixed(1)} L ${(-width * 0.2).toFixed(1)} ${length.toFixed(1)}`}
      fill="none"
      stroke={shadowColor}
      strokeWidth={4.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d={`M ${(width * 0.1).toFixed(1)} ${(length * 0.78).toFixed(1)} L ${(width * 0.8).toFixed(1)} ${(length * 0.88).toFixed(1)} L ${(width * 0.1).toFixed(1)} ${length.toFixed(1)}`}
      fill={shadowColor}
      opacity={0.48}
    />
    <path
      d={`M -5 4 L ${(-width * 0.55).toFixed(1)} ${(length * 0.62).toFixed(1)} L -2 ${(length * 0.82).toFixed(1)}`}
      fill="none"
      stroke={highlightColor}
      strokeWidth={2.2}
      strokeLinecap="round"
      opacity={opacity}
    />
  </g>
);

const SculptedAlmondEyePair: React.FC<{
  y?: number;
  spread?: number;
  irisColor: string;
  scleraColor?: string;
  browColor: string;
  browTilt?: number;
  gazeX?: number;
  gazeY?: number;
  pupilScale?: number;
  blinking?: boolean;
  shocked?: boolean;
  glowColor?: string;
  eyeWidth?: number;
}> = ({
  y = -28,
  spread = 40,
  irisColor,
  scleraColor = "#F4F7FA",
  browColor,
  browTilt = 8,
  gazeX = 0,
  gazeY = 0,
  pupilScale = 1,
  blinking = false,
  shocked = false,
  glowColor,
  eyeWidth = 24,
}) => {
  const gx = clamp(gazeX, -6, 6);
  const gy = clamp(gazeY, -4, 4);
  const openH = shocked ? 14.5 : 10.2;
  const pupilR = clamp((shocked ? 3.0 : 4.2) * pupilScale, 2.0, 5.4);
  const irisR = clamp((shocked ? 6.2 : 7.6) * Math.max(0.75, pupilScale), 4.8, 8.8);
  return (
    <g>
      {[-spread, spread].map((ex) => {
        const isLeft = ex < 0;
        const browOuterY = y - (shocked ? 27 : 22) - browTilt * 0.3;
        const browInnerY = y - (shocked ? 32 : 20) + browTilt;
        const browPath = isLeft
          ? `M ${ex - eyeWidth - 6} ${browOuterY} Q ${ex} ${browOuterY - (shocked ? 9 : 4)} ${ex + eyeWidth + 4} ${browInnerY} L ${ex + eyeWidth} ${browInnerY + 9} Q ${ex} ${browOuterY + 4} ${ex - eyeWidth - 4} ${browOuterY + 9} Z`
          : `M ${ex + eyeWidth + 6} ${browOuterY} Q ${ex} ${browOuterY - (shocked ? 9 : 4)} ${ex - eyeWidth - 4} ${browInnerY} L ${ex - eyeWidth} ${browInnerY + 9} Q ${ex} ${browOuterY + 4} ${ex + eyeWidth + 4} ${browOuterY + 9} Z`;
        return (
          <g key={ex}>
            {glowColor && <circle cx={ex} cy={y} r={30} fill={glowColor} opacity={0.18} />}
            {blinking ? (
              <path d={`M ${ex - eyeWidth} ${y} Q ${ex} ${y + 9} ${ex + eyeWidth} ${y}`} fill="none" stroke={NOIR_INK_CONTOUR} strokeWidth={4.8} strokeLinecap="round" />
            ) : (
              <>
                <path
                  d={`M ${ex - eyeWidth} ${y} Q ${ex} ${y - openH} ${ex + eyeWidth} ${y} Q ${ex} ${y + openH * 0.85} ${ex - eyeWidth} ${y} Z`}
                  fill={scleraColor}
                  stroke={NOIR_INK_CONTOUR}
                  strokeWidth={3.6}
                />
                <path
                  d={`M ${ex - eyeWidth + 2} ${y - 1} Q ${ex} ${y - openH + 1} ${ex + eyeWidth - 2} ${y - 1}`}
                  fill="none"
                  stroke="#0A0E14"
                  strokeWidth={shocked ? 2.4 : 4.2}
                  strokeLinecap="round"
                  opacity={0.75}
                />
                <circle cx={ex + gx} cy={y + gy * 0.6} r={irisR} fill={irisColor} />
                <circle cx={ex + gx * 1.1} cy={y + gy * 0.65} r={pupilR} fill="#080B0F" />
                <circle cx={ex + gx - 2.3} cy={y - 2.4 + gy * 0.5} r={2.2} fill="#FFFFFF" />
              </>
            )}
            <path d={browPath} fill={browColor} stroke={NOIR_INK_CONTOUR} strokeWidth={1.6} strokeLinejoin="round" />
          </g>
        );
      })}
    </g>
  );
};

/* Grounded layered comic hair crown — sits LOW on the forehead (natural proportions, zero egg head!) */
const GroundedComicHair: React.FC<{
  style: "short_hero" | "rugged_beard_hero" | "blonde_swept" | "braids_shuri" | "sleek_dark";
  baseColor: string;
  litColor: string;
  rimColor: string;
}> = ({ style, baseColor, litColor, rimColor }) => {
  if (style === "blonde_swept") {
    return (
      <g>
        <path
          d="M -104 -68 C -114 -128 -98 -182 -52 -198 C -12 -212 36 -210 74 -188 C 108 -166 116 -118 104 -64 L 90 -30 L 80 -44 C 84 -76 76 -104 54 -116 C 28 -128 -4 -118 -24 -100 C -44 -116 -72 -112 -86 -88 L -90 -34 Z"
          fill={baseColor}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={4.4}
          strokeLinejoin="round"
        />
        <path d="M -78 -118 Q -28 -174 44 -162 M -44 -152 Q 16 -184 74 -148" fill="none" stroke={litColor} strokeWidth={6} strokeLinecap="round" opacity={0.76} />
        <path d="M 10 -196 C 64 -188 108 -150 104 -78" fill="none" stroke={rimColor} strokeWidth={5} strokeLinecap="round" opacity={0.78} />
      </g>
    );
  }
  if (style === "braids_shuri") {
    return (
      <g>
        <path
          d="M -98 -72 C -106 -128 -88 -178 -44 -194 C -4 -208 44 -206 78 -182 C 102 -162 108 -116 98 -70 L 86 -74 C 84 -102 68 -118 42 -116 Q 0 -106 -42 -116 C -68 -118 -84 -102 -86 -74 Z"
          fill={baseColor}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={4.4}
        />
        {/* Braided locs framing both temples */}
        <path d="M -94 -82 L -108 16 M -84 -80 L -94 34 M 94 -82 L 108 16 M 84 -80 L 94 34" stroke="#1E1824" strokeWidth={13} strokeLinecap="round" />
        <path d="M -94 -82 L -108 16 M 94 -82 L 108 16" stroke="#D9A842" strokeWidth={3.5} strokeDasharray="8 12" strokeLinecap="round" />
        <path d="M -68 -134 Q -10 -174 58 -154 M -44 -160 Q 12 -184 72 -140" fill="none" stroke={litColor} strokeWidth={4} strokeLinecap="round" opacity={0.62} />
        <path d="M 10 -196 C 64 -188 100 -148 98 -82" fill="none" stroke={rimColor} strokeWidth={4.8} strokeLinecap="round" opacity={0.78} />
      </g>
    );
  }
  if (style === "rugged_beard_hero") {
    return (
      <g>
        <path
          d="M -108 -68 C -118 -130 -106 -184 -66 -202 C -26 -218 22 -218 62 -200 C 102 -180 116 -128 108 -64 L 94 -26 L 84 -38 C 88 -70 80 -98 60 -110 C 36 -120 12 -108 -6 -94 C -18 -116 -46 -118 -72 -106 C -88 -96 -90 -68 -86 -36 L -96 -26 Z"
          fill={baseColor}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={4.6}
          strokeLinejoin="round"
        />
        <path d="M -82 -122 C -54 -172 -4 -192 52 -176 M -52 -156 Q 6 -188 72 -152 M -20 -104 Q -42 -124 -70 -112" fill="none" stroke={litColor} strokeWidth={5.2} strokeLinecap="round" opacity={0.74} />
        <path d="M 18 -204 C 70 -194 110 -150 106 -76" fill="none" stroke={rimColor} strokeWidth={5.2} strokeLinecap="round" opacity={0.82} />
      </g>
    );
  }
  // short_hero & sleek_dark
  return (
    <g>
      <path
        d="M -102 -74 C -112 -134 -96 -184 -54 -200 C -14 -214 38 -212 74 -190 C 104 -170 110 -122 102 -72 L 90 -38 L 82 -48 C 84 -78 74 -102 52 -108 C 20 -114 -16 -112 -52 -108 C -74 -102 -84 -78 -82 -48 L -90 -38 Z"
        fill={baseColor}
        stroke={NOIR_INK_CONTOUR}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />
      <path d="M -78 -128 Q -18 -172 56 -156 M -52 -158 Q 10 -188 72 -148" fill="none" stroke={litColor} strokeWidth={4.5} strokeLinecap="round" opacity={0.68} />
      <path d="M 12 -200 C 66 -192 104 -152 102 -80" fill="none" stroke={rimColor} strokeWidth={5} strokeLinecap="round" opacity={0.8} />
    </g>
  );
};

/* ============================================================================
 * 10. FULL CAST PARITY BENCHMARK RIGS
 *     (Wolverine, Deadpool, Magneto, Reed, Sue, Steve, Thor, Xavier, Factions)
 * ============================================================================ */

export const WolverineCast: React.FC<{
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  pose?: "charge" | "slash" | "guard";
  light?: ComputedLightVector;
  triggerFrame?: number;
}> = ({ frame, x = 620, y = 630, scale = 1, pose = "charge", light, triggerFrame = 0 }) => {
  const uid = sanitizeId(useId());
  const ml = computeMicroLife(frame, 0.7);
  const lv = light ?? defaultLight("amber", "right");
  return (
    <g transform={`translate(${x.toFixed(1)} ${(y + ml.breathY).toFixed(1)}) rotate(${pose === "charge" ? -4 : pose === "slash" ? 3 : 0}) scale(${scale.toFixed(3)})`}>
      <defs>
        <linearGradient id={`wv-suit-${uid}`} x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#E6B82E" />
          <stop offset="48%" stopColor="#B88814" />
          <stop offset="100%" stopColor="#3B2905" />
        </linearGradient>
        <linearGradient id={`wv-skin-${uid}`} x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#EA9E6E" />
          <stop offset="56%" stopColor="#B56C44" />
          <stop offset="100%" stopColor="#361A10" />
        </linearGradient>
      </defs>
      {/* Broad muscular shoulders dropping cleanly off-frame (no clipped/tiny stub arms!) */}
      <path d="M -292 504 Q -268 124 -132 32 L 132 32 Q 268 124 292 504 Z" fill={`url(#wv-suit-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 10 32 L 132 32 Q 268 124 292 504 L -18 504 Z" fill="#1C1405" opacity={0.58} />
      <path d="M -166 112 L -56 186 L -74 390 L -132 390 L -128 218 Z M 166 112 L 56 186 L 74 390 L 132 390 L 128 218 Z" fill="#101E44" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} strokeLinejoin="round" />
      <path d="M -144 248 L -72 222 M -138 294 L -70 272 M 144 248 L 72 222 M 138 294 L 70 272" stroke="#1E3A8A" strokeWidth={12} strokeLinecap="round" />
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          {/* Muscular upper arms descending off-frame */}
          <path d="M 158 112 Q 252 146 306 324 L 326 504 L 204 504 L 180 284 Z" fill="#B87650" stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} />
          <path d="M 106 42 Q 208 20 276 112 L 250 180 Q 172 142 96 114 Z" fill="#152B66" stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} strokeLinejoin="round" />
          <path d="M 122 56 Q 198 40 254 114" fill="none" stroke={side < 0 ? lv.accentHex : "#3B82F6"} strokeWidth={4} strokeLinecap="round" opacity={side < 0 ? 0.8 : 0.45} />
        </g>
      ))}
      <rect x={-148} y={366} width={296} height={42} rx={6} fill="#7F1D1D" stroke={NOIR_INK_CONTOUR} strokeWidth={4.8} />
      <rect x={-38} y={360} width={76} height={54} rx={6} fill="#991B1B" stroke="#EAB308" strokeWidth={3.5} />
      <text x={0} y={401} textAnchor="middle" fontFamily="Impact, sans-serif" fontSize={36} fill="#F8FAFC">X</text>
      {/* Dynamic slashing gloved forearm rising cleanly past right shoulder with claws outward! */}
      <g transform={`translate(${pose === "slash" ? 168 : 160} ${pose === "slash" ? 168 : 196}) rotate(${pose === "slash" ? 14 : 8})`}>
        <path d="M -24 220 L 2 34 L 58 46 L 34 228 Z" fill="#152B66" stroke={NOIR_INK_CONTOUR} strokeWidth={5.2} />
        <ellipse cx={28} cy={26} rx={36} ry={28} fill="#1E3A8A" stroke={NOIR_INK_CONTOUR} strokeWidth={4.8} />
        <path d="M -2 18 L 48 18 M 0 32 L 50 32" stroke={NOIR_INK_CONTOUR} strokeWidth={3} />
        {[-16, 0, 16].map((oy) => {
          const sniktLen = clamp((frame - triggerFrame) / 10, 0.25, 1);
          const glintY = -((frame * 9) % 190);
          return (
            <g key={oy} transform={`translate(${26 + oy} 2) rotate(10) scale(1 ${sniktLen.toFixed(3)})`}>
              <polygon points="-4,0 -2,-164 0,-196 3,-164 4,0" fill="#E2E8F0" stroke={NOIR_INK_CONTOUR} strokeWidth={2.4} />
              <line x1={-1} y1={-6} x2={-0.5} y2={-160} stroke="#FFFFFF" strokeWidth={1.6} opacity={0.9} />
              <circle cx={0} cy={glintY} r={5.5} fill="#FFFFFF" opacity={0.85} />
            </g>
          );
        })}
        {pose === "slash" && <NoirActionSmearArc frame={frame} triggerFrame={triggerFrame + 2} startX={-40} startY={-180} endX={140} endY={-10} color="#FDE047" strokeWidth={22} />}
      </g>
      <path d="M -52 -16 L 52 -16 L 62 56 L -62 56 Z" fill="#9A5B3A" stroke={NOIR_INK_CONTOUR} strokeWidth={4.8} />
      <NoirAmbientShadow cx={0} cy={58} rx={94} ry={22} blurStdDev={10} opacity={0.62} />
      {/* Head + Full Domed Winged Cowl (ZERO bald top scalp peeking out!) */}
      <g transform={`translate(0 ${(-92 + ml.headBobY).toFixed(1)}) rotate(${ml.headTilt.toFixed(2)})`}>
        <path d="M -94 -108 C -102 -206 102 -206 94 -108 L 88 -8 Q 74 82 0 104 Q -74 82 -88 -8 Z" fill={`url(#wv-skin-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} />
        <path d="M 6 -202 C 60 -198 96 -158 94 -108 L 88 -8 Q 74 82 0 104 Z" fill="#2A120B" opacity={0.54} />
        <path d="M -72 22 Q 0 92 72 22 L 58 84 Q 0 112 -58 84 Z" fill="#1F1613" opacity={0.58} />
        {/* Full blue cowl wrapping smoothly over top skull + sweeping wing fins */}
        <path
          d="M -98 -88 C -108 -134 -138 -182 -192 -234 L -88 -164 C -46 -212 46 -212 88 -164 L 192 -234 C 138 -182 108 -134 98 -88 L 78 -36 L 22 -64 L 0 -22 L -22 -64 L -78 -36 Z"
          fill="#101E44"
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={5.6}
          strokeLinejoin="round"
        />
        <path d="M -188 -228 L -84 -160 L -94 -94 Z" fill="#25489E" opacity={0.58} />
        <path d="M 188 -228 L 84 -160 L 94 -94 Z" fill="#091126" opacity={0.74} />
        <path d="M -42 -194 Q 0 -206 42 -194" fill="none" stroke="#3B82F6" strokeWidth={4} opacity={0.55} />
        <polygon points="-70,-54 -14,-34 -22,-16 -68,-26" fill="#F8FAFC" stroke={NOIR_INK_CONTOUR} strokeWidth={3.4} />
        <polygon points="70,-54 14,-34 22,-16 68,-26" fill="#F8FAFC" stroke={NOIR_INK_CONTOUR} strokeWidth={3.4} />
        <SculptedNose y={-14} length={38} width={15} shadowColor="#3B1A10" highlightColor="#F8C894" />
        <g transform="translate(0 54)"><NoirVisemeMouth viseme="B" mood="furious" scale={1.04} /></g>
        <path d="M -188 -228 L -84 -158" fill="none" stroke={lv.accentHex} strokeWidth={4.5} opacity={0.8} />
      </g>
    </g>
  );
};

export const DeadpoolCast: React.FC<{
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  holdingBomb?: boolean;
  light?: ComputedLightVector;
}> = ({ frame, x = 1280, y = 620, scale = 1, holdingBomb = false, light }) => {
  const uid = sanitizeId(useId());
  const ml = computeMicroLife(frame, 1.4);
  const lv = light ?? defaultLight("crimson", "left");
  const bombPulse = 0.65 + 0.35 * Math.sin(frame * 0.42);
  return (
    <g transform={`translate(${x.toFixed(1)} ${(y + ml.breathY).toFixed(1)}) rotate(3) scale(${scale.toFixed(3)})`}>
      <defs>
        <linearGradient id={`dp-suit-${uid}`} x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#B8242C" />
          <stop offset="50%" stopColor="#7A161D" />
          <stop offset="100%" stopColor="#2A0609" />
        </linearGradient>
        <radialGradient id={`dp-bomb-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="40%" stopColor="#FF3355" stopOpacity={0.9} />
          <stop offset="100%" stopColor="#FF3355" stopOpacity={0} />
        </radialGradient>
      </defs>
      {[-1, 1].map((side) => (
        <g key={side} transform={`rotate(${side * -34} 0 80)`}>
          <rect x={-10} y={-236} width={20} height={360} rx={5} fill="#1E293B" stroke={NOIR_INK_CONTOUR} strokeWidth={4} />
          <rect x={-11} y={-238} width={22} height={96} rx={4} fill="#3F1D24" stroke={NOIR_INK_CONTOUR} strokeWidth={3} />
          <path d="M -10 -224 L 10 -212 M -10 -200 L 10 -188 M -10 -176 L 10 -164" stroke="#E2E8F0" strokeWidth={3.2} />
          <rect x={-26} y={-146} width={52} height={14} rx={5} fill="#64748B" stroke={NOIR_INK_CONTOUR} strokeWidth={3} />
        </g>
      ))}
      <path d="M -258 492 Q -232 122 -114 32 L 114 32 Q 232 122 258 492 Z" fill={`url(#dp-suit-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={6} />
      <path d="M 10 32 L 114 32 Q 232 122 258 492 L -18 492 Z" fill="#1F0407" opacity={0.58} />
      <path d="M -230 144 L -158 64 L -94 128 L -116 490 L -216 490 Z M 230 144 L 158 64 L 94 128 L 116 490 L 216 490 Z" fill="#14181F" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
      <path d="M -106 42 L 66 368 M 106 42 L -66 368" fill="none" stroke="#181C24" strokeWidth={28} strokeLinecap="round" />
      <path d="M -106 42 L 66 368 M 106 42 L -66 368" fill="none" stroke="#334155" strokeWidth={6} strokeDasharray="16 14" />
      {[-92, -32, 32, 92].map((px) => (
        <rect key={px} x={px - 20} y={288} width={40} height={54} rx={5} fill="#3B251B" stroke={NOIR_INK_CONTOUR} strokeWidth={3.5} />
      ))}
      <circle cx={0} cy={176} r={22} fill="#181C24" stroke="#94A3B8" strokeWidth={4} />
      <NoirArticulatedArmIK shoulder={{ x: -174, y: 122 }} handTarget={holdingBomb ? { x: -58, y: 158 } : { x: -184, y: 230 }} upperColor="#8F1D24" forearmColor="#1F2937" handColor="#111827" handPose="grip" upperWidth={50} wristWidth={30} />
      <NoirArticulatedArmIK shoulder={{ x: 174, y: 122 }} handTarget={holdingBomb ? { x: 58, y: 158 } : { x: 192, y: 144 }} upperColor="#420B0F" forearmColor="#1F2937" handColor="#111827" handPose="grip" bendDir={-1} upperWidth={50} wristWidth={30} />
      {holdingBomb && (
        <g transform="translate(0 158)">
          <circle r={112} fill={`url(#dp-bomb-${uid})`} opacity={bombPulse * 0.85} />
          <circle r={42 + (frame % 24) * 2.4} fill="none" stroke="#FF3355" strokeWidth={3} opacity={clamp(1 - (frame % 24) / 24, 0, 0.7)} />
          <rect x={-62} y={-38} width={124} height={76} rx={12} fill="#1E293B" stroke={NOIR_INK_CONTOUR} strokeWidth={5} />
          <rect x={-50} y={-26} width={100} height={52} rx={7} fill="#0B1120" stroke="#64748B" strokeWidth={2.5} />
          {/* Containment coils */}
          <line x1={-32} y1={-24} x2={-32} y2={24} stroke="#38BDF8" strokeWidth={3.5} opacity={0.65} />
          <line x1={32} y1={-24} x2={32} y2={24} stroke="#38BDF8" strokeWidth={3.5} opacity={0.65} />
          <circle cx={0} cy={0} r={17 + Math.sin(frame * 0.52) * 3.5} fill="#FF3355" />
          <circle cx={0} cy={0} r={8} fill="#FFFFFF" />
          {/* Live blinking red antimatter LED beacon */}
          <circle cx={-38} cy={-16} r={5} fill={(Math.floor(frame / 5) % 2 === 0) ? "#FF1E42" : "#450A0A"} stroke="#F8FAFC" strokeWidth={1.2} />
          <path d="M 22 -14 L 40 -14 M 22 14 L 40 14" stroke="#FDE047" strokeWidth={3.5} strokeLinecap="round" />
        </g>
      )}
      <g transform={`translate(0 ${(-92 + ml.headBobY).toFixed(1)}) rotate(${ml.headTilt.toFixed(2)})`}>
        <path d="M -90 -106 C -98 -204 98 -204 90 -106 L 84 -8 Q 72 80 0 102 Q -72 80 -84 -8 Z" fill={`url(#dp-suit-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} />
        <path d="M 8 -200 C 60 -196 96 -156 90 -106 L 84 -8 Q 72 80 0 102 Z" fill="#1F0407" opacity={0.56} />
        <path d="M 0 -202 L 0 -92 M -26 -196 Q -18 -118 -24 -76 M 26 -196 Q 18 -118 24 -76" fill="none" stroke="#3F0B10" strokeWidth={2.4} opacity={0.62} />
        <path d="M -72 -88 Q -34 -120 -8 -66 L -12 8 Q -42 36 -76 2 Z M 72 -88 Q 34 -120 8 -66 L 12 8 Q 42 36 76 2 Z" fill="#11151B" stroke={NOIR_INK_CONTOUR} strokeWidth={3} />
        <polygon points="-60,-46 -18,-36 -22,-22 -58,-28" fill="#F8FAFC" />
        <polygon points="58,-58 16,-34 22,-18 62,-32" fill="#F8FAFC" />
        <SculptedNose y={-18} length={38} width={12} shadowColor="#3F0B10" highlightColor="#EF4444" opacity={0.36} />
        <path d="M -28 50 Q 0 38 28 46" fill="none" stroke="#3F0B10" strokeWidth={3.6} strokeLinecap="round" opacity={0.65} />
        <path d="M -82 -106 C -88 -176 -36 -196 0 -196" fill="none" stroke={lv.accentHex} strokeWidth={4.8} opacity={0.78} />
      </g>
    </g>
  );
};

export const MagnetoCast: React.FC<{
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  triggerBomb?: boolean;
  light?: ComputedLightVector;
}> = ({ frame, x = 960, y = 590, scale = 1, triggerBomb = false, light }) => {
  const uid = sanitizeId(useId());
  const ml = computeMicroLife(frame, 0.5);
  const lv = light ?? defaultLight("crimson", "right");
  const sway = (computeFollowThroughLag(frame, 30, 0, 3, "capeSettle") - 0.5) * 6;
  return (
    <g transform={`translate(${x.toFixed(1)} ${(y + ml.breathY).toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <defs>
        <radialGradient id={`mg-orb-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="32%" stopColor="#FF3355" />
          <stop offset="100%" stopColor="#7F1D1D" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`mg-helm-${uid}`} x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#A62148" />
          <stop offset="48%" stopColor="#6E142D" />
          <stop offset="100%" stopColor="#260510" />
        </linearGradient>
        <linearGradient id={`mg-skin-${uid}`} x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#E4B090" />
          <stop offset="56%" stopColor="#AD775C" />
          <stop offset="100%" stopColor="#2D1510" />
        </linearGradient>
      </defs>
      {/* Sweeping heavy crimson cloak */}
      <g transform={`rotate(${(sway * 0.35).toFixed(2)} 0 40)`}>
        <path d="M -386 520 Q -328 104 -154 24 L 154 24 Q 328 104 386 520 Z" fill="#460B1A" stroke={NOIR_INK_CONTOUR} strokeWidth={6} />
        <path d="M -364 510 Q -306 124 -140 34 L -64 510 Z" fill="#8C1D38" />
        <path d="M -212 110 L -256 508 M -126 122 L -144 508 M 142 120 L 188 508" stroke={NOIR_INK_CONTOUR} strokeWidth={5} opacity={0.5} />
        <path d="M -358 498 Q -304 124 -142 32" fill="none" stroke={lv.accentHex} strokeWidth={5.5} opacity={0.74} />
      </g>
      {/* Broad burgundy armored chestplate + pauldrons descending cleanly off-frame */}
      <path d="M -292 504 Q -262 126 -128 32 L 128 32 Q 262 126 292 504 Z" fill={`url(#mg-helm-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={6} />
      <path d="M 10 32 L 128 32 Q 262 126 292 504 L -18 504 Z" fill="#18040C" opacity={0.62} />
      <path d="M -118 100 L 0 218 L 118 100 L 136 396 L 0 434 L -136 396 Z" fill="#500F24" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} opacity={0.78} />
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path d="M 158 112 Q 248 144 300 322 L 320 504 L 198 504 L 176 286 Z" fill="#5E1228" stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} />
          <path d="M 108 54 Q 208 26 276 114 L 252 190 Q 178 160 102 124 Z" fill="#6E142D" stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} />
          <path d="M 122 68 Q 198 46 254 118" fill="none" stroke="#FB7185" strokeWidth={3.5} opacity={0.45} />
          <circle cx={126} cy={98} r={24} fill="#94A3B8" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
          <circle cx={126} cy={98} r={11} fill="#3F0A1B" />
        </g>
      ))}
      <path d="M -126 102 Q 0 156 126 102" fill="none" stroke="#CBD5E1" strokeWidth={8} strokeLinecap="round" opacity={0.75} />
      {/* High sculpted crimson armored collar & SOLID CONNECTED NECK (zero floating head!) */}
      <path d="M -104 6 Q 0 46 104 6 L 116 68 Q 0 104 -116 68 Z" fill="#3B0B1B" stroke={NOIR_INK_CONTOUR} strokeWidth={5} />
      <path d="M -52 -28 L 52 -28 L 62 46 L -62 46 Z" fill="#9E6A52" stroke={NOIR_INK_CONTOUR} strokeWidth={4.8} />
      <NoirAmbientShadow cx={0} cy={42} rx={84} ry={20} blurStdDev={10} opacity={0.66} />
      {triggerBomb && (
        <g transform="translate(0 184)">
          <circle r={138} fill={`url(#mg-orb-${uid})`} opacity={0.9} />
          <ellipse cx={0} cy={0} rx={124} ry={34} fill="none" stroke="#FF3355" strokeWidth={4.5} opacity={0.68} transform={`rotate(${(frame * 3) % 180})`} />
          <ellipse cx={0} cy={0} rx={108} ry={28} fill="none" stroke="#FDA4AF" strokeWidth={3} opacity={0.58} transform={`rotate(${(-frame * 2.5) % 180})`} />
          <circle r={28 + Math.sin(frame * 0.5) * 4} fill="#FFFFFF" stroke="#FF3355" strokeWidth={5} />
        </g>
      )}
      {/* Sculpted Head lowered slightly so jaw anchors cleanly into neck/collar! */}
      <g transform={`translate(0 ${(-72 + ml.headBobY).toFixed(1)}) rotate(${ml.headTilt.toFixed(2)})`}>
        <path d="M -92 -118 C -98 -196 98 -196 92 -118 L 86 -14 L 54 74 L 0 98 L -54 74 L -86 -14 Z" fill={`url(#mg-skin-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} />
        <path d="M 4 -192 C 60 -188 96 -154 92 -118 L 86 -14 L 54 74 L 0 98 Z" fill="#2A120E" opacity={0.58} />
        <path d="M -70 22 Q 0 88 70 22 L 56 76 Q 0 100 -56 76 Z" fill="#64748B" opacity={0.34} />
        <path d="M -52 10 L -64 36 M 52 10 L 64 36" stroke="#5A3326" strokeWidth={3.2} strokeLinecap="round" opacity={0.62} />
        {/* Sculpted helmet dome + winged cheek guards + brow horn arch */}
        <path d="M -116 -52 C -130 -216 130 -216 116 -52 L 98 -108 L 44 -70 L 0 -108 L -44 -70 L -98 -108 Z" fill={`url(#mg-helm-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={5.8} strokeLinejoin="round" />
        <path d="M -112 -74 L -120 48 L -84 58 L -78 -72 Z M 112 -74 L 120 48 L 84 58 L 78 -72 Z" fill="#4C0E20" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
        <path d="M -92 -114 Q 0 -164 92 -114" fill="none" stroke={lv.accentHex} strokeWidth={4.5} opacity={0.8} />
        {/* Crisp stern white/silver eyes (NO pink blush circles!) */}
        <SculptedAlmondEyePair y={-28} spread={40} irisColor={triggerBomb ? "#FF3355" : "#64748B"} scleraColor="#F8FAFC" browColor="#CBD5E1" browTilt={9} />
        <SculptedNose y={-24} length={44} width={14} shadowColor="#3B1A12" highlightColor="#F2CEB8" />
        <g transform="translate(0 54)"><NoirVisemeMouth viseme="X" mood="stern" scale={0.96} /></g>
      </g>
    </g>
  );
};

export const ReedRichardsCast: React.FC<{
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  brainwashed?: boolean;
  speaking?: boolean;
  visemeSpans?: readonly VisemeSpan[];
  light?: ComputedLightVector;
  gazeX?: number;
}> = ({ frame, x = 960, y = 600, scale = 1, brainwashed = false, speaking = false, visemeSpans, light, gazeX = 0 }) => {
  const uid = sanitizeId(useId());
  const ml = computeMicroLife(frame, 1.2);
  const lv = light ?? defaultLight(brainwashed ? "emerald" : "electricBlue", "right");
  const viseme = getViseme(frame, visemeSpans, speaking);
  const blinking = !brainwashed && isBlinking(ml.actF, 23);
  return (
    <g transform={`translate(${x.toFixed(1)} ${(y + ml.breathY).toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <defs>
        <linearGradient id={`rd-suit-${uid}`} x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#2E5FA1" />
          <stop offset="52%" stopColor="#1A3A68" />
          <stop offset="100%" stopColor="#09162B" />
        </linearGradient>
        <linearGradient id={`rd-skin-${uid}`} x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#E6AE8A" />
          <stop offset="54%" stopColor="#B87D5C" />
          <stop offset="100%" stopColor="#2E1A12" />
        </linearGradient>
      </defs>
      <path d="M -274 504 Q -246 122 -120 34 L 120 34 Q 246 122 274 504 Z" fill={`url(#rd-suit-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={6} />
      <path d="M 10 34 L 120 34 Q 246 122 274 504 L -18 504 Z" fill="#071122" opacity={0.6} />
      <path d="M -188 80 L -116 38 L 116 38 L 188 80 L 148 184 L 0 132 L -148 184 Z" fill="#132C52" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
      <path d="M -86 24 Q 0 68 86 24 L 78 66 Q 0 100 -78 66 Z" fill="#E2E8F0" stroke={NOIR_INK_CONTOUR} strokeWidth={4} opacity={0.9} />
      <path d="M -126 144 L -94 490 M 126 144 L 94 490" fill="none" stroke="#0C1C36" strokeWidth={8} />
      <circle cx={0} cy={176} r={34} fill="#0F172A" stroke="#E2E8F0" strokeWidth={5} />
      <text x={0} y={192} textAnchor="middle" fontFamily="Impact, sans-serif" fontSize={42} fill="#F8FAFC">4</text>
      <path d="M -122 38 Q -224 126 -256 462" fill="none" stroke={lv.accentHex} strokeWidth={5} opacity={0.76} />
      <path d="M -44 -14 L 44 -14 L 52 50 L -52 50 Z" fill="#9E6A4C" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
      <NoirAmbientShadow cx={0} cy={54} rx={78} ry={18} blurStdDev={9} opacity={0.56} />
      <g transform={`translate(0 ${((brainwashed ? -66 : -78) + ml.headBobY).toFixed(1)}) rotate(${(brainwashed ? 10 : ml.headTilt).toFixed(2)})`}>
        <ellipse cx={-92} cy={-26} rx={13} ry={24} fill="#D9A07E" stroke={NOIR_INK_CONTOUR} strokeWidth={4} />
        <ellipse cx={92} cy={-26} rx={13} ry={24} fill="#361D14" stroke={NOIR_INK_CONTOUR} strokeWidth={4} />
        <path d="M -92 -118 C -98 -188 98 -188 92 -118 L 86 -14 L 50 74 L 0 98 L -50 74 L -86 -14 Z" fill={`url(#rd-skin-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={5.2} />
        <path d="M 4 -184 C 58 -182 94 -154 92 -118 L 86 -14 L 50 74 L 0 98 Z" fill="#2A1610" opacity={0.58} />
        {/* Natural grounded hairline + subtle silver temple patches integrated inside hair! */}
        <GroundedComicHair style="sleek_dark" baseColor="#1C191A" litColor="#443B38" rimColor={lv.accentHex} />
        <path d="M -92 -82 C -88 -58 -82 -44 -76 -36 M 92 -82 C 88 -58 82 -44 76 -36" stroke="#CBD5E1" strokeWidth={7} strokeLinecap="round" opacity={0.9} />
        <path d="M -60 22 L -46 46 M 60 22 L 46 46" stroke="#6E4432" strokeWidth={2.5} opacity={0.45} />
        <SculptedAlmondEyePair
          y={-28}
          spread={40}
          irisColor={brainwashed ? "#35FF6A" : "#3B82F6"}
          scleraColor={brainwashed ? "#04160A" : "#F8FAFC"}
          browColor="#1C191A"
          browTilt={brainwashed ? 2 : 7}
          gazeX={gazeX}
          blinking={blinking}
          glowColor={brainwashed ? "#35FF6A" : undefined}
        />
        <SculptedNose y={-24} length={42} width={13} shadowColor="#3B1A12" highlightColor="#F8D2BA" />
        <path d="M -66 30 Q 0 88 66 30 L 52 76 Q 0 98 -52 76 Z" fill="#231814" opacity={0.28} />
        <g transform="translate(0 54)"><NoirVisemeMouth viseme={speaking ? viseme : "X"} mood={brainwashed ? "neutral" : "stern"} scale={0.9} /></g>
      </g>
    </g>
  );
};

export const SueStormCast: React.FC<{
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  shieldActive?: boolean;
  brainwashed?: boolean;
  light?: ComputedLightVector;
  gazeX?: number;
}> = ({ frame, x = 960, y = 600, scale = 1, shieldActive = false, brainwashed = false, light, gazeX = 0 }) => {
  const uid = sanitizeId(useId());
  const ml = computeMicroLife(frame, 1.9);
  const lv = light ?? defaultLight(brainwashed ? "emerald" : "cyan", "left");
  const blinking = !brainwashed && isBlinking(ml.actF, 31);
  return (
    <g transform={`translate(${x.toFixed(1)} ${(y + ml.breathY).toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <defs>
        <linearGradient id={`su-suit-${uid}`} x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#2B61A6" />
          <stop offset="52%" stopColor="#1A3A68" />
          <stop offset="100%" stopColor="#09162B" />
        </linearGradient>
        <linearGradient id={`su-skin-${uid}`} x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#F2CCB0" />
          <stop offset="56%" stopColor="#C99678" />
          <stop offset="100%" stopColor="#4A2B20" />
        </linearGradient>
        <radialGradient id={`su-shield-${uid}`} cx="50%" cy="62%" r="54%">
          <stop offset="0%" stopColor="#38E8FF" stopOpacity={0.04} />
          <stop offset="76%" stopColor="#38E8FF" stopOpacity={0.22} />
          <stop offset="100%" stopColor="#E0F7FF" stopOpacity={0.55} />
        </radialGradient>
      </defs>
      {/* Flowing golden-blonde back hair framing shoulders */}
      <path d="M -98 -128 C -132 -30 -142 96 -104 176 L 104 176 C 142 96 132 -30 98 -128 Z" fill="#9E7628" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
      {/* Broad athletic F4 shoulders dropping cleanly off-frame (ZERO tiny armpit arms!) */}
      <path d="M -252 504 Q -224 126 -108 34 L 108 34 Q 224 126 252 504 Z" fill={`url(#su-suit-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={6} />
      <path d="M 10 34 L 108 34 Q 224 126 252 504 L -16 504 Z" fill="#081426" opacity={0.58} />
      <path d="M -176 78 L -104 36 L 104 36 L 176 78 L 136 174 L 0 124 L -136 174 Z" fill="#132C52" stroke={NOIR_INK_CONTOUR} strokeWidth={4.2} />
      <path d="M -76 26 Q 0 64 76 26 L 68 62 Q 0 92 -68 62 Z" fill="#E2E8F0" stroke={NOIR_INK_CONTOUR} strokeWidth={3.8} opacity={0.92} />
      <circle cx={0} cy={166} r={30} fill="#0F172A" stroke="#E2E8F0" strokeWidth={4.6} />
      <text x={0} y={180} textAnchor="middle" fontFamily="Impact, sans-serif" fontSize={36} fill="#F8FAFC">4</text>
      {shieldActive && (
        <g opacity={0.76 + 0.16 * Math.sin(frame * 0.22)}>
          <path d="M -320 190 Q 0 -276 320 190 Q 0 248 -320 190 Z" fill={`url(#su-shield-${uid})`} />
          <path d="M -320 190 Q 0 -276 320 190" fill="none" stroke="#38E8FF" strokeWidth={6} strokeDasharray="28 12" />
          <path d="M -284 156 Q 0 -224 284 156" fill="none" stroke="#E0F7FF" strokeWidth={2.5} opacity={0.7} />
        </g>
      )}
      <path d="M -36 -16 L 36 -16 L 44 48 L -44 48 Z" fill="#C99678" stroke={NOIR_INK_CONTOUR} strokeWidth={4.2} />
      <NoirAmbientShadow cx={0} cy={50} rx={68} ry={16} blurStdDev={8} opacity={0.48} />
      <g transform={`translate(0 ${((brainwashed ? -66 : -76) + ml.headBobY).toFixed(1)}) rotate(${(brainwashed ? -8 : ml.headTilt).toFixed(2)})`}>
        <path d="M -84 -112 C -90 -184 90 -184 84 -112 L 78 -16 L 46 68 L 0 92 L -46 68 L -78 -16 Z" fill={`url(#su-skin-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={5} />
        <path d="M 4 -180 C 54 -176 88 -148 84 -112 L 78 -16 L 46 68 L 0 92 Z" fill="#4E3124" opacity={0.48} />
        <GroundedComicHair style="blonde_swept" baseColor="#B88E38" litColor="#FDE68A" rimColor={lv.accentHex} />
        <SculptedAlmondEyePair
          y={-28}
          spread={36}
          irisColor={brainwashed ? "#35FF6A" : "#38BDF8"}
          scleraColor={brainwashed ? "#04160A" : "#F8FAFC"}
          browColor="#7D5E22"
          browTilt={brainwashed ? 2 : 6}
          gazeX={gazeX}
          blinking={blinking}
          glowColor={brainwashed ? "#35FF6A" : undefined}
          eyeWidth={22}
        />
        <SculptedNose y={-22} length={38} width={11} shadowColor="#6E4432" highlightColor="#FFF1E6" />
        <g transform="translate(0 50)"><NoirVisemeMouth viseme="X" mood={brainwashed ? "neutral" : "stern"} scale={0.86} /></g>
      </g>
    </g>
  );
};

export const SteveRogersCast: React.FC<{
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  variant?: "nomad" | "civilian" | "gladiator";
  withMjolnir?: boolean;
  speaking?: boolean;
  visemeSpans?: readonly VisemeSpan[];
  light?: ComputedLightVector;
  gazeX?: number;
  flipX?: boolean;
}> = ({ frame, x = 960, y = 600, scale = 1, variant = "nomad", withMjolnir = false, speaking = false, visemeSpans, light, gazeX = 0, flipX = false }) => {
  const uid = sanitizeId(useId());
  const ml = computeMicroLife(frame, 0.8);
  const lv = light ?? defaultLight(variant === "gladiator" ? "crimson" : "amber", "right");
  const suitLit = variant === "gladiator" ? "#5A241E" : variant === "civilian" ? "#262B36" : "#22344D";
  const suitDark = variant === "gladiator" ? "#240B08" : variant === "civilian" ? "#101318" : "#0D1522";
  const viseme = getViseme(frame, visemeSpans, speaking);
  const blinking = isBlinking(ml.actF, 19);
  return (
    <g transform={`translate(${x.toFixed(1)} ${(y + ml.breathY).toFixed(1)}) scale(${(flipX ? -scale : scale).toFixed(3)} ${scale.toFixed(3)})`}>
      <defs>
        <radialGradient id={`st-mj-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#38E8FF" stopOpacity={0.72} />
          <stop offset="100%" stopColor="#38E8FF" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`st-skin-${uid}`} x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#E9A87E" />
          <stop offset="52%" stopColor="#BA7650" />
          <stop offset="100%" stopColor="#30180F" />
        </linearGradient>
      </defs>
      <path d="M -290 504 Q -260 122 -128 34 L 128 34 Q 260 122 290 504 Z" fill={suitLit} stroke={NOIR_INK_CONTOUR} strokeWidth={6} />
      <path d="M 10 34 L 128 34 Q 260 122 290 504 L -18 504 Z" fill={suitDark} opacity={0.68} />
      {variant === "nomad" && (
        <g>
          <path d="M -172 42 L -116 38 L -98 492 L -186 492 Z M 172 42 L 116 38 L 98 492 L 186 492 Z" fill="#162233" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
          <path d="M -112 72 L -56 320 M 112 72 L 56 320" stroke="#3B291E" strokeWidth={24} strokeLinecap="round" />
          <path d="M -112 72 L -56 320 M 112 72 L 56 320" stroke="#6E4E38" strokeWidth={4} strokeDasharray="16 14" />
          <polygon points="0,126 12,162 50,162 20,184 30,220 0,198 -30,220 -20,184 -50,162 -12,162" fill="#0F172A" stroke="#64748B" strokeWidth={3} opacity={0.78} />
          <path d="M -64 30 Q 0 74 64 30" fill="none" stroke="#94A3B8" strokeWidth={4} opacity={0.45} />
        </g>
      )}
      {variant === "civilian" && (
        <g>
          <path d="M -66 28 Q 0 88 66 28 L 58 68 Q 0 112 -58 68 Z" fill="#181C24" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
          <line x1={0} y1={86} x2={0} y2={156} stroke="#334155" strokeWidth={4} strokeLinecap="round" />
        </g>
      )}
      {variant === "gladiator" && (
        <g>
          {/* Animated billowing crimson gladiator arena cape + hanging broken shackle links */}
          <g transform={`rotate(${(Math.sin(frame * 0.08) * 5).toFixed(2)} 0 44)`}>
            <path d="M -292 504 Q -328 210 -158 38 L -116 42 L -186 504 Z" fill="#6E1216" stroke={NOIR_INK_CONTOUR} strokeWidth={5} />
            <path d="M -280 486 Q -306 226 -152 44" fill="none" stroke="#FB7185" strokeWidth={4} opacity={0.55} />
          </g>
          <path d="M -266 142 Q -198 42 -100 54 L -88 162 Q -166 196 -244 198 Z" fill="#5C646B" stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} />
          <path d="M -234 118 Q -180 68 -116 74" fill="none" stroke="#E2E8F0" strokeWidth={3.5} opacity={0.52} />
          {[-196, -158, -120].map((rx, i) => (
            <circle key={rx} cx={rx} cy={92 + i * 16} r={5} fill="#0F1419" stroke="#CBD5E1" strokeWidth={1.6} />
          ))}
          <path d="M -182 158 L 128 398" stroke="#3B291E" strokeWidth={32} strokeLinecap="round" />
          <path d="M -192 244 Q 0 324 192 244" fill="none" stroke="#94A3B8" strokeWidth={14} strokeDasharray="18 10" strokeLinecap="round" />
          {/* Hanging swaying shackle chain from left pauldron */}
          <g transform={`translate(-226 196) rotate(${(Math.sin(frame * 0.09) * 8).toFixed(2)})`}>
            <line x1={0} y1={0} x2={-16} y2={156} stroke="#64748B" strokeWidth={11} strokeDasharray="20 10" strokeLinecap="round" />
          </g>
        </g>
      )}
      <path d="M -126 40 Q -242 128 -276 472" fill="none" stroke={lv.accentHex} strokeWidth={5} opacity={0.72} />
      {/* Solid grounded forearm rising from below-right gripping cracked Mjolnir (NO floating elbow gap!) */}
      {withMjolnir && (
        <g transform="translate(232 22) rotate(-14)">
          <circle cx={0} cy={-64} r={118} fill={`url(#st-mj-${uid})`} opacity={0.76 + 0.24 * Math.sin(frame * 0.38)} />
          <rect x={-12} y={-24} width={24} height={152} rx={6} fill="#5C381E" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
          {/* Sculpted 3D beveled Uru hammer head */}
          <polygon points="-76,-116 76,-116 86,-96 86,-36 72,-20 -72,-20 -86,-36 -86,-96" fill="#64707A" stroke={NOIR_INK_CONTOUR} strokeWidth={5.2} strokeLinejoin="round" />
          <polygon points="-72,-112 72,-112 78,-94 -78,-94" fill="#9AA8B4" opacity={0.75} />
          <polygon points="48,-94 82,-94 82,-38 48,-24" fill="#2A323B" opacity={0.75} />
          <path d="M -42 -96 L -8 -58 L 28 -78 M -8 -58 L -20 -24 M -8 -58 L 46 -32" fill="none" stroke="#1E293B" strokeWidth={4} strokeLinecap="round" />
          <path d="M -42 -96 L -8 -58 L 28 -78 M -8 -58 L -20 -24" fill="none" stroke="#38E8FF" strokeWidth={2.8} strokeLinecap="round" opacity={0.9} />
          {/* Muscular forearm + fist gripping haft from lower right */}
          <path d="M -8 54 L 36 42 L 74 340 L -8 340 Z" fill="#B87650" stroke={NOIR_INK_CONTOUR} strokeWidth={5.2} />
          <rect x={-26} y={24} width={58} height={58} rx={16} fill="#C6805A" stroke={NOIR_INK_CONTOUR} strokeWidth={4.8} />
          <path d="M -22 38 L 24 38 M -22 52 L 24 52 M -22 66 L 24 66" stroke={NOIR_INK_CONTOUR} strokeWidth={3.2} />
        </g>
      )}
      <path d="M -46 -16 L 46 -16 L 54 50 L -54 50 Z" fill="#9E5E3E" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
      <NoirAmbientShadow cx={0} cy={52} rx={80} ry={18} blurStdDev={9} opacity={0.56} />
      <g transform={`translate(0 ${(-78 + ml.headBobY).toFixed(1)}) rotate(${ml.headTilt.toFixed(2)})`}>
        <ellipse cx={-92} cy={-26} rx={13} ry={24} fill="#DE9870" stroke={NOIR_INK_CONTOUR} strokeWidth={4} />
        <ellipse cx={92} cy={-26} rx={13} ry={24} fill="#361B12" stroke={NOIR_INK_CONTOUR} strokeWidth={4} />
        <path d="M -92 -118 C -98 -188 98 -188 92 -118 L 86 -14 L 52 74 L 0 98 L -52 74 L -86 -14 Z" fill={`url(#st-skin-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={5.2} />
        <path d="M 4 -184 C 58 -182 94 -154 92 -118 L 86 -14 L 52 74 L 0 98 Z" fill="#2E1810" opacity={0.56} />
        <GroundedComicHair style="rugged_beard_hero" baseColor="#4F3A2B" litColor="#856348" rimColor={lv.accentHex} />
        <path d="M -78 12 C -72 80 -36 106 0 110 C 36 106 72 80 78 12 Q 38 30 0 26 Q -38 30 -78 12 Z" fill="#3B291E" stroke={NOIR_INK_CONTOUR} strokeWidth={2.5} opacity={0.94} />
        <path d="M -42 36 Q -18 28 0 32 Q 18 28 42 36 L 38 44 Q 0 39 -38 44 Z" fill="#2B1D15" />
        <SculptedAlmondEyePair y={-28} spread={40} irisColor="#3B82F6" browColor="#3B291E" browTilt={8} gazeX={gazeX} blinking={blinking} />
        <SculptedNose y={-24} length={42} width={14} shadowColor="#3B1A12" highlightColor="#F8C89E" />
        <g transform="translate(0 54)"><NoirVisemeMouth viseme={viseme} mood="stern" scale={0.92} /></g>
      </g>
    </g>
  );
};

/* ============================================================================
 * 11. THOR — COMPLETE PASS 2 BENCHMARK REBUILD
 *     (6 metallic chest discs, flowing crimson cape, grounded muscular Stormbreaker arm,
 *      branching Odinforce lightning that snaps OFF abruptly when unmasked!)
 * ============================================================================ */

export const ThorCast: React.FC<{
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  pose?: "odinforce" | "surge" | "wrench" | "freeze_recoil" | "impaled";
  odinforce?: boolean;
  light?: ComputedLightVector;
  triggerFrame?: number;
  gazeX?: number;
  gazeY?: number;
  pupilScale?: number;
  flipX?: boolean;
}> = ({
  frame,
  x = 960,
  y = 600,
  scale = 1,
  pose = "odinforce",
  odinforce,
  light,
  triggerFrame = 0,
  gazeX = 0,
  gazeY = 0,
  pupilScale,
  flipX = false,
}) => {
  const uid = sanitizeId(useId());
  const ml = computeMicroLife(frame, 1.5);
  const isOdinActive = odinforce ?? (pose === "odinforce" || pose === "surge" || pose === "wrench");
  const isShocked = pose === "freeze_recoil" || pose === "impaled";
  const lv = light ?? defaultLight(isShocked ? "amber" : "electricBlue", "left");
  const capeLag = (computeFollowThroughLag(frame, 30, triggerFrame, 3, "capeSettle") - 0.5) * 9;
  const tilt = pose === "impaled" ? -16 : pose === "freeze_recoil" ? -4 : pose === "surge" ? 9 : pose === "wrench" ? 7 : 0;
  const effectivePupil = pupilScale ?? (pose === "freeze_recoil" ? 0.52 : pose === "impaled" ? 0.42 : 1);

  return (
    <g transform={`translate(${x.toFixed(1)} ${(y + ml.breathY).toFixed(1)}) rotate(${tilt}) scale(${(flipX ? -scale : scale).toFixed(3)} ${scale.toFixed(3)})`}>
      <defs>
        <linearGradient id={`th-skin-${uid}`} x1="0%" y1="10%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#F0B58E" />
          <stop offset="48%" stopColor="#BD7852" />
          <stop offset="100%" stopColor="#381A10" />
        </linearGradient>
        <linearGradient id={`th-armor-${uid}`} x1="0%" y1="0%" x2="100%" y2="88%">
          <stop offset="0%" stopColor="#2F3B47" />
          <stop offset="48%" stopColor="#1B232B" />
          <stop offset="100%" stopColor="#090D11" />
        </linearGradient>
        <linearGradient id={`th-disc-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#C8D6E4" />
          <stop offset="46%" stopColor="#6A8194" />
          <stop offset="100%" stopColor="#1D2630" />
        </linearGradient>
        <radialGradient id={`th-odin-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.95} />
          <stop offset="36%" stopColor="#38E8FF" stopOpacity={0.7} />
          <stop offset="72%" stopColor="#0EA5E9" stopOpacity={0.22} />
          <stop offset="100%" stopColor="#0EA5E9" stopOpacity={0} />
        </radialGradient>
      </defs>

      <g transform={`rotate(${(capeLag * 0.45).toFixed(2)} 0 40)`}>
        <path d="M -398 520 Q -346 110 -160 26 L 160 26 Q 346 110 398 520 Z" fill="#46090D" stroke={NOIR_INK_CONTOUR} strokeWidth={6} />
        <path d="M -376 512 Q -326 128 -146 36 L -74 512 Z" fill="#9E1B20" />
        <path d="M -226 118 L -276 508 M -134 134 L -162 508 M 148 124 L 204 508" stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} opacity={0.54} />
        <path d="M -370 502 Q -322 124 -148 34" fill="none" stroke={isOdinActive ? "#38E8FF" : lv.accentHex} strokeWidth={6} strokeLinecap="round" opacity={isOdinActive ? 0.85 : 0.56} />
      </g>

      {/* Broad muscular dark-slate Asgardian vest dropping cleanly off-frame */}
      <path d="M -300 506 Q -270 128 -132 32 L 132 32 Q 270 128 300 506 Z" fill={`url(#th-armor-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={6} />
      <path d="M 10 32 L 132 32 Q 270 128 300 506 L -18 506 Z" fill="#070A0E" opacity={isShocked ? 0.72 : 0.58} />
      <path d="M -146 114 L 0 182 L 146 114 M -124 226 L 0 264 L 124 226 M 0 182 L 0 420" fill="none" stroke="#475569" strokeWidth={4.5} opacity={0.55} />
      {/* 6 iconic circular metallic Asgardian chest discs */}
      {[
        [-90, 128],
        [90, 128],
        [-78, 224],
        [78, 224],
        [-66, 322],
        [66, 322],
      ].map(([dx, dy], idx) => (
        <g key={idx} transform={`translate(${dx} ${dy})`}>
          <circle r={34} fill="#0F141A" stroke={NOIR_INK_CONTOUR} strokeWidth={4.8} />
          <circle r={26} fill={`url(#th-disc-${uid})`} stroke="#384654" strokeWidth={2.5} />
          <circle r={12} fill="#1E2832" stroke="#94A3B8" strokeWidth={1.8} />
          <path d="M -16 -12 Q -6 -22 10 -16" fill="none" stroke="#FFFFFF" strokeWidth={2.8} strokeLinecap="round" opacity={0.55} />
          {isOdinActive && (
            <circle r={24} fill="none" stroke="#38E8FF" strokeWidth={3} opacity={0.55 + 0.3 * Math.sin(frame * 0.4 + idx)} />
          )}
        </g>
      ))}
      {/* Muscular left & right bare upper arms descending cleanly off-frame + layered dark steel pauldrons */}
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path d="M 164 114 Q 262 146 318 334 L 340 506 L 210 506 L 184 286 Z" fill={side < 0 ? "#C6805A" : "#9E6242"} stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} />
          <path d="M 116 42 Q 220 20 290 114 L 264 188 Q 186 156 106 122 Z" fill="#2A3540" stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} />
          <path d="M 128 56 Q 210 38 268 114" fill="none" stroke={side < 0 && isOdinActive ? "#7DD3FC" : "#94A3B8"} strokeWidth={3.5} opacity={0.62} />
        </g>
      ))}

      {/* Mighty Stormbreaker gripped by solid muscular right forearm (drops & tumbles free when impaled!) */}
      {pose !== "wrench" && (
        <g transform={`translate(${pose === "surge" ? 290 : pose === "impaled" ? 342 : 284} ${pose === "surge" ? 24 : pose === "freeze_recoil" ? 96 : pose === "impaled" ? 236 : 58}) rotate(${pose === "surge" ? -28 : pose === "freeze_recoil" ? 18 : pose === "impaled" ? 74 : -14})`}>
          {isOdinActive && <circle cx={0} cy={-144} r={148} fill={`url(#th-odin-${uid})`} opacity={0.72 + 0.24 * Math.sin(frame * 0.44)} />}
          <rect x={-13} y={-152} width={26} height={310} rx={6} fill="#5C3B22" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
          <path d="M -6 -136 Q 2 -68 -5 0 M 4 14 Q -2 72 5 128" fill="none" stroke="#362010" strokeWidth={3.2} />
          {/* Large iconic Uru Stormbreaker axe/hammer head */}
          <path
            d="M -78 -206 L 34 -198 L 106 -250 Q 128 -172 106 -96 L 34 -138 L -78 -126 Z"
            fill="#7A8996"
            stroke={NOIR_INK_CONTOUR}
            strokeWidth={5.6}
            strokeLinejoin="round"
          />
          <path d="M 38 -190 L 96 -234 Q 112 -172 96 -108 L 38 -142 Z" fill={isOdinActive ? "#38E8FF" : "#4A5662"} opacity={isOdinActive ? 0.72 : 0.45} />
          <path d="M 36 -184 L 90 -224" stroke="#FFFFFF" strokeWidth={3.4} opacity={0.68} />
          {/* Solid bracered forearm + fist anchored seamlessly at bottom of haft */}
          <path d="M -18 52 L 38 42 L 74 310 L -10 310 Z" fill="#241914" stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} />
          <rect x={-32} y={14} width={66} height={64} rx={18} fill="#BD7852" stroke={NOIR_INK_CONTOUR} strokeWidth={5} />
          <path d="M -26 32 L 26 32 M -26 48 L 26 48 M -26 62 L 26 62" stroke={NOIR_INK_CONTOUR} strokeWidth={3.2} />
        </g>
      )}

      {pose === "impaled" && (
        <g>
          {/* Chest entry glow & shockwave ring (actual piercing blade is driven cleanly from Doom's hand!) */}
          <circle cx={24} cy={166} r={78} fill="#2EE59D" opacity={0.34} />
          <circle cx={24} cy={166} r={44 + (frame % 16) * 4} fill="none" stroke="#ECFDF5" strokeWidth={4} opacity={clamp(1 - (frame % 16) / 16, 0, 0.85)} />
        </g>
      )}

      <path d="M -56 -18 L 56 -18 L 66 56 L -66 56 Z" fill="#9E5E3E" stroke={NOIR_INK_CONTOUR} strokeWidth={4.8} />
      <path d="M -112 24 Q 0 74 112 24 L 96 74 Q 0 112 -96 74 Z" fill="#141B22" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
      <NoirAmbientShadow cx={0} cy={58} rx={94} ry={22} blurStdDev={11} opacity={0.66} />

      <g transform={`translate(0 ${(-78 + ml.headBobY).toFixed(1)}) rotate(${(pose === "impaled" ? -16 : ml.headTilt * (isShocked ? 0.2 : 1)).toFixed(2)})`}>
        <ellipse cx={-96} cy={-24} rx={14} ry={25} fill="#E4A882" stroke={NOIR_INK_CONTOUR} strokeWidth={4.2} />
        <ellipse cx={96} cy={-24} rx={14} ry={25} fill="#361A10" stroke={NOIR_INK_CONTOUR} strokeWidth={4.2} />
        <path d="M -94 -120 C -100 -190 100 -190 94 -120 L 88 -12 L 54 78 L 0 102 L -54 78 L -88 -12 Z" fill={`url(#th-skin-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} />
        <path d="M 6 -186 C 62 -182 96 -152 94 -120 L 88 -12 L 54 78 L 0 102 Z" fill="#28120B" opacity={isShocked ? 0.68 : 0.56} />
        <GroundedComicHair style="rugged_beard_hero" baseColor="#4E3824" litColor="#8E6B47" rimColor={isOdinActive ? "#38E8FF" : lv.accentHex} />
        <path d="M -86 6 C -80 86 -40 120 0 126 C 40 120 80 86 86 6 Q 42 28 0 24 Q -42 28 -86 6 Z" fill="#3B291B" stroke={NOIR_INK_CONTOUR} strokeWidth={3.2} />
        <path d="M -46 32 Q -18 24 0 28 Q 18 24 46 32 L 42 42 Q 0 36 -42 42 Z" fill="#281A10" />
        <path d="M -60 36 Q -44 82 -14 108 M -36 46 Q -24 88 -6 112" fill="none" stroke="#6E4E34" strokeWidth={3} strokeLinecap="round" opacity={0.48} />

        {isOdinActive ? (
          <g>
            {[-40, 40].map((ex) => (
              <g key={ex}>
                <circle cx={ex} cy={-28} r={42} fill={`url(#th-odin-${uid})`} opacity={0.86} />
                <path d={`M ${ex - 26} -28 Q ${ex} -40 ${ex + 26} -28 Q ${ex} -16 ${ex - 26} -28 Z`} fill="#E0F7FF" stroke="#0EA5E9" strokeWidth={2.5} />
                <path d={`M ${ex - 16} -28 L ${ex + 16} -28`} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
              </g>
            ))}
            <path d="M -76 -56 Q -42 -50 -14 -40 L -18 -31 Q -46 -42 -74 -46 Z M 76 -56 Q 42 -50 14 -40 L 18 -31 Q 46 -42 74 -46 Z" fill="#3B291B" />
          </g>
        ) : (
          <SculptedAlmondEyePair
            y={-28}
            spread={40}
            irisColor="#38BDF8"
            browColor="#3B291B"
            browTilt={pose === "freeze_recoil" ? -2 : 9}
            gazeX={gazeX}
            gazeY={gazeY}
            pupilScale={effectivePupil}
            shocked={pose === "freeze_recoil" || pose === "impaled"}
          />
        )}
        <SculptedNose y={-24} length={42} width={15} shadowColor="#3B1A10" highlightColor="#FCD3A1" />
        <g transform="translate(0 54)">
          <NoirVisemeMouth viseme="X" mood={isShocked ? "shocked" : "furious"} scale={0.96} />
        </g>
      </g>

      {/* Tapered organic branching Odinforce lightning bolts (SNAPS OFF dead when isOdinActive === false!) */}
      {isOdinActive && (
        <g>
          {[
            "M -108 -100 L -144 -150 L -120 -168 L -168 -244 M -144 -150 L -184 -156",
            "M 106 -98 L 154 -146 L 128 -168 L 184 -240 M 154 -146 L 198 -154",
            "M -92 126 L -132 22 L -106 -16 L -156 -92 M -132 22 L -168 10",
            "M 90 126 L 138 18 L 112 -20 L 166 -96 M 138 18 L 176 4",
            "M -190 96 L -246 186 L -214 212 L -272 308",
            "M 278 -118 L 328 -206 L 302 -224 L 352 -310",
          ].map((boltD, idx) => {
            const pulse = 0.7 + 0.3 * Math.sin(frame * 0.48 + idx * 1.5);
            const jx = Math.sin(frame * 0.38 + idx * 2.1) * 3.5;
            return (
              <g key={boltD} transform={`translate(${jx.toFixed(1)} 0)`} opacity={pulse}>
                <path d={boltD} fill="none" stroke="#0EA5E9" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" opacity={0.44} />
                <path d={boltD} fill="none" stroke="#7DD3FC" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
                <path d={boltD} fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" opacity={0.96} />
              </g>
            );
          })}
          {pose === "surge" && (
            <NoirActionSmearArc frame={frame} triggerFrame={triggerFrame + 2} variant="lightning" startX={-240} startY={-180} endX={280} endY={-40} color="#38E8FF" strokeWidth={24} />
          )}
        </g>
      )}
    </g>
  );
};

export const DoomWrenchGauntletAction: React.FC<{
  frame: number;
  localFrame: number;
  ripStartFrame?: number;
  triggerFrame?: number;
  light?: ComputedLightVector;
}> = ({ frame, localFrame, ripStartFrame = 18, triggerFrame = 0, light }) => {
  const uid = sanitizeId(useId());
  const rawP = clamp((localFrame - ripStartFrame) / 30, 0, 1);
  const pullP = rawP < 0.14 ? -rawP * 0.2 : Math.pow((rawP - 0.14) / 0.86, 0.7);
  const maskX = 1130 - pullP * 410;
  const maskY = 496 + pullP * 195;
  const maskRot = -pullP * 42;
  const lv = light ?? defaultLight("electricBlue", "left");
  const sparkPulse = 0.68 + 0.32 * Math.sin(frame * 0.55);
  const shake = computeImpactShake(localFrame, ripStartFrame, { intensityPx: 14, durationFrames: 6 });

  return (
    <g transform={`translate(${shake.x.toFixed(1)} ${shake.y.toFixed(1)}) rotate(${shake.rotateDeg.toFixed(2)} 960 540)`}>
      <defs>
        <radialGradient id={`dw-burst-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.95} />
          <stop offset="35%" stopColor="#38E8FF" stopOpacity={0.62} />
          <stop offset="100%" stopColor="#0EA5E9" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`dw-steel-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#CBD5E1" />
          <stop offset="42%" stopColor="#475569" />
          <stop offset="78%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#090E16" />
        </linearGradient>
      </defs>
      {/* Lowered/scaled slightly so hood peak breathes cleanly below top frame edge! */}
      <DoctorDoomCast
        frame={frame}
        x={1285}
        y={785}
        scale={1.66}
        mode={rawP > 0.14 ? "scarred" : "cracking"}
        gazeX={-3.5}
        gazeY={-1}
        eyeFlare={1.32}
        light={lv}
        triggerFrame={triggerFrame}
      />
      <circle cx={1130 - pullP * 140} cy={495} r={96 + rawP * 88} fill={`url(#dw-burst-${uid})`} opacity={sparkPulse * (1 - rawP * 0.3)} />
      {/* Detailed armored Thor Asgardian gauntlet + steel vambrace plates + blue Odinforce lightning */}
      <g transform={`translate(${(-pullP * 185).toFixed(1)} ${(pullP * 124).toFixed(1)})`}>
        {/* Heavy dark steel upper arm armor */}
        <path
          d="M -220 1005 Q 150 785 520 620 L 602 764 Q 248 968 -48 1190 Z"
          fill="#1B232E"
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={7}
        />
        {/* Segmented metallic gauntlet sleeve with beveled edge highlight */}
        <path
          d="M 480 644 L 818 492 L 892 596 L 566 776 Z"
          fill={`url(#dw-steel-${uid})`}
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={6.5}
        />
        <path d="M 498 656 L 806 516" stroke="#7DD3FC" strokeWidth={5} strokeLinecap="round" opacity={0.85} />
        {/* Layered riveted Asgardian cuff plates */}
        {[588, 668, 748].map((px, idx) => (
          <g key={px}>
            <line x1={px} y1={608 - idx * 38} x2={px + 52} y2={716 - idx * 38} stroke={NOIR_INK_CONTOUR} strokeWidth={7} strokeLinecap="round" />
            <line x1={px - 2} y1={608 - idx * 38} x2={px + 50} y2={716 - idx * 38} stroke="#94A3B8" strokeWidth={3.5} strokeLinecap="round" />
            <circle cx={px + 18} cy={642 - idx * 38} r={5} fill="#0F172A" stroke="#E2E8F0" strokeWidth={1.6} />
          </g>
        ))}
        {/* Branching blue Odinforce lightning arcs coiling tightly around gauntlet */}
        <path
          d="M 280 806 L 420 710 L 504 742 L 626 604 L 722 638 L 832 520"
          fill="none"
          stroke="#0EA5E9"
          strokeWidth={14}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.45 * sparkPulse}
        />
        <path
          d="M 280 806 L 420 710 L 504 742 L 626 604 L 722 638 L 832 520"
          fill="none"
          stroke="#E0F7FF"
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={sparkPulse}
        />
      </g>
      <g>
        <FallingIronMaskProp
          frame={frame}
          x={maskX}
          y={maskY}
          scale={1.42}
          rotationDeg={maskRot}
          glowStrength={1 - rawP * 0.22}
        />
        {/* Sculpted riveted steel gauntlet fist + articulated armored fingers gripping mask edge */}
        <g transform={`translate(${(maskX - 108).toFixed(1)} ${(maskY + 34).toFixed(1)}) rotate(${(maskRot - 12).toFixed(1)})`}>
          <path d="M -98 32 Q -36 -38 28 -18 Q 52 10 28 52 L -60 88 Z" fill={`url(#dw-steel-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} />
          <path d="M -26 -24 L 38 -18 Q 56 -6 46 10 L -18 4 Z" fill="#64748B" stroke={NOIR_INK_CONTOUR} strokeWidth={4.2} />
          <path d="M -14 4 L 46 12 Q 62 24 52 38 L -10 30 Z" fill="#475569" stroke={NOIR_INK_CONTOUR} strokeWidth={4.2} />
          <path d="M -8 30 L 44 38 Q 56 50 44 64 L -12 56 Z" fill="#334155" stroke={NOIR_INK_CONTOUR} strokeWidth={4.2} />
          <circle cx={-34} cy={14} r={5} fill="#38E8FF" />
        </g>
      </g>
      {/* Tapered hot velocity sparks & metal shards tearing outward */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
        const ang = -1.2 + i * 0.34;
        const dist = 56 + rawP * (220 + i * 40);
        const sx = 1135 + Math.cos(ang) * dist;
        const sy = 480 + Math.sin(ang) * dist + rawP * rawP * 95;
        return (
          <line
            key={i}
            x1={sx}
            y1={sy}
            x2={sx + Math.cos(ang) * 32}
            y2={sy + Math.sin(ang) * 32}
            stroke={i % 3 === 0 ? "#FDE047" : i % 2 === 0 ? "#E0F7FF" : "#38E8FF"}
            strokeWidth={i % 2 === 0 ? 4.5 : 3.2}
            strokeLinecap="round"
            opacity={clamp(0.95 - rawP * 0.42, 0, 1)}
          />
        );
      })}
      <NoirActionSmearArc frame={localFrame} triggerFrame={ripStartFrame} variant="lightning" startX={1240} startY={340} endX={600} endY={710} color="#38E8FF" strokeWidth={30} />
      {localFrame >= ripStartFrame && localFrame < ripStartFrame + 2 && (
        <g transform="translate(1130 495)" opacity={0.9}>
          <polygon points="0,-190 28,-54 150,-118 58,-18 196,0 58,24 148,128 24,56 0,196 -28,56 -150,128 -60,22 -196,0 -58,-20 -150,-122 -26,-54" fill="#E0F7FF" stroke="#38E8FF" strokeWidth={6} />
        </g>
      )}
    </g>
  );
};

export const CharlesXavierCast: React.FC<{
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  fading?: boolean;
  light?: ComputedLightVector;
}> = ({ frame, x = 960, y = 590, scale = 1, fading = false, light }) => {
  const uid = sanitizeId(useId());
  const ml = computeMicroLife(frame, 2.0);
  const lv = light ?? defaultLight(fading ? "amber" : "cyan", "right");
  const rBase = (frame * 3.5) % 190;
  return (
    <g transform={`translate(${x.toFixed(1)} ${(y + ml.breathY).toFixed(1)}) scale(${scale.toFixed(3)})`} opacity={fading ? 0.72 : 1}>
      <defs>
        <linearGradient id={`cx-skin-${uid}`} x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#F0CCB2" />
          <stop offset="56%" stopColor="#C49272" />
          <stop offset="100%" stopColor="#46281C" />
        </linearGradient>
      </defs>
      {/* Sculpted high-backed brass-and-charcoal hover chair */}
      <path d="M -242 486 L -258 -42 L -158 -154 L 158 -154 L 258 -42 L 242 486 Z" fill="#1C222B" stroke={NOIR_INK_CONTOUR} strokeWidth={6} />
      <path d="M -194 474 L -194 -26 L 194 -26 L 194 474 Z" fill="#0E131B" stroke="#475569" strokeWidth={3} />
      <path d="M -236 -38 L -150 -138 L 150 -138 L 236 -38" fill="none" stroke="#C29638" strokeWidth={5} opacity={0.55} />
      {/* Tailored three-piece dark suit jacket */}
      <path d="M -258 494 Q -228 128 -112 38 L 112 38 Q 228 128 258 494 Z" fill="#232B38" stroke={NOIR_INK_CONTOUR} strokeWidth={5.8} />
      <path d="M 10 38 L 112 38 Q 228 128 258 494 L -18 494 Z" fill="#0D121A" opacity={0.62} />
      <polygon points="-44,44 44,44 12,248 -12,248" fill="#E2E8F0" stroke={NOIR_INK_CONTOUR} strokeWidth={3.5} />
      <polygon points="-12,48 12,48 18,176 0,218 -18,176" fill="#1E3A8A" stroke={NOIR_INK_CONTOUR} strokeWidth={2.5} />
      <path d="M -112 42 L -46 44 L -26 248 L -126 156 Z M 112 42 L 46 44 L 26 248 L 126 156 Z" fill="#1B222D" stroke={NOIR_INK_CONTOUR} strokeWidth={4} />
      {/* Proper full-size sculpted suit sleeve & hand raised solidly to LEFT TEMPLE (ZERO tiny T-Rex arm!) */}
      <g>
        <path d="M -204 128 L -262 212 Q -274 236 -246 254 L -162 128 Z" fill="#232B38" stroke={NOIR_INK_CONTOUR} strokeWidth={5} />
        <path d="M -252 224 L -154 -56 L -102 -38 L -186 246 Z" fill="#1B222D" stroke={NOIR_INK_CONTOUR} strokeWidth={5.4} />
        <path d="M -134 -68 C -126 -110 -86 -126 -78 -106 C -76 -84 -92 -42 -118 -34 Z" fill="#E6BE9E" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
        <path d="M -110 -98 L -84 -108 M -104 -86 L -82 -94" stroke={NOIR_INK_CONTOUR} strokeWidth={3} strokeLinecap="round" />
      </g>
      <path d="M -38 -14 L 38 -14 L 46 48 L -46 48 Z" fill="#C49272" stroke={NOIR_INK_CONTOUR} strokeWidth={4.2} />
      <NoirAmbientShadow cx={0} cy={52} rx={72} ry={16} blurStdDev={8} opacity={0.5} />
      {/* Balanced human skull proportions (NO Megamind stretched forehead!) */}
      <g transform={`translate(0 ${(-74 + ml.headBobY).toFixed(1)})`}>
        <ellipse cx={-90} cy={-26} rx={12} ry={24} fill="#E4B898" stroke={NOIR_INK_CONTOUR} strokeWidth={4} />
        <ellipse cx={90} cy={-26} rx={12} ry={24} fill="#46281C" stroke={NOIR_INK_CONTOUR} strokeWidth={4} />
        <path d="M -90 -106 C -94 -180 94 -180 90 -106 L 84 -14 L 50 74 L 0 98 L -50 74 L -84 -14 Z" fill={`url(#cx-skin-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={5.2} />
        <path d="M 4 -176 C 54 -174 92 -144 90 -106 L 84 -14 L 50 74 L 0 98 Z" fill="#4E362C" opacity={0.54} />
        {/* Soft gray side-hair fringe */}
        <path d="M -92 -66 L -84 -24 M 92 -66 L 84 -24" stroke="#94A3B8" strokeWidth={8} strokeLinecap="round" opacity={0.65} />
        <path d="M -38 -88 Q 0 -96 38 -88 M -28 -108 Q 0 -114 28 -108" fill="none" stroke="#8C5D44" strokeWidth={2.5} strokeLinecap="round" opacity={0.48} />
        <path d="M -62 -124 C -50 -156 -14 -168 12 -166" fill="none" stroke="#FFF4EA" strokeWidth={7} strokeLinecap="round" opacity={0.32} />
        <path d="M -84 -106 C -86 -156 -36 -174 0 -174" fill="none" stroke={lv.accentHex} strokeWidth={4.5} opacity={0.78} />
        <SculptedAlmondEyePair y={-28} spread={38} irisColor={fading ? "#FFAE42" : "#38BDF8"} browColor="#64748B" browTilt={4} blinking={fading} />
        <SculptedNose y={-22} length={42} width={13} shadowColor="#6E4230" highlightColor="#FFE8D6" />
        <g transform="translate(0 54)"><NoirVisemeMouth viseme="X" mood="stern" scale={0.9} /></g>
        {[0, 1, 2].map((i) => {
          const r = 70 + ((rBase + i * 64) % 190);
          return <circle key={i} cx={-88} cy={-38} r={r} fill="none" stroke={fading ? "#FFAE42" : "#38E8FF"} strokeWidth={4.5} opacity={clamp(1 - r / 260, 0, 0.72)} />;
        })}
      </g>
    </g>
  );
};

export const FactionBustCast: React.FC<{
  frame: number;
  role: "sam_wilson" | "yelena" | "beast" | "nightcrawler" | "mystique" | "shuri" | "namor" | "peggy" | "james";
  x: number;
  y: number;
  scale?: number;
  tiltDeg?: number;
  shocked?: boolean;
  light?: ComputedLightVector;
}> = ({ frame, role, x, y, scale = 1, tiltDeg = 0, shocked = false, light }) => {
  const uid = sanitizeId(useId());
  const ml = computeMicroLife(frame, role.length);
  const lv = light ?? defaultLight(role === "nightcrawler" || role === "beast" ? "electricBlue" : role === "namor" ? "cyan" : "amber", "right");
  const suitColors: Record<typeof role, [string, string, string]> = {
    sam_wilson: ["#E2E8F0", "#1E3A8A", "#3B82FF"],
    yelena: ["#D5DCE6", "#334155", "#64748B"],
    beast: ["#1D4ED8", "#0F1E4A", "#60A5FA"],
    nightcrawler: ["#1E3A8A", "#0D1533", "#FF3355"],
    mystique: ["#2563EB", "#101E4A", "#FDE047"],
    shuri: ["#221A34", "#0C0A16", "#D9A842"],
    namor: ["#0F766E", "#0B3A36", "#FDE047"],
    peggy: ["#475569", "#1E293B", "#C89B4E"],
    james: ["#3B4252", "#1E293B", "#FFAE42"],
  };
  const [lit, sh, acc] = suitColors[role];
  const skinLit = role === "beast" ? "#2563EB" : role === "nightcrawler" || role === "mystique" ? "#1E40AF" : role === "shuri" ? "#6B4226" : role === "namor" ? "#C68660" : "#E4A47A";
  const eyeIris = role === "nightcrawler" || role === "mystique" ? "#FDE047" : role === "shuri" ? "#3B2316" : role === "namor" ? "#1E293B" : "#3B82F6";
  const eyeSclera = role === "nightcrawler" || role === "mystique" ? "#141008" : "#F8FAFC";
  const browCol = role === "mystique" ? "#7F1D1D" : role === "yelena" ? "#8E6F36" : role === "beast" ? "#0F1E4A" : "#1E1614";
  const hairStyle = role === "shuri" ? "braids_shuri" : role === "mystique" || role === "peggy" || role === "yelena" ? "blonde_swept" : role === "beast" ? "rugged_beard_hero" : "sleek_dark";

  return (
    <g transform={`translate(${x.toFixed(1)} ${(y + ml.breathY).toFixed(1)}) rotate(${tiltDeg.toFixed(2)}) scale(${scale.toFixed(3)})`}>
      <defs>
        <linearGradient id={`fb-skin-${uid}`} x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor={skinLit} />
          <stop offset="100%" stopColor={role === "shuri" ? "#2A160B" : role === "beast" || role === "nightcrawler" || role === "mystique" ? "#0B1638" : "#3A1E14"} />
        </linearGradient>
      </defs>
      {role === "sam_wilson" && (
        <g>
          <path d="M -126 112 L -326 -118 L -88 18 M 126 112 L 326 -118 L 88 18" fill="#1E293B" stroke={NOIR_INK_CONTOUR} strokeWidth={5.5} />
          <path d="M -310 -106 L -144 64 M 310 -106 L 144 64" stroke="#94A3B8" strokeWidth={5} opacity={0.65} />
        </g>
      )}
      <path d="M -258 492 Q -228 120 -114 34 L 114 34 Q 228 120 258 492 Z" fill={lit} stroke={NOIR_INK_CONTOUR} strokeWidth={6} />
      <path d="M 10 34 L 114 34 Q 228 120 258 492 L -16 492 Z" fill={sh} opacity={0.68} />
      {/* Iconic layered collar/armor silhouettes per character */}
      {role === "namor" && (
        <g>
          <path d="M -148 34 Q 0 118 148 34 L 122 126 Q 0 176 -122 126 Z" fill="#0D9488" stroke="#D9A842" strokeWidth={4.5} />
          <path d="M -118 68 Q 0 132 118 68" fill="none" stroke="#FDE047" strokeWidth={10} strokeDasharray="14 8" />
          <path d="M -124 38 L -146 68 L -110 86 M 124 38 L 146 68 L 110 86" fill="#D9A842" stroke={NOIR_INK_CONTOUR} strokeWidth={3} />
        </g>
      )}
      {role === "sam_wilson" && (
        <path d="M -88 46 L 0 144 L 88 46 M -114 166 L 114 166" fill="none" stroke="#991B1B" strokeWidth={18} strokeLinecap="round" />
      )}
      {role === "yelena" && (
        <path d="M -112 46 L -82 320 M 112 46 L 82 320 M -96 146 L 96 146" fill="none" stroke="#1E293B" strokeWidth={18} strokeLinecap="round" />
      )}
      {role === "nightcrawler" && (
        <path d="M -88 44 L 0 218 L 88 44" fill="#991B1B" stroke={NOIR_INK_CONTOUR} strokeWidth={4.5} />
      )}
      {role === "shuri" && (
        <g>
          <path d="M -148 34 Q 0 124 148 34 L 122 114 Q 0 172 -122 114 Z" fill="#181226" stroke="#D9A842" strokeWidth={4.5} />
          <path d="M -124 44 Q 0 116 124 44" fill="none" stroke="#D9A842" strokeWidth={14} strokeDasharray="18 8" />
          <circle cx={0} cy={126} r={14} fill="#D9A842" stroke={NOIR_INK_CONTOUR} strokeWidth={3} />
        </g>
      )}
      {role === "peggy" && (
        <path d="M -102 40 L -22 184 L 0 120 L 22 184 L 102 40" fill="#1E293B" stroke={acc} strokeWidth={3.5} />
      )}
      <path d="M -98 44 L 98 44" stroke={acc} strokeWidth={5.5} opacity={0.68} />
      <path d="M -40 -14 L 40 -14 L 48 48 L -48 48 Z" fill={skinLit} stroke={NOIR_INK_CONTOUR} strokeWidth={4.2} />
      <NoirAmbientShadow cx={0} cy={52} rx={72} ry={16} blurStdDev={8} opacity={0.5} />
      <g transform={`translate(0 ${(-76 + ml.headBobY).toFixed(1)})`}>
        {role === "nightcrawler" && (
          <g>
            <polygon points="-86,-42 -128,-66 -92,-6" fill={skinLit} stroke={NOIR_INK_CONTOUR} strokeWidth={4} />
            <polygon points="86,-42 128,-66 92,-6" fill="#0B1638" stroke={NOIR_INK_CONTOUR} strokeWidth={4} />
          </g>
        )}
        <path d="M -88 -112 C -94 -184 94 -184 88 -112 L 82 -14 L 48 72 L 0 96 L -48 72 L -82 -14 Z" fill={`url(#fb-skin-${uid})`} stroke={NOIR_INK_CONTOUR} strokeWidth={5.2} />
        <path d="M 4 -180 C 54 -178 90 -150 88 -112 L 82 -14 L 48 72 L 0 96 Z" fill="#180F16" opacity={0.52} />
        <GroundedComicHair
          style={hairStyle}
          baseColor={role === "mystique" ? "#991B1B" : role === "yelena" ? "#B89448" : role === "beast" ? "#172554" : "#181312"}
          litColor={role === "mystique" ? "#EF4444" : role === "yelena" ? "#FDE68A" : "#3E2F29"}
          rimColor={lv.accentHex}
        />
        {role === "sam_wilson" && (
          <path d="M -78 -44 L 78 -44 L 68 -12 L -68 -12 Z" fill="#3B82FF" opacity={0.28} stroke="#E2E8F0" strokeWidth={2} />
        )}
        <SculptedAlmondEyePair
          y={-28}
          spread={38}
          irisColor={eyeIris}
          scleraColor={eyeSclera}
          browColor={browCol}
          browTilt={shocked ? -3 : role === "james" || role === "peggy" ? 2 : 7}
          shocked={shocked}
          glowColor={role === "nightcrawler" || role === "mystique" ? "#FDE047" : undefined}
          eyeWidth={22}
        />
        <SculptedNose y={-22} length={40} width={role === "beast" ? 18 : 12} shadowColor="#1C0E12" highlightColor={skinLit} opacity={0.42} />
        <g transform="translate(0 52)"><NoirVisemeMouth viseme="X" mood={shocked ? "shocked" : role === "beast" ? "furious" : role === "james" ? "neutral" : "stern"} scale={role === "james" ? 0.78 : 0.9} /></g>
      </g>
    </g>
  );
};
