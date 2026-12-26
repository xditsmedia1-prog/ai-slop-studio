import React, { useId } from "react";
import { AbsoluteFill } from "remotion";
import {
  CardboardStandee3D,
  ExplainerSpotlightDimmer,
  SelfDrawingAnnotation,
} from "./DescriptionMotionKit";
import {
  PASTEL_CRAFT_PALETTES,
  type PastelCraftPaletteId,
  PaperCutoutGroup,
} from "./PaperCraftPrimitives";
import {
  DeadpanReactionCallout,
  SHORTS_SAFE_RAIL_X,
  StickyNoteGag,
} from "./RoverGagPrimitives";
import {
  PaperWipeTransition,
  WhipSlideTransition,
  ZoomDiveTransition,
  computeImpactShake,
  makeAliveCues,
} from "./SceneTransitionKit";
import {
  BenWallProp,
  BlackPantherGauntletRig,
  BurgerGodDoomRig,
  BurgerHostRig,
  BurgerMilesRig,
  FoilBurgerProp,
  JohnnySunProp,
  PhoenixCyclopsRig,
  ThanosRig,
} from "./SecretWarsLongCastRigs";
import { SecretWarsLongThumbA } from "./SecretWarsLongThumbs";
import {
  MarvelUniverseOrbClusterProp,
  PatchworkEarthGlobeProp,
} from "./SecretWarsPuppetRigs";
import { ParallaxPlane, VirtualCamera25D } from "./VirtualCamera25D";
import {
  type CameraKeyframe,
  evaluateCameraBgBlur,
} from "./cameraCraft";
import { resolveActingState } from "./puppetActing";
import {
  ShadowEdgePath,
  ShadowEdgeRect,
  WARM_INK,
  clamp,
  popOvershoot,
} from "./puppetCraft";

/* ============================================================================
 * SecretWarsThanosScenes.tsx — flat-vector-puppet-studio v2.4.0
 * 16-beat <20% skip-rate 9:16 companion Short funneling into SecretWarsRoverLong2026
 * via live pure-code SVG <SecretWarsLongThumbA /> inside Beat 16.
 * - Horizon lowered to y = 1448 (inside 1380..1460, >= 45px below caption y=1358)
 * - ALL faces, props, sticky notes, speech bubbles & arms strictly x <= 910
 * - 100% pure-code SVG, useId()-scoped defs, zero <Img>, zero Math.random(),
 *   zero CSS @keyframes, zero backdropFilter, zero % strobes, zero Noir imports.
 * ============================================================================ */

export const THANOS_STAGE_WIDTH = 1080;
export const THANOS_STAGE_HEIGHT = 1920;
export const THANOS_HORIZON_Y = 1448;
export const THANOS_SAFE_RAIL_X = SHORTS_SAFE_RAIL_X; // 910
export const THANOS_THUMB_CARD = {
  x: 465,
  y: 740,
  width: 780,
  height: 439,
} as const;

export type ThanosSceneId =
  | "01_thanos_dare"
  | "02_spine_rip_hook"
  | "03_doom_became_god"
  | "04_stitched_planet"
  | "05_johnny_sun"
  | "06_ben_wall"
  | "07_galactus_leash"
  | "08_rehook_question"
  | "09_heroes_tried"
  | "10_cyclops_snap"
  | "11_thanos_mock"
  | "12_no_monologue"
  | "13_panther_gauntlet"
  | "14_not_superhero"
  | "15_burger_twist"
  | "16_thumb_funnel";

export type ThanosTransitionKind =
  | "none"
  | "hard_cut"
  | "ink_slash"
  | "zoom_dive"
  | "whip_left"
  | "whip_right"
  | "paper_wipe_left"
  | "paper_wipe_right";

export interface ThanosSceneWindow {
  id: ThanosSceneId;
  world: PastelCraftPaletteId;
  startFrame: number;
  endFrame: number;
}

/** Fallback 16-beat contiguous storyboard (`1500f` = 50.0s @ 30fps). */
export const DEFAULT_THANOS_SCENES: readonly ThanosSceneWindow[] = [
  { id: "01_thanos_dare", world: "twilight_rooftop", startFrame: 0, endFrame: 72 },
  { id: "02_spine_rip_hook", world: "slate_battleworld", startFrame: 72, endFrame: 150 },
  { id: "03_doom_became_god", world: "velvet_hivemind", startFrame: 150, endFrame: 294 },
  { id: "04_stitched_planet", world: "velvet_hivemind", startFrame: 294, endFrame: 486 },
  { id: "05_johnny_sun", world: "parchment_book", startFrame: 486, endFrame: 546 },
  { id: "06_ben_wall", world: "terracotta_street", startFrame: 546, endFrame: 600 },
  { id: "07_galactus_leash", world: "slate_battleworld", startFrame: 600, endFrame: 660 },
  { id: "08_rehook_question", world: "parchment_book", startFrame: 660, endFrame: 771 },
  { id: "09_heroes_tried", world: "twilight_rooftop", startFrame: 771, endFrame: 837 },
  { id: "10_cyclops_snap", world: "sunset_bar", startFrame: 837, endFrame: 936 },
  { id: "11_thanos_mock", world: "velvet_hivemind", startFrame: 936, endFrame: 981 },
  { id: "12_no_monologue", world: "slate_battleworld", startFrame: 981, endFrame: 1068 },
  { id: "13_panther_gauntlet", world: "velvet_hivemind", startFrame: 1068, endFrame: 1206 },
  { id: "14_not_superhero", world: "sage_chess", startFrame: 1206, endFrame: 1353 },
  { id: "15_burger_twist", world: "sunset_bar", startFrame: 1353, endFrame: 1419 },
  { id: "16_thumb_funnel", world: "twilight_rooftop", startFrame: 1419, endFrame: 1500 },
];

export const THANOS_TRANSITIONS_IN: Readonly<Record<ThanosSceneId, { kind: ThanosTransitionKind; frames: number }>> = {
  "01_thanos_dare": { kind: "none", frames: 0 }, // fadeInFrames === 0!
  "02_spine_rip_hook": { kind: "ink_slash", frames: 6 },
  "03_doom_became_god": { kind: "zoom_dive", frames: 11 },
  "04_stitched_planet": { kind: "whip_left", frames: 10 },
  "05_johnny_sun": { kind: "whip_left", frames: 9 },
  "06_ben_wall": { kind: "whip_left", frames: 9 },
  "07_galactus_leash": { kind: "paper_wipe_left", frames: 11 },
  "08_rehook_question": { kind: "hard_cut", frames: 0 },
  "09_heroes_tried": { kind: "whip_right", frames: 9 },
  "10_cyclops_snap": { kind: "ink_slash", frames: 6 },
  "11_thanos_mock": { kind: "whip_left", frames: 8 },
  "12_no_monologue": { kind: "ink_slash", frames: 6 },
  "13_panther_gauntlet": { kind: "whip_right", frames: 9 },
  "14_not_superhero": { kind: "paper_wipe_right", frames: 11 },
  "15_burger_twist": { kind: "paper_wipe_left", frames: 10 },
  "16_thumb_funnel": { kind: "zoom_dive", frames: 9 },
};

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

/* ============================================================================
 * SHARED CHESSBOARD PAPER-CUT STAGE ELEMENTS (OVERSCAN >= 460px)
 * ============================================================================ */

const PerspectiveFloorDeck: React.FC<{ world: PastelCraftPaletteId; horizonY?: number; tintOverlay?: string }> = ({
  world,
  horizonY = THANOS_HORIZON_Y,
  tintOverlay,
}) => {
  const uid = sanitizeSvgId(useId());
  const skyId = `th-sk-${uid}`;
  const flId = `th-fl-${uid}`;
  const pal = PASTEL_CRAFT_PALETTES[world];

  return (
    <g>
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.skyTop} />
          <stop offset="68%" stopColor={pal.skyBottom} />
          <stop offset="100%" stopColor={pal.highlight} stopOpacity={0.62} />
        </linearGradient>
        <linearGradient id={flId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.floorAccent} />
          <stop offset="100%" stopColor={pal.floor} />
        </linearGradient>
      </defs>

      {/* Overscan sky / wall bleed (>= 480px on every side for tight 1.7x zooms & whip pans) */}
      <rect x={-540} y={-540} width={2160} height={horizonY + 580} fill={`url(#${skyId})`} />

      {tintOverlay ? (
        <rect x={-540} y={-540} width={2160} height={horizonY + 580} fill={tintOverlay} opacity={0.34} />
      ) : null}

      {/* Soft angled sunlit paper shafts */}
      <polygon points="30,-420 320,-420 750,1448 210,1448" fill="#FFFDF6" opacity={0.12} />
      <polygon points="540,-420 780,-420 1160,1448 800,1448" fill="#FFFDF6" opacity={0.08} />

      {/* World-specific tactile paper-cut background architecture */}
      {world === "velvet_hivemind" ? (
        <g opacity={0.44}>
          {[220, 380, 560].map((r, i) => (
            <circle
              key={`tvh-r-${i}`}
              cx={465}
              cy={760}
              r={r}
              fill="none"
              stroke={i % 2 === 0 ? pal.accent : pal.accentSecondary}
              strokeWidth={5}
              strokeDasharray="24 18"
            />
          ))}
        </g>
      ) : world === "parchment_book" ? (
        <g opacity={0.38}>
          <rect x={-480} y={140} width={2040} height={horizonY - 140} fill={pal.mid} />
          {Array.from({ length: 14 }).map((_, i) => (
            <line
              key={`tpg-${i}`}
              x1={-480}
              y1={230 + i * 86}
              x2={1560}
              y2={230 + i * 86}
              stroke={pal.midAccent}
              strokeWidth={3}
            />
          ))}
        </g>
      ) : (
        <g opacity={0.82}>
          <ShadowEdgePath
            d={`M -80 ${horizonY} L -80 990 Q 105 890 270 990 L 270 ${horizonY} Z`}
            fill={pal.mid}
            baseWidth={3.6}
            inkColor={pal.ink}
          />
          <ShadowEdgePath
            d={`M 745 ${horizonY} L 745 1010 Q 925 920 1150 1010 L 1150 ${horizonY} Z`}
            fill={pal.midAccent}
            baseWidth={3.6}
            inkColor={pal.ink}
          />
          <ShadowEdgeRect x={-24} y={530} width={180} height={130} rx={12} fill={pal.midAccent} baseWidth={3.2} />
          <rect x={0} y={554} width={132} height={82} rx={6} fill={pal.highlight} opacity={0.3} stroke={pal.ink} strokeWidth={2.6} />
        </g>
      )}

      {/* Grounded perspective floor deck starting at THANOS_HORIZON_Y (1448) */}
      <rect x={-540} y={horizonY} width={2160} height={1060} fill={`url(#${flId})`} />
      {[0, 0.22, 0.48, 0.76].map((t, i) => {
        const yRow = horizonY + t * (1920 - horizonY);
        return (
          <line
            key={`tfr-${i}`}
            x1={-540}
            y1={yRow}
            x2={1620}
            y2={yRow}
            stroke={pal.ink}
            strokeOpacity={i === 0 ? 0.85 : 0.24}
            strokeWidth={i === 0 ? 5.2 : 2.6}
          />
        );
      })}
      {Array.from({ length: 13 }).map((_, i) => {
        const ratio = i / 12;
        const tx = 480 + (ratio - 0.5) * 1920;
        const bx = 480 + (ratio - 0.5) * 3360;
        return (
          <line
            key={`tfc-${i}`}
            x1={tx}
            y1={horizonY}
            x2={bx}
            y2={2440}
            stroke={pal.ink}
            strokeOpacity={0.22}
            strokeWidth={2.4}
          />
        );
      })}
    </g>
  );
};

/* Soft 1.35x blurred foreground framing silhouettes */
const ThanosForegroundSilhouettes: React.FC<{ color?: string }> = ({ color = "#19121E" }) => (
  <g fill={color} opacity={0.76}>
    <path d="M -280 1660 Q 18 1595 178 1690 L 210 2220 L -280 2220 Z" />
    <path d="M 1015 1730 Q 945 1545 1020 1425 Q 1100 1515 1140 1710 Z" />
    <path d="M 1090 1775 Q 1000 1640 1080 1535 Q 1195 1605 1215 1790 Z" />
  </g>
);

/* Bold mobile-legible tilted cardstock stamp badge (strictly x <= 910!) */
const ChunkyStampBadge: React.FC<{
  x: number;
  y: number;
  text: string;
  subText?: string;
  bg?: string;
  border?: string;
  textColor?: string;
  rotationDeg?: number;
  fontSize?: number;
  frame: number;
  enterFrame?: number;
  maxWidth?: number;
}> = ({
  x,
  y,
  text,
  subText,
  bg = "#F6EFE1",
  border = "#C83E37",
  textColor = "#B42D28",
  rotationDeg = -4,
  fontSize = 44,
  frame,
  enterFrame = 0,
  maxWidth = 680,
}) => {
  const uid = sanitizeSvgId(useId());
  const shadowId = `csb-${uid}`;
  const scale = frame < enterFrame ? 0 : popOvershoot(frame, enterFrame, 10);
  if (scale <= 0.01) return null;

  const charW = fontSize * 0.66;
  const w = Math.min(maxWidth, Math.max(260, text.length * charW + 58));
  const h = subText ? fontSize * 2.15 + 16 : fontSize * 1.55 + 14;
  // Guarantee right edge stays strictly inside x <= 904
  const safeX = clamp(x, 42 + w * 0.5, 904 - w * 0.5);

  return (
    <g transform={`translate(${safeX.toFixed(1)}, ${y.toFixed(1)}) rotate(${rotationDeg.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <defs>
        <filter id={shadowId} x="-18%" y="-25%" width="136%" height="155%">
          <feDropShadow dx="5" dy="9" stdDeviation="6" floodColor="#140C18" floodOpacity="0.48" />
        </filter>
      </defs>
      <rect x={-w * 0.5 + 6} y={-h * 0.5 + 7} width={w} height={h} rx={16} fill={WARM_INK} filter={`url(#${shadowId})`} />
      <rect x={-w * 0.5} y={-h * 0.5} width={w} height={h} rx={16} fill={bg} stroke={border} strokeWidth={7} />
      <rect
        x={-w * 0.5 + 10}
        y={-h * 0.5 + 10}
        width={w - 20}
        height={h - 20}
        rx={9}
        fill="none"
        stroke={border}
        strokeWidth={2.6}
        strokeDasharray="12 6"
        opacity={0.75}
      />
      <text
        x={0}
        y={subText ? -10 : 3}
        textAnchor="middle"
        dominantBaseline="middle"
        fontFamily="'Archivo Black', 'Archivo', sans-serif"
        fontSize={fontSize}
        fontWeight={900}
        fill={textColor}
        letterSpacing="0.03em"
      >
        {text.toUpperCase()}
      </text>
      {subText ? (
        <text
          x={0}
          y={fontSize * 0.72}
          textAnchor="middle"
          dominantBaseline="middle"
          fontFamily="'Archivo', sans-serif"
          fontSize={22}
          fontWeight={900}
          fill={WARM_INK}
          letterSpacing="0.08em"
        >
          {subText.toUpperCase()}
        </text>
      ) : null}
    </g>
  );
};

/* Stylized comic impact starburst (zero gore, punchy non-graphic hit!) */
const ComicImpactStar: React.FC<{
  x: number;
  y: number;
  scale?: number;
  color?: string;
  innerColor?: string;
  rotationDeg?: number;
}> = ({ x, y, scale = 1, color = "#E53935", innerColor = "#FDE047", rotationDeg = 8 }) => (
  <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rotationDeg.toFixed(1)}) scale(${scale.toFixed(3)})`}>
    <polygon
      points="0,-116 24,-42 98,-76 46,-16 118,16 42,28 74,98 8,48 -24,116 -32,40 -106,58 -46,-6 -108,-54 -34,-34"
      fill={color}
      stroke={WARM_INK}
      strokeWidth={5}
      strokeLinejoin="round"
    />
    <polygon
      points="0,-72 16,-24 62,-44 26,-8 72,12 24,18 42,60 4,28 -16,70 -20,22 -64,34 -26,-6 -66,-34 -20,-20"
      fill={innerColor}
      stroke={WARM_INK}
      strokeWidth={3.5}
      strokeLinejoin="round"
    />
  </g>
);

/* Fast pure-code ink-slash wipe overlay for shock cuts (Beat 2, 10, 12) */
const InkSlashOverlay: React.FC<{ frame: number; triggerFrame?: number; color?: string }> = ({
  frame,
  triggerFrame = 0,
  color = "#FDE047",
}) => {
  const local = frame - triggerFrame;
  if (local < 0 || local >= 7) return null;
  const p = local / 6;
  const xShift = -1400 + p * 2800;
  const op = Math.sin(p * Math.PI);
  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 30 }}
    >
      <g transform={`translate(${xShift.toFixed(1)}, 0) rotate(-18 540 960)`} opacity={op.toFixed(3)}>
        <rect x={280} y={-240} width={140} height={2400} fill={WARM_INK} />
        <rect x={315} y={-240} width={66} height={2400} fill={color} />
        <rect x={342} y={-240} width={18} height={2400} fill="#FFFFFF" />
      </g>
    </svg>
  );
};

/* Sculpted curved-armor paper-cut Galactus on a chain leash beside "WORLDS" steel dog bowl */
const GalactusOnLeashProp: React.FC<{ x: number; y: number; scale?: number; frame: number }> = ({
  x,
  y,
  scale = 1,
  frame,
}) => {
  const uid = sanitizeSvgId(useId());
  const armGrad = `tgal-ar-${uid}`;
  const helmetGrad = `tgal-hm-${uid}`;
  const bob = Math.sin(frame * 0.08) * 5;
  return (
    <g transform={`translate(${x}, ${(y + bob).toFixed(1)}) scale(${scale})`}>
      <defs>
        <linearGradient id={armGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7C56A8" />
          <stop offset="52%" stopColor="#583682" />
          <stop offset="100%" stopColor="#3B235B" />
        </linearGradient>
        <linearGradient id={helmetGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#9A6FC7" />
          <stop offset="58%" stopColor="#6E449C" />
          <stop offset="100%" stopColor="#46286B" />
        </linearGradient>
      </defs>
      <PaperCutoutGroup enableRim enableShadow rimWidth={2.2} rimColor="#F3EDE0" shadowDx={5} shadowDy={9} shadowBlur={5.5}>
        <ellipse cx={12} cy={208} rx={196} ry={24} fill="#18121E" opacity={0.36} />
        {/* Iron hitch post & heavy linked chain leash */}
        <ShadowEdgeRect x={-264} y={64} width={24} height={144} rx={6} fill="#4D555B" baseWidth={4} />
        <circle cx={-252} cy={66} r={14} fill="#7B848C" stroke={WARM_INK} strokeWidth={3.6} />
        <path d="M -244 82 Q -176 144 -90 48" fill="none" stroke={WARM_INK} strokeWidth={13} strokeLinecap="round" />
        <path d="M -244 82 Q -176 144 -90 48" fill="none" stroke="#B6BFC6" strokeWidth={7} strokeDasharray="16 9" strokeLinecap="round" />
        {/* Sculpted armored legs & flared cosmic boots */}
        <ShadowEdgePath d="M -86 92 Q -96 146 -84 198 L -18 198 Q -14 148 -24 92 Z" fill={`url(#${armGrad})`} baseWidth={4.4} />
        <ShadowEdgePath d="M 24 92 Q 14 148 18 198 L 84 198 Q 96 146 86 92 Z" fill={`url(#${armGrad})`} baseWidth={4.4} />
        <ShadowEdgePath d="M -92 146 Q -52 132 -16 148 L -16 202 Q -58 212 -96 200 Z" fill="#324B7D" baseWidth={4.2} />
        <ShadowEdgePath d="M 16 148 Q 52 132 92 146 L 96 200 Q 58 212 16 202 Z" fill="#324B7D" baseWidth={4.2} />
        {/* Curved armored arms & gauntlets */}
        <ShadowEdgePath d="M -112 -82 Q -172 -44 -166 28 Q -156 82 -128 102 L -94 84 Q -114 52 -118 12 Q -118 -24 -88 -48 Z" fill={`url(#${armGrad})`} baseWidth={4.4} />
        <ShadowEdgePath d="M 112 -82 Q 172 -44 166 28 Q 156 82 128 102 L 94 84 Q 114 52 118 12 Q 118 -24 88 -48 Z" fill={`url(#${armGrad})`} baseWidth={4.4} />
        <ShadowEdgePath d="M -146 72 L -92 78 L -88 118 Q -118 130 -142 114 Z" fill="#324B7D" baseWidth={4} />
        <ShadowEdgePath d="M 92 78 L 146 72 L 142 114 Q 118 130 88 118 Z" fill="#324B7D" baseWidth={4} />
        {/* Broad tapered chest carapace */}
        <ShadowEdgePath d="M -126 -86 Q 0 -122 126 -86 Q 114 -12 96 86 Q 0 118 -96 86 Q -114 -12 -126 -86 Z" fill={`url(#${armGrad})`} baseWidth={4.8} />
        <ShadowEdgePath d="M -98 -78 Q 0 -54 98 -78 L 56 36 Q 0 56 -56 36 Z" fill="#2E4C80" baseWidth={3.8} />
        <path d="M -78 -62 L -28 24 M 78 -62 L 28 24 M 0 -64 L 0 42" stroke="#9A6FC7" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
        <circle cx={0} cy={-16} r={18} fill="#76E4F7" stroke={WARM_INK} strokeWidth={3.8} />
        <circle cx={0} cy={-16} r={8} fill="#F2FDFF" />
        {/* Flared armor belt & collar buckle */}
        <ShadowEdgePath d="M -100 66 Q 0 92 100 66 L 94 100 Q 0 122 -94 100 Z" fill="#2C4470" baseWidth={4} />
        <rect x={-26} y={70} width={52} height={30} rx={8} fill="#76E4F7" stroke={WARM_INK} strokeWidth={3.2} />
        {/* Curved shoulder pauldrons */}
        <ShadowEdgePath d="M -154 -52 Q -146 -126 -72 -112 Q -68 -66 -108 -34 Z" fill={`url(#${helmetGrad})`} baseWidth={4.4} />
        <ShadowEdgePath d="M 154 -52 Q 146 -126 72 -112 Q 68 -66 108 -34 Z" fill={`url(#${helmetGrad})`} baseWidth={4.4} />
        {/* Studded dog collar */}
        <path d="M -64 -92 Q 0 -66 64 -92" fill="none" stroke="#B85343" strokeWidth={18} strokeLinecap="round" />
        <path d="M -64 -92 Q 0 -66 64 -92" fill="none" stroke={WARM_INK} strokeWidth={4} strokeLinecap="round" />
        <circle cx={-12} cy={-74} r={11} fill="#CFA656" stroke={WARM_INK} strokeWidth={3} />
        {/* Sweeping crescent-horned Galactus helmet */}
        <ShadowEdgePath
          d="M -62 -128 Q -122 -148 -164 -268 Q -114 -244 -72 -176 Q -56 -222 0 -238 Q 56 -222 72 -176 Q 114 -244 164 -268 Q 122 -148 62 -128 Z"
          fill={`url(#${helmetGrad})`}
          baseWidth={4.6}
        />
        <path d="M -146 -248 Q -108 -216 -74 -158 M 146 -248 Q 108 -216 74 -158" fill="none" stroke="#C59FF0" strokeWidth={5} strokeLinecap="round" opacity={0.62} />
        <ShadowEdgePath d="M -12 -246 L 12 -246 L 16 -178 L -16 -178 Z" fill="#9A6FC7" baseWidth={3.2} />
        {/* Purple face plate + piercing cyan visor eyes */}
        <ShadowEdgePath d="M -52 -198 Q 0 -212 52 -198 L 46 -118 Q 0 -92 -46 -118 Z" fill="#46286B" baseWidth={4.2} />
        <polygon points="-38,-160 -10,-152 -14,-138 -36,-144" fill="#E6FBFF" stroke={WARM_INK} strokeWidth={2.2} />
        <polygon points="38,-160 10,-152 14,-138 36,-144" fill="#E6FBFF" stroke={WARM_INK} strokeWidth={2.2} />
        <path d="M -22 -122 L 22 -122" stroke="#9A6FC7" strokeWidth={5} strokeLinecap="round" />
        {/* Steel/crimson "WORLDS" dog bowl */}
        <ShadowEdgePath d="M -242 212 L -218 136 L -48 136 L -24 212 Z" fill="#B85343" baseWidth={4.6} />
        <ellipse cx={-133} cy={136} rx={85} ry={16} fill="#6E2E26" stroke={WARM_INK} strokeWidth={3.6} />
        <text x={-133} y={178} textAnchor="middle" dominantBaseline="middle" fontFamily="'Archivo Black', sans-serif" fontSize={34} fontWeight={900} fill="#FFFDF8" stroke={WARM_INK} strokeWidth={4} paintOrder="stroke fill">
          WORLDS
        </text>
      </PaperCutoutGroup>
    </g>
  );
};

/* Stark 2-frame bone-gold impact flash (zero harsh modulo strobe, mythic hit!) */
const BoneGoldImpactFlash: React.FC<{ frame: number; triggerFrame: number }> = ({
  frame,
  triggerFrame,
}) => {
  const local = frame - triggerFrame;
  if (local < 0 || local >= 2) return null;
  const op = local === 0 ? 0.88 : 0.42;
  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 31 }}
    >
      <rect x={0} y={0} width={1080} height={1920} fill="#FFF2CE" opacity={op} />
      <rect x={0} y={0} width={1080} height={1920} fill="none" stroke="#F6C84C" strokeWidth={48} opacity={op} />
    </svg>
  );
};

/* Iron Doom-gauntlet clasp drawn cleanly over the top of Thanos's skull so the grip welds seamlessly */
const DoomGauntletSkullClasp: React.FC<{ x: number; y: number; scale?: number }> = ({
  x,
  y,
  scale = 1,
}) => (
  <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
    <PaperCutoutGroup enableRim enableShadow rimWidth={1.6} rimColor="#F3EDE0" shadowDx={2} shadowDy={5} shadowBlur={3.5}>
      <path d="M -28 -6 Q -22 -24 6 -24 Q 30 -22 34 -4 L 28 16 Q 6 24 -22 14 Z" fill="#8C9496" stroke={WARM_INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -18 -18 L -14 14 M -2 -20 L 0 16 M 14 -18 L 16 14" stroke={WARM_INK} strokeWidth={3.2} strokeLinecap="round" />
      <path d="M -20 -8 Q 4 -18 24 -6" fill="none" stroke="#CFD6D5" strokeWidth={3.5} strokeLinecap="round" opacity={0.78} />
      {/* Armored brass wrist band */}
      <rect x={-34} y={-28} width={22} height={36} rx={6} fill="#CFA656" stroke={WARM_INK} strokeWidth={3.4} transform="rotate(-14 -23 -10)" />
    </PaperCutoutGroup>
  </g>
);

/* Mythic Secret Wars #8 full-length sculpted paper-cut Thanos skeleton (origin = skull crown grip point) */
const ThanosFullSkeletonProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
}> = ({ x, y, scale = 1, frame }) => {
  const uid = sanitizeSvgId(useId());
  const boneGrad = `tskel-bn-${uid}`;
  const skullGrad = `tskel-sk-${uid}`;
  const auraId = `tskel-au-${uid}`;
  const swayDeg = Math.sin(frame * 0.085) * 2.1;

  // 6 pairs of sculpted curved ribs widening across the upper thorax and tapering smoothly
  const ribs: Array<{ y: number; w: number; droop: number; thick: number }> = [
    { y: 158, w: 66, droop: 24, thick: 12 },
    { y: 186, w: 80, droop: 30, thick: 13 },
    { y: 215, w: 84, droop: 34, thick: 13 },
    { y: 244, w: 79, droop: 35, thick: 12.5 },
    { y: 273, w: 68, droop: 33, thick: 11.5 },
    { y: 300, w: 54, droop: 27, thick: 10 },
  ];

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${swayDeg.toFixed(2)}) scale(${scale.toFixed(3)})`}>
      <defs>
        <linearGradient id={boneGrad} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFBF0" />
          <stop offset="56%" stopColor="#E9DEC4" />
          <stop offset="100%" stopColor="#C1B296" />
        </linearGradient>
        <linearGradient id={skullGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFDF5" />
          <stop offset="48%" stopColor="#EFE5CE" />
          <stop offset="100%" stopColor="#BAA98B" />
        </linearGradient>
        <radialGradient id={auraId} cx="50%" cy="38%" r="54%">
          <stop offset="0%" stopColor="#FDE7B0" stopOpacity={0.42} />
          <stop offset="58%" stopColor="#CFA656" stopOpacity={0.14} />
          <stop offset="100%" stopColor="#CFA656" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Subtle golden-white cosmic rim halo behind skull & ribcage */}
      <ellipse cx={0} cy={205} rx={128} ry={250} fill={`url(#${auraId})`} />

      <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} rimColor="#FFF7E4" shadowDx={4} shadowDy={9} shadowBlur={5.5}>
        {/* Dark inner thoracic recess giving ribs strong 3D depth at 320px */}
        <path
          d="M -62 156 Q 0 134 62 156 Q 76 232 52 308 Q 0 326 -52 308 Q -76 232 -62 156 Z"
          fill="#261A28"
          opacity={0.72}
        />

        {/* Full continuous central spine column (cervical + thoracic + lumbar) */}
        <ShadowEdgeRect x={-11} y={96} width={22} height={314} rx={8} fill="#C6B79A" baseWidth={3.6} />

        {/* Cervical vertebrae (3 sculpted rings) */}
        {[104, 120, 136].map((vy, i) => (
          <g key={`cv-${i}`}>
            <rect x={-20} y={vy - 5} width={40} height={11} rx={5} fill={`url(#${boneGrad})`} stroke={WARM_INK} strokeWidth={2.8} />
          </g>
        ))}

        {/* Curved layered Titan ribcage (6 overlapping pairs wrapping from inner spine to sternum) */}
        {ribs.map((rb, i) => (
          <g key={`rib-${i}`}>
            <path
              d={`M -6 ${(rb.y - 6).toFixed(1)} C ${(-rb.w * 0.72).toFixed(1)} ${(rb.y - 14).toFixed(1)} ${(-rb.w).toFixed(1)} ${(rb.y + rb.droop * 0.45).toFixed(1)} ${(-rb.w * 0.76).toFixed(1)} ${(rb.y + rb.droop).toFixed(1)} Q ${(-rb.w * 0.36).toFixed(1)} ${(rb.y + rb.droop + 6).toFixed(1)} -10 ${(rb.y + 8).toFixed(1)}`}
              fill="none"
              stroke={WARM_INK}
              strokeWidth={rb.thick + 6}
              strokeLinecap="round"
            />
            <path
              d={`M -6 ${(rb.y - 6).toFixed(1)} C ${(-rb.w * 0.72).toFixed(1)} ${(rb.y - 14).toFixed(1)} ${(-rb.w).toFixed(1)} ${(rb.y + rb.droop * 0.45).toFixed(1)} ${(-rb.w * 0.76).toFixed(1)} ${(rb.y + rb.droop).toFixed(1)} Q ${(-rb.w * 0.36).toFixed(1)} ${(rb.y + rb.droop + 6).toFixed(1)} -10 ${(rb.y + 8).toFixed(1)}`}
              fill="none"
              stroke={`url(#${boneGrad})`}
              strokeWidth={rb.thick}
              strokeLinecap="round"
            />
            <path
              d={`M 6 ${(rb.y - 6).toFixed(1)} C ${(rb.w * 0.72).toFixed(1)} ${(rb.y - 14).toFixed(1)} ${(rb.w).toFixed(1)} ${(rb.y + rb.droop * 0.45).toFixed(1)} ${(rb.w * 0.76).toFixed(1)} ${(rb.y + rb.droop).toFixed(1)} Q ${(rb.w * 0.36).toFixed(1)} ${(rb.y + rb.droop + 6).toFixed(1)} 10 ${(rb.y + 8).toFixed(1)}`}
              fill="none"
              stroke={WARM_INK}
              strokeWidth={rb.thick + 6}
              strokeLinecap="round"
            />
            <path
              d={`M 6 ${(rb.y - 6).toFixed(1)} C ${(rb.w * 0.72).toFixed(1)} ${(rb.y - 14).toFixed(1)} ${(rb.w).toFixed(1)} ${(rb.y + rb.droop * 0.45).toFixed(1)} ${(rb.w * 0.76).toFixed(1)} ${(rb.y + rb.droop).toFixed(1)} Q ${(rb.w * 0.36).toFixed(1)} ${(rb.y + rb.droop + 6).toFixed(1)} 10 ${(rb.y + 8).toFixed(1)}`}
              fill="none"
              stroke={`url(#${boneGrad})`}
              strokeWidth={rb.thick}
              strokeLinecap="round"
            />
            {/* Rib-front highlight glint */}
            <path
              d={`M ${(-rb.w * 0.62).toFixed(1)} ${(rb.y - 2).toFixed(1)} Q ${(-rb.w * 0.86).toFixed(1)} ${(rb.y + rb.droop * 0.5).toFixed(1)} ${(-rb.w * 0.66).toFixed(1)} ${(rb.y + rb.droop - 2).toFixed(1)}`}
              fill="none"
              stroke="#FFFDF8"
              strokeWidth={2.4}
              strokeLinecap="round"
              opacity={0.78}
            />
          </g>
        ))}

        {/* Central sculpted sternum shield */}
        <ShadowEdgePath
          d="M -18 148 L 18 148 L 13 266 L 0 292 L -13 266 Z"
          fill={`url(#${boneGrad})`}
          baseWidth={3.6}
        />
        <path d="M -12 178 L 12 178 M -11 208 L 11 208 M -10 238 L 10 238" stroke={WARM_INK} strokeWidth={2.4} opacity={0.45} />

        {/* Bowed clavicles (collarbones) spanning broad Titan shoulders */}
        <path d="M -12 146 Q -44 128 -82 144" fill="none" stroke={WARM_INK} strokeWidth={15} strokeLinecap="round" />
        <path d="M -12 146 Q -44 128 -82 144" fill="none" stroke={`url(#${boneGrad})`} strokeWidth={9} strokeLinecap="round" />
        <path d="M 12 146 Q 44 128 82 144" fill="none" stroke={WARM_INK} strokeWidth={15} strokeLinecap="round" />
        <path d="M 12 146 Q 44 128 82 144" fill="none" stroke={`url(#${boneGrad})`} strokeWidth={9} strokeLinecap="round" />

        {/* Lumbar vertebrae (5 sculpted thick segments with transverse wing processes) */}
        {[328, 346, 364, 382, 400].map((ly, i) => {
          const vw = 25 + i * 1.4;
          return (
            <g key={`lv-${i}`}>
              <rect x={-(vw + 11)} y={ly - 3} width={(vw + 11) * 2} height={7} rx={3.5} fill="#CFC1A6" stroke={WARM_INK} strokeWidth={2.4} />
              <rect x={-vw} y={ly - 8} width={vw * 2} height={15} rx={6} fill={`url(#${boneGrad})`} stroke={WARM_INK} strokeWidth={3.0} />
            </g>
          );
        })}

        {/* Sculpted flared Titan pelvis + sacrum shield */}
        <ShadowEdgePath
          d="M -26 402 Q -68 386 -78 424 Q -72 470 -36 476 Q -18 468 -14 446 L 0 462 L 14 446 Q 18 468 36 476 Q 72 470 78 424 Q 68 386 26 402 Z"
          fill={`url(#${boneGrad})`}
          baseWidth={4.2}
        />
        <polygon points="-20,404 20,404 12,448 0,460 -12,448" fill="#D5C6A8" stroke={WARM_INK} strokeWidth={3.0} strokeLinejoin="round" />
        <ellipse cx={-34} cy={448} rx={12} ry={14} fill="#241726" opacity={0.86} />
        <ellipse cx={34} cy={448} rx={12} ry={14} fill="#241726" opacity={0.86} />

        {/* Broad angular sculpted Titan skull w/ iconic ribbed chin jawline */}
        <g transform="translate(0, 26)">
          {/* Upper cranium */}
          <ShadowEdgePath
            d="M -52 -10 Q -56 -56 0 -60 Q 56 -56 52 -10 L 44 26 Q 48 56 32 70 Q 0 84 -32 70 Q -48 56 -44 26 Z"
            fill={`url(#${skullGrad})`}
            baseWidth={4.4}
          />
          {/* Subtle golden-white cosmic rim highlight along left cranium edge */}
          <path d="M -42 -12 Q -46 -44 -6 -52" fill="none" stroke="#FFFDF5" strokeWidth={5} strokeLinecap="round" opacity={0.9} />
          {/* Right temple bone shadow plane */}
          <path d="M 28 -44 Q 50 -16 40 24 L 30 62 Q 46 48 44 18 Q 52 -24 28 -44 Z" fill="#A69578" opacity={0.42} />
          {/* Angular heavy brow ridge overhang */}
          <path d="M -42 -12 L -8 -2 L -12 7 L -42 -2 Z" fill="#CFC1A6" stroke={WARM_INK} strokeWidth={2.6} strokeLinejoin="round" />
          <path d="M 42 -12 L 8 -2 L 12 7 L 42 -2 Z" fill="#CFC1A6" stroke={WARM_INK} strokeWidth={2.6} strokeLinejoin="round" />
          {/* Hollow obsidian eye sockets */}
          <polygon points="-36,0 -10,6 -13,26 -35,22" fill="#18111B" stroke={WARM_INK} strokeWidth={2.6} strokeLinejoin="round" />
          <polygon points="36,0 10,6 13,26 35,22" fill="#18111B" stroke={WARM_INK} strokeWidth={2.6} strokeLinejoin="round" />
          {/* Sculpted cheekbone ridges */}
          <path d="M -42 22 L -20 32 M 42 22 L 20 32" stroke="#A69578" strokeWidth={3.2} strokeLinecap="round" />
          {/* Nasal cavity */}
          <polygon points="0,18 -9,37 9,37" fill="#1B131E" stroke={WARM_INK} strokeWidth={2} strokeLinejoin="round" />
          {/* Teeth row inside recessed jaw gap */}
          <rect x={-26} y={42} width={52} height={14} rx={3} fill="#241726" />
          {[-19, -11, -3, 5, 13, 21].map((tx, i) => (
            <rect key={`th-${i}`} x={tx - 3} y={43} width={6} height={10} rx={1.5} fill="#F8F1E0" />
          ))}
          {/* Iconic heavy ribbed Thanos chin jawline */}
          {[-20, -10, 0, 10, 20].map((cx, i) => (
            <line key={`skj-${i}`} x1={cx} y1={57} x2={cx * 0.85} y2={74} stroke={WARM_INK} strokeWidth={2.8} strokeLinecap="round" />
          ))}
        </g>

        {/* Subtle golden cosmic wisps flaking downward off the skeleton */}
        {[
          [-78, 178, 5, "#F6C84C"],
          [88, 224, 4.5, "#FFF3C4"],
          [-64, 344, 4, "#F6C84C"],
          [72, 378, 5, "#E9DEC4"],
          [-52, 466, 3.8, "#F6C84C"],
        ].map(([wx, wy, wr, col], i) => {
          const dy = ((frame * 0.8 + i * 27) % 44) - 22;
          return (
            <circle
              key={`sw-${i}`}
              cx={wx as number}
              cy={(wy as number) + dy}
              r={wr as number}
              fill={col as string}
              opacity={0.78}
            />
          );
        })}
      </PaperCutoutGroup>
    </g>
  );
};

/* Empty collapsing gold-and-cobalt Thanos armor dissolving into dark-violet/charcoal cardstock ash */
const ThanosAshArmorCollapseProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
  collapseProgress?: number;
}> = ({ x, y, scale = 1, frame, collapseProgress = 1 }) => {
  const c = clamp(collapseProgress, 0, 1);
  const drift = (i: number) => Math.sin(frame * 0.08 + i * 1.7) * 7;
  const rise = (i: number) => ((frame * 1.45 + i * 31) % 210);

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      {/* Dark grounded shadow pool */}
      <ellipse cx={0} cy={12} rx={152} ry={24} fill="#0F0914" opacity={0.62} />

      <PaperCutoutGroup enableRim enableShadow rimWidth={1.8} rimColor="#E8D8C8" shadowDx={3} shadowDy={7} shadowBlur={5}>
        {/* Crumbling charcoal & dark-violet cardstock ash mound */}
        <path
          d="M -146 6 Q -118 -46 -56 -38 Q -8 -78 48 -42 Q 112 -52 146 6 Q 82 24 0 22 Q -84 24 -146 6 Z"
          fill="#2D2336"
          stroke={WARM_INK}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <path
          d="M -108 0 Q -62 -28 -8 -16 Q 48 -32 104 2 Q 44 12 -18 12 Z"
          fill="#433452"
          opacity={0.78}
        />

        {/* Empty splayed gold Titan boots resting in the ash */}
        <g transform={`translate(-62, -16) rotate(${(-24 - c * 10).toFixed(1)})`}>
          <ShadowEdgePath d="M -28 -16 L 20 -16 L 28 24 Q -6 32 -36 18 Z" fill="#D9A122" baseWidth={3.8} />
          <path d="M -24 2 L 22 2" stroke="#854D0E" strokeWidth={3.5} />
        </g>
        <g transform={`translate(76, -12) rotate(${(28 + c * 12).toFixed(1)})`}>
          <ShadowEdgePath d="M -22 -16 L 28 -16 L 34 18 Q 6 32 -28 24 Z" fill="#C48F1A" baseWidth={3.8} />
          <path d="M -20 2 L 26 2" stroke="#854D0E" strokeWidth={3.5} />
        </g>

        {/* Hollow collapsing cobalt chest plate tilted into soot */}
        <g transform={`translate(${(c * 6).toFixed(1)}, ${(-54 + c * 18).toFixed(1)}) rotate(${(12 + c * 10).toFixed(1)})`}>
          <ShadowEdgePath d="M -72 -42 Q 0 -58 72 -42 L 56 36 Q 0 46 -56 36 Z" fill="#1E305E" baseWidth={4.2} />
          {/* Dark hollow gaping interior where Titan chest vanished */}
          <ellipse cx={0} cy={-38} rx={42} ry={14} fill="#160F1D" stroke={WARM_INK} strokeWidth={3} />
          {/* Gold harness + center medallion */}
          <path d="M -62 -32 L -28 4 L 0 20 L 28 4 L 62 -32 L 66 -12 L 0 32 L -66 -12 Z" fill="#E3A924" stroke={WARM_INK} strokeWidth={3.2} strokeLinejoin="round" />
          <circle cx={0} cy={2} r={8} fill="#FDE047" stroke={WARM_INK} strokeWidth={2} />
          {/* Diagonal fracture seam showing crumbling armor */}
          <path d="M -22 -24 L -6 4 L -18 32" fill="none" stroke="#160F1D" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
        </g>

        {/* Tilted gold ribbed waist belt settled over chest base */}
        <g transform="translate(-8, -14) rotate(-8)">
          <ShadowEdgeRect x={-64} y={-14} width={128} height={24} rx={6} fill="#E3A924" baseWidth={3.6} />
          <rect x={-18} y={-12} width={36} height={20} rx={4} fill="#142042" stroke={WARM_INK} strokeWidth={2.6} />
          <polygon points="0,-7 8,-2 0,3 -8,-2" fill="#FDE047" />
        </g>

        {/* Detached towering gold shoulder pauldrons tumbling sideways */}
        <g transform={`translate(-84, ${(-72 + c * 20).toFixed(1)}) rotate(${(-34 - c * 14).toFixed(1)})`}>
          <ShadowEdgePath d="M -46 10 Q -36 -38 22 -24 L 18 14 Q -18 24 -46 10 Z" fill="#E3A924" baseWidth={4} />
          <path d="M -32 -4 Q -14 -24 12 -14" fill="none" stroke="#FEF08A" strokeWidth={4} strokeLinecap="round" />
        </g>
        <g transform={`translate(90, ${(-68 + c * 24).toFixed(1)}) rotate(${(38 + c * 14).toFixed(1)})`}>
          <ShadowEdgePath d="M -22 -24 Q 36 -38 46 10 Q 18 24 -18 14 Z" fill="#CFA122" baseWidth={4} />
          <path d="M -12 -14 Q 14 -24 32 -4" fill="none" stroke="#FEF08A" strokeWidth={4} strokeLinecap="round" />
        </g>
      </PaperCutoutGroup>

      {/* Rising dark-violet/charcoal cardstock ash flakes & subtle gold ember shards */}
      {Array.from({ length: 18 }).map((_, i) => {
        const yUp = -34 - rise(i);
        const xOff = (i - 8.5) * 14 + drift(i);
        const isEmber = i % 4 === 0;
        const size = isEmber ? 7 + (i % 3) * 2.5 : 10 + (i % 4) * 3.5;
        const fade = clamp(1 - rise(i) / 220, 0.08, 0.92);
        return (
          <polygon
            key={`ash-${i}`}
            points={`0,${(-size).toFixed(1)} ${(size * 0.7).toFixed(1)},0 0,${(size * 0.8).toFixed(1)} ${(-size * 0.7).toFixed(1)},0`}
            fill={isEmber ? "#F6C84C" : i % 2 === 0 ? "#3A2C46" : "#564366"}
            stroke={isEmber ? "#B86E1A" : WARM_INK}
            strokeWidth={isEmber ? 1.5 : 1.8}
            opacity={fade.toFixed(2)}
            transform={`translate(${xOff.toFixed(1)}, ${yUp.toFixed(1)}) rotate(${(i * 29 + frame * 1.4).toFixed(1)})`}
          />
        );
      })}
    </g>
  );
};

/* Shadowed charging hero silhouettes for Beat 9 (sculpted capes & shields, zero stick figures) */
const ChargingHeroSilhouettes: React.FC<{ frame: number }> = ({ frame }) => {
  const bob = Math.sin(frame * 0.28) * 8;
  return (
    <g>
      {/* Left charging caped silhouette */}
      <g transform={`translate(${(175 + Math.min(48, frame * 0.9)).toFixed(1)}, ${(940 + bob).toFixed(1)}) rotate(12)`}>
        <PaperCutoutGroup enableRim enableShadow rimWidth={2} rimColor="#E8D8D8" shadowDx={4} shadowDy={8} shadowBlur={5}>
          <path d="M -110 -45 L -16 40 L -138 145 Q -90 55 -110 -45 Z" fill="#2A1C2E" stroke={WARM_INK} strokeWidth={4} />
          <path d="M -40 -75 Q 0 -92 46 -70 L 38 78 L -42 78 Z" fill="#1F1624" stroke={WARM_INK} strokeWidth={4} />
          <path d="M -36 74 L -68 185 L -28 185 L -4 88 Z" fill="#1F1624" stroke={WARM_INK} strokeWidth={3.5} />
          <path d="M 10 74 L 44 185 L 82 185 L 38 78 Z" fill="#1F1624" stroke={WARM_INK} strokeWidth={3.5} />
          <circle cx={12} cy={-122} r={42} fill="#1F1624" stroke={WARM_INK} strokeWidth={4} />
          {/* Glowing determined visor slit */}
          <polygon points="10,-130 44,-122 38,-112 12,-118" fill="#FDE047" />
        </PaperCutoutGroup>
      </g>
      {/* Center charging shield silhouette */}
      <g transform={`translate(${(455 + Math.min(42, frame * 0.7)).toFixed(1)}, ${(910 - bob * 0.7).toFixed(1)}) rotate(8)`}>
        <PaperCutoutGroup enableRim enableShadow rimWidth={2} rimColor="#E8D8D8" shadowDx={4} shadowDy={8} shadowBlur={5}>
          <path d="M -44 -72 Q 0 -90 48 -68 L 40 82 L -40 82 Z" fill="#23192B" stroke={WARM_INK} strokeWidth={4} />
          <circle cx={6} cy={-120} r={42} fill="#23192B" stroke={WARM_INK} strokeWidth={4} />
          <polygon points="10,-128 42,-120 38,-110 12,-116" fill="#FF5C5C" />
          {/* Round layered vibranium shield */}
          <ellipse cx={64} cy={-10} rx={52} ry={78} fill="#9E2A2B" stroke={WARM_INK} strokeWidth={4} />
          <ellipse cx={64} cy={-10} rx={36} ry={56} fill="#E6DFCF" stroke={WARM_INK} strokeWidth={3} />
          <ellipse cx={64} cy={-10} rx={20} ry={30} fill="#2C4975" stroke={WARM_INK} strokeWidth={2.5} />
        </PaperCutoutGroup>
      </g>
      {/* Right charging horned/winged silhouette */}
      <g transform={`translate(${(725 - Math.min(34, frame * 0.6)).toFixed(1)}, ${(950 + bob * 0.8).toFixed(1)}) rotate(-10)`}>
        <PaperCutoutGroup enableRim enableShadow rimWidth={2} rimColor="#E8D8D8" shadowDx={4} shadowDy={8} shadowBlur={5}>
          <path d="M 30 -60 Q 112 -140 126 -40 Q 82 -10 38 14 Z" fill="#3B1D2E" stroke={WARM_INK} strokeWidth={4} />
          <path d="M -44 -70 Q 0 -86 44 -70 L 38 78 L -42 78 Z" fill="#24182A" stroke={WARM_INK} strokeWidth={4} />
          <circle cx={-6} cy={-118} r={42} fill="#24182A" stroke={WARM_INK} strokeWidth={4} />
          <polygon points="-40,-124 -8,-118 -10,-108 -38,-114" fill="#38BDF8" />
        </PaperCutoutGroup>
      </g>
    </g>
  );
};

/* ============================================================================
 * ALTERNATING AE CAMERA TIMELINES FOR ALL 16 BEATS (ZERO STATIC SHOTS!)
 * ============================================================================ */

function getBeatCamera(sceneId: ThanosSceneId, dur: number): {
  keyframes: CameraKeyframe[];
  bgBlurPx: number;
  overscanPx: number;
} {
  const d = Math.max(24, dur);
  switch (sceneId) {
    case "01_thanos_dare":
      // Frame 0 already pushing in (`heroPushIn`, fadeInFrames = 0!)
      return {
        keyframes: [
          { frame: 0, x: -16, y: 26, zoom: 1.08, rotate: -1.2, easing: "aeSnapZoom" },
          { frame: d, x: 14, y: -12, zoom: 1.22, rotate: -0.4, easing: "aeSmoothGlide" },
        ],
        bgBlurPx: 1.2,
        overscanPx: 290,
      };
    case "02_spine_rip_hook":
      return {
        keyframes: [
          { frame: 0, x: -8, y: 26, zoom: 1.06, rotate: 1.4, easing: "aeSnapZoom" },
          { frame: Math.round(d * 0.42), x: 6, y: 18, zoom: 1.15, rotate: -1.4, easing: "aeSnapZoom" },
          { frame: d, x: 8, y: 14, zoom: 1.17, rotate: -0.6, easing: "aeMicroSettle" },
        ],
        bgBlurPx: 1.9,
        overscanPx: 320,
      };
    case "03_doom_became_god":
      return {
        keyframes: [
          { frame: 0, x: -62, y: -56, zoom: 1.44, rotate: 0, easing: "aeSnapZoom" },
          { frame: d, x: -64, y: -68, zoom: 1.58, rotate: -2.0, easing: "aeSmoothGlide" },
        ],
        bgBlurPx: 2.6,
        overscanPx: 320,
      };
    case "04_stitched_planet":
      return {
        keyframes: [
          { frame: 0, x: -42, y: -24, zoom: 1.28, rotate: 0.8, easing: "aeEaseInOut" },
          { frame: d, x: -26, y: -14, zoom: 1.02, rotate: 0, easing: "aeMicroSettle" },
        ],
        bgBlurPx: 0.8,
        overscanPx: 280,
      };
    case "05_johnny_sun":
      return {
        keyframes: [
          { frame: 0, x: -44, y: -22, zoom: 1.26, rotate: -1.2, easing: "aeSnapZoom" },
          { frame: d, x: -16, y: -42, zoom: 1.4, rotate: 0.4, easing: "aeMicroSettle" },
        ],
        bgBlurPx: 2.1,
        overscanPx: 300,
      };
    case "06_ben_wall":
      return {
        keyframes: [
          { frame: 0, x: -18, y: 12, zoom: 1.02, rotate: 0, easing: "aeSmoothGlide" },
          { frame: d, x: 18, y: -18, zoom: 1.14, rotate: -0.9, easing: "aeSmoothGlide" },
        ],
        bgBlurPx: 1.0,
        overscanPx: 280,
      };
    case "07_galactus_leash":
      return {
        keyframes: [
          { frame: 0, x: -28, y: 20, zoom: 1.18, rotate: 0, easing: "aeEaseInOut" },
          { frame: d, x: 10, y: 8, zoom: 1.04, rotate: 0, easing: "aeMicroSettle" },
        ],
        bgBlurPx: 0.6,
        overscanPx: 280,
      };
    case "08_rehook_question":
      // Tight deadpanPunch (1.62x, bgBlurPx: 2.8)
      return {
        keyframes: [
          { frame: 0, x: -46, y: -34, zoom: 1.38, rotate: 0, easing: "aeSnapZoom" },
          { frame: Math.min(18, Math.round(d * 0.25)), x: -58, y: -42, zoom: 1.58, rotate: -0.6, easing: "aeSnapZoom" },
          { frame: d, x: -58, y: -46, zoom: 1.62, rotate: 0.4, easing: "aeMicroSettle" },
        ],
        bgBlurPx: 2.8,
        overscanPx: 320,
      };
    case "09_heroes_tried":
      return {
        keyframes: [
          { frame: 0, x: -28, y: 10, zoom: 1.0, rotate: -1.6, easing: "aeSnapZoom" },
          { frame: d, x: 26, y: -22, zoom: 1.14, rotate: 0.6, easing: "aeSmoothGlide" },
        ],
        bgBlurPx: 1.4,
        overscanPx: 280,
      };
    case "10_cyclops_snap":
      return {
        keyframes: [
          { frame: 0, x: -40, y: -16, zoom: 1.12, rotate: 0.6, easing: "aeSnapZoom" },
          { frame: d, x: -24, y: -42, zoom: 1.32, rotate: -1.4, easing: "aeMicroSettle" },
        ],
        bgBlurPx: 1.8,
        overscanPx: 300,
      };
    case "11_thanos_mock":
      return {
        keyframes: [
          { frame: 0, x: -52, y: -58, zoom: 1.3, rotate: 1.6, easing: "aeSnapZoom" },
          { frame: d, x: -46, y: -74, zoom: 1.45, rotate: 2.5, easing: "aeSmoothGlide" },
        ],
        bgBlurPx: 2.2,
        overscanPx: 310,
      };
    case "12_no_monologue": {
      const blastFrame = Math.round(d * 0.42);
      return {
        keyframes: [
          // Tight rack-focus close-up on Doom's flaring golden visor slits
          { frame: 0, x: -54, y: -62, zoom: 1.56, rotate: 0, easing: "aeSnapZoom" },
          { frame: Math.max(2, blastFrame - 1), x: -56, y: -68, zoom: 1.68, rotate: -0.6, easing: "aeSnapZoom" },
          // Dramatic low-angle epicPullbackReveal showing full skeleton extraction tableau!
          { frame: blastFrame, x: 14, y: 32, zoom: 1.38, rotate: 1.2, easing: "aeSnapZoom" },
          { frame: d, x: 0, y: 14, zoom: 1.0, rotate: 0, easing: "aeMicroSettle" },
        ],
        bgBlurPx: 2.8,
        overscanPx: 320,
      };
    }
    case "13_panther_gauntlet":
      return {
        keyframes: [
          { frame: 0, x: -34, y: -8, zoom: 1.04, rotate: 0.8, easing: "aeSmoothGlide" },
          { frame: d, x: 24, y: -24, zoom: 1.18, rotate: -1.1, easing: "aeSmoothGlide" },
        ],
        bgBlurPx: 1.2,
        overscanPx: 290,
      };
    case "14_not_superhero":
      return {
        keyframes: [
          { frame: 0, x: -48, y: -52, zoom: 1.2, rotate: 0, easing: "aeSmoothGlide" },
          { frame: d, x: -54, y: -82, zoom: 1.4, rotate: -2.4, easing: "aeSmoothGlide" },
        ],
        bgBlurPx: 2.4,
        overscanPx: 300,
      };
    case "15_burger_twist":
      return {
        keyframes: [
          { frame: 0, x: -24, y: 18, zoom: 1.08, rotate: 0, easing: "aeSnapZoom" },
          { frame: d, x: -8, y: 10, zoom: 1.22, rotate: -0.5, easing: "aeMicroSettle" },
        ],
        bgBlurPx: 1.6,
        overscanPx: 290,
      };
    case "16_thumb_funnel":
    default:
      return {
        keyframes: [
          { frame: 0, x: 0, y: 0, zoom: 1.0, rotate: 0, easing: "aeMicroSettle" },
          { frame: d, x: -6, y: -8, zoom: 1.04, rotate: 0, easing: "aeMicroSettle" },
        ],
        bgBlurPx: 3.0,
        overscanPx: 260,
      };
  }
}

/* ============================================================================
 * INDIVIDUAL SCENE RENDERER (pure content without cross-beat transition wrapper)
 * ============================================================================ */

const SingleThanosScene: React.FC<{
  scene: ThanosSceneWindow;
  localFrame: number;
  globalFrame: number;
}> = ({ scene, localFrame, globalFrame }) => {
  const uid = sanitizeSvgId(useId());
  const dur = Math.max(24, scene.endFrame - scene.startFrame);
  const t = clamp(localFrame / dur, 0, 1);
  const cam = getBeatCamera(scene.id, dur);
  const pal = PASTEL_CRAFT_PALETTES[scene.world];
  const bgBlurPx = evaluateCameraBgBlur(localFrame, [
    { frame: 0, blurPx: cam.bgBlurPx * 0.85 },
    { frame: dur, blurPx: cam.bgBlurPx },
  ]);

  // Compute physical impact shakes where needed
  const spineShake = scene.id === "02_spine_rip_hook" ? computeImpactShake(localFrame, 2, 22, 18) : { x: 0, y: 0, rotateDeg: 0 };
  const benShake = scene.id === "06_ben_wall" ? computeImpactShake(localFrame, 8, 16, 14) : { x: 0, y: 0, rotateDeg: 0 };
  const cyclopsShake = scene.id === "10_cyclops_snap" ? computeImpactShake(localFrame, Math.round(dur * 0.56), 18, 14) : { x: 0, y: 0, rotateDeg: 0 };
  const oneShotShake = scene.id === "12_no_monologue" ? computeImpactShake(localFrame, Math.round(dur * 0.42), 22, 18) : { x: 0, y: 0, rotateDeg: 0 };
  const pantherShake = scene.id === "13_panther_gauntlet" ? computeImpactShake(localFrame, Math.round(dur * 0.54), 18, 14) : { x: 0, y: 0, rotateDeg: 0 };

  const shakeX = spineShake.x + benShake.x + cyclopsShake.x + oneShotShake.x + pantherShake.x;
  const shakeY = spineShake.y + benShake.y + cyclopsShake.y + oneShotShake.y + pantherShake.y;
  const shakeR = spineShake.rotateDeg + benShake.rotateDeg + cyclopsShake.rotateDeg + oneShotShake.rotateDeg + pantherShake.rotateDeg;

  const shookKeyframes = cam.keyframes.map((kf) => ({
    ...kf,
    x: kf.x + shakeX,
    y: kf.y + shakeY,
    rotate: (kf.rotate ?? 0) + shakeR,
  }));

  // Alive micro-acting states (2-3 cues per beat!)
  const thanosBoast = resolveActingState(
    localFrame,
    makeAliveCues(["smug", "confident", "stern"], ["airQuotes", "fingerWag", "airQuotes"], dur, {
      leans: [3.2, -2.0, 4.0],
      gazeXs: [2.8, 1.4, 3.2],
    }),
    201
  );
  const doomCalm = resolveActingState(
    localFrame,
    makeAliveCues(["stern", "smug", "stern"], ["chinRub", "dramaticStop", "chinRub"], dur, {
      leans: [-2.2, 2.5, -1.8],
      gazeXs: [-2.4, 0.8, -2.8],
    }),
    203
  );
  const doomLunge = resolveActingState(
    localFrame,
    makeAliveCues(["stern", "smug", "confident"], ["dramaticStop", "dramaticStop", "point"], dur, {
      leans: [7.5, 5.2, 3.0],
      gazeXs: [3.6, 3.0, 2.4],
    }),
    207
  );
  const thanosRecoil = resolveActingState(
    localFrame,
    makeAliveCues(["shocked", "shocked", "worried"], ["dramaticStop", "openExplain", "dramaticStop"], dur, {
      leans: [-7.0, -5.5, -4.0],
      gazeXs: [-3.0, -2.0, -1.5],
      sweatAt: 0,
    }),
    211
  );
  const hostRehook = resolveActingState(
    localFrame,
    makeAliveCues(["suspicious", "smug", "deadpan"], ["chinRub", "fingerWag", "chinRub"], dur, {
      leans: [-2.8, 2.6, 0.8],
      gazeXs: [2.8, -2.6, 1.8],
    }),
    223
  );
  const cyclopsAct = resolveActingState(
    localFrame,
    makeAliveCues(["confident", "stern", "shocked"], ["point", "dramaticStop", "dramaticStop"], dur, {
      leans: [3.0, -2.0, -6.0],
      gazeXs: [2.0, -1.5, 0],
    }),
    227
  );
  const pantherAct = resolveActingState(
    localFrame,
    makeAliveCues(["stern", "confident", "worried"], ["propGrip", "propGrip", "dramaticStop"], dur, {
      leans: [3.5, 4.8, -5.2],
      gazeXs: [3.2, 3.6, 2.8],
      sweatAt: 2,
    }),
    229
  );
  const doomSolemn = resolveActingState(
    localFrame,
    makeAliveCues(["worried", "suspicious", "deadpan"], ["chinRub", "openExplain", "openExplain"], dur, {
      leans: [-2.5, 1.8, -1.2],
      gazeXs: [-2.2, 2.0, 0.4],
      sweatAt: 0,
    }),
    233
  );
  const milesTwist = resolveActingState(
    localFrame,
    makeAliveCues(["neutral", "smug", "confident"], ["propGrip", "propGrip", "propGrip"], dur, {
      leans: [-2.2, 3.2, 1.8],
      gazeXs: [2.2, -1.0, 2.8],
    }),
    239
  );

  let skyTint: string | undefined;
  let midLayer: React.ReactNode = null;
  let heroLayer: React.ReactNode = null;
  let slashOverlay: React.ReactNode = null;
  let funnelOverlay: React.ReactNode = null;

  switch (scene.id) {
    case "01_thanos_dare": {
      skyTint = "#9E3439";
      heroLayer = (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <ThanosRig
            x={280}
            y={1048}
            scale={1.2}
            frame={globalFrame}
            acting={thanosBoast}
            leftGesture="airQuotes"
            leftTarget={{ x: -162, y: -96 }}
            rightGesture="fingerWag"
            rightTarget={{ x: 158, y: -92 }}
          />
          <BurgerGodDoomRig
            x={702}
            y={1108}
            scale={1.06}
            frame={globalFrame}
            acting={doomCalm}
            leftGesture="chinRub"
            leftTarget={{ x: -58, y: -112 }}
            rightGesture="openExplain"
            visorGlow
          />
          {/* Bold VS starburst strictly inside x <= 910 & below watermark */}
          <g transform={`translate(506, 705) scale(${(0.88 + 0.14 * Math.sin(localFrame * 0.25)).toFixed(3)})`}>
            <ComicImpactStar x={0} y={0} scale={0.84} color="#D64045" innerColor="#F6C84C" rotationDeg={-6} />
            <text x={0} y={6} textAnchor="middle" dominantBaseline="middle" fontFamily="'Archivo Black', sans-serif" fontSize={44} fontWeight={900} fill={WARM_INK}>
              VS
            </text>
          </g>
        </svg>
      );
      break;
    }

    case "02_spine_rip_hook": {
      skyTint = "#1C0A15";
      const rimId = `b2-rim-${uid}`;
      const smokeId = `b2-smk-${uid}`;
      const collapseProg = clamp(localFrame / 28, 0.25, 1);
      slashOverlay = <BoneGoldImpactFlash frame={localFrame} triggerFrame={0} />;
      midLayer = (
        <>
          <div style={{ position: "absolute", inset: -360, background: "linear-gradient(180deg, rgba(16,8,20,0.64) 0%, rgba(44,14,26,0.52) 60%, rgba(12,6,16,0.72) 100%)", pointerEvents: "none" }} />
          <ExplainerSpotlightDimmer frame={localFrame} enterFrame={0} maxOpacity={0.58} focusX={430} focusY={780} dimColor="#100712" />
        </>
      );
      heroLayer = (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <defs>
            <radialGradient id={rimId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F6C84C" stopOpacity={0.68} />
              <stop offset="44%" stopColor="#C84B31" stopOpacity={0.32} />
              <stop offset="100%" stopColor="#1A0C18" stopOpacity={0} />
            </radialGradient>
            <radialGradient id={smokeId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#180D1B" stopOpacity={0.82} />
              <stop offset="65%" stopColor="#261428" stopOpacity={0.38} />
              <stop offset="100%" stopColor="#261428" stopOpacity={0} />
            </radialGradient>
          </defs>
          {/* Dramatic golden rim backlighting behind towering Doom & dangling skeleton */}
          <ellipse cx={395} cy={790} rx={460} ry={490} fill={`url(#${rimId})`} />
          {/* Soft crimson-obsidian smoky ground haze (zero hard oval stage edge) */}
          <ellipse cx={455} cy={1272} rx={520} ry={130} fill={`url(#${smokeId})`} />
          {/* Crumbling gold-and-cobalt empty Thanos armor dissolving to paper ash */}
          <ThanosAshArmorCollapseProp x={675} y={1256} scale={0.96} frame={globalFrame} collapseProgress={collapseProg} />
          {/* Towering dead-calm God Emperor Doom hoisting skeleton cleanly in outstretched gauntlet */}
          <BurgerGodDoomRig
            x={320}
            y={916}
            scale={1.08}
            frame={globalFrame}
            acting={doomCalm}
            leftGesture="openExplain"
            rightGesture="propGrip"
            rightTarget={{ x: 174, y: -148 }}
            visorGlow
          />
          {/* Full-length sculpted ivory Titan skeleton dangling straight from Doom's iron fist */}
          <ThanosFullSkeletonProp x={512} y={760} scale={0.98} frame={globalFrame} />
          {/* Seamless iron Doom gauntlet clasp welded directly over skull crown */}
          <DoomGauntletSkullClasp x={508} y={752} scale={1.06} />
        </svg>
      );
      break;
    }

    case "03_doom_became_god": {
      const auraId = `god-au-${uid}`;
      midLayer = (
        <ExplainerSpotlightDimmer frame={localFrame} enterFrame={0} maxOpacity={0.34} focusX={465} focusY={780} />
      );
      heroLayer = (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <defs>
            <radialGradient id={auraId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#52E5A8" stopOpacity={0.52} />
              <stop offset="52%" stopColor="#F6C84C" stopOpacity={0.22} />
              <stop offset="100%" stopColor="#52E5A8" stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle cx={465} cy={790} r={340} fill={`url(#${auraId})`} />
          <g transform={`rotate(${(localFrame * 0.45).toFixed(1)} 465 790)`} opacity={0.58}>
            <circle cx={465} cy={790} r={260} fill="none" stroke="#F6C84C" strokeWidth={5} strokeDasharray="18 16" />
          </g>
          <BurgerGodDoomRig
            x={462}
            y={990}
            scale={1.16}
            frame={globalFrame}
            acting={doomCalm}
            leftGesture="openExplain"
            rightGesture="chinRub"
            rightTarget={{ x: 56, y: -112 }}
            visorGlow
          />
          <ChunkyStampBadge
            x={472}
            y={470}
            text="LITERALLY GOD"
            bg="#FAF2DF"
            border="#D9A826"
            textColor="#2C5E44"
            rotationDeg={-3}
            fontSize={44}
            frame={localFrame}
            enterFrame={6}
            maxWidth={560}
          />
        </svg>
      );
      break;
    }

    case "04_stitched_planet": {
      const morphT = clamp((localFrame - 14) / Math.max(24, dur * 0.34), 0, 1);
      const showGlobe = morphT >= 0.65;
      heroLayer = (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <ChunkyStampBadge
            x={465}
            y={415}
            text="ONE PLANET LEFT"
            bg="#F4EDE0"
            border="#4E7A5F"
            textColor={WARM_INK}
            rotationDeg={-2}
            fontSize={40}
            frame={localFrame}
            enterFrame={4}
            maxWidth={620}
          />
          {!showGlobe ? (
            <g transform={`translate(465, 845) scale(${(1.68 - morphT * 0.35).toFixed(3)})`}>
              <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} rimColor="#F3EDE0" shadowDx={5} shadowDy={9} shadowBlur={5}>
                <MarvelUniverseOrbClusterProp x={0} y={0} frame={globalFrame} revealProgress={Math.max(0.28, 1 - morphT * 0.72)} />
              </PaperCutoutGroup>
            </g>
          ) : (
            <g transform={`translate(465, 845) scale(${(0.75 + 0.25 * popOvershoot(localFrame, Math.round(14 + dur * 0.22), 12)).toFixed(3)})`}>
              <PaperCutoutGroup enableRim enableShadow rimWidth={2.2} rimColor="#F3EDE0" shadowDx={5} shadowDy={10} shadowBlur={6}>
                <PatchworkEarthGlobeProp x={0} y={0} radius={228} frame={globalFrame} />
              </PaperCutoutGroup>
            </g>
          )}
        </svg>
      );
      break;
    }

    case "05_johnny_sun": {
      skyTint = "#D9A852";
      heroLayer = (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <JohnnySunProp x={555} y={545} scale={1.72} frame={globalFrame} />
          <StickyNoteGag
            x={270}
            y={445}
            text="HUMAN SUN"
            tone="peach"
            rotationDeg={-6}
            width={270}
            height={145}
            frame={localFrame}
            enterFrame={3}
          />
          <BurgerGodDoomRig
            x={335}
            y={1040}
            scale={0.94}
            frame={globalFrame}
            acting={doomCalm}
            leftGesture="openExplain"
            rightGesture="chinRub"
            rightTarget={{ x: 54, y: -112 }}
            visorGlow
          />
        </svg>
      );
      break;
    }

    case "06_ben_wall": {
      heroLayer = (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          {/* Grounded cardstock masonry rubble base */}
          <g stroke={WARM_INK} strokeWidth={4} strokeLinejoin="round">
            <polygon points="270,1360 345,1270 430,1360" fill="#8E7F72" />
            <polygon points="620,1360 705,1255 815,1360" fill="#7D6F63" />
            <rect x={320} y={1310} width={380} height={60} rx={10} fill="#9A897A" />
          </g>
          <BenWallProp x={520} y={920} scale={1.2} />
          <StickyNoteGag
            x={692}
            y={455}
            text="TRASH HERE"
            tone="butter"
            rotationDeg={6}
            width={290}
            height={165}
            frame={localFrame}
            enterFrame={4}
          />
          <SelfDrawingAnnotation
            kind="arrow"
            frame={localFrame}
            startFrame={8}
            drawFrames={14}
            x1={665}
            y1={555}
            x2={640}
            y2={720}
            curveOffset={28}
            color="#C83E37"
            strokeWidth={7}
          />
          <BurgerGodDoomRig
            x={215}
            y={1075}
            scale={0.82}
            frame={globalFrame}
            acting={doomCalm}
            leftGesture="openExplain"
            rightGesture="openExplain"
          />
        </svg>
      );
      break;
    }

    case "07_galactus_leash": {
      heroLayer = (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <GalactusOnLeashProp x={520} y={1028} scale={1.34} frame={globalFrame} />
          <DeadpanReactionCallout
            x={680}
            y={485}
            text="GOOD BOY?"
            tailSide="left"
            variant="speech"
            width={290}
            height={118}
            stageMode="9x16"
            frame={localFrame}
            enterFrame={6}
          />
        </svg>
      );
      break;
    }

    case "08_rehook_question": {
      skyTint = "#CFA166";
      midLayer = (
        <ExplainerSpotlightDimmer frame={localFrame} enterFrame={0} maxOpacity={0.28} focusX={465} focusY={780} />
      );
      heroLayer = (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <BurgerHostRig
            x={465}
            y={1040}
            scale={1.2}
            frame={globalFrame}
            acting={hostRehook}
            leftGesture="openExplain"
            rightGesture="chinRub"
            rightTarget={{ x: 56, y: -112 }}
          />
          <ChunkyStampBadge
            x={468}
            y={540}
            text="HOW DO YOU"
            subText="BEAT GOD?"
            bg="#FAF4E6"
            border="#C83E37"
            textColor={WARM_INK}
            rotationDeg={-2}
            fontSize={40}
            frame={localFrame}
            enterFrame={2}
            maxWidth={540}
          />
        </svg>
      );
      break;
    }

    case "09_heroes_tried": {
      skyTint = "#A02E38";
      heroLayer = (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <ChargingHeroSilhouettes frame={localFrame} />
          <ChunkyStampBadge
            x={465}
            y={465}
            text="HEROES TRIED"
            subText="EVERYTHING"
            bg="#FAF2E4"
            border="#C83E37"
            textColor="#B42D28"
            rotationDeg={-3}
            fontSize={42}
            frame={localFrame}
            enterFrame={4}
            maxWidth={580}
          />
        </svg>
      );
      break;
    }

    case "10_cyclops_snap": {
      skyTint = "#B5382A";
      const snapFrame = Math.round(dur * 0.56);
      const isSnapped = localFrame >= snapFrame;
      const ashProg = isSnapped ? clamp((localFrame - snapFrame) / Math.max(12, dur - snapFrame), 0.14, 1) : 0;
      slashOverlay = <InkSlashOverlay frame={localFrame} triggerFrame={snapFrame} color="#FDE047" />;
      heroLayer = (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <PhoenixCyclopsRig
            x={465}
            y={960}
            scale={1.06}
            frame={globalFrame}
            flare={!isSnapped}
            acting={cyclopsAct}
            ashProgress={ashProg}
          />
          {isSnapped ? (
            <g transform={`translate(565, 585) scale(${popOvershoot(localFrame, snapFrame, 9).toFixed(3)})`}>
              <ComicImpactStar x={0} y={0} scale={0.78} color="#C83E37" innerColor="#FDE047" />
              <text x={0} y={4} textAnchor="middle" dominantBaseline="middle" fontFamily="'Archivo Black', sans-serif" fontSize={32} fontWeight={900} fill={WARM_INK}>
                SNAP!
              </text>
            </g>
          ) : (
            <ChunkyStampBadge
              x={465}
              y={455}
              text="PHOENIX FORCE"
              bg="#FBF1D9"
              border="#DC2626"
              textColor="#B91C1C"
              rotationDeg={-2}
              fontSize={42}
              frame={localFrame}
              enterFrame={2}
              maxWidth={560}
            />
          )}
        </svg>
      );
      break;
    }

    case "11_thanos_mock": {
      heroLayer = (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <ThanosRig
            x={458}
            y={975}
            scale={1.1}
            frame={globalFrame}
            acting={thanosBoast}
            leftGesture="airQuotes"
            leftTarget={{ x: -162, y: -96 }}
            rightGesture="fingerWag"
            rightTarget={{ x: 158, y: -88 }}
          />
          <DeadpanReactionCallout
            x={480}
            y={465}
            text="NICE TRICKS, DOOM"
            tailSide="left"
            variant="speech"
            width={400}
            height={128}
            stageMode="9x16"
            frame={localFrame}
            enterFrame={3}
          />
        </svg>
      );
      break;
    }

    case "12_no_monologue": {
      const blastFrame = Math.round(dur * 0.42);
      const blasted = localFrame >= blastFrame;
      const rimId = `b12-rim-${uid}`;
      const smokeId = `b12-smk-${uid}`;
      const collapseProg = blasted ? clamp((localFrame - blastFrame) / 24, 0.35, 1) : 0;
      skyTint = "#1C0A15";
      slashOverlay = <BoneGoldImpactFlash frame={localFrame} triggerFrame={blastFrame} />;
      midLayer = (
        <>
          <div style={{ position: "absolute", inset: -360, background: "linear-gradient(180deg, rgba(16,8,20,0.64) 0%, rgba(44,14,26,0.52) 60%, rgba(12,6,16,0.72) 100%)", pointerEvents: "none" }} />
          <ExplainerSpotlightDimmer frame={localFrame} enterFrame={0} maxOpacity={blasted ? 0.58 : 0.48} focusX={445} focusY={780} dimColor="#100712" />
        </>
      );
      heroLayer = (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <defs>
            <radialGradient id={rimId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F6C84C" stopOpacity={blasted ? 0.68 : 0.52} />
              <stop offset="46%" stopColor="#B83B28" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#1A0C18" stopOpacity={0} />
            </radialGradient>
            <radialGradient id={smokeId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#180D1B" stopOpacity={0.84} />
              <stop offset="65%" stopColor="#261428" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#261428" stopOpacity={0} />
            </radialGradient>
          </defs>
          <ellipse cx={blasted ? 415 : 465} cy={790} rx={460} ry={490} fill={`url(#${rimId})`} />
          {!blasted ? (
            <>
              <BurgerGodDoomRig
                x={465}
                y={1045}
                scale={1.26}
                frame={globalFrame}
                acting={doomCalm}
                leftGesture="openExplain"
                rightGesture="openExplain"
                visorGlow
              />
              <ChunkyStampBadge
                x={465}
                y={525}
                text="NO MONOLOGUE"
                bg="#F4EDE0"
                border="#C83E37"
                textColor={WARM_INK}
                rotationDeg={-2}
                fontSize={42}
                frame={localFrame}
                enterFrame={2}
                maxWidth={580}
              />
            </>
          ) : (
            <>
              {/* Soft crimson-obsidian smoky ground haze anchoring monumental tableau */}
              <ellipse cx={455} cy={1276} rx={525} ry={132} fill={`url(#${smokeId})`} />
              {/* Smoking pile of collapsing empty gold-and-cobalt ash armor */}
              <ThanosAshArmorCollapseProp x={678} y={1262} scale={1.0} frame={globalFrame} collapseProgress={collapseProg} />
              {/* Monumental God Emperor Doom holding the full Titan skeleton aloft */}
              <BurgerGodDoomRig
                x={320}
                y={916}
                scale={1.08}
                frame={globalFrame}
                acting={doomCalm}
                leftGesture="openExplain"
                rightGesture="propGrip"
                rightTarget={{ x: 174, y: -148 }}
                visorGlow
              />
              <ThanosFullSkeletonProp x={512} y={760} scale={0.98} frame={globalFrame} />
              <DoomGauntletSkullClasp x={508} y={752} scale={1.06} />
            </>
          )}
        </svg>
      );
      break;
    }

    case "13_panther_gauntlet": {
      const waveFrame = Math.round(dur * 0.54);
      const waveActive = localFrame >= waveFrame;
      const waveT = waveActive ? clamp((localFrame - waveFrame) / 18, 0, 1) : 0;
      heroLayer = (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <BlackPantherGauntletRig
            x={waveActive ? 290 : 380}
            y={965}
            scale={1.06}
            frame={globalFrame}
            acting={pantherAct}
          />
          {waveActive ? (
            <g opacity={(0.85 * Math.min(1, waveT * 2)).toFixed(2)}>
              <path
                d={`M ${(820 - waveT * 360).toFixed(1)} 420 Q ${(660 - waveT * 320).toFixed(1)} 820 ${(820 - waveT * 360).toFixed(1)} 1240`}
                fill="none"
                stroke="#F6C84C"
                strokeWidth={34}
                strokeLinecap="round"
              />
              <path
                d={`M ${(820 - waveT * 360).toFixed(1)} 420 Q ${(660 - waveT * 320).toFixed(1)} 820 ${(820 - waveT * 360).toFixed(1)} 1240`}
                fill="none"
                stroke="#FFFDF0"
                strokeWidth={12}
                strokeLinecap="round"
              />
              <BurgerGodDoomRig
                x={710}
                y={990}
                scale={0.86}
                frame={globalFrame}
                acting={doomLunge}
                leftGesture="dramaticStop"
                leftTarget={{ x: -135, y: -28 }}
                visorGlow
              />
            </g>
          ) : null}
          <ChunkyStampBadge
            x={420}
            y={425}
            text="6 GEMS ONLINE"
            bg="#F6EFE1"
            border="#D9A826"
            textColor="#2A1D3D"
            rotationDeg={-3}
            fontSize={40}
            frame={localFrame}
            enterFrame={3}
            maxWidth={520}
          />
        </svg>
      );
      break;
    }

    case "14_not_superhero": {
      const haloId = `ns-hl-${uid}`;
      midLayer = (
        <ExplainerSpotlightDimmer frame={localFrame} enterFrame={0} maxOpacity={0.44} focusX={465} focusY={780} />
      );
      heroLayer = (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <defs>
            <radialGradient id={haloId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F6C84C" stopOpacity={(0.36 + 0.14 * Math.sin(localFrame * 0.14)).toFixed(2)} />
              <stop offset="100%" stopColor="#F6C84C" stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle cx={465} cy={790} r={300} fill={`url(#${haloId})`} />
          <BurgerGodDoomRig
            x={465}
            y={1000}
            scale={1.16}
            frame={globalFrame}
            acting={doomSolemn}
            crownCracked
            leftGesture="openExplain"
            rightGesture="chinRub"
            rightTarget={{ x: 52, y: -110 }}
          />
          <ChunkyStampBadge
            x={465}
            y={445}
            text="NOT A SUPERHERO"
            bg="#F4EDE0"
            border={WARM_INK}
            textColor="#5B2A2A"
            rotationDeg={-2}
            fontSize={38}
            frame={localFrame}
            enterFrame={4}
            maxWidth={580}
          />
        </svg>
      );
      break;
    }

    case "15_burger_twist": {
      const loupeScale = popOvershoot(localFrame, 6, 12);
      heroLayer = (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <BurgerMilesRig
            x={300}
            y={945}
            scale={1.12}
            frame={globalFrame}
            acting={milesTwist}
            holdingBurger
            leftGesture="openExplain"
            rightGesture="propGrip"
            leftTarget={{ x: -64, y: 76 }}
            rightTarget={{ x: 112, y: -42 }}
          />
          {/* Dashed leader line connecting Miles's held burger to zoomed loupe ring */}
          <line
            x1={452}
            y1={836}
            x2={560}
            y2={748}
            stroke={WARM_INK}
            strokeWidth={6}
            strokeDasharray="12 10"
            strokeLinecap="round"
          />
          {/* Crisp magnified circular loupe ring (`x=688, r=148` -> right edge `836 <= 910`!) */}
          <g transform={`translate(688, 690) scale(${loupeScale.toFixed(3)})`}>
            <circle cx={6} cy={8} r={148} fill="#140D18" opacity={0.34} />
            <circle cx={0} cy={0} r={148} fill="#FFF8E8" stroke={WARM_INK} strokeWidth={10} />
            <circle cx={0} cy={0} r={136} fill="none" stroke="#F6C84C" strokeWidth={5} />
            <FoilBurgerProp x={0} y={14} scale={1.16} rotationDeg={-6} frame={globalFrame} glowIntensity={1.15} squished />
          </g>
          <StickyNoteGag
            x={675}
            y={435}
            text="3 WEEKS OLD"
            tone="mint"
            rotationDeg={5}
            width={296}
            height={160}
            frame={localFrame}
            enterFrame={10}
          />
        </svg>
      );
      break;
    }

    case "16_thumb_funnel": {
      const cardPop = popOvershoot(localFrame, 0, 12);
      const scaleX = THANOS_THUMB_CARD.width / 1920;
      const scaleY = THANOS_THUMB_CARD.height / 1080;
      const cardLeft = THANOS_THUMB_CARD.x - THANOS_THUMB_CARD.width * 0.5; // 75
      const cardTop = THANOS_THUMB_CARD.y - THANOS_THUMB_CARD.height * 0.5; // 520

      // Softly blurred Miles + glowing burger backdrop maintaining Beat 15 continuity
      midLayer = (
        <div style={{ position: "absolute", inset: 0, filter: "blur(3px)", opacity: 0.62, pointerEvents: "none" }}>
          <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%" }}>
            <BurgerMilesRig
              x={340}
              y={1020}
              scale={1.16}
              frame={globalFrame}
              acting={milesTwist}
              holdingBurger
              leftGesture="openExplain"
              rightGesture="propGrip"
              rightTarget={{ x: 112, y: -42 }}
            />
            <FoilBurgerProp x={690} y={840} scale={1.12} rotationDeg={-8} frame={globalFrame} glowIntensity={0.85} />
          </svg>
        </div>
      );

      // Pure-code live <SecretWarsLongThumbA /> inside CardboardStandee3D (x=75..855 <= 910!)
      funnelOverlay = (
        <AbsoluteFill style={{ pointerEvents: "none", zIndex: 25 }}>
          {/* Subtle warm dark spotlight scrim so thumbnail card commands 100% attention */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "radial-gradient(ellipse 75% 58% at 43% 38%, rgba(14, 10, 22, 0.24) 0%, rgba(14, 10, 22, 0.62) 100%)",
            }}
          />

          {/* Framed 16:9 paper-cut preview card popping cleanly toward viewer */}
          <CardboardStandee3D
            frame={localFrame}
            triggerFrame={0}
            durationFrames={14}
            mode="popUpX"
            fromAngleDeg={62}
            left={cardLeft}
            top={cardTop}
            width={THANOS_THUMB_CARD.width}
            height={THANOS_THUMB_CARD.height}
            showFloorShadow
            shadowColor="#0C0714"
          >
            <div
              style={{
                position: "relative",
                width: THANOS_THUMB_CARD.width,
                height: THANOS_THUMB_CARD.height,
                borderRadius: 20,
                overflow: "hidden",
                border: "8px solid #F3EDE0",
                outline: `4px solid ${WARM_INK}`,
                boxShadow: "0 20px 44px rgba(8, 4, 16, 0.72)",
                transform: `scale(${clamp(cardPop, 0.85, 1.05).toFixed(4)})`,
                transformOrigin: "50% 50%",
                backgroundColor: "#16102C",
                boxSizing: "border-box",
              }}
            >
              {/* Scaled 1920x1080 live pure-code SVG SecretWarsLongThumbA ("they already lost") */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: 1920,
                  height: 1080,
                  transformOrigin: "0 0",
                  transform: `scale(${scaleX.toFixed(6)}, ${scaleY.toFixed(6)})`,
                  pointerEvents: "none",
                }}
              >
                <SecretWarsLongThumbA />
              </div>

              {/* Clean bottom-right 14:06 duration pill */}
              <div
                style={{
                  position: "absolute",
                  right: 16,
                  bottom: 14,
                  padding: "5px 12px",
                  borderRadius: 8,
                  backgroundColor: "rgba(14, 10, 22, 0.88)",
                  border: "2px solid #F3EDE0",
                  fontFamily: "ArchivoBlack, Inter, sans-serif",
                  fontSize: 26,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  letterSpacing: "0.04em",
                  lineHeight: 1.05,
                }}
              >
                14:06
              </div>
            </div>
          </CardboardStandee3D>

          {/* Compact tactile top ribbon tab sitting cleanly above card (below y=148 watermark) */}
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <ChunkyStampBadge
              x={465}
              y={455}
              text="WATCH THE FULL VIDEO"
              bg="#F6C84C"
              border={WARM_INK}
              textColor={WARM_INK}
              rotationDeg={-1.5}
              fontSize={34}
              frame={localFrame}
              enterFrame={4}
              maxWidth={600}
            />

            {/* Sweeping curved hand-drawn white/gold arrow pointing straight to YouTube Related Video slot */}
            <SelfDrawingAnnotation
              kind="arrow"
              frame={localFrame}
              startFrame={5}
              drawFrames={16}
              x1={295}
              y1={972}
              x2={215}
              y2={1268}
              curveOffset={62}
              color="#F6C84C"
              backingColor={WARM_INK}
              strokeWidth={13}
            />
            <g transform={`translate(495, 1110) rotate(-3) scale(${popOvershoot(localFrame, 8, 10).toFixed(3)})`}>
              <rect x={-165} y={-40} width={330} height={80} rx={40} fill="#FAF6EE" stroke={WARM_INK} strokeWidth={6} />
              <text
                x={0}
                y={4}
                textAnchor="middle"
                dominantBaseline="middle"
                fontFamily="'Archivo Black', sans-serif"
                fontSize={34}
                fontWeight={900}
                fill={WARM_INK}
              >
                {"FULL STORY \u2193"}
              </text>
            </g>
          </svg>
        </AbsoluteFill>
      );
      break;
    }
  }

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <VirtualCamera25D
        keyframes={shookKeyframes}
        frame={localFrame}
        width={THANOS_STAGE_WIDTH}
        height={THANOS_STAGE_HEIGHT}
        backgroundColor={pal.skyTop}
        bgBlurPx={bgBlurPx}
        overscanPx={cam.overscanPx}
        foregroundLayer={<ThanosForegroundSilhouettes />}
        foregroundBlurPx={3.6}
      >
        <ParallaxPlane depth="bg" zIndex={1}>
          <PerspectiveFloorDeck world={scene.world} tintOverlay={skyTint} />
        </ParallaxPlane>
        {midLayer ? (
          <ParallaxPlane depth="mid" asSvg={false} zIndex={6}>
            {midLayer}
          </ParallaxPlane>
        ) : null}
        {heroLayer ? (
          <ParallaxPlane depth="hero" asSvg={false} zIndex={14}>
            {heroLayer}
          </ParallaxPlane>
        ) : null}
      </VirtualCamera25D>
      {funnelOverlay}
      {slashOverlay}
    </AbsoluteFill>
  );
};

/* ============================================================================
 * TRANSITION-AWARE 16-BEAT SCENE ROUTER (`SecretWarsThanosSceneRenderer`)
 * ZERO slow opacity-crossfade ghosting!
 * ============================================================================ */

export const SecretWarsThanosSceneRenderer: React.FC<{
  scene: ThanosSceneWindow;
  prevScene: ThanosSceneWindow | null;
  localFrame: number;
  globalFrame: number;
}> = ({ scene, prevScene, localFrame, globalFrame }) => {
  const trans = THANOS_TRANSITIONS_IN[scene.id];
  const incoming = (
    <SingleThanosScene scene={scene} localFrame={localFrame} globalFrame={globalFrame} />
  );

  if (!prevScene || trans.kind === "none" || trans.kind === "hard_cut" || trans.kind === "ink_slash" || trans.frames < 2 || localFrame >= trans.frames) {
    return incoming;
  }

  const prevDur = Math.max(1, prevScene.endFrame - prevScene.startFrame);
  const outgoing = (
    <SingleThanosScene
      scene={prevScene}
      localFrame={prevDur - 1}
      globalFrame={Math.max(0, scene.startFrame - 1)}
    />
  );
  const progress = clamp((localFrame + 1) / (trans.frames + 1), 0, 1);

  switch (trans.kind) {
    case "paper_wipe_left":
      return (
        <PaperWipeTransition
          progress={progress}
          outgoing={outgoing}
          incoming={incoming}
          direction="left"
          seed={scene.startFrame + 17}
          width={THANOS_STAGE_WIDTH}
          height={THANOS_STAGE_HEIGHT}
        />
      );
    case "paper_wipe_right":
      return (
        <PaperWipeTransition
          progress={progress}
          outgoing={outgoing}
          incoming={incoming}
          direction="right"
          seed={scene.startFrame + 29}
          width={THANOS_STAGE_WIDTH}
          height={THANOS_STAGE_HEIGHT}
        />
      );
    case "whip_left":
      return (
        <WhipSlideTransition
          progress={progress}
          outgoing={outgoing}
          incoming={incoming}
          direction="left"
          width={THANOS_STAGE_WIDTH}
          height={THANOS_STAGE_HEIGHT}
        />
      );
    case "whip_right":
      return (
        <WhipSlideTransition
          progress={progress}
          outgoing={outgoing}
          incoming={incoming}
          direction="right"
          width={THANOS_STAGE_WIDTH}
          height={THANOS_STAGE_HEIGHT}
        />
      );
    case "zoom_dive":
      return (
        <ZoomDiveTransition
          progress={progress}
          outgoing={outgoing}
          incoming={incoming}
          origin="45% 44%"
          width={THANOS_STAGE_WIDTH}
          height={THANOS_STAGE_HEIGHT}
        />
      );
    default:
      return incoming;
  }
};
