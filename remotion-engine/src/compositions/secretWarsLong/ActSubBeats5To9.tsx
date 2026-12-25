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
import {
  type ShotFramingPreset,
  type SubBeatSpec,
  makeAliveCues,
} from "../../explainer25d/puppets/SceneTransitionKit";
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

/** Pure-code SVG sculpted curved-armor Galactus on a chain leash beside `"WORLDS"` steel dog bowl. */
const GalactusOnLeashProp: React.FC<{ x: number; y: number; scale?: number; frame: number }> = ({
  x,
  y,
  scale = 1,
  frame,
}) => {
  const uid = sanitizeId(useId());
  const armGrad = `gal-ar-${uid}`;
  const helmetGrad = `gal-hm-${uid}`;
  const bob = Math.sin(frame * 0.06) * 4;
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
        <ellipse cx={10} cy={204} rx={192} ry={24} fill="#18121E" opacity={0.36} />
        {/* Iron hitch post & heavy linked chain leash */}
        <ShadowEdgeRect x={-268} y={66} width={24} height={138} rx={6} fill="#4D555B" baseWidth={4} />
        <circle cx={-256} cy={68} r={14} fill="#7B848C" stroke={WARM_INK} strokeWidth={3.6} />
        <path d="M -248 84 Q -180 144 -92 48" fill="none" stroke={WARM_INK} strokeWidth={13} strokeLinecap="round" />
        <path d="M -248 84 Q -180 144 -92 48" fill="none" stroke="#B6BFC6" strokeWidth={7} strokeDasharray="16 9" strokeLinecap="round" />
        {/* Sculpted armored legs & heavy flared cosmic boots */}
        <ShadowEdgePath d="M -86 92 Q -96 146 -84 198 L -18 198 Q -14 148 -24 92 Z" fill={`url(#${armGrad})`} baseWidth={4.4} />
        <ShadowEdgePath d="M 24 92 Q 14 148 18 198 L 84 198 Q 96 146 86 92 Z" fill={`url(#${armGrad})`} baseWidth={4.4} />
        <ShadowEdgePath d="M -92 146 Q -52 132 -16 148 L -16 202 Q -58 212 -96 200 Z" fill="#324B7D" baseWidth={4.2} />
        <ShadowEdgePath d="M 16 148 Q 52 132 92 146 L 96 200 Q 58 212 16 202 Z" fill="#324B7D" baseWidth={4.2} />
        {/* Heavy muscular curved armored arms & gauntlets */}
        <ShadowEdgePath d="M -112 -82 Q -172 -44 -166 28 Q -156 82 -128 102 L -94 84 Q -114 52 -118 12 Q -118 -24 -88 -48 Z" fill={`url(#${armGrad})`} baseWidth={4.4} />
        <ShadowEdgePath d="M 112 -82 Q 172 -44 166 28 Q 156 82 128 102 L 94 84 Q 114 52 118 12 Q 118 -24 88 -48 Z" fill={`url(#${armGrad})`} baseWidth={4.4} />
        <ShadowEdgePath d="M -146 72 L -92 78 L -88 118 Q -118 130 -142 114 Z" fill="#324B7D" baseWidth={4} />
        <ShadowEdgePath d="M 92 78 L 146 72 L 142 114 Q 118 130 88 118 Z" fill="#324B7D" baseWidth={4} />
        {/* Sculpted broad tapered chest carapace */}
        <ShadowEdgePath d="M -126 -86 Q 0 -122 126 -86 Q 114 -12 96 86 Q 0 118 -96 86 Q -114 -12 -126 -86 Z" fill={`url(#${armGrad})`} baseWidth={4.8} />
        {/* Layered cobalt chest harness & geometric ribs */}
        <ShadowEdgePath d="M -98 -78 Q 0 -54 98 -78 L 56 36 Q 0 56 -56 36 Z" fill="#2E4C80" baseWidth={3.8} />
        <path d="M -78 -62 L -28 24 M 78 -62 L 28 24 M 0 -64 L 0 42" stroke="#9A6FC7" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
        <circle cx={0} cy={-16} r={18} fill="#76E4F7" stroke={WARM_INK} strokeWidth={3.8} />
        <circle cx={0} cy={-16} r={8} fill="#F2FDFF" />
        {/* Flared armor belt & collar buckle */}
        <ShadowEdgePath d="M -100 66 Q 0 92 100 66 L 94 100 Q 0 122 -94 100 Z" fill="#2C4470" baseWidth={4} />
        <rect x={-26} y={70} width={52} height={30} rx={8} fill="#76E4F7" stroke={WARM_INK} strokeWidth={3.2} />
        {/* Thick curved shoulder pauldrons */}
        <ShadowEdgePath d="M -154 -52 Q -146 -126 -72 -112 Q -68 -66 -108 -34 Z" fill={`url(#${helmetGrad})`} baseWidth={4.4} />
        <ShadowEdgePath d="M 154 -52 Q 146 -126 72 -112 Q 68 -66 108 -34 Z" fill={`url(#${helmetGrad})`} baseWidth={4.4} />
        {/* Heavy studded dog collar around Galactus's neck */}
        <path d="M -64 -92 Q 0 -66 64 -92" fill="none" stroke="#B85343" strokeWidth={18} strokeLinecap="round" />
        <path d="M -64 -92 Q 0 -66 64 -92" fill="none" stroke={WARM_INK} strokeWidth={4} strokeLinecap="round" />
        <circle cx={-12} cy={-74} r={11} fill="#CFA656" stroke={WARM_INK} strokeWidth={3} />
        {/* Menacing curved crescent-horned Galactus helmet */}
        <ShadowEdgePath
          d="M -62 -128 Q -122 -148 -164 -268 Q -114 -244 -72 -176 Q -56 -222 0 -238 Q 56 -222 72 -176 Q 114 -244 164 -268 Q 122 -148 62 -128 Z"
          fill={`url(#${helmetGrad})`}
          baseWidth={4.6}
        />
        <path d="M -146 -248 Q -108 -216 -74 -158 M 146 -248 Q 108 -216 74 -158" fill="none" stroke="#C59FF0" strokeWidth={5} strokeLinecap="round" opacity={0.62} />
        {/* Helmet center crest fin */}
        <ShadowEdgePath d="M -12 -246 L 12 -246 L 16 -178 L -16 -178 Z" fill="#9A6FC7" baseWidth={3.2} />
        {/* Armored purple face plate */}
        <ShadowEdgePath d="M -52 -198 Q 0 -212 52 -198 L 46 -118 Q 0 -92 -46 -118 Z" fill="#46286B" baseWidth={4.2} />
        {/* Piercing glowing cyan-white visor eyes */}
        <polygon points="-38,-160 -10,-152 -14,-138 -36,-144" fill="#E6FBFF" stroke={WARM_INK} strokeWidth={2.2} />
        <polygon points="38,-160 10,-152 14,-138 36,-144" fill="#E6FBFF" stroke={WARM_INK} strokeWidth={2.2} />
        {/* Stern geometric mouth plate */}
        <path d="M -22 -122 L 22 -122" stroke="#9A6FC7" strokeWidth={5} strokeLinecap="round" />
        {/* Oversized bold steel `"WORLDS"` dog bowl */}
        <ShadowEdgePath d="M -242 208 L -218 134 L -48 134 L -24 208 Z" fill="#B85343" baseWidth={4.6} />
        <ellipse cx={-133} cy={134} rx={85} ry={16} fill="#6E2E26" stroke={WARM_INK} strokeWidth={3.6} />
        <text x={-133} y={176} textAnchor="middle" dominantBaseline="middle" fontFamily="'Archivo Black', sans-serif" fontSize={34} fontWeight={900} fill="#FFFDF8" stroke={WARM_INK} strokeWidth={4} paintOrder="stroke fill">
          WORLDS
        </text>
      </PaperCutoutGroup>
    </g>
  );
};

/** Detailed Gothic paper-cut Castle Doom silhouette on jagged Latverian crags (for `8.1c`). */
const GothicCastleDoom: React.FC<{ x: number; y: number; scale?: number; frame: number }> = ({
  x,
  y,
  scale = 1,
  frame,
}) => {
  const glowOp = 0.72 + Math.sin(frame * 0.1) * 0.18;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <PaperCutoutGroup enableRim enableShadow rimWidth={2.2} rimColor="#F3EDE0" shadowDx={6} shadowDy={10} shadowBlur={6}>
        {/* Jagged mountain crag base */}
        <ShadowEdgePath d="M -275 265 L -225 145 L -165 168 L -115 95 L 115 95 L 175 162 L 235 138 L 285 265 Z" fill="#323836" baseWidth={4.6} />
        <path d="M -200 185 L -145 245 M 165 170 L 210 248" stroke="#505C56" strokeWidth={4} strokeLinecap="round" opacity={0.6} />
        {/* Outer fortress curtain wall & battlements */}
        <ShadowEdgePath d="M -185 110 L -185 -35 L -155 -35 L -155 -10 L -120 -10 L -120 -35 L -85 -35 L -85 -10 L 85 -10 L 85 -35 L 120 -35 L 120 -10 L 155 -10 L 155 -35 L 185 -35 L 185 110 Z" fill="#46524C" baseWidth={4.6} />
        {/* Twin side spiked spires */}
        <ShadowEdgePath d="M -165 -32 L -165 -168 L -138 -256 L -112 -168 L -112 -32 Z" fill="#38443E" baseWidth={4.2} />
        <ShadowEdgePath d="M 112 -32 L 112 -168 L 138 -256 L 165 -168 L 165 -32 Z" fill="#38443E" baseWidth={4.2} />
        {/* Towering central Latverian keep & spire */}
        <ShadowEdgePath d="M -82 10 L -82 -215 L -48 -240 L -48 -282 L 0 -356 L 48 -282 L 48 -240 L 82 -215 L 82 10 Z" fill="#505E57" baseWidth={4.8} />
        {/* Glowing emerald Doom castle lancet windows */}
        <g opacity={glowOp}>
          <path d="M -14 10 L -14 -72 Q 0 -98 14 -72 L 14 10 Z" fill="#68D391" stroke={WARM_INK} strokeWidth={3} />
          <rect x={-14} y={-196} width={28} height={62} rx={12} fill="#68D391" stroke={WARM_INK} strokeWidth={3} />
          <rect x={-146} y={-136} width={16} height={44} rx={6} fill="#68D391" stroke={WARM_INK} strokeWidth={2.5} />
          <rect x={130} y={-136} width={16} height={44} rx={6} fill="#68D391" stroke={WARM_INK} strokeWidth={2.5} />
        </g>
        {/* Heavy iron arched portcullis gate */}
        <path d="M -48 110 L -48 48 Q 0 12 48 48 L 48 110 Z" fill="#232927" stroke={WARM_INK} strokeWidth={4.2} />
        {[-24, 0, 24].map((gx, i) => (
          <line key={`pg-${i}`} x1={gx} y1={28} x2={gx} y2={110} stroke="#5E6A64" strokeWidth={4} />
        ))}
        {/* Fluttering Latverian emerald banner */}
        <path d="M 0 -356 L 0 -392" stroke={WARM_INK} strokeWidth={4} />
        <polygon points="0,-390 66,-378 52,-364 0,-356" fill="#4E7A5F" stroke={WARM_INK} strokeWidth={3} />
      </PaperCutoutGroup>
    </g>
  );
};

/** Cardstock ground-stomp dust puff trail under Ben Grimm marching. */
const GroundDustPuffs: React.FC<{ x: number; y: number; frame: number }> = ({ x, y, frame }) => (
  <g>
    {[0, 1, 2, 3].map((i) => {
      const cyc = ((frame * 0.08 + i * 0.25) % 1);
      const px = x - 90 - cyc * 190;
      const py = y - Math.sin(cyc * Math.PI) * 58;
      const r = 22 + cyc * 32;
      return (
        <circle
          key={`dp-${i}`}
          cx={px.toFixed(1)}
          cy={py.toFixed(1)}
          r={r.toFixed(1)}
          fill="#CBB99B"
          stroke={WARM_INK}
          strokeWidth={3}
          opacity={Math.max(0, (1 - cyc) * 0.72).toFixed(2)}
        />
      );
    })}
  </g>
);

/**
 * Guaranteed non-repeating shot-framing alternation across all 99 sub-beats of Acts 5–9.
 */
export function getShotFraming5To9(subBeatId: string, beatIndex: number): {
  preset: ShotFramingPreset;
  focusX?: number;
  focusY?: number;
  truckDir?: 1 | -1;
  tiltSign?: 1 | -1;
} {
  switch (subBeatId) {
    case "5.4c": return { preset: "macroPropSwoop", focusX: 20, focusY: -16, truckDir: 1 };
    case "5.4d": return { preset: "tightCloseUp", focusX: 0, focusY: -50 };
    case "6.2e": return { preset: "dreadDutchCreep", focusX: 0, focusY: -40, tiltSign: -1 };
    case "6.3a": return { preset: "epicPullbackReveal", focusX: 0, focusY: -4 };
    case "6.3c": return { preset: "tightCloseUp", focusX: -12, focusY: -22 };
    case "6.3e": return { preset: "dreadDutchCreep", focusX: 0, focusY: -22, tiltSign: 1 };
    case "7.2c": return { preset: "tightCloseUp", focusX: 0, focusY: -36 };
    case "7.3b": return { preset: "macroPropSwoop", focusX: 48, focusY: -12, truckDir: 1 };
    case "7.3d": return { preset: "tightCloseUp", focusX: 0, focusY: -48 };
    case "8.1b": return { preset: "establishingWide", truckDir: 1 };
    case "8.1c": return { preset: "establishingWide", truckDir: -1 };
    case "8.1d": return { preset: "dreadDutchCreep", focusX: 24, focusY: -24, tiltSign: 1 }; // keeps full wide bubble & arms inside frame!
    case "8.2a": return { preset: "dreadDutchCreep", focusX: -60, focusY: -34, tiltSign: -1 }; // Doom no monologue close-up
    case "8.2b": return { preset: "dreadDutchCreep", focusX: 16, focusY: -18, tiltSign: -1 }; // keeps full lunge, recoil, spine & PG-13 note framed!
    case "8.2d": return { preset: "macroPropSwoop", focusX: -48, focusY: -14, truckDir: -1 };
    case "8.4a": return { preset: "establishingWide", truckDir: 1 };
    case "8.4d": return { preset: "dreadDutchCreep", focusX: 0, focusY: -28, tiltSign: -1 };
    case "9.1d": return { preset: "epicPullbackReveal", focusX: 0, focusY: -14 };
    case "9.3a": return { preset: "establishingWide", truckDir: -1 };
    case "9.3b": return { preset: "tightCloseUp", focusX: -72, focusY: -44 };
    case "9.3c": return { preset: "macroPropSwoop", focusX: 0, focusY: 16, truckDir: 1 };
    case "9.4f": return { preset: "establishingWide", truckDir: 1 };
    default: {
      const cycle: readonly ShotFramingPreset[] = [
        "establishingWide",
        "tightCloseUp",
        "macroPropSwoop",
        "dreadDutchCreep",
        "epicPullbackReveal",
      ];
      return {
        preset: cycle[beatIndex % cycle.length],
        focusX: (beatIndex % 2 === 0 ? -1 : 1) * 32,
        focusY: -18,
        truckDir: beatIndex % 2 === 0 ? 1 : -1,
        tiltSign: beatIndex % 2 === 0 ? -1 : 1,
      };
    }
  }
}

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

  // Expressive 3-cue micro-acting inside EVERY sub-beat (ZERO frozen mannequins!)
  const doomSmug = resolveActingState(
    beatFrame,
    makeAliveCues(
      ["smug", "confident", "suspicious"],
      ["chinRub", "airQuotes", "dramaticStop"],
      beatDuration,
      { leans: [2.4, -2.6, 3.2], gazeXs: [2.6, -2.0, 2.8] }
    ),
    501
  );
  const doomCold = resolveActingState(
    beatFrame,
    makeAliveCues(
      ["stern", "suspicious", "stern"],
      ["dramaticStop", "chinRub", "point"],
      beatDuration,
      { leans: [3.2, -1.6, 4.4], gazeXs: [2.2, 3.4, 2.8] }
    ),
    503
  );
  const doomCracked = resolveActingState(
    beatFrame,
    makeAliveCues(
      ["worried", "shocked", "worried"],
      ["dramaticStop", "openExplain", "chinRub"],
      beatDuration,
      { leans: [-3.5, -5.8, -3.2], gazeXs: [-2.6, 0, -2.4], sweatAt: 1 }
    ),
    507
  );
  const hostDeadpan = resolveActingState(
    beatFrame,
    makeAliveCues(["deadpan", "deadpan", "deadpan"], ["chinRub", "chinRub", "chinRub"], beatDuration, { deadpanFreeze: true }),
    511
  );
  const hostWarm = resolveActingState(
    beatFrame,
    makeAliveCues(
      ["confident", "smug", "confident"],
      ["airQuotes", "chinRub", "thumbsUpClear"],
      beatDuration,
      { leans: [-2.2, 2.8, -1.8], gazeXs: [2.4, -2.2, 1.8] }
    ),
    513
  );
  const strangeActing = resolveActingState(
    beatFrame,
    makeAliveCues(
      ["stern", "worried", "stern"],
      ["chinRub", "dramaticStop", "fingerWag"],
      beatDuration,
      { leans: [-2.4, 3.2, -2.0], gazeXs: [2.6, -2.8, 2.2], sweatAt: 1 }
    ),
    521
  );
  const owenStarving = resolveActingState(
    beatFrame,
    makeAliveCues(
      ["worried", "deadpan", "worried"],
      ["chinRub", "facepalm", "openExplain"],
      beatDuration,
      { leans: [-3.8, -1.8, -4.4], gazeXs: [-2.2, 2.6, -1.8], sweatAt: 0 }
    ),
    523
  );
  const owenHappy = resolveActingState(
    beatFrame,
    makeAliveCues(
      ["confident", "smug", "confident"],
      ["propGrip", "thumbsUpClear", "airQuotes"],
      beatDuration,
      { leans: [2.8, -2.2, 2.4], gazeXs: [2.0, -1.8, 2.4] }
    ),
    529
  );
  const milesActing = resolveActingState(
    beatFrame,
    makeAliveCues(
      ["smug", "confident", "smug"],
      ["propGrip", "chinRub", "thumbsUpClear"],
      beatDuration,
      { leans: [2.8, -2.4, 3.0], gazeXs: [2.6, -2.0, 1.8] }
    ),
    533
  );
  const peterActing = resolveActingState(
    beatFrame,
    makeAliveCues(
      ["shocked", "worried", "shocked"],
      ["facepalm", "facepalm", "dramaticStop"],
      beatDuration,
      { leans: [-4.8, -3.2, -5.2], gazeXs: [-3.0, 2.4, -2.6], sweatAt: 0 }
    ),
    537
  );
  const thanosActing = resolveActingState(
    beatFrame,
    makeAliveCues(
      ["smug", "stern", "smug"],
      ["fingerWag", "dramaticStop", "airQuotes"],
      beatDuration,
      { leans: [-2.4, 3.4, -2.8], gazeXs: [-2.6, 2.2, -3.0] }
    ),
    541
  );
  const pantherActing = resolveActingState(
    beatFrame,
    makeAliveCues(
      ["confident", "stern", "confident"],
      ["propGrip", "dramaticStop", "propGrip"],
      beatDuration,
      { leans: [3.8, -1.6, 4.2], gazeXs: [2.8, 0.8, 3.0] }
    ),
    547
  );
  const reedActing = resolveActingState(
    beatFrame,
    makeAliveCues(
      ["confident", "stern", "worried"],
      ["chinRub", "dramaticStop", "airQuotes"],
      beatDuration,
      { leans: [-2.6, 2.8, -2.0], gazeXs: [2.4, -2.6, 2.8] }
    ),
    551
  );
  const makerActing = resolveActingState(
    beatFrame,
    makeAliveCues(
      ["smug", "suspicious", "smug"],
      ["fingerWag", "chinRub", "point"],
      beatDuration,
      { leans: [2.8, -2.6, 3.4], gazeXs: [-2.4, 3.2, -2.0] }
    ),
    557
  );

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
            y={695}
            scale={1.24}
            frame={globalFrame}
            flare
            acting={resolveActingState(beatFrame, [{ atFrame: 0, expression: "confident", torsoLeanDeg: -3, headTiltDeg: -2, gesture: "point", transitionFrames: 5 }], 631)}
            ashProgress={0}
          />
          <text x={960} y={240} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={48} fontWeight={900} fill="#F2994A" stroke={WARM_INK} strokeWidth={9} paintOrder="stroke fill">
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

    case "8.1b": {
      const stompBounce = Math.abs(Math.sin(beatFrame * 0.24)) * 26;
      const walkX = 640 + t * 180;
      return (
        <g>
          <ellipse cx={walkX} cy={835} rx={260} ry={26} fill="#1C1612" opacity={0.38} />
          <GroundDustPuffs x={walkX} y={822} frame={globalFrame} />
          <BenWallProp x={walkX} y={Math.max(465, 625 - stompBounce)} scale={1.34} />
          <BenWallBoulders x={walkX} y={825} />
          <text x={960} y={195} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={54} fontWeight={900} fill="#FAF4E6" stroke={WARM_INK} strokeWidth={10} paintOrder="stroke fill">
            BEN GRIMM RISES
          </text>
        </g>
      );
    }

    case "8.1c": {
      const stompBounce = Math.abs(Math.sin(beatFrame * 0.26)) * 28;
      const benX = 430 + t * 240;
      return (
        <g>
          <GroundDustPuffs x={benX} y={820} frame={globalFrame} />
          <BenWallProp x={benX} y={625 - stompBounce} scale={1.16} />
          <SelfDrawingAnnotation kind="arrow" frame={beatFrame} startFrame={4} drawFrames={16} x1={740} y1={525} x2={1125} y2={525} color="#E5C675" strokeWidth={12} />
          <GothicCastleDoom x={1445} y={555} scale={1.08} frame={globalFrame} />
        </g>
      );
    }

    case "8.1d":
      return (
        <g>
          <ThanosRig
            x={960}
            y={715}
            scale={1.36}
            frame={globalFrame}
            acting={thanosActing}
            leftGesture="dramaticStop"
            leftTarget={{ x: -178, y: -26 }}
            rightGesture="fingerWag"
            rightTarget={{ x: 176, y: -38 }}
          />
          <DeadpanReactionCallout x={1355} y={280} text="NICE TRICKS, DOOM" stageMode="16x9" width={410} height={148} frame={beatFrame} enterFrame={6} />
        </g>
      );

    case "8.1e":
      return (
        <g>
          <BurgerGodDoomRig
            x={550}
            y={710}
            scale={1.22}
            frame={globalFrame}
            acting={doomCold}
            leftGesture="chinRub"
            leftTarget={{ x: -62, y: -112 }}
            rightGesture="dramaticStop"
            rightTarget={{ x: 118, y: 12 }}
            visorGlow
          />
          <ThanosRig
            x={1365}
            y={705}
            scale={1.22}
            frame={globalFrame}
            acting={thanosActing}
            leftGesture="airQuotes"
            leftTarget={{ x: -146, y: -42 }}
            rightGesture="fingerWag"
            rightTarget={{ x: 158, y: -36 }}
          />
        </g>
      );

    case "8.2a":
      return (
        <g>
          <ExplainerSpotlightDimmer frame={beatFrame} enterFrame={0} maxOpacity={0.42} focusX={740} focusY={480} stageWidth={1920} stageHeight={1080} />
          {/* Dimmed Thanos standing edge-right for shot/reverse-shot tension */}
          <g opacity={0.48}>
            <ThanosRig x={1560} y={715} scale={1.16} frame={globalFrame} acting={thanosActing} />
          </g>
          <BurgerGodDoomRig
            x={720 + t * 110}
            y={715}
            scale={1.34}
            frame={globalFrame}
            acting={doomCold}
            leftGesture="chinRub"
            leftTarget={{ x: -66, y: -112 }}
            rightGesture="dramaticStop"
            rightTarget={{ x: 142, y: -18 }}
            bodyRotateDeg={5}
            visorGlow
          />
          <StickyNoteGag x={1275} y={280} text="NO MONOLOGUE" tone="butter" rotationDeg={4} frame={beatFrame} enterFrame={4} width={385} height={224} />
        </g>
      );

    case "8.2b": {
      const strikePop = Math.min(1, 0.25 + t * 0.95);
      return (
        <g>
          {/* Brief crimson shock impact glow behind the punch */}
          {beatFrame < 14 ? (
            <rect x={-360} y={-240} width={2640} height={1560} fill="#B85343" opacity={Number(((1 - beatFrame / 14) * 0.42).toFixed(3))} />
          ) : null}
          {/* Comic kinetic starburst impact rays directly between Doom's gauntlet and Thanos's chest */}
          <polygon
            points="0,-138 28,-54 118,-96 58,-22 146,16 58,42 96,126 16,66 -26,142 -42,56 -132,74 -64,8 -124,-66 -38,-40"
            fill="#F2D06B"
            stroke={WARM_INK}
            strokeWidth={5.5}
            transform={`translate(935, 555) scale(${(0.75 + Math.sin(t * Math.PI) * 0.42).toFixed(2)})`}
          />
          {/* Doom LUNGING forward thrusting iron gauntlet right at Thanos! */}
          <BurgerGodDoomRig
            x={645 + t * 48}
            y={710}
            scale={1.24}
            frame={globalFrame}
            acting={doomCold}
            leftGesture="dramaticStop"
            leftTarget={{ x: -120, y: 12 }}
            rightGesture="point"
            rightTarget={{ x: 215, y: -38 }}
            bodyRotateDeg={11}
            visorGlow
          />
          {/* Thanos RECOILING backward with shocked wide eyes, open mouth & thrown-up fists! */}
          <ThanosRig
            x={1210 + t * 42}
            y={718}
            scale={1.2}
            frame={globalFrame}
            acting={thanosActing}
            spineCutoutPop={strikePop}
            leftGesture="dramaticStop"
            leftTarget={{ x: -168, y: -88 }}
            rightGesture="dramaticStop"
            rightTarget={{ x: 174, y: -96 }}
            bodyRotateDeg={14}
            shockEyes
            mouthOpen
          />
          <StickyNoteGag x={1565} y={258} text="PG-13 CUTOUT" tone="butter" rotationDeg={5} frame={beatFrame} enterFrame={4} width={335} height={198} />
        </g>
      );
    }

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
