import React, { useId } from "react";
import { RoverThorCorpsRig } from "../../explainer25d/puppets/BattleworldPuppetRigs";
import {
  AnimatedStepListCard,
  AnimatedTimelineStrip,
  CardboardStandee3D,
  ExplainerSpotlightDimmer,
  SelfDrawingAnnotation,
} from "../../explainer25d/puppets/DescriptionMotionKit";
import {
  DrawOnMarkerCallout,
  PaperCutoutGroup,
  TornPaperMemoryCard,
} from "../../explainer25d/puppets/PaperCraftPrimitives";
import {
  AwkwardSilenceBeat,
  CutawayEvidenceCard,
  DeadpanReactionCallout,
  RedPenCrossoutGag,
  StickyNoteGag,
} from "../../explainer25d/puppets/RoverGagPrimitives";
import { type SubBeatSpec } from "../../explainer25d/puppets/SceneTransitionKit";
import {
  BenWallProp,
  BlackPantherGauntletRig,
  BurgerGodDoomRig,
  BurgerHostRig,
  BurgerMilesRig,
  BurgerOwenRig,
  BurgerPeterRig,
  DoomIronFaceplateProp,
  FamilySilhouetteCluster,
  FoilBurgerProp,
  HealedDoomUnmaskedRig,
  JohnnySunProp,
  MakerRig,
  PhoenixCyclopsRig,
  ReedRichardsRig,
  SheriffStrangeRig,
  ThanosRig,
} from "../../explainer25d/puppets/SecretWarsLongCastRigs";
import {
  ArcaneSpellCircleProp,
  InfinityGauntletProp,
  LifeRaftPodProp,
  MarvelUniverseOrbClusterProp,
  PatchworkEarthGlobeProp,
} from "../../explainer25d/puppets/SecretWarsPuppetRigs";
import { resolveActingState } from "../../explainer25d/puppets/puppetActing";
import {
  ShadowEdgePath,
  ShadowEdgeRect,
  WARM_INK,
  clamp,
  popOvershoot,
} from "../../explainer25d/puppets/puppetCraft";

/* ============================================================================
 * ActSubBeats5To9.tsx — Narration-Synced Sub-Beat Library (Blocks 5.1..9.4)
 * - 4–6 sub-beats per block (99 total sub-beats across Acts 5–9, ~3.1–5.5s VO pacing)
 * - 100% pure-code SVG, `useId()`-scoped, zero external PNGs, zero Math.random(),
 *   zero CSS @keyframes, zero backdropFilter, zero Track 1 Noir imports.
 * - Continuity lock: Doom drops crown in 8.4b and stays crownless through 9.3.
 * ============================================================================ */

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

/**
 * Exact SRT-aligned sub-beat timeline specifications per block (`5.1`..`9.4`).
 * Exported so unit tests enforce `>= 4` sub-beats per block and contiguous `[0, 1]` coverage.
 */
export const ACTS_5_TO_9_SUB_BEATS: Readonly<Record<string, readonly SubBeatSpec[]>> = {
  // ACT 5 — Battleworld's Pettiest Edits (`f11582..f14429`)
  "5.1": [
    { id: "5.1a", startFrac: 0.0, endFrac: 0.21, transition: "hard_cut" },
    { id: "5.1b", startFrac: 0.21, endFrac: 0.37, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "50% 42%" },
    { id: "5.1c", startFrac: 0.37, endFrac: 0.56, transition: "paper_wipe_left", transitionFrames: 12 },
    { id: "5.1d", startFrac: 0.56, endFrac: 0.78, transition: "whip_left", transitionFrames: 11 },
    { id: "5.1e", startFrac: 0.78, endFrac: 1.0, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "50% 35%" },
  ],
  "5.2": [
    { id: "5.2a", startFrac: 0.0, endFrac: 0.22, transition: "hard_cut" },
    { id: "5.2b", startFrac: 0.22, endFrac: 0.42, transition: "paper_wipe_left", transitionFrames: 12 },
    { id: "5.2c", startFrac: 0.42, endFrac: 0.62, transition: "whip_right", transitionFrames: 11 },
    { id: "5.2d", startFrac: 0.62, endFrac: 0.8, transition: "hard_cut" },
    { id: "5.2e", startFrac: 0.8, endFrac: 1.0, transition: "paper_wipe_right", transitionFrames: 12 },
  ],
  "5.3": [
    { id: "5.3a", startFrac: 0.0, endFrac: 0.2, transition: "paper_wipe_left", transitionFrames: 11 },
    { id: "5.3b", startFrac: 0.2, endFrac: 0.36, transition: "zoom_dive", transitionFrames: 11, zoomOrigin: "62% 44%" },
    { id: "5.3c", startFrac: 0.36, endFrac: 0.6, transition: "whip_up", transitionFrames: 11 },
    { id: "5.3d", startFrac: 0.6, endFrac: 0.8, transition: "whip_left", transitionFrames: 11 },
    { id: "5.3e", startFrac: 0.8, endFrac: 1.0, transition: "hard_cut" },
  ],
  "5.4": [
    { id: "5.4a", startFrac: 0.0, endFrac: 0.24, transition: "paper_wipe_left", transitionFrames: 11 },
    { id: "5.4b", startFrac: 0.24, endFrac: 0.43, transition: "whip_up", transitionFrames: 11 },
    { id: "5.4c", startFrac: 0.43, endFrac: 0.7, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "66% 52%" },
    { id: "5.4d", startFrac: 0.7, endFrac: 0.84, transition: "hard_cut" }, // <= 3.5s deadpan Host reaction!
    { id: "5.4e", startFrac: 0.84, endFrac: 1.0, transition: "paper_wipe_right", transitionFrames: 12 },
  ],

  // ACT 6 — Cyclops & Sheriff Strange Die (`f14429..f17036`)
  "6.1": [
    { id: "6.1a", startFrac: 0.0, endFrac: 0.24, transition: "hard_cut" },
    { id: "6.1b", startFrac: 0.24, endFrac: 0.46, transition: "paper_wipe_left", transitionFrames: 12 },
    { id: "6.1c", startFrac: 0.46, endFrac: 0.66, transition: "whip_right", transitionFrames: 11 },
    { id: "6.1d", startFrac: 0.66, endFrac: 0.84, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "68% 45%" },
    { id: "6.1e", startFrac: 0.84, endFrac: 1.0, transition: "hard_cut" },
  ],
  "6.2": [
    { id: "6.2a", startFrac: 0.0, endFrac: 0.24, transition: "whip_up", transitionFrames: 12 },
    { id: "6.2b", startFrac: 0.24, endFrac: 0.45, transition: "whip_left", transitionFrames: 11 },
    { id: "6.2c", startFrac: 0.45, endFrac: 0.67, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "50% 48%" },
    { id: "6.2d", startFrac: 0.67, endFrac: 0.86, transition: "paper_wipe_left", transitionFrames: 11 },
    { id: "6.2e", startFrac: 0.86, endFrac: 1.0, transition: "hard_cut" },
  ],
  "6.3": [
    { id: "6.3a", startFrac: 0.0, endFrac: 0.24, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "34% 48%" },
    { id: "6.3b", startFrac: 0.24, endFrac: 0.44, transition: "whip_right", transitionFrames: 10 },
    { id: "6.3c", startFrac: 0.44, endFrac: 0.66, transition: "hard_cut" }, // shock snap cut
    { id: "6.3d", startFrac: 0.66, endFrac: 0.83, transition: "paper_wipe_left", transitionFrames: 10 },
    { id: "6.3e", startFrac: 0.83, endFrac: 1.0, transition: "hard_cut" },
  ],
  "6.4": [
    { id: "6.4a", startFrac: 0.0, endFrac: 0.22, transition: "paper_wipe_right", transitionFrames: 11 },
    { id: "6.4b", startFrac: 0.22, endFrac: 0.46, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "50% 48%" },
    { id: "6.4c", startFrac: 0.46, endFrac: 0.66, transition: "hard_cut" },
    { id: "6.4d", startFrac: 0.66, endFrac: 0.84, transition: "hard_cut" }, // Doom obliterates Strange
    { id: "6.4e", startFrac: 0.84, endFrac: 1.0, transition: "paper_wipe_left", transitionFrames: 12 },
  ],

  // ACT 7 — Miles & the 3-Week-Old Burger (`f17036..f19237`)
  "7.1": [
    { id: "7.1a", startFrac: 0.0, endFrac: 0.24, transition: "hard_cut" },
    { id: "7.1b", startFrac: 0.24, endFrac: 0.52, transition: "whip_right", transitionFrames: 11 },
    { id: "7.1c", startFrac: 0.52, endFrac: 0.78, transition: "whip_left", transitionFrames: 11 },
    { id: "7.1d", startFrac: 0.78, endFrac: 1.0, transition: "zoom_dive", transitionFrames: 11, zoomOrigin: "52% 52%" },
  ],
  "7.2": [
    { id: "7.2a", startFrac: 0.0, endFrac: 0.28, transition: "whip_up", transitionFrames: 11 },
    { id: "7.2b", startFrac: 0.28, endFrac: 0.54, transition: "paper_wipe_left", transitionFrames: 12 },
    { id: "7.2c", startFrac: 0.54, endFrac: 0.78, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "38% 54%" },
    { id: "7.2d", startFrac: 0.78, endFrac: 1.0, transition: "hard_cut" },
  ],
  "7.3": [
    { id: "7.3a", startFrac: 0.0, endFrac: 0.24, transition: "paper_wipe_right", transitionFrames: 11 },
    { id: "7.3b", startFrac: 0.24, endFrac: 0.5, transition: "zoom_dive", transitionFrames: 11, zoomOrigin: "34% 58%" },
    { id: "7.3c", startFrac: 0.5, endFrac: 0.76, transition: "whip_left", transitionFrames: 11 },
    { id: "7.3d", startFrac: 0.76, endFrac: 1.0, transition: "hard_cut" },
  ],
  "7.4": [
    { id: "7.4a", startFrac: 0.0, endFrac: 0.28, transition: "paper_wipe_left", transitionFrames: 11 },
    { id: "7.4b", startFrac: 0.28, endFrac: 0.54, transition: "zoom_dive", transitionFrames: 11, zoomOrigin: "48% 52%" },
    { id: "7.4c", startFrac: 0.54, endFrac: 0.78, transition: "hard_cut" },
    { id: "7.4d", startFrac: 0.78, endFrac: 1.0, transition: "paper_wipe_right", transitionFrames: 12 },
  ],

  // ACT 8 — Thanos Spine Rip & Reed Duel (`f19237..f22061`)
  "8.1": [
    { id: "8.1a", startFrac: 0.0, endFrac: 0.22, transition: "hard_cut" },
    { id: "8.1b", startFrac: 0.22, endFrac: 0.44, transition: "whip_up", transitionFrames: 12 },
    { id: "8.1c", startFrac: 0.44, endFrac: 0.64, transition: "whip_left", transitionFrames: 11 },
    { id: "8.1d", startFrac: 0.64, endFrac: 0.84, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "64% 48%" },
    { id: "8.1e", startFrac: 0.84, endFrac: 1.0, transition: "hard_cut" },
  ],
  "8.2": [
    { id: "8.2a", startFrac: 0.0, endFrac: 0.16, transition: "hard_cut" },
    { id: "8.2b", startFrac: 0.16, endFrac: 0.38, transition: "hard_cut" }, // iconic PG-13 spine-rip shock cut
    { id: "8.2c", startFrac: 0.38, endFrac: 0.58, transition: "paper_wipe_left", transitionFrames: 11 },
    { id: "8.2d", startFrac: 0.58, endFrac: 0.8, transition: "whip_right", transitionFrames: 12 },
    { id: "8.2e", startFrac: 0.8, endFrac: 1.0, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "50% 50%" },
  ],
  "8.3": [
    { id: "8.3a", startFrac: 0.0, endFrac: 0.24, transition: "whip_right", transitionFrames: 11 },
    { id: "8.3b", startFrac: 0.24, endFrac: 0.45, transition: "hard_cut" },
    { id: "8.3c", startFrac: 0.45, endFrac: 0.65, transition: "whip_left", transitionFrames: 11 },
    { id: "8.3d", startFrac: 0.65, endFrac: 0.84, transition: "paper_wipe_left", transitionFrames: 12 },
    { id: "8.3e", startFrac: 0.84, endFrac: 1.0, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "60% 52%" },
  ],
  "8.4": [
    { id: "8.4a", startFrac: 0.0, endFrac: 0.22, transition: "hard_cut" }, // Maker sliced into pizza pieces
    { id: "8.4b", startFrac: 0.22, endFrac: 0.4, transition: "whip_left", transitionFrames: 11 },
    { id: "8.4c", startFrac: 0.4, endFrac: 0.62, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "50% 48%" },
    { id: "8.4d", startFrac: 0.62, endFrac: 0.82, transition: "hard_cut" }, // silence hold confession setup
    { id: "8.4e", startFrac: 0.82, endFrac: 1.0, transition: "paper_wipe_right", transitionFrames: 12 },
  ],

  // ACT 9 — Everything Lives & MCU Tie-In (`f22061..f25405`)
  "9.1": [
    { id: "9.1a", startFrac: 0.0, endFrac: 0.2, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "50% 48%" },
    { id: "9.1b", startFrac: 0.2, endFrac: 0.38, transition: "paper_wipe_left", transitionFrames: 14 },
    { id: "9.1c", startFrac: 0.38, endFrac: 0.59, transition: "whip_right", transitionFrames: 12 },
    { id: "9.1d", startFrac: 0.59, endFrac: 0.8, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "50% 42%" },
    { id: "9.1e", startFrac: 0.8, endFrac: 1.0, transition: "paper_wipe_right", transitionFrames: 14 },
  ],
  "9.2": [
    { id: "9.2a", startFrac: 0.0, endFrac: 0.22, transition: "paper_wipe_left", transitionFrames: 12 },
    { id: "9.2b", startFrac: 0.22, endFrac: 0.44, transition: "whip_right", transitionFrames: 12 },
    { id: "9.2c", startFrac: 0.44, endFrac: 0.65, transition: "whip_left", transitionFrames: 11 },
    { id: "9.2d", startFrac: 0.65, endFrac: 0.84, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "50% 50%" },
    { id: "9.2e", startFrac: 0.84, endFrac: 1.0, transition: "paper_wipe_right", transitionFrames: 12 },
  ],
  "9.3": [
    { id: "9.3a", startFrac: 0.0, endFrac: 0.22, transition: "paper_wipe_left", transitionFrames: 14 },
    { id: "9.3b", startFrac: 0.22, endFrac: 0.44, transition: "zoom_dive", transitionFrames: 14, zoomOrigin: "40% 46%" },
    { id: "9.3c", startFrac: 0.44, endFrac: 0.64, transition: "whip_right", transitionFrames: 13 },
    { id: "9.3d", startFrac: 0.64, endFrac: 0.83, transition: "paper_wipe_right", transitionFrames: 13 },
    { id: "9.3e", startFrac: 0.83, endFrac: 1.0, transition: "paper_wipe_left", transitionFrames: 14 },
  ],
  "9.4": [
    { id: "9.4a", startFrac: 0.0, endFrac: 0.12, transition: "paper_wipe_left", transitionFrames: 12 },
    { id: "9.4b", startFrac: 0.12, endFrac: 0.24, transition: "whip_right", transitionFrames: 11 },
    { id: "9.4c", startFrac: 0.24, endFrac: 0.36, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "50% 48%" },
    { id: "9.4d", startFrac: 0.36, endFrac: 0.48, transition: "whip_left", transitionFrames: 11 },
    { id: "9.4e", startFrac: 0.48, endFrac: 0.597, transition: "paper_wipe_right", transitionFrames: 11 },
    { id: "9.4f", startFrac: 0.597, endFrac: 1.0, transition: "paper_wipe_left", transitionFrames: 12 },
  ],
};

/** Small pure-code SVG pizza/deli ribbon slice emblem used in Maker slice gag (`8.4a`). */
const DeliSliceBadge: React.FC<{ x: number; y: number; rot: number; scale: number }> = ({
  x,
  y,
  rot,
  scale,
}) => (
  <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${scale.toFixed(2)})`}>
    <path d="M 0 -46 L 40 34 Q 0 50 -40 34 Z" fill="#D9B25B" stroke={WARM_INK} strokeWidth={3.6} strokeLinejoin="round" />
    <path d="M -36 30 Q 0 46 36 30" fill="none" stroke="#9D6838" strokeWidth={10} strokeLinecap="round" />
    <circle cx={-8} cy={6} r={7} fill="#B85343" stroke={WARM_INK} strokeWidth={2.2} />
    <circle cx={12} cy={18} r={6} fill="#B85343" stroke={WARM_INK} strokeWidth={2.2} />
    <circle cx={2} cy={-16} r={5.5} fill="#B85343" stroke={WARM_INK} strokeWidth={2.2} />
  </g>
);

/** Pure-code SVG horned Galactus on a chain leash beside `"WORLDS"` dog bowl. */
const GalactusOnLeashProp: React.FC<{ x: number; y: number; scale?: number; frame: number }> = ({
  x,
  y,
  scale = 1,
  frame,
}) => {
  const bob = Math.sin(frame * 0.06) * 4;
  return (
    <g transform={`translate(${x}, ${(y + bob).toFixed(1)}) scale(${scale})`}>
      <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} rimColor="#F3EDE0" shadowDx={5} shadowDy={9} shadowBlur={5.5}>
        <ellipse cx={0} cy={196} rx={170} ry={22} fill="#18121E" opacity={0.34} />
        <rect x={-236} y={78} width={18} height={122} rx={5} fill="#50585C" stroke={WARM_INK} strokeWidth={3.6} />
        <path d="M -226 108 Q -156 146 -84 52" fill="none" stroke="#9AA4AB" strokeWidth={8} strokeDasharray="12 8" strokeLinecap="round" />
        <ShadowEdgePath d="M -78 96 L -18 96 L -24 192 L -84 192 Z" fill="#46326E" baseWidth={4} />
        <ShadowEdgePath d="M 18 96 L 78 96 L 84 192 L 24 192 Z" fill="#46326E" baseWidth={4} />
        <ShadowEdgePath d="M -112 -96 L 112 -96 L 86 104 L -86 104 Z" fill="#5A3987" baseWidth={4.6} />
        <path d="M -76 -84 L -26 24 L 0 88 L 26 24 L 76 -84 Z" fill="#3C5482" stroke={WARM_INK} strokeWidth={3.2} />
        <ShadowEdgeRect x={-86} y={76} width={172} height={24} rx={6} fill="#344973" baseWidth={3.4} />
        <ShadowEdgePath d="M -138 -78 L -88 -124 L -70 -54 L -122 -34 Z" fill="#7C56A8" baseWidth={4} />
        <ShadowEdgePath d="M 138 -78 L 88 -124 L 70 -54 L 122 -34 Z" fill="#7C56A8" baseWidth={4} />
        <ShadowEdgePath d="M -68 -134 L -138 -254 L -94 -226 L -48 -154 L 48 -154 L 94 -226 L 138 -254 L 68 -134 Z" fill="#7C56A8" baseWidth={4.2} />
        <ShadowEdgePath d="M -54 -198 L 54 -198 L 48 -108 Q 0 -92 -48 -108 Z" fill="#4E3175" baseWidth={4.2} />
        <rect x={-12} y={-232} width={24} height={58} rx={4} fill="#7C56A8" stroke={WARM_INK} strokeWidth={3} />
        <polygon points="-36,-156 -10,-150 -14,-138 -34,-142" fill="#E6EEF5" />
        <polygon points="36,-156 10,-150 14,-138 34,-142" fill="#E6EEF5" />
        <ShadowEdgePath d="M -205 198 L -185 138 L -55 138 L -35 198 Z" fill="#B85343" baseWidth={4.2} />
        <text x={-120} y={170} textAnchor="middle" dominantBaseline="middle" fontFamily="'Archivo Black', sans-serif" fontSize={22} fontWeight={900} fill="#FFFDF8">
          WORLDS
        </text>
      </PaperCutoutGroup>
    </g>
  );
};

/** Grounded 4-leg Latverian wooden table with burgundy runner & Doom iron faceplate. */
const LatverianTableWithMask: React.FC<{ x: number; y: number; scale?: number }> = ({
  x,
  y,
  scale = 1,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <ellipse cx={0} cy={176} rx={228} ry={22} fill="#1E1510" opacity={0.38} />
    <ShadowEdgeRect x={-162} y={24} width={28} height={140} rx={4} fill="#3B2518" baseWidth={3.6} />
    <ShadowEdgeRect x={134} y={24} width={28} height={140} rx={4} fill="#3B2518" baseWidth={3.6} />
    <ShadowEdgeRect x={-194} y={32} width={34} height={154} rx={5} fill="#523421" baseWidth={4.2} />
    <ShadowEdgeRect x={160} y={32} width={34} height={154} rx={5} fill="#523421" baseWidth={4.2} />
    <ShadowEdgeRect x={-164} y={132} width={328} height={14} rx={4} fill="#3B2518" baseWidth={3.0} />
    <ShadowEdgeRect x={-200} y={8} width={400} height={36} rx={6} fill="#5D3B26" baseWidth={4.2} />
    <ShadowEdgePath d="M -226 -10 L 226 -10 L 194 -44 L -194 -44 Z" fill="#7D5438" baseWidth={4.2} />
    <polygon points="-78,-44 78,-44 92,-10 -92,-10" fill="#6E353A" stroke={WARM_INK} strokeWidth={2.6} />
    <rect x={-92} y={-10} width={184} height={32} rx={3} fill="#5B2B30" stroke={WARM_INK} strokeWidth={2.6} />
    <line x1={-84} y1={16} x2={84} y2={16} stroke="#CFA656" strokeWidth={2.8} />
    <DoomIronFaceplateProp x={0} y={-30} scale={1.12} rotationDeg={-5} />
  </g>
);

/** Reusable grounded cracked masonry boulders beneath Ben Grimm Wall. */
const BenWallBoulders: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x}, ${y})`}>
    <polygon points="-238,14 -212,-28 -164,-18 -144,18" fill="#7D6C5A" stroke={WARM_INK} strokeWidth={3.6} strokeLinejoin="round" />
    <polygon points="-212,-28 -164,-18 -182,4" fill="#9E8B76" opacity={0.55} />
    <polygon points="-132,16 -96,-14 -42,-4 -24,20" fill="#6D5E4E" stroke={WARM_INK} strokeWidth={3.6} strokeLinejoin="round" />
    <polygon points="108,18 134,-20 184,-10 210,16" fill="#7D6C5A" stroke={WARM_INK} strokeWidth={3.6} strokeLinejoin="round" />
    <polygon points="182,16 206,-28 244,-14 252,18" fill="#6D5E4E" stroke={WARM_INK} strokeWidth={3.6} strokeLinejoin="round" />
    <polygon points="206,-28 244,-14 218,2" fill="#9E8B76" opacity={0.5} />
  </g>
);

/** Pure-code SVG stylized paper-ash curl pile for cyclops/strange aftermath beats. */
const PaperAshCurlPile: React.FC<{ x: number; y: number; frame: number }> = ({ x, y, frame }) => (
  <g transform={`translate(${x}, ${y})`}>
    <ellipse cx={0} cy={18} rx={118} ry={22} fill="#36323A" opacity={0.62} />
    <path d="M -92 16 Q -62 -28 -22 -14 Q 18 -38 56 -10 Q 86 -20 96 16 Z" fill="#8C868F" stroke={WARM_INK} strokeWidth={3.6} strokeLinejoin="round" />
    <path d="M -52 10 Q -22 -12 12 4 Q 36 -14 58 8" fill="none" stroke="#C7C1C8" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
    {[0, 1, 2, 3, 4].map((i) => {
      const rise = ((frame * 0.9 + i * 26) % 130);
      const drift = Math.sin(frame * 0.08 + i * 1.9) * 28;
      return (
        <path
          key={`ash-${i}`}
          d="M -10 0 Q 0 -10 12 -2 Q 4 8 -10 0 Z"
          fill={i % 2 === 0 ? "#B8B2BA" : "#6E6A73"}
          stroke={WARM_INK}
          strokeWidth={1.6}
          opacity={Math.max(0.15, 0.85 - rise / 150)}
          transform={`translate(${(-40 + i * 22 + drift).toFixed(1)}, ${(-18 - rise).toFixed(1)}) rotate(${(frame * 1.4 + i * 48).toFixed(1)})`}
        />
      );
    })}
  </g>
);

export interface RenderSubBeat5To9Args {
  subBeatId: string;
  beatFrame: number;
  beatDuration: number;
  globalFrame: number;
  isEndScreenActive: boolean;
}

export interface SubBeatRenderOutput {
  heroSvg: React.ReactNode;
  standeeOverlay?: React.ReactNode;
}

/**
 * Renders the hero SVG + optional HTML-space `CardboardStandee3D` overlay
 * for any individual sub-beat in Acts 5–9 (`5.1a` .. `9.4f`).
 */
export const SubBeatHero5To9: React.FC<RenderSubBeat5To9Args & { uidSeed?: string }> = ({
  subBeatId,
  beatFrame,
  beatDuration,
  globalFrame,
  isEndScreenActive,
  uidSeed = "sb",
}) => {
  const uid = sanitizeId(useId()) + uidSeed;
  const glowGradId = `owen-gl-${uid}`;
  const t = clamp(beatFrame / Math.max(1, beatDuration), 0, 1);
  const pop = popOvershoot(beatFrame, 0, 14);

  // Expressive micro-acting presets (ZERO jazz-hands: varied natural resting/accent poses!)
  const doomSmug = resolveActingState(beatFrame, [
    { atFrame: 0, expression: "smug", torsoLeanDeg: 2, gesture: "chinRub", transitionFrames: 6 },
    { atFrame: 62, expression: "confident", torsoLeanDeg: -1.5, gesture: "point", transitionFrames: 7 },
  ], 501);
  const doomCold = resolveActingState(beatFrame, [
    { atFrame: 0, expression: "stern", torsoLeanDeg: 0, gesture: "point", transitionFrames: 6 },
    { atFrame: 58, expression: "deadpan", torsoLeanDeg: -1, gesture: "chinRub", transitionFrames: 7 },
  ], 503);
  const doomCracked = resolveActingState(beatFrame, [
    { atFrame: 0, expression: "worried", torsoLeanDeg: -3, gesture: "openExplain", transitionFrames: 6 },
    { atFrame: 55, expression: "shocked", torsoLeanDeg: -4.5, gesture: "chinRub", transitionFrames: 7 },
  ], 507);
  const hostDeadpan = resolveActingState(beatFrame, [
    { atFrame: 0, expression: "deadpan", deadpanFreeze: true, torsoLeanDeg: 0, gesture: "chinRub", transitionFrames: 4 },
  ], 511);
  const hostWarm = resolveActingState(beatFrame, [
    { atFrame: 0, expression: "confident", torsoLeanDeg: 1.5, gesture: "thumbsUpClear", transitionFrames: 6 },
    { atFrame: 56, expression: "smug", torsoLeanDeg: -1, gesture: "point", transitionFrames: 7 },
  ], 513);
  const strangeActing = resolveActingState(beatFrame, [
    { atFrame: 0, expression: "stern", torsoLeanDeg: -1.5, gesture: "chinRub", transitionFrames: 6 },
    { atFrame: 58, expression: "worried", torsoLeanDeg: 2, gesture: "point", transitionFrames: 7 },
  ], 521);
  const owenStarving = resolveActingState(beatFrame, [
    { atFrame: 0, expression: "worried", torsoLeanDeg: -3, gesture: "chinRub", transitionFrames: 6 },
    { atFrame: 54, expression: "deadpan", torsoLeanDeg: -2, gesture: "openExplain", transitionFrames: 6 },
  ], 523);
  const owenHappy = resolveActingState(beatFrame, [
    { atFrame: 0, expression: "confident", torsoLeanDeg: 2.5, gesture: "propGrip", transitionFrames: 6 },
    { atFrame: 48, expression: "smug", torsoLeanDeg: 0, gesture: "thumbsUpClear", transitionFrames: 7 },
  ], 529);
  const milesActing = resolveActingState(beatFrame, [
    { atFrame: 0, expression: "smug", torsoLeanDeg: 2, gesture: "propGrip", transitionFrames: 6 },
  ], 533);
  const peterActing = resolveActingState(beatFrame, [
    { atFrame: 0, expression: "shocked", torsoLeanDeg: -3.5, sweatDrop: true, gesture: "facepalm", transitionFrames: 5 },
  ], 537);
  const thanosActing = resolveActingState(beatFrame, [
    { atFrame: 0, expression: "stern", torsoLeanDeg: 2.5, gesture: "point", transitionFrames: 6 },
    { atFrame: 56, expression: "smug", torsoLeanDeg: -1.5, gesture: "point", transitionFrames: 7 },
  ], 541);
  const pantherActing = resolveActingState(beatFrame, [
    { atFrame: 0, expression: "confident", torsoLeanDeg: 3.5, gesture: "propGrip", transitionFrames: 6 },
  ], 547);
  const reedActing = resolveActingState(beatFrame, [
    { atFrame: 0, expression: "confident", torsoLeanDeg: -2, gesture: "point", transitionFrames: 6 },
    { atFrame: 58, expression: "stern", torsoLeanDeg: 1.5, gesture: "chinRub", transitionFrames: 7 },
  ], 551);
  const makerActing = resolveActingState(beatFrame, [
    { atFrame: 0, expression: "smug", torsoLeanDeg: 2, gesture: "point", transitionFrames: 6 },
  ], 557);

  switch (subBeatId) {
    /* ========================== ACT 5 (5.1..5.4) ========================== */
    case "5.1a":
      return (
        <g>
          <ExplainerSpotlightDimmer frame={beatFrame} enterFrame={0} maxOpacity={0.28} focusX={960} focusY={470} stageWidth={1920} stageHeight={1080} />
          <g transform={`translate(960, 470) scale(${(0.75 + pop * 0.35).toFixed(3)}) translate(-960, -470)`}>
            <PaperCutoutGroup enableRim enableShadow rimWidth={2.4} rimColor="#F3EDE0" shadowDx={6} shadowDy={11} shadowBlur={6}>
              <PatchworkEarthGlobeProp x={960} y={470} radius={235} frame={globalFrame} />
            </PaperCutoutGroup>
          </g>
          <StickyNoteGag x={1490} y={300} text="ONE PLANET LEFT" tone="butter" rotationDeg={4} frame={beatFrame} enterFrame={14} width={295} height={156} />
        </g>
      );

    case "5.1b":
      return (
        <g>
          <PaperCutoutGroup enableRim enableShadow rimWidth={2.2} rimColor="#F3EDE0" shadowDx={5} shadowDy={10} shadowBlur={6}>
            <PatchworkEarthGlobeProp x={720} y={480} radius={250} frame={globalFrame} />
          </PaperCutoutGroup>
          <DrawOnMarkerCallout frame={beatFrame} startFrame={6} drawDurationFrames={20} circle={{ cx: 720, cy: 480, rx: 280, ry: 265 }} seed={512} color="#E5C675" strokeWidth={7} />
          <CutawayEvidenceCard
            x={1360}
            y={465}
            badgeText="COSMIC QUILT"
            headline="BATTLEWORLD"
            variant="fact"
            width={490}
            frame={beatFrame}
            enterFrame={4}
            rows={[
              { label: "SOURCE", value: "DEAD REALITIES" },
              { label: "ARCHITECT", value: "GOD EMPEROR DOOM", highlight: true },
              { label: "BORDERS", value: "41 DOMAINS" },
            ]}
          />
        </g>
      );

    case "5.1c":
      return (
        <g>
          <TornPaperMemoryCard x={560} y={475} width={420} height={290} seed={513} rotationDeg={-4} frame={beatFrame} enterFrame={4} innerBgColor="#465A69" caption="CIVIL WAR">
            <rect x={-160} y={-40} width={320} height={110} fill="#B85343" opacity={0.78} />
            <text x={0} y={14} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={36} fontWeight={900} fill="#FAF4E6">FROZEN MID-FIGHT</text>
          </TornPaperMemoryCard>
          <TornPaperMemoryCard x={1360} y={475} width={420} height={290} seed={514} rotationDeg={4} frame={beatFrame} enterFrame={14} innerBgColor="#4E3859" caption="AGE OF APOCALYPSE">
            <polygon points="-160,65 -45,-60 45,15 160,-65 160,95 -160,95" fill="#7C56A8" opacity={0.85} />
            <text x={0} y={12} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={32} fontWeight={900} fill="#FAF4E6">MUTANT LANDS</text>
          </TornPaperMemoryCard>
        </g>
      );

    case "5.1d":
      return (
        <g>
          <AnimatedTimelineStrip
            x={960}
            y={475}
            heading="THE SOUTHERN BORDER THREATS"
            nodes={[
              { tag: "ZONE 1", title: "ZOMBIES", color: "#4E7A5F" },
              { tag: "ZONE 2", title: "ULTRON DRONES", color: "#506478" },
              { tag: "ZONE 3", title: "ANNIHILATION BUGS", color: "#B85343" },
            ]}
            itemFrames={[4, 30, 56]}
            frame={beatFrame}
            enterFrame={0}
            width={1180}
            height={280}
          />
          <SelfDrawingAnnotation kind="underline" frame={beatFrame} startFrame={42} drawFrames={18} x1={480} y1={655} x2={1440} y2={655} color="#B85343" strokeWidth={8} />
        </g>
      );

    case "5.1e":
      return (
        <g>
          <PaperCutoutGroup enableRim enableShadow rimWidth={2} rimColor="#F3EDE0" shadowDx={5} shadowDy={10} shadowBlur={6}>
            <PatchworkEarthGlobeProp x={960} y={660} radius={260} frame={globalFrame} />
          </PaperCutoutGroup>
          <BurgerGodDoomRig x={960} y={555} scale={1.18} frame={globalFrame} acting={doomSmug} rightGesture="point" />
          <DeadpanReactionCallout x={1355} y={290} text="BUILT FROM SCRATCH?" stageMode="16x9" frame={beatFrame} enterFrame={12} />
        </g>
      );

    case "5.2a":
      return (
        <g>
          <BurgerGodDoomRig x={740} y={715} scale={1.24} frame={globalFrame} acting={doomSmug} rightGesture="chinRub" />
          <DoomIronFaceplateProp x={1320} y={465} scale={1.85} rotationDeg={-6} />
          <DrawOnMarkerCallout frame={beatFrame} startFrame={16} drawDurationFrames={20} circle={{ cx: 1320, cy: 470, rx: 145, ry: 175 }} seed={521} color="#B85343" strokeWidth={7} />
          <StickyNoteGag x={1560} y={270} text="STILL SCARRED" tone="peach" rotationDeg={6} frame={beatFrame} enterFrame={22} width={260} height={144} />
        </g>
      );

    case "5.2b":
      return (
        <g>
          <ExplainerSpotlightDimmer frame={beatFrame} enterFrame={0} maxOpacity={0.32} focusX={960} focusY={460} stageWidth={1920} stageHeight={1080} />
          <BurgerGodDoomRig x={580} y={710} scale={1.14} frame={globalFrame} acting={doomSmug} rightGesture="point" />
          <RedPenCrossoutGag
            x={1290}
            y={465}
            wrongClaim="REAL HISTORY"
            stampText="MEMORY WIPED"
            width={560}
            height={196}
            frame={beatFrame}
            enterFrame={6}
            strikeStartFrame={24}
            stampStartFrame={38}
          />
        </g>
      );

    case "5.2c":
      return (
        <g>
          <BurgerGodDoomRig x={545} y={715} scale={1.14} frame={globalFrame} acting={doomSmug} rightGesture="thumbsUpClear" />
        </g>
      );

    case "5.2d":
      return (
        <g>
          <RedPenCrossoutGag
            x={960}
            y={465}
            wrongClaim="NOBLE SAVIOR"
            stampText="IDENTITY THEFT"
            width={760}
            height={230}
            frame={beatFrame}
            enterFrame={2}
            strikeStartFrame={18}
            stampStartFrame={32}
          />
          <StickyNoteGag x={1480} y={715} text="MEGA PETTY" tone="butter" rotationDeg={-5} frame={beatFrame} enterFrame={36} width={285} height={152} />
        </g>
      );

    case "5.2e":
      return (
        <g>
          <BurgerGodDoomRig x={555} y={710} scale={1.15} frame={globalFrame} acting={doomSmug} rightGesture="thumbsUpClear" />
          <TornPaperMemoryCard
            x={1275}
            y={475}
            width={520}
            height={360}
            seed={525}
            rotationDeg={3}
            frame={beatFrame}
            enterFrame={4}
            paperColor="#EFE7D5"
            innerBgColor="#6F8578"
            caption="EDIT ONE: MARRIED SUE"
          >
            <g transform="translate(0, 62) scale(0.92)">
              <FamilySilhouetteCluster x={0} y={40} scale={0.95} warm frame={globalFrame} />
            </g>
          </TornPaperMemoryCard>
        </g>
      );

    case "5.3a":
      return (
        <g>
          <TornPaperMemoryCard
            x={640}
            y={475}
            width={520}
            height={360}
            seed={531}
            rotationDeg={-3}
            frame={beatFrame}
            enterFrame={2}
            paperColor="#EFE7D5"
            innerBgColor="#4B5F70"
            caption="EDIT TWO: CALL ME DAD"
          >
            <g transform="translate(0, 75) scale(0.9)">
              <FamilySilhouetteCluster x={0} y={35} scale={0.94} warm frame={globalFrame} />
            </g>
          </TornPaperMemoryCard>
          <BurgerGodDoomRig x={1355} y={715} scale={1.16} frame={globalFrame} acting={doomSmug} rightGesture="chinRub" />
          <StickyNoteGag x={1020} y={285} text="NOT HIS KIDS" tone="peach" rotationDeg={6} frame={beatFrame} enterFrame={16} width={270} height={148} />
        </g>
      );

    case "5.3b":
      return (
        <g>
          <ExplainerSpotlightDimmer frame={beatFrame} enterFrame={0} maxOpacity={0.34} focusX={960} focusY={480} stageWidth={1920} stageHeight={1080} />
          <g transform="translate(960, 520) rotate(-18)">
            <LifeRaftPodProp x={0} y={0} scale={1.4} openProgress={0} />
          </g>
          <text x={960} y={265} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={44} fontWeight={900} fill="#FAF4E6" stroke={WARM_INK} strokeWidth={8} paintOrder="stroke fill">
            MEANWHILE: REED FROZEN IN NOWHERE
          </text>
        </g>
      );

    case "5.3c":
      return (
        <g>
          <JohnnySunProp x={960} y={405} frame={globalFrame} scale={1.92} />
          <text x={960} y={730} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={48} fontWeight={900} fill="#FAF4E6" stroke={WARM_INK} strokeWidth={9} paintOrder="stroke fill">
            EDIT THREE: JOHNNY IS THE SUN
          </text>
          <StickyNoteGag x={1485} y={325} text="SHINE POLITELY" tone="butter" rotationDeg={5} frame={beatFrame} enterFrame={16} width={295} height={158} />
        </g>
      );

    case "5.3d":
      return (
        <g>
          <ellipse cx={960} cy={834} rx={290} ry={28} fill="#1C1612" opacity={0.38} />
          <BenWallProp x={960} y={605} scale={1.42} />
          <BenWallBoulders x={960} y={822} />
          <text x={960} y={215} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={46} fontWeight={900} fill="#FAF4E6" stroke={WARM_INK} strokeWidth={8} paintOrder="stroke fill">
            EDIT FOUR: BEN IS THE SHIELD WALL
          </text>
        </g>
      );

    case "5.3e":
      return (
        <g>
          <ellipse cx={760} cy={834} rx={260} ry={25} fill="#1C1612" opacity={0.35} />
          <BenWallProp x={760} y={615} scale={1.3} />
          <BenWallBoulders x={760} y={822} />
          <StickyNoteGag x={1150} y={315} text="TRASH HERE" tone="butter" rotationDeg={7} frame={beatFrame} enterFrame={6} width={310} height={175} />
          <SelfDrawingAnnotation kind="arrow" frame={beatFrame} startFrame={16} drawFrames={16} x1={1240} y1={420} x2={985} y2={530} curveOffset={-32} color="#B85343" strokeWidth={10} />
        </g>
      );

    case "5.4a":
      return (
        <g>
          <BurgerGodDoomRig x={470} y={715} scale={1.12} frame={globalFrame} acting={doomSmug} rightGesture="point" />
          <BenWallProp x={1440} y={640} scale={1.2} />
          <BenWallBoulders x={1440} y={832} />
          <path d="M 650 470 Q 1000 220 1320 430" fill="none" stroke="#E5C675" strokeWidth={7} strokeDasharray="16 14" strokeLinecap="round" />
          <g transform={`translate(${(680 + t * 560).toFixed(1)}, ${(455 - Math.sin(t * Math.PI) * 185).toFixed(1)}) rotate(${(t * 240).toFixed(1)})`}>
            <ShadowEdgePath d="M -28 -18 L -12 -38 L 12 -38 L 28 -18 L 36 28 L -36 28 Z" fill="#464E54" baseWidth={4} />
          </g>
        </g>
      );

    case "5.4b":
      return (
        <g>
          <path d="M 520 110 L 485 275 L 545 292 L 495 475 M 1400 115 L 1435 280 L 1375 298 L 1425 480" fill="none" stroke="#E5C675" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={0.82} />
          <PaperCutoutGroup enableRim enableShadow rimWidth={1.8} shadowDx={4} shadowDy={7} shadowBlur={4.5}>
            <RoverThorCorpsRig frame={globalFrame} x={560} y={Math.min(620, 320 + beatFrame * 3.8)} scale={1.08} pose="hammer_strike" />
            <RoverThorCorpsRig frame={globalFrame} x={1360} y={Math.min(620, 340 + beatFrame * 3.6)} scale={1.08} pose="banish_blast" flipX />
          </PaperCutoutGroup>
          <StickyNoteGag x={960} y={255} text="BORDER POLICE" tone="lavender" rotationDeg={-3} frame={beatFrame} enterFrame={10} width={295} height={152} />
        </g>
      );

    case "5.4c":
      return (
        <g>
          <GalactusOnLeashProp x={960} y={545} scale={1.24} frame={globalFrame} />
          <DrawOnMarkerCallout frame={beatFrame} startFrame={16} drawDurationFrames={18} circle={{ cx: 810, cy: 760, rx: 120, ry: 72 }} seed={543} color="#E5C675" strokeWidth={7} />
          <DeadpanReactionCallout x={1380} y={295} text="GOOD BOY?" stageMode="16x9" frame={beatFrame} enterFrame={18} />
        </g>
      );

    case "5.4d":
      // <= 3.5s deadpan Host reaction (silence drop beat!)
      return (
        <g>
          <BurgerHostRig x={960} y={710} scale={1.38} frame={globalFrame} acting={hostDeadpan} />
          <AwkwardSilenceBeat x={1235} y={405} frame={beatFrame} triggerFrame={4} scale={1.4} />
        </g>
      );

    case "5.4e":
      return (
        <g>
          <ExplainerSpotlightDimmer frame={beatFrame} enterFrame={0} maxOpacity={0.26} focusX={960} focusY={480} stageWidth={1920} stageHeight={1080} />
          <BurgerGodDoomRig x={960} y={705} scale={1.18} frame={globalFrame} acting={doomSmug} />
          <AnimatedTimelineStrip
            x={960}
            y={260}
            heading="EIGHT QUIET YEARS"
            nodes={[
              { tag: "YEAR 1", title: "REIGN BEGINS", color: "#4E7A5F" },
              { tag: "YEAR 8", title: "VICTOR WON?", color: "#C99A4E" },
            ]}
            itemFrames={[4, 28]}
            frame={beatFrame}
            enterFrame={0}
            width={680}
            height={195}
          />
        </g>
      );

    /* ========================== ACT 6 (6.1..6.4) ========================== */
    case "6.1a":
      return (
        <g>
          <PaperCutoutGroup enableRim enableShadow rimWidth={2} rimColor="#F3EDE0" shadowDx={5} shadowDy={9} shadowBlur={5.5}>
            <LifeRaftPodProp x={960} y={665} scale={1.42} openProgress={Math.min(0.92, 0.2 + t * 0.9)} />
          </PaperCutoutGroup>
          <ReedRichardsRig x={620} y={720} scale={1.06} frame={globalFrame} acting={reedActing} />
          <BlackPantherGauntletRig x={1320} y={725} scale={1.04} frame={globalFrame} acting={pantherActing} />
          <StickyNoteGag x={960} y={280} text="PEST PROBLEM" tone="peach" rotationDeg={4} frame={beatFrame} enterFrame={16} width={290} height={152} />
        </g>
      );

    case "6.1b":
      return (
        <g>
          <SheriffStrangeRig x={620} y={715} scale={1.2} frame={globalFrame} acting={strangeActing} />
          <g opacity={0.45}>
            <LifeRaftPodProp x={1300} y={655} scale={1.1} openProgress={0.18} />
          </g>
          <ArcaneSpellCircleProp x={1300} y={530} radius={190} frame={globalFrame} />
        </g>
      );

    case "6.1c":
      return (
        <g>
          <SheriffStrangeRig x={580} y={715} scale={1.18} frame={globalFrame} acting={strangeActing} />
          <BurgerGodDoomRig x={1320} y={715} scale={1.18} frame={globalFrame} acting={doomSmug} />
          <StickyNoteGag x={950} y={325} text="OLDEST ALLIES" tone="lavender" rotationDeg={-3} frame={beatFrame} enterFrame={12} width={285} height={148} />
        </g>
      );

    case "6.1d":
      return (
        <g>
          <SheriffStrangeRig x={530} y={715} scale={1.14} frame={globalFrame} acting={strangeActing} />
          <CutawayEvidenceCard
            x={1285}
            y={465}
            badgeText="DOOMSTADT VAULT"
            headline="HIDDEN RELICS"
            variant="dossier"
            width={560}
            frame={beatFrame}
            enterFrame={4}
            rows={[
              { label: "ITEM", value: "INFINITY GAUNTLET", highlight: true },
              { label: "BOUND TO", value: "DOOMSTADT ONLY" },
              { label: "KEEPER", value: "SHERIFF STRANGE" },
            ]}
          />
        </g>
      );

    case "6.1e":
      return (
        <g>
          <ExplainerSpotlightDimmer frame={beatFrame} enterFrame={0} maxOpacity={0.36} focusX={960} focusY={495} stageWidth={1920} stageHeight={1080} />
          <PaperCutoutGroup enableRim enableShadow rimWidth={2.2} rimColor="#F3EDE0" shadowDx={5} shadowDy={10} shadowBlur={6}>
            <InfinityGauntletProp x={960} y={495} scale={2.15} flare={0.95} />
          </PaperCutoutGroup>
          <text x={960} y={775} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={42} fontWeight={900} fill="#E5C675" stroke={WARM_INK} strokeWidth={8} paintOrder="stroke fill">
            TUNED TO DOOMSTADT
          </text>
        </g>
      );

    case "6.2a":
      return (
        <g>
          <path d="M 480 95 L 445 275 L 505 292 L 455 485 M 1440 100 L 1475 280 L 1415 296 L 1465 490" fill="none" stroke="#E5C675" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
          <PaperCutoutGroup enableRim enableShadow rimWidth={1.8} shadowDx={4} shadowDy={7} shadowBlur={4.5}>
            <RoverThorCorpsRig frame={globalFrame} x={540} y={Math.min(620, 290 + beatFrame * 4.2)} scale={1.12} pose="hammer_strike" />
            <RoverThorCorpsRig frame={globalFrame} x={1380} y={Math.min(620, 305 + beatFrame * 4.0)} scale={1.12} pose="banish_blast" flipX />
          </PaperCutoutGroup>
        </g>
      );

    case "6.2b":
      return (
        <g>
          <LifeRaftPodProp x={420} y={665} scale={0.98} openProgress={0.85} />
          <MakerRig x={820} y={715} scale={1.14} frame={globalFrame} acting={makerActing} />
          <ThanosRig x={1320} y={705} scale={1.18} frame={globalFrame} acting={thanosActing} />
        </g>
      );

    case "6.2c":
      return (
        <g>
          <ArcaneSpellCircleProp x={960} y={485} radius={290} frame={globalFrame} />
          <ReedRichardsRig x={620} y={715} scale={1.08} frame={globalFrame} acting={reedActing} />
          <SheriffStrangeRig x={1300} y={715} scale={1.08} frame={globalFrame} acting={strangeActing} />
        </g>
      );

    case "6.2d":
      return (
        <g>
          <SelfDrawingAnnotation kind="arrow" frame={beatFrame} startFrame={4} drawFrames={18} x1={960} y1={130} x2={960} y2={250} color="#E5C675" strokeWidth={10} />
        </g>
      );

    case "6.2e":
      return (
        <g>
          <ExplainerSpotlightDimmer frame={beatFrame} enterFrame={0} maxOpacity={0.38} focusX={960} focusY={520} stageWidth={1920} stageHeight={1080} />
          <BurgerGodDoomRig x={960} y={740} scale={1.48} frame={globalFrame} acting={doomCold} />
          <DeadpanReactionCallout x={1340} y={295} text="I AM GOD" stageMode="16x9" frame={beatFrame} enterFrame={6} />
        </g>
      );

    case "6.3a":
      return (
        <g>
          <PhoenixCyclopsRig
            x={960}
            y={670}
            scale={1.34}
            frame={globalFrame}
            flare
            acting={resolveActingState(beatFrame, [{ atFrame: 0, expression: "confident", torsoLeanDeg: -3, headTiltDeg: -2, gesture: "point", transitionFrames: 5 }], 631)}
            ashProgress={0}
          />
          <text x={960} y={168} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={44} fontWeight={900} fill="#F2994A" stroke={WARM_INK} strokeWidth={8} paintOrder="stroke fill">
            PHOENIX FORCE
          </text>
        </g>
      );

    case "6.3b":
      return (
        <g>
          <PhoenixCyclopsRig
            x={475}
            y={665}
            scale={1.12}
            frame={globalFrame}
            flare
            acting={resolveActingState(beatFrame, [{ atFrame: 0, expression: "confident", torsoLeanDeg: 3, gesture: "point", transitionFrames: 5 }], 632)}
            ashProgress={0}
          />
          <rect x={630} y={455} width={Math.min(620, 180 + t * 520)} height={96} rx={48} fill="#E5983E" stroke={WARM_INK} strokeWidth={5} opacity={0.92} />
          <rect x={635} y={478} width={Math.min(600, 160 + t * 500)} height={48} rx={24} fill="#FFF2B8" opacity={0.85} />
          <BurgerGodDoomRig x={1420} y={715} scale={1.16} frame={globalFrame} acting={doomCold} />
        </g>
      );

    case "6.3c":
      return (
        <g>
          <PhoenixCyclopsRig
            x={645}
            y={675}
            scale={1.16}
            frame={globalFrame}
            flare={false}
            acting={resolveActingState(beatFrame, [{ atFrame: 0, expression: "shocked", torsoLeanDeg: -6, headTiltDeg: 18, gesture: "openExplain", transitionFrames: 3 }], 633)}
            ashProgress={Math.min(0.65, t * 0.8)}
          />
          <BurgerGodDoomRig x={1180} y={710} scale={1.24} frame={globalFrame} acting={doomCold} rightGesture="point" />
          <circle cx={910} cy={470} r={42 + t * 110} fill="none" stroke="#F5EFE0" strokeWidth={10} opacity={Math.max(0, 1 - t * 1.1)} />
        </g>
      );

    case "6.3d":
      return (
        <g>
          <PhoenixCyclopsRig
            x={600}
            y={675}
            scale={1.1}
            frame={globalFrame}
            flare={false}
            acting={resolveActingState(beatFrame, [{ atFrame: 0, expression: "shocked", torsoLeanDeg: -4, gesture: "openExplain", transitionFrames: 4 }], 634)}
            ashProgress={0.62 + t * 0.36}
          />
          <BurgerGodDoomRig x={1285} y={715} scale={1.18} frame={globalFrame} acting={doomCold} rightGesture="chinRub" />
          <DeadpanReactionCallout x={1000} y={325} text="OOPS" stageMode="16x9" frame={beatFrame} enterFrame={4} />
        </g>
      );

    case "6.3e":
      return (
        <g>
          <ExplainerSpotlightDimmer frame={beatFrame} enterFrame={0} maxOpacity={0.3} focusX={960} focusY={540} stageWidth={1920} stageHeight={1080} />
          <PaperAshCurlPile x={660} y={745} frame={globalFrame} />
          <BurgerGodDoomRig x={1260} y={715} scale={1.18} frame={globalFrame} acting={doomCold} />
          <AwkwardSilenceBeat x={960} y={405} frame={beatFrame} triggerFrame={2} scale={1.36} />
        </g>
      );

    case "6.4a":
      return (
        <g>
          <SheriffStrangeRig x={680} y={715} scale={1.24} frame={globalFrame} acting={strangeActing} />
          <DeadpanReactionCallout x={1260} y={365} text="I WON'T KILL THEM" stageMode="16x9" frame={beatFrame} enterFrame={8} />
        </g>
      );

    case "6.4b":
      return (
        <g>
          <ArcaneSpellCircleProp x={960} y={500} radius={290 + t * 90} frame={globalFrame} />
          <SheriffStrangeRig x={960} y={715} scale={1.2} frame={globalFrame} acting={strangeActing} />
          <StickyNoteGag x={1470} y={300} text="SCATTER SPELL" tone="lavender" rotationDeg={4} frame={beatFrame} enterFrame={10} width={295} height={152} />
        </g>
      );

    case "6.4c":
      return (
        <g>
          <BurgerGodDoomRig x={660} y={715} scale={1.24} frame={globalFrame} acting={doomCold} rightGesture="point" />
          <SheriffStrangeRig x={1280} y={715} scale={1.2} frame={globalFrame} acting={strangeActing} />
        </g>
      );

    case "6.4d":
      return (
        <g>
          <BurgerGodDoomRig x={580} y={715} scale={1.22} frame={globalFrame} acting={doomCold} rightGesture="point" />
          <SheriffStrangeRig x={1260} y={715} scale={1.22} frame={globalFrame} acting={strangeActing} ashProgress={Math.min(1, t * 1.15)} />
          <SelfDrawingAnnotation kind="arrow" frame={beatFrame} startFrame={0} drawFrames={14} x1={760} y1={505} x2={1120} y2={505} color="#E5C675" strokeWidth={11} />
        </g>
      );

    case "6.4e":
      return (
        <g>
          <ExplainerSpotlightDimmer frame={beatFrame} enterFrame={0} maxOpacity={0.34} focusX={1240} focusY={650} stageWidth={1920} stageHeight={1080} />
          <BurgerGodDoomRig x={640} y={715} scale={1.18} frame={globalFrame} acting={doomCold} />
          <PaperAshCurlPile x={1280} y={745} frame={globalFrame} />
          <StickyNoteGag x={1320} y={340} text="NOT ANGRY. COLD." tone="butter" rotationDeg={-4} frame={beatFrame} enterFrame={10} width={330} height={162} />
        </g>
      );

    /* ========================== ACT 7 (7.1..7.4) ========================== */
    case "7.1a":
      return (
        <g>
          <AnimatedStepListCard
            x={960}
            y={475}
            title="TWO-PRONGED PLAN"
            items={[
              { label: "TEAM 1", detail: "T'CHALLA & NAMOR -> GAUNTLET", accent: "#C99A4E" },
              { label: "TEAM 2", detail: "REED & MAKER -> CASTLE", accent: "#3B628A" },
              { label: "TEAM 3", detail: "MILES & PETER -> CELLAR", accent: "#B85343" },
            ]}
            itemFrames={[4, 30, 56]}
            frame={beatFrame}
            enterFrame={0}
            width={680}
          />
        </g>
      );

    case "7.1b":
      return (
        <g>
          <BlackPantherGauntletRig x={720} y={715} scale={1.24} frame={globalFrame} acting={pantherActing} />
          <InfinityGauntletProp x={1290} y={480} scale={1.68} flare={0.92} />
          <StickyNoteGag x={1310} y={245} text="ISLE OF AGAMOTTO" tone="butter" rotationDeg={3} frame={beatFrame} enterFrame={12} width={315} height={148} />
        </g>
      );

    case "7.1c":
      return (
        <g>
          <ReedRichardsRig x={680} y={715} scale={1.18} frame={globalFrame} acting={reedActing} />
          <MakerRig x={1240} y={715} scale={1.16} frame={globalFrame} acting={makerActing} />
          <StickyNoteGag x={960} y={310} text="ZERO TRUST" tone="peach" rotationDeg={-4} frame={beatFrame} enterFrame={10} width={295} height={162} />
        </g>
      );

    case "7.1d":
      return (
        <g>
          <BurgerMilesRig x={620} y={720} scale={1.14} frame={globalFrame} acting={milesActing} holdingBurger={false} />
          <BurgerPeterRig x={1020} y={725} scale={1.12} frame={globalFrame} acting={peterActing} />
          <SelfDrawingAnnotation kind="arrow" frame={beatFrame} startFrame={8} drawFrames={20} x1={1260} y1={350} x2={1480} y2={710} curveOffset={42} color="#E5C675" strokeWidth={10} />
          <text x={1445} y={305} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={32} fontWeight={900} fill="#FAF4E6" stroke={WARM_INK} strokeWidth={7} paintOrder="stroke fill">
            BELOW STATUE
          </text>
        </g>
      );

    case "7.2a":
      return (
        <g>
          <BurgerMilesRig x={580} y={715} scale={1.16} frame={globalFrame} acting={milesActing} holdingBurger={false} />
          <BurgerPeterRig x={960} y={720} scale={1.14} frame={globalFrame} acting={peterActing} />
          <ShadowEdgeRect x={1260} y={240} width={340} height={540} rx={12} fill="#2A3434" baseWidth={5} />
          <text x={1430} y={485} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={28} fontWeight={900} fill="#DFB062">
            CELLAR VAULT
          </text>
        </g>
      );

    case "7.2b":
      return (
        <g>
          <RedPenCrossoutGag
            x={960}
            y={475}
            wrongClaim="SCI-FI REACTOR"
            stampText="HUNGRY GUY"
            width={740}
            height={226}
            frame={beatFrame}
            enterFrame={4}
            strikeStartFrame={24}
            stampStartFrame={40}
          />
        </g>
      );

    case "7.2c":
      return (
        <g>
          <ExplainerSpotlightDimmer frame={beatFrame} enterFrame={0} maxOpacity={0.38} focusX={960} focusY={585} stageWidth={1920} stageHeight={1080} />
          <BurgerOwenRig x={960} y={720} scale={1.28} frame={globalFrame} acting={owenStarving} starving />
          <DrawOnMarkerCallout frame={beatFrame} startFrame={12} drawDurationFrames={22} circle={{ cx: 960, cy: 615, rx: 165, ry: 185 }} seed={723} color="#E5C675" strokeWidth={7} />
        </g>
      );

    case "7.2d":
      return (
        <g>
          <BurgerOwenRig x={740} y={720} scale={1.26} frame={globalFrame} acting={owenStarving} starving />
          <DeadpanReactionCallout x={1225} y={345} text="GOT ANY FOOD?" stageMode="16x9" frame={beatFrame} enterFrame={6} />
        </g>
      );

    case "7.3a":
      return (
        <g>
          <BurgerPeterRig x={680} y={720} scale={1.22} frame={globalFrame} acting={peterActing} />
          <StickyNoteGag x={1245} y={405} text="EMPTY POCKETS" tone="peach" rotationDeg={4} frame={beatFrame} enterFrame={8} width={310} height={162} />
        </g>
      );

    case "7.3b":
      return (
        <g>
          <BurgerMilesRig x={620} y={720} scale={1.22} frame={globalFrame} acting={milesActing} holdingBurger />
          <path d="M 800 500 L 1030 495" fill="none" stroke="#E5C675" strokeWidth={5} strokeDasharray="10 10" strokeLinecap="round" opacity={0.85} />
          <FoilBurgerProp x={1220} y={495} scale={1.58} frame={globalFrame} squished glowIntensity={0.85} />
          <SelfDrawingAnnotation kind="circle" frame={beatFrame} startFrame={12} drawFrames={20} cx={1220} cy={495} rx={170} ry={130} color="#E5C675" strokeWidth={8} />
          <text x={1220} y={678} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={34} fontWeight={900} fill="#FAF4E6" stroke={WARM_INK} strokeWidth={7} paintOrder="stroke fill">
            3 WEEKS OLD
          </text>
        </g>
      );

    case "7.3c":
      return (
        <g>
          <FoilBurgerProp x={560} y={505} scale={1.42} frame={globalFrame} squished glowIntensity={0.75} />
          <CutawayEvidenceCard
            x={1295}
            y={465}
            badgeText="RECEIPT"
            headline="POCKET SNACK"
            variant="receipt"
            width={520}
            frame={beatFrame}
            enterFrame={4}
            rows={[
              { label: "ITEM", value: "CHEESEBURGER*" },
              { label: "AGE", value: "21 DAYS", highlight: true },
              { label: "ORIGIN", value: "EARTH-1610" },
            ]}
          />
        </g>
      );

    case "7.3d":
      return (
        <g>
          <BurgerPeterRig x={960} y={725} scale={1.38} frame={globalFrame} acting={peterActing} />
          <DeadpanReactionCallout x={1355} y={320} text="DON'T EAT THAT" stageMode="16x9" frame={beatFrame} enterFrame={6} />
        </g>
      );

    case "7.4a":
      return (
        <g>
          <RedPenCrossoutGag
            x={960}
            y={465}
            wrongClaim="CHEESEBURGER"
            stampText="TECHNICALLY HAMBURGER"
            width={780}
            height={224}
            frame={beatFrame}
            enterFrame={4}
            strikeStartFrame={22}
            stampStartFrame={36}
          />
        </g>
      );

    case "7.4b":
      return (
        <g>
          <BurgerOwenRig x={780} y={715} scale={1.28} frame={globalFrame} acting={owenHappy} chewing />
          <FoilBurgerProp x={1185} y={565} scale={1.18} frame={globalFrame} biteTaken glowIntensity={0.85} />
        </g>
      );

    case "7.4c":
      return (
        <g>
          <defs>
            <radialGradient id={glowGradId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#68B894" stopOpacity={0.58} />
              <stop offset="55%" stopColor="#E5C675" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#68B894" stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle cx={960} cy={490} r={340 + Math.sin(beatFrame * 0.14) * 26} fill={`url(#${glowGradId})`} />
          <BurgerOwenRig x={960} y={715} scale={1.32} frame={globalFrame} acting={owenHappy} chewing powerGlow />
        </g>
      );

    case "7.4d":
      return (
        <g>
          <defs>
            <radialGradient id={glowGradId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#68B894" stopOpacity={0.42} />
              <stop offset="100%" stopColor="#68B894" stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle cx={960} cy={475} r={390} fill={`url(#${glowGradId})`} />
          <BurgerOwenRig x={700} y={720} scale={1.2} frame={globalFrame} acting={owenHappy} powerGlow />
          <CutawayEvidenceCard
            x={1295}
            y={465}
            badgeText="COSMIC FAVOR"
            headline="OWEN WILL REMEMBER THAT"
            variant="fact"
            width={560}
            frame={beatFrame}
            enterFrame={4}
            rows={[
              { label: "BOSS: DOOM", value: "ZERO SNACKS" },
              { label: "KID: MILES", value: "1 BURGER", highlight: true },
              { label: "VERDICT", value: "FAVORITE HUMAN" },
            ]}
          />
        </g>
      );

    /* ========================== ACT 8 (8.1..8.4) ========================== */
    case "8.1a":
      return (
        <g>
          <AnimatedTimelineStrip
            x={960}
            y={475}
            heading="BATTLEWORLD REBELLION"
            nodes={[
              { tag: "UPSTAIRS", title: "REBEL WAR", color: "#B85343" },
              { tag: "SOUTH WALL", title: "BEN AWAKENS", color: "#C8743E" },
              { tag: "COURTYARD", title: "THANOS ARRIVES", color: "#6E5A88" },
            ]}
            itemFrames={[4, 30, 56]}
            frame={beatFrame}
            enterFrame={0}
            width={1160}
            height={265}
          />
        </g>
      );

    case "8.1b":
      return (
        <g>
          <ellipse cx={960} cy={835} rx={300} ry={28} fill="#1C1612" opacity={0.36} />
          <BenWallProp x={960} y={Math.max(465, 650 - beatFrame * 1.45)} scale={1.36} />
          <BenWallBoulders x={960} y={825} />
          <text x={960} y={205} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={44} fontWeight={900} fill="#FAF4E6" stroke={WARM_INK} strokeWidth={8} paintOrder="stroke fill">
            BEN GRIMM RISES
          </text>
        </g>
      );

    case "8.1c":
      return (
        <g>
          <BenWallProp x={520} y={625} scale={1.18} />
          <SelfDrawingAnnotation kind="arrow" frame={beatFrame} startFrame={6} drawFrames={20} x1={760} y1={520} x2={1220} y2={520} color="#E5C675" strokeWidth={11} />
          <ShadowEdgeRect x={1280} y={280} width={340} height={470} rx={16} fill="#3B4942" baseWidth={5} />
          <text x={1450} y={515} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={30} fontWeight={900} fill="#F5EFE0">
            CASTLE DOOM
          </text>
        </g>
      );

    case "8.1d":
      return (
        <g>
          <ThanosRig x={960} y={705} scale={1.34} frame={globalFrame} acting={thanosActing} />
          <DeadpanReactionCallout x={1355} y={295} text="NICE TRICKS, DOOM" stageMode="16x9" frame={beatFrame} enterFrame={10} />
        </g>
      );

    case "8.1e":
      return (
        <g>
          <BurgerGodDoomRig x={560} y={710} scale={1.2} frame={globalFrame} acting={doomCold} rightGesture="point" />
          <ThanosRig x={1360} y={705} scale={1.2} frame={globalFrame} acting={thanosActing} />
        </g>
      );

    case "8.2a":
      return (
        <g>
          <ExplainerSpotlightDimmer frame={beatFrame} enterFrame={0} maxOpacity={0.38} focusX={960} focusY={520} stageWidth={1920} stageHeight={1080} />
          <BurgerGodDoomRig x={720} y={710} scale={1.28} frame={globalFrame} acting={doomCold} rightGesture="point" />
          <StickyNoteGag x={1280} y={325} text="NO MONOLOGUE" tone="butter" rotationDeg={4} frame={beatFrame} enterFrame={4} width={305} height={152} />
        </g>
      );

    case "8.2b":
      return (
        <g>
          <BurgerGodDoomRig x={535} y={710} scale={1.2} frame={globalFrame} acting={doomCold} rightGesture="point" />
          <ThanosRig x={1155} y={710} scale={1.18} frame={globalFrame} acting={thanosActing} spineCutoutPop={Math.min(1, 0.25 + t * 0.95)} />
          <StickyNoteGag x={1635} y={248} text="PG-13 CUTOUT" tone="butter" rotationDeg={5} frame={beatFrame} enterFrame={6} width={285} height={158} />
        </g>
      );

    case "8.2c":
      return (
        <g>
          <RedPenCrossoutGag
            x={960}
            y={465}
            wrongClaim="NO LASER. NO SNAP."
            stampText="WISHBONE"
            width={740}
            height={224}
            frame={beatFrame}
            enterFrame={4}
            strikeStartFrame={20}
            stampStartFrame={34}
          />
        </g>
      );

    case "8.2d":
      return (
        <g>
          <ExplainerSpotlightDimmer frame={beatFrame} enterFrame={0} maxOpacity={0.3} focusX={700} focusY={520} stageWidth={1920} stageHeight={1080} />
          <BlackPantherGauntletRig x={700} y={710} scale={1.28} frame={globalFrame} acting={pantherActing} />
          <CutawayEvidenceCard
            x={1325}
            y={465}
            badgeText="ISSUE #8"
            headline="6 GEMS ONLINE"
            variant="dossier"
            width={520}
            frame={beatFrame}
            enterFrame={4}
            rows={[
              { label: "WIELDER", value: "T'CHALLA" },
              { label: "RANGE", value: "DOOMSTADT", highlight: true },
              { label: "TARGET", value: "GOD DOOM" },
            ]}
          />
        </g>
      );

    case "8.2e":
      return (
        <g>
          <BlackPantherGauntletRig x={560} y={710} scale={1.2} frame={globalFrame} acting={pantherActing} />
          <BurgerGodDoomRig x={1360} y={710} scale={1.2} frame={globalFrame} acting={doomCold} />
          <SelfDrawingAnnotation kind="arrow" frame={beatFrame} startFrame={10} drawFrames={18} x1={760} y1={520} x2={1160} y2={520} color="#E5C675" strokeWidth={10} />
        </g>
      );

    case "8.3a":
      return (
        <g>
          <BlackPantherGauntletRig x={520} y={710} scale={1.18} frame={globalFrame} acting={pantherActing} />
          <circle cx={960} cy={510} r={75 + (beatFrame % 50) * 5} fill="none" stroke="#E5C675" strokeWidth={14} opacity={0.68} />
          <circle cx={960} cy={510} r={35 + (beatFrame % 50) * 4} fill="none" stroke="#B85343" strokeWidth={10} opacity={0.55} />
          <BurgerGodDoomRig x={1400} y={710} scale={1.18} frame={globalFrame} acting={doomCold} />
        </g>
      );

    case "8.3b":
      return (
        <g>
          <BlackPantherGauntletRig x={620} y={710} scale={1.18} frame={globalFrame} acting={pantherActing} />
          <g transform={`translate(${(1340 + t * 80).toFixed(1)}, 725) rotate(14)`}>
            <BurgerGodDoomRig x={0} y={0} scale={1.12} frame={globalFrame} acting={doomCracked} crownCracked />
          </g>
        </g>
      );

    case "8.3c":
      return (
        <g>
          <BurgerGodDoomRig x={560 + t * 380} y={710} scale={1.18} frame={globalFrame} acting={doomCracked} crownCracked />
          <SelfDrawingAnnotation kind="arrow" frame={beatFrame} startFrame={4} drawFrames={16} x1={680} y1={430} x2={1360} y2={620} curveOffset={-36} color="#E5C675" strokeWidth={9} />
          <text x={1440} y={665} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={32} fontWeight={900} fill="#FAF4E6" stroke={WARM_INK} strokeWidth={7} paintOrder="stroke fill">
            TO THE CELLAR
          </text>
        </g>
      );

    case "8.3d":
      return (
        <g>
          <ReedRichardsRig x={540} y={715} scale={1.14} frame={globalFrame} acting={reedActing} />
          <MakerRig x={960} y={715} scale={1.12} frame={globalFrame} acting={makerActing} />
          <BurgerOwenRig x={1410} y={720} scale={1.14} frame={globalFrame} acting={owenHappy} powerGlow />
        </g>
      );

    case "8.3e":
      return (
        <g>
          <ReedRichardsRig x={640} y={715} scale={1.14} frame={globalFrame} acting={reedActing} sad />
          <MakerRig x={1220} y={715} scale={1.16} frame={globalFrame} acting={makerActing} />
          <path d="M 1080 510 L 790 510" fill="none" stroke="#E5C675" strokeWidth={12} strokeLinecap="round" strokeDasharray="22 14" />
          <DeadpanReactionCallout x={1220} y={295} text="BETRAYAL!" stageMode="16x9" frame={beatFrame} enterFrame={6} />
        </g>
      );

    case "8.4a":
      return (
        <g>
          <MakerRig x={660} y={715} scale={1.16} frame={globalFrame} acting={makerActing} sliced />
          <DeliSliceBadge x={960} y={405 - t * 35} rot={-18 + t * 24} scale={1.15} />
          <DeliSliceBadge x={1060} y={535 + t * 25} rot={24 - t * 18} scale={0.96} />
          <DeliSliceBadge x={885} y={625 + t * 40} rot={8 + t * 15} scale={1.04} />
          <BurgerOwenRig x={1380} y={715} scale={1.18} frame={globalFrame} acting={owenHappy} powerGlow />
        </g>
      );

    case "8.4b":
      return (
        <g>
          {/* Continuity lock: Doom loses crown here (crownDropped) and stays crownless! */}
          <BurgerGodDoomRig x={960} y={710} scale={1.26} frame={globalFrame} acting={doomCracked} crownCracked crownDropped />
          <StickyNoteGag x={1440} y={320} text="NO MORE GODHOOD" tone="peach" rotationDeg={4} frame={beatFrame} enterFrame={10} width={310} height={152} />
        </g>
      );

    case "8.4c":
      return (
        <g>
          <ReedRichardsRig x={685} y={710} scale={1.18} frame={globalFrame} acting={reedActing} leftGesture="openExplain" rightGesture="openExplain" />
          <BurgerGodDoomRig x={1255} y={710} scale={1.18} frame={globalFrame} acting={doomCracked} crownCracked crownDropped />
        </g>
      );

    case "8.4d":
      return (
        <g>
          <ExplainerSpotlightDimmer frame={beatFrame} enterFrame={0} maxOpacity={0.36} focusX={960} focusY={520} stageWidth={1920} stageHeight={1080} />
          <ReedRichardsRig x={680} y={710} scale={1.18} frame={globalFrame} acting={reedActing} />
          <BurgerGodDoomRig x={1255} y={710} scale={1.18} frame={globalFrame} acting={doomCracked} crownCracked crownDropped />
          <DeadpanReactionCallout x={965} y={295} text="STOLEN MY FAMILY" stageMode="16x9" frame={beatFrame} enterFrame={6} />
        </g>
      );

    case "8.4e":
      return (
        <g>
          <defs>
            <radialGradient id={glowGradId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#E5C675" stopOpacity={0.62} />
              <stop offset="100%" stopColor="#68B894" stopOpacity={0} />
            </radialGradient>
          </defs>
          <ReedRichardsRig x={560} y={710} scale={1.12} frame={globalFrame} acting={reedActing} />
          <circle cx={560 + t * 0} cy={490} r={190 * (0.4 + t * 0.7)} fill={`url(#${glowGradId})`} />
          <BurgerGodDoomRig x={1235} y={710} scale={1.12} frame={globalFrame} acting={doomCracked} crownCracked crownDropped />
          <BurgerOwenRig x={1595} y={720} scale={1.08} frame={globalFrame} acting={owenHappy} powerGlow />
          <SelfDrawingAnnotation kind="arrow" frame={beatFrame} startFrame={6} drawFrames={20} x1={1200} y1={460} x2={680} y2={460} curveOffset={-75} color="#E5C675" strokeWidth={10} />
        </g>
      );

    /* ========================== ACT 9 (9.1..9.4) ========================== */
    case "9.1a":
      return (
        <g>
          <ReedRichardsRig x={620} y={715} scale={1.18} frame={globalFrame} acting={reedActing} />
          <BurgerOwenRig x={1320} y={720} scale={1.18} frame={globalFrame} acting={owenHappy} powerGlow />
          <path d="M 1220 500 Q 960 330 740 500" fill="none" stroke="#68B894" strokeWidth={14} strokeLinecap="round" opacity={0.85} />
          <path d="M 1220 500 Q 960 330 740 500" fill="none" stroke="#E5C675" strokeWidth={6} strokeDasharray="18 14" strokeLinecap="round" />
        </g>
      );

    case "9.1b":
      return (
        <g>
          <rect x={-260} y={-200} width={2440} height={1480} fill="#F5EFE0" opacity={Math.min(0.68, t * 0.7)} />
          <PaperCutoutGroup enableRim enableShadow rimWidth={2} rimColor="#F3EDE0" shadowDx={4} shadowDy={8} shadowBlur={5}>
            <g transform="translate(960, 480) scale(1.25)">
              <MarvelUniverseOrbClusterProp x={0} y={0} frame={globalFrame} revealProgress={0.45 + t * 0.5} />
            </g>
          </PaperCutoutGroup>
        </g>
      );

    case "9.1c":
      return (
        <g>
          <ReedRichardsRig x={645} y={715} scale={1.14} frame={globalFrame} acting={reedActing} />
          <FamilySilhouetteCluster x={1080} y={665} scale={1.04} warm frame={globalFrame} />
          <BurgerOwenRig x={1470} y={725} scale={1.06} frame={globalFrame} acting={owenHappy} powerGlow />
        </g>
      );

    case "9.1d":
      return (
        <g>
          <PaperCutoutGroup enableRim enableShadow rimWidth={2.2} rimColor="#F3EDE0" shadowDx={5} shadowDy={10} shadowBlur={6}>
            <g transform="translate(960, 395) scale(1.75)">
              <MarvelUniverseOrbClusterProp x={0} y={0} frame={globalFrame} revealProgress={0.68 + t * 0.36} />
            </g>
          </PaperCutoutGroup>
          <ReedRichardsRig x={540} y={735} scale={1.04} frame={globalFrame} acting={reedActing} />
          <FamilySilhouetteCluster x={1380} y={695} scale={0.94} warm frame={globalFrame} />
        </g>
      );

    case "9.1e":
      return (
        <g>
          <PaperCutoutGroup enableRim enableShadow rimWidth={2.4} rimColor="#F3EDE0" shadowDx={5} shadowDy={10} shadowBlur={6}>
            <g transform="translate(960, 445) scale(1.95)">
              <MarvelUniverseOrbClusterProp x={0} y={0} frame={globalFrame} revealProgress={1.06} />
            </g>
          </PaperCutoutGroup>
          <text x={960} y={845} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={62} fontWeight={900} fill="#FAF4E6" stroke={WARM_INK} strokeWidth={11} paintOrder="stroke fill">
            EVERYTHING LIVES
          </text>
        </g>
      );

    case "9.2a":
      return (
        <g>
          <FoilBurgerProp x={960} y={485} scale={1.68} frame={globalFrame} biteTaken glowIntensity={0.95} />
          <StickyNoteGag x={1425} y={325} text="RECEIPT KEPT" tone="butter" rotationDeg={4} frame={beatFrame} enterFrame={10} width={295} height={152} />
        </g>
      );

    case "9.2b":
      return (
        <g>
          <BurgerMilesRig x={960} y={715} scale={1.26} frame={globalFrame} acting={milesActing} holdingBurger={false} />
          <text x={960} y={245} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={48} fontWeight={900} fill="#FAF4E6" stroke={WARM_INK} strokeWidth={9} paintOrder="stroke fill">
            WELCOME TO EARTH-616
          </text>
        </g>
      );

    case "9.2c":
      return (
        <g>
          <BurgerMilesRig x={620} y={715} scale={1.16} frame={globalFrame} acting={milesActing} holdingBurger={false} />
          <CutawayEvidenceCard
            x={1300}
            y={465}
            badgeText="PAID IN FULL"
            headline="EARTH-616 TRANSFER"
            variant="receipt"
            width={520}
            frame={beatFrame}
            enterFrame={4}
            rows={[
              { label: "PAYMENT", value: "1 BURGER", highlight: true },
              { label: "MOVED", value: "MILES MORALES" },
              { label: "BONUS", value: "MOM REVIVED" },
            ]}
          />
        </g>
      );

    case "9.2d":
      return (
        <g>
          <BurgerMilesRig x={740} y={715} scale={1.2} frame={globalFrame} acting={milesActing} holdingBurger={false} />
          {/* Warm matte-paper portrait card for Rio Morales callback */}
          <TornPaperMemoryCard
            x={1295}
            y={475}
            width={340}
            height={280}
            seed={924}
            rotationDeg={3}
            frame={beatFrame}
            enterFrame={6}
            paperColor="#EFE7D5"
            innerBgColor="#728BA0"
            caption="RIO MORALES"
          >
            <g transform="translate(0, 12)">
              <circle cx={0} cy={-26} r={28} fill="#B07A57" stroke={WARM_INK} strokeWidth={3} />
              <path d="M -30 -24 Q -32 -62 0 -62 Q 32 -62 30 -24 Q 14 -38 -30 -24 Z" fill="#2A1D1B" stroke={WARM_INK} strokeWidth={2.5} />
              <path d="M -12 -28 Q -7 -32 -2 -28 M 2 -28 Q 7 -32 12 -28" fill="none" stroke={WARM_INK} strokeWidth={2.4} strokeLinecap="round" />
              <path d="M -8 -13 Q 0 -6 8 -13" fill="none" stroke={WARM_INK} strokeWidth={2.6} strokeLinecap="round" />
              <ShadowEdgePath d="M -38 82 L -32 12 Q 0 2 32 12 L 38 82 Z" fill="#B85343" baseWidth={3.4} />
            </g>
          </TornPaperMemoryCard>
        </g>
      );

    case "9.2e":
      return (
        <g>
          <FoilBurgerProp x={960} y={485} scale={1.32} frame={globalFrame} biteTaken glowIntensity={0.9} />
          <text x={960} y={765} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={40} fontWeight={900} fill="#E5C675" stroke={WARM_INK} strokeWidth={8} paintOrder="stroke fill">
            BEST TRADE IN COMICS
          </text>
        </g>
      );

    case "9.3a":
      return (
        <g>
          <HealedDoomUnmaskedRig x={745} y={695} scale={1.22} frame={globalFrame} acting={resolveActingState(beatFrame, [{ atFrame: 0, expression: "confident", torsoLeanDeg: 1, gesture: "chinRub", transitionFrames: 8 }], 931)} />
          <LatverianTableWithMask x={1285} y={765} scale={1.0} />
        </g>
      );

    case "9.3b":
      return (
        <g>
          <ExplainerSpotlightDimmer frame={beatFrame} enterFrame={0} maxOpacity={0.28} focusX={820} focusY={480} stageWidth={1920} stageHeight={1080} />
          <HealedDoomUnmaskedRig x={820} y={745} scale={1.48} frame={globalFrame} acting={resolveActingState(beatFrame, [{ atFrame: 0, expression: "confident", torsoLeanDeg: 0.5, gesture: "chinRub", transitionFrames: 8 }], 932)} />
          <StickyNoteGag x={1355} y={345} text="NOT A SINGLE SCAR" tone="butter" rotationDeg={3} frame={beatFrame} enterFrame={12} width={315} height={152} />
        </g>
      );

    case "9.3c":
      return (
        <g>
          <LatverianTableWithMask x={960} y={735} scale={1.32} />
          <TornPaperMemoryCard
            x={1420}
            y={305}
            width={260}
            height={185}
            seed={933}
            rotationDeg={4}
            frame={beatFrame}
            enterFrame={6}
            paperColor="#EFE7D5"
            innerBgColor="#465A4E"
            caption="REED'S GIFT"
          >
            <text x={0} y={6} textAnchor="middle" dominantBaseline="middle" fontFamily="'Archivo Black', sans-serif" fontSize={26} fontWeight={900} fill="#F2ECDC">
              FORGIVEN
            </text>
          </TornPaperMemoryCard>
        </g>
      );

    case "9.3d":
      return (
        <g>
          <HealedDoomUnmaskedRig x={745} y={695} scale={1.26} frame={globalFrame} acting={resolveActingState(beatFrame, [{ atFrame: 0, expression: "smug", torsoLeanDeg: -1, gesture: "openExplain", transitionFrames: 8 }], 934)} />
          <LatverianTableWithMask x={1285} y={765} scale={0.96} />
          <DeadpanReactionCallout x={1080} y={295} text="STILL SMILING" stageMode="16x9" frame={beatFrame} enterFrame={10} />
        </g>
      );

    case "9.3e":
      return (
        <g>
          <TornPaperMemoryCard
            x={1355}
            y={295}
            width={220}
            height={165}
            seed={935}
            rotationDeg={4}
            frame={beatFrame}
            enterFrame={4}
            paperColor="#EFE7D5"
            innerBgColor="#465A4E"
            caption="REED'S GIFT"
          >
            <text x={0} y={6} textAnchor="middle" dominantBaseline="middle" fontFamily="'Archivo Black', sans-serif" fontSize={22} fontWeight={900} fill="#F2ECDC">
              FORGIVEN
            </text>
          </TornPaperMemoryCard>
          <HealedDoomUnmaskedRig x={745} y={695} scale={1.24} frame={globalFrame} acting={resolveActingState(beatFrame, [{ atFrame: 0, expression: "confident", torsoLeanDeg: 1, gesture: "chinRub", transitionFrames: 8 }], 936)} />
          <LatverianTableWithMask x={1285} y={765} scale={1.0} />
        </g>
      );

    case "9.4a":
      return (
        <g>
          <BurgerHostRig x={460} y={715} scale={1.12} frame={globalFrame} acting={hostWarm} rightGesture="point" />
          <AnimatedTimelineStrip
            x={1240}
            y={465}
            heading="MCU ROADMAP"
            nodes={[
              { tag: "DEC 2026", title: "DOOMSDAY", color: "#4E7A5F" },
              { tag: "DEC 2027", title: "SECRET WARS", color: "#507896" },
            ]}
            itemFrames={[4, 34]}
            frame={beatFrame}
            enterFrame={0}
            width={680}
            height={250}
          />
        </g>
      );

    case "9.4b":
      return (
        <g>
          <RedPenCrossoutGag
            x={960}
            y={465}
            wrongClaim="CAMEO CIRCUS"
            stampText="CHARACTER STORY"
            width={760}
            height={226}
            frame={beatFrame}
            enterFrame={4}
            strikeStartFrame={20}
            stampStartFrame={34}
          />
        </g>
      );

    case "9.4c":
      return (
        <g>
          <AnimatedStepListCard
            x={960}
            y={465}
            title="THE REAL SECRET WARS ARC"
            items={[
              { label: "1. FEAR", detail: "TERRIFIED OF LOSING", accent: "#3B628A" },
              { label: "2. GODHOOD", detail: "STOLEN THRONE", accent: "#6E5A88" },
              { label: "3. CONFESSION", detail: "REED WAS BETTER", accent: "#4E7A5F" },
            ]}
            itemFrames={[4, 28, 52]}
            frame={beatFrame}
            enterFrame={0}
            width={680}
          />
        </g>
      );

    case "9.4d":
      return (
        <g>
          <BurgerHostRig x={520} y={715} scale={1.16} frame={globalFrame} acting={hostWarm} rightGesture="thumbsUpClear" />
          <FoilBurgerProp x={1280} y={485} scale={1.38} frame={globalFrame} glowIntensity={0.9} />
          <StickyNoteGag x={1280} y={745} text="PACK A SPARE" tone="butter" rotationDeg={-3} frame={beatFrame} enterFrame={10} width={305} height={148} />
        </g>
      );

    case "9.4e":
      return (
        <g>
          <BurgerHostRig x={960} y={715} scale={1.26} frame={globalFrame} acting={hostWarm} rightGesture="thumbsUpClear" />
          <DeadpanReactionCallout x={1320} y={325} text="JUST IN CASE" stageMode="16x9" frame={beatFrame} enterFrame={6} />
        </g>
      );

    case "9.4f":
    default:
      if (isEndScreenActive) {
        return (
          <g>
            <BurgerHostRig x={430} y={715} scale={1.12} frame={globalFrame} acting={hostWarm} rightGesture="thumbsUpClear" />
            <text x={430} y={245} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={54} fontWeight={900} fill="#F5EFE0" stroke={WARM_INK} strokeWidth={10} paintOrder="stroke fill">
              WATCH NEXT
            </text>
            <rect x={1060} y={260} width={680} height={382} rx={24} fill="#1E293B" fillOpacity={0.34} stroke="#7C9BB5" strokeWidth={5} strokeDasharray="16 12" />
          </g>
        );
      }
      return (
        <g>
          <BurgerHostRig x={480} y={715} scale={1.12} frame={globalFrame} acting={hostWarm} rightGesture="thumbsUpClear" />
          <AnimatedTimelineStrip
            x={1240}
            y={435}
            heading="MCU ROADMAP"
            nodes={[
              { tag: "DEC 2026", title: "DOOMSDAY", color: "#4E7A5F" },
              { tag: "DEC 2027", title: "SECRET WARS", color: "#507896" },
            ]}
            itemFrames={[12, 48]}
            frame={beatFrame}
            enterFrame={4}
            width={660}
            height={240}
          />
          <FoilBurgerProp x={1240} y={715} scale={0.78} frame={globalFrame} glowIntensity={0.8} />
        </g>
      );
  }
};

/** Optional HTML-space `CardboardStandee3D` flip/popUpX overlay for key Acts 5–9 beats. */
export const renderStandeeOverlay5To9 = (
  subBeatId: string,
  beatFrame: number,
  globalFrame: number
): React.ReactNode => {
  if (subBeatId === "5.2c") {
    return (
      <CardboardStandee3D frame={beatFrame} triggerFrame={2} durationFrames={16} mode="flipY" left={965} top={260} width={600} height={410} showFloorShadow style={{ zIndex: 28 }}>
        <svg viewBox="0 0 600 410" style={{ width: "100%", height: "100%", overflow: "visible" }}>
          <AnimatedStepListCard
            x={300}
            y={205}
            title="PETTY HOA EDITS"
            items={[
              { label: "EDIT 1: SUE", detail: "REED'S WIFE", accent: "#B85343" },
              { label: "EDIT 2: KIDS", detail: "FRANKLIN & VALERIA", accent: "#3B628A" },
              { label: "EDIT 3-4: F4", detail: "SUN & SHIELD WALL", accent: "#4E7A5F" },
            ]}
            itemFrames={[6, 36, 66]}
            frame={beatFrame}
            enterFrame={0}
            width={560}
          />
        </svg>
      </CardboardStandee3D>
    );
  }
  if (subBeatId === "6.2d") {
    return (
      <CardboardStandee3D frame={beatFrame} triggerFrame={0} durationFrames={18} mode="popUpX" left={700} top={195} width={520} height={640} showFloorShadow={false} style={{ zIndex: 28 }}>
        <svg viewBox="0 0 520 640" style={{ width: "100%", height: "100%", overflow: "visible" }}>
          <BurgerGodDoomRig x={260} y={365} scale={1.12} frame={globalFrame} acting={resolveActingState(beatFrame, [{ atFrame: 0, expression: "stern", torsoLeanDeg: 0, gesture: "point", transitionFrames: 6 }], 624)} />
        </svg>
      </CardboardStandee3D>
    );
  }
  return null;
};
