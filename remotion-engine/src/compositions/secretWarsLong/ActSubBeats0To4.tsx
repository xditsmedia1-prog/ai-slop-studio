import React, { useId } from "react";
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
  MiniWhiteboardGag,
  RedPenCrossoutGag,
  StickyNoteGag,
} from "../../explainer25d/puppets/RoverGagPrimitives";
import {
  type ShotFramingPreset,
  type SubBeatSpec,
  makeAliveCues,
} from "../../explainer25d/puppets/SceneTransitionKit";
import {
  BeyonderStandeeRig,
  BurgerGodDoomRig,
  BurgerHostRig,
  BurgerMilesRig,
  BurgerOwenRig,
  FamilySilhouetteCluster,
  FoilBurgerProp,
  IlluminatiTableTrio,
  MakerRig,
  ReedRichardsRig,
  SheriffStrangeRig,
  ThanosRig,
} from "../../explainer25d/puppets/SecretWarsLongCastRigs";
import {
  CollidingEarthsIncursionProp,
  EightHourClockProp,
  LifeRaftPodProp,
  MarvelUniverseOrbClusterProp,
  MoleculeBombProp,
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
 * ActSubBeats0To4.tsx — Narration-Synced Sub-Beat Library (Blocks 0.1..4.4)
 * Rover Explains v2.4.0 Master Pass:
 * - 96 sub-beats across 20 blocks (Act 0 flagship 16-beat hook!)
 * - Every beat gets explicit alternating `ShotFramingPreset` + 3 alive cues
 * - ZERO mirrored `handsOnHips + point` clones, mobile-legible chunky text
 * - 100% pure-code SVG, `useId()`-scoped, zero <Img>, zero Math.random(),
 *   zero CSS @keyframes, zero backdropFilter, zero Track 1 Noir imports.
 * ============================================================================ */

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

/** Exact SRT-aligned sub-beat timeline specifications for Acts 0–4 (`0.1`..`4.4`). */
export const ACTS_0_TO_4_SUB_BEATS: Readonly<Record<string, readonly SubBeatSpec[]>> = {
  // ACT 0 — Flagship 16-beat cold-open hook (`f0..f1734`, 57.8s)
  "0.1": [
    { id: "0.1a", startFrac: 0.0, endFrac: 0.32, transition: "hard_cut" },
    { id: "0.1b", startFrac: 0.32, endFrac: 0.54, transition: "hard_cut" }, // shock cut: Doom killed everyone
    { id: "0.1c", startFrac: 0.54, endFrac: 0.8, transition: "whip_left", transitionFrames: 11 },
    { id: "0.1d", startFrac: 0.8, endFrac: 1.0, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "62% 46%" },
  ],
  "0.2": [
    { id: "0.2a", startFrac: 0.0, endFrac: 0.21, transition: "hard_cut" }, // <= 3.1s deadpan Host punch-in
    { id: "0.2b", startFrac: 0.21, endFrac: 0.36, transition: "paper_wipe_left", transitionFrames: 12 },
    { id: "0.2c", startFrac: 0.36, endFrac: 0.68, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "50% 45%" },
    { id: "0.2d", startFrac: 0.68, endFrac: 1.0, transition: "paper_wipe_right", transitionFrames: 12 },
  ],
  "0.3": [
    { id: "0.3a", startFrac: 0.0, endFrac: 0.24, transition: "whip_left", transitionFrames: 11 },
    { id: "0.3b", startFrac: 0.24, endFrac: 0.56, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "50% 42%" },
    { id: "0.3c", startFrac: 0.56, endFrac: 0.78, transition: "whip_up", transitionFrames: 10 },
    { id: "0.3d", startFrac: 0.78, endFrac: 1.0, transition: "hard_cut" }, // Doom smoke reveal
  ],
  "0.4": [
    { id: "0.4a", startFrac: 0.0, endFrac: 0.25, transition: "paper_wipe_left", transitionFrames: 12 },
    { id: "0.4b", startFrac: 0.25, endFrac: 0.5, transition: "zoom_dive", transitionFrames: 11, zoomOrigin: "45% 44%" },
    { id: "0.4c", startFrac: 0.5, endFrac: 0.77, transition: "whip_left", transitionFrames: 11 },
    { id: "0.4d", startFrac: 0.77, endFrac: 1.0, transition: "zoom_dive", transitionFrames: 11, zoomOrigin: "52% 48%" },
  ],

  // ACT 1 — Beyonders & 25-Year Bomb (`f1734..f4040`)
  "1.1": [
    { id: "1.1a", startFrac: 0.0, endFrac: 0.2, transition: "paper_wipe_right", transitionFrames: 12 },
    { id: "1.1b", startFrac: 0.2, endFrac: 0.4, transition: "zoom_dive", transitionFrames: 11, zoomOrigin: "50% 48%" },
    { id: "1.1c", startFrac: 0.4, endFrac: 0.6, transition: "whip_left", transitionFrames: 11 },
    { id: "1.1d", startFrac: 0.6, endFrac: 0.8, transition: "paper_wipe_left", transitionFrames: 12 },
    { id: "1.1e", startFrac: 0.8, endFrac: 1.0, transition: "whip_right", transitionFrames: 11 },
  ],
  "1.2": [
    { id: "1.2a", startFrac: 0.0, endFrac: 0.2, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "44% 50%" },
    { id: "1.2b", startFrac: 0.2, endFrac: 0.4, transition: "paper_wipe_left", transitionFrames: 12 },
    { id: "1.2c", startFrac: 0.4, endFrac: 0.6, transition: "whip_right", transitionFrames: 11 },
    { id: "1.2d", startFrac: 0.6, endFrac: 0.8, transition: "hard_cut" },
    { id: "1.2e", startFrac: 0.8, endFrac: 1.0, transition: "paper_wipe_right", transitionFrames: 12 },
  ],
  "1.3": [
    { id: "1.3a", startFrac: 0.0, endFrac: 0.2, transition: "whip_up", transitionFrames: 11 },
    { id: "1.3b", startFrac: 0.2, endFrac: 0.4, transition: "paper_wipe_left", transitionFrames: 11 },
    { id: "1.3c", startFrac: 0.4, endFrac: 0.62, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "50% 48%" },
    { id: "1.3d", startFrac: 0.62, endFrac: 0.82, transition: "hard_cut" }, // BOOM
    { id: "1.3e", startFrac: 0.82, endFrac: 1.0, transition: "paper_wipe_right", transitionFrames: 12 },
  ],
  "1.4": [
    { id: "1.4a", startFrac: 0.0, endFrac: 0.22, transition: "whip_left", transitionFrames: 11 },
    { id: "1.4b", startFrac: 0.22, endFrac: 0.44, transition: "paper_wipe_left", transitionFrames: 11 },
    { id: "1.4c", startFrac: 0.44, endFrac: 0.64, transition: "hard_cut" }, // <= 3.5s Host tease
    { id: "1.4d", startFrac: 0.64, endFrac: 0.82, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "50% 44%" },
    { id: "1.4e", startFrac: 0.82, endFrac: 1.0, transition: "hard_cut" },
  ],

  // ACT 2 — Doom as Rabum Alal (`f4040..f6699`)
  "2.1": [
    { id: "2.1a", startFrac: 0.0, endFrac: 0.2, transition: "paper_wipe_left", transitionFrames: 12 },
    { id: "2.1b", startFrac: 0.2, endFrac: 0.4, transition: "whip_right", transitionFrames: 11 },
    { id: "2.1c", startFrac: 0.4, endFrac: 0.6, transition: "zoom_dive", transitionFrames: 11, zoomOrigin: "50% 48%" },
    { id: "2.1d", startFrac: 0.6, endFrac: 0.8, transition: "paper_wipe_right", transitionFrames: 12 },
    { id: "2.1e", startFrac: 0.8, endFrac: 1.0, transition: "whip_left", transitionFrames: 11 },
  ],
  "2.2": [
    { id: "2.2a", startFrac: 0.0, endFrac: 0.2, transition: "hard_cut" },
    { id: "2.2b", startFrac: 0.2, endFrac: 0.4, transition: "paper_wipe_left", transitionFrames: 12 },
    { id: "2.2c", startFrac: 0.4, endFrac: 0.6, transition: "whip_up", transitionFrames: 11 },
    { id: "2.2d", startFrac: 0.6, endFrac: 0.8, transition: "zoom_dive", transitionFrames: 11, zoomOrigin: "50% 45%" },
    { id: "2.2e", startFrac: 0.8, endFrac: 1.0, transition: "paper_wipe_right", transitionFrames: 12 },
  ],
  "2.3": [
    { id: "2.3a", startFrac: 0.0, endFrac: 0.2, transition: "whip_right", transitionFrames: 11 },
    { id: "2.3b", startFrac: 0.2, endFrac: 0.4, transition: "paper_wipe_left", transitionFrames: 12 },
    { id: "2.3c", startFrac: 0.4, endFrac: 0.6, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "50% 48%" },
    { id: "2.3d", startFrac: 0.6, endFrac: 0.8, transition: "whip_left", transitionFrames: 11 },
    { id: "2.3e", startFrac: 0.8, endFrac: 1.0, transition: "hard_cut" },
  ],
  "2.4": [
    { id: "2.4a", startFrac: 0.0, endFrac: 0.2, transition: "paper_wipe_right", transitionFrames: 12 },
    { id: "2.4b", startFrac: 0.2, endFrac: 0.4, transition: "whip_left", transitionFrames: 11 },
    { id: "2.4c", startFrac: 0.4, endFrac: 0.6, transition: "zoom_dive", transitionFrames: 11, zoomOrigin: "50% 44%" },
    { id: "2.4d", startFrac: 0.6, endFrac: 0.8, transition: "paper_wipe_left", transitionFrames: 12 },
    { id: "2.4e", startFrac: 0.8, endFrac: 1.0, transition: "hard_cut" },
  ],

  // ACT 3 — Killing the Beyonders (`f6699..f8968`)
  "3.1": [
    { id: "3.1a", startFrac: 0.0, endFrac: 0.22, transition: "whip_right", transitionFrames: 11 },
    { id: "3.1b", startFrac: 0.22, endFrac: 0.44, transition: "paper_wipe_left", transitionFrames: 12 },
    { id: "3.1c", startFrac: 0.44, endFrac: 0.64, transition: "hard_cut" },
    { id: "3.1d", startFrac: 0.64, endFrac: 0.82, transition: "zoom_dive", transitionFrames: 11, zoomOrigin: "50% 46%" },
    { id: "3.1e", startFrac: 0.82, endFrac: 1.0, transition: "paper_wipe_right", transitionFrames: 12 },
  ],
  "3.2": [
    { id: "3.2a", startFrac: 0.0, endFrac: 0.2, transition: "whip_left", transitionFrames: 11 },
    { id: "3.2b", startFrac: 0.2, endFrac: 0.42, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "50% 44%" },
    { id: "3.2c", startFrac: 0.42, endFrac: 0.62, transition: "paper_wipe_left", transitionFrames: 11 },
    { id: "3.2d", startFrac: 0.62, endFrac: 0.82, transition: "whip_up", transitionFrames: 11 },
    { id: "3.2e", startFrac: 0.82, endFrac: 1.0, transition: "hard_cut" },
  ],
  "3.3": [
    { id: "3.3a", startFrac: 0.0, endFrac: 0.18, transition: "hard_cut" }, // PULL TRIGGER
    { id: "3.3b", startFrac: 0.18, endFrac: 0.42, transition: "hard_cut" }, // cosmic flash explosion
    { id: "3.3c", startFrac: 0.42, endFrac: 0.62, transition: "paper_wipe_left", transitionFrames: 11 },
    { id: "3.3d", startFrac: 0.62, endFrac: 0.8, transition: "zoom_dive", transitionFrames: 11, zoomOrigin: "50% 42%" }, // Strange deadpan blink
    { id: "3.3e", startFrac: 0.8, endFrac: 1.0, transition: "whip_right", transitionFrames: 11 },
  ],
  "3.4": [
    { id: "3.4a", startFrac: 0.0, endFrac: 0.22, transition: "paper_wipe_left", transitionFrames: 12 },
    { id: "3.4b", startFrac: 0.22, endFrac: 0.44, transition: "whip_left", transitionFrames: 11 },
    { id: "3.4c", startFrac: 0.44, endFrac: 0.64, transition: "zoom_dive", transitionFrames: 11, zoomOrigin: "55% 48%" },
    { id: "3.4d", startFrac: 0.64, endFrac: 0.82, transition: "paper_wipe_right", transitionFrames: 12 },
    { id: "3.4e", startFrac: 0.82, endFrac: 1.0, transition: "hard_cut" },
  ],

  // ACT 4 — Final Incursion & Life Rafts (`f8968..f11582`)
  "4.1": [
    { id: "4.1a", startFrac: 0.0, endFrac: 0.2, transition: "hard_cut" },
    { id: "4.1b", startFrac: 0.2, endFrac: 0.4, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "50% 42%" },
    { id: "4.1c", startFrac: 0.4, endFrac: 0.6, transition: "whip_left", transitionFrames: 11 },
    { id: "4.1d", startFrac: 0.6, endFrac: 0.8, transition: "paper_wipe_left", transitionFrames: 12 },
    { id: "4.1e", startFrac: 0.8, endFrac: 1.0, transition: "whip_right", transitionFrames: 11 },
  ],
  "4.2": [
    { id: "4.2a", startFrac: 0.0, endFrac: 0.2, transition: "paper_wipe_right", transitionFrames: 12 },
    { id: "4.2b", startFrac: 0.2, endFrac: 0.4, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "44% 56%" },
    { id: "4.2c", startFrac: 0.4, endFrac: 0.6, transition: "whip_left", transitionFrames: 11 },
    { id: "4.2d", startFrac: 0.6, endFrac: 0.8, transition: "paper_wipe_left", transitionFrames: 11 },
    { id: "4.2e", startFrac: 0.8, endFrac: 1.0, transition: "hard_cut" },
  ],
  "4.3": [
    { id: "4.3a", startFrac: 0.0, endFrac: 0.2, transition: "paper_wipe_left", transitionFrames: 12 },
    { id: "4.3b", startFrac: 0.2, endFrac: 0.4, transition: "hard_cut" }, // hull cracks open!
    { id: "4.3c", startFrac: 0.4, endFrac: 0.62, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "62% 48%" },
    { id: "4.3d", startFrac: 0.62, endFrac: 0.82, transition: "hard_cut" }, // glass tears away
    { id: "4.3e", startFrac: 0.82, endFrac: 1.0, transition: "paper_wipe_right", transitionFrames: 14 }, // white oblivion
  ],
  "4.4": [
    { id: "4.4a", startFrac: 0.0, endFrac: 0.2, transition: "whip_right", transitionFrames: 11 },
    { id: "4.4b", startFrac: 0.2, endFrac: 0.4, transition: "paper_wipe_left", transitionFrames: 12 },
    { id: "4.4c", startFrac: 0.4, endFrac: 0.62, transition: "whip_left", transitionFrames: 11 },
    { id: "4.4d", startFrac: 0.62, endFrac: 0.82, transition: "zoom_dive", transitionFrames: 12, zoomOrigin: "66% 58%" },
    { id: "4.4e", startFrac: 0.82, endFrac: 1.0, transition: "hard_cut" },
  ],
};

/**
 * Guaranteed non-repeating shot-framing alternation across all 96 sub-beats of Acts 0–4.
 */
export function getShotFraming0To4(subBeatId: string, beatIndex: number): {
  preset: ShotFramingPreset;
  focusX?: number;
  focusY?: number;
  truckDir?: 1 | -1;
  tiltSign?: 1 | -1;
} {
  switch (subBeatId) {
    case "0.1a": return { preset: "establishingWide", truckDir: 1 };
    case "0.1b": return { preset: "dreadDutchCreep", focusX: 0, focusY: -22, tiltSign: -1 };
    case "0.1c": return { preset: "establishingWide", truckDir: -1 };
    case "0.1d": return { preset: "macroPropSwoop", focusX: 28, focusY: -10, truckDir: 1 };
    case "0.2a": return { preset: "tightCloseUp", focusX: 0, focusY: -54 };
    case "0.2b": return { preset: "establishingWide", truckDir: -1 };
    case "0.2c": return { preset: "epicPullbackReveal", focusX: 0, focusY: -12 };
    case "0.2d": return { preset: "dreadDutchCreep", focusX: 0, focusY: -18, tiltSign: 1 };
    case "0.3a": return { preset: "macroPropSwoop", focusX: 0, focusY: -18, truckDir: -1 };
    case "0.3b": return { preset: "establishingWide", truckDir: 1 };
    case "0.3c": return { preset: "macroPropSwoop", focusX: 0, focusY: -22, truckDir: 1 };
    case "0.3d": return { preset: "tightCloseUp", focusX: 0, focusY: -44 };
    case "0.4a": return { preset: "dreadDutchCreep", focusX: 40, focusY: -14, tiltSign: -1 };
    case "0.4b": return { preset: "tightCloseUp", focusX: 0, focusY: -48 };
    case "0.4c": return { preset: "establishingWide", truckDir: -1 };
    case "0.4d": return { preset: "macroPropSwoop", focusX: 0, focusY: -16, truckDir: 1 };
    case "1.3c":
    case "4.4d":
      return { preset: "macroPropSwoop", focusX: 40, focusY: -12, truckDir: 1 };
    case "1.4c":
    case "3.3d":
      return { preset: "tightCloseUp", focusX: 0, focusY: -48 };
    case "1.4d":
    case "2.3c":
    case "3.4e":
    case "4.3d":
      return { preset: "dreadDutchCreep", focusX: 0, focusY: -24, tiltSign: -1 };
    case "3.2b":
      return { preset: "epicPullbackReveal", focusX: 0, focusY: -18 };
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

/** Tiny brawling paper-cut heroes silhouettes for `0.1a` fake tournament planetoid. */
const MiniBrawlPlanetoid: React.FC<{ x: number; y: number; frame: number }> = ({ x, y, frame }) => {
  const wobble = Math.sin(frame * 0.22) * 8;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} rimColor="#F3EDE0" shadowDx={4} shadowDy={8} shadowBlur={5}>
        <ellipse cx={0} cy={145} rx={360} ry={130} fill="#B88D5C" stroke={WARM_INK} strokeWidth={5} />
        <path d="M -280 80 L -210 25 L -145 72 L -60 15 L 40 68 L 155 18 L 265 78" fill="none" stroke="#8C653D" strokeWidth={5} strokeLinejoin="round" />
        {/* Two tiny brawling paper fighters bobbing toward each other */}
        <g transform={`translate(${(-95 + wobble).toFixed(1)}, 22) rotate(12)`}>
          <ShadowEdgeRect x={-26} y={-28} width={52} height={74} rx={12} fill="#B85343" baseWidth={3.6} />
          <circle cx={0} cy={-50} r={22} fill="#E6B892" stroke={WARM_INK} strokeWidth={3.6} />
          <path d="M 22 -14 L 74 -34" stroke={WARM_INK} strokeWidth={12} strokeLinecap="round" />
          <path d="M 22 -14 L 74 -34" stroke="#B85343" strokeWidth={6} strokeLinecap="round" />
        </g>
        <g transform={`translate(${(95 - wobble).toFixed(1)}, 24) rotate(-14)`}>
          <ShadowEdgeRect x={-26} y={-28} width={52} height={74} rx={12} fill="#3B628A" baseWidth={3.6} />
          <circle cx={0} cy={-50} r={22} fill="#3B628A" stroke={WARM_INK} strokeWidth={3.6} />
          <path d="M -22 -14 L -74 -34" stroke={WARM_INK} strokeWidth={12} strokeLinecap="round" />
          <path d="M -22 -14 L -74 -34" stroke="#3B628A" strokeWidth={6} strokeLinecap="round" />
        </g>
        {/* Starburst POW collision */}
        <polygon
          points="0,-58 14,-24 48,-36 22,-4 52,18 14,18 0,48 -14,18 -52,18 -22,-4 -48,-36 -14,-24"
          fill="#F2D06B"
          stroke={WARM_INK}
          strokeWidth={3.5}
          transform={`translate(0, -18) scale(${(0.85 + Math.abs(Math.sin(frame * 0.3)) * 0.25).toFixed(2)})`}
        />
      </PaperCutoutGroup>
    </g>
  );
};

/** Fallen defeated hero silhouettes looming below Doom in `0.1b`. */
const FallenHeroSilhouettes: React.FC<{ y: number }> = ({ y }) => (
  <g transform={`translate(960, ${y})`} opacity={0.78}>
    <path d="M -520 75 L -370 15 L -285 38 L -225 75 Z" fill="#2A1E24" stroke={WARM_INK} strokeWidth={4} strokeLinejoin="round" />
    <circle cx={-340} cy={14} r={22} fill="#3B252C" stroke={WARM_INK} strokeWidth={3.5} />
    <path d="M 190 78 L 285 26 L 445 14 L 540 78 Z" fill="#2A1E24" stroke={WARM_INK} strokeWidth={4} strokeLinejoin="round" />
    <circle cx={320} cy={18} r={24} fill="#3B252C" stroke={WARM_INK} strokeWidth={3.5} />
    {/* Fallen cracked shield disc */}
    <ellipse cx={-120} cy={52} rx={62} ry={22} fill="#7A3636" stroke={WARM_INK} strokeWidth={4} />
    <ellipse cx={-120} cy={52} rx={42} ry={14} fill="#E6DFCF" stroke={WARM_INK} strokeWidth={2.5} />
    <ellipse cx={-120} cy={52} rx={22} ry={7} fill="#385478" stroke={WARM_INK} strokeWidth={2} />
  </g>
);

/** Reusable bold vintage 1984 Mattel toy blister card SVG (used inside `CardboardStandee3D`). */
const ToyBlisterCardSvg: React.FC<{ frame: number; showPrice?: boolean }> = ({
  frame,
  showPrice = true,
}) => (
  <g transform={`translate(230, 248) rotate(${(Math.sin(frame * 0.04) * 1.4).toFixed(2)})`}>
    <PaperCutoutGroup enableRim enableShadow rimWidth={2} rimColor="#F3EDE0" shadowDx={5} shadowDy={9} shadowBlur={5.5}>
      <ShadowEdgePath
        d="M -178 -196 Q -178 -226 -148 -226 L 148 -226 Q 178 -226 178 -196 L 178 194 Q 178 220 152 220 L -152 220 Q -178 220 -178 194 Z"
        fill="#D69A42"
        baseWidth={5}
      />
      <path d="M -170 -96 L 170 -168 L 170 -128 L -170 -56 Z" fill="#A6463D" opacity={0.88} />
      <path d="M -170 -46 L 170 -118 L 170 -92 L -170 -20 Z" fill="#3E6178" opacity={0.85} />
      <path d="M -44 -198 L 44 -198 A 14 14 0 0 1 44 -170 L 14 -170 A 14 14 0 0 0 -14 -170 L -44 -170 A 14 14 0 0 1 -44 -198 Z" fill="#463E34" stroke={WARM_INK} strokeWidth={3.6} />
      <text x={-26} y={-126} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={34} fontWeight={900} fill="#FAF4E6" stroke={WARM_INK} strokeWidth={7} paintOrder="stroke fill">
        1984 TOYS
      </text>
      <rect x={-136} y={-90} width={272} height={268} rx={22} fill="#CBD5DB" fillOpacity={0.88} stroke={WARM_INK} strokeWidth={4.4} />
      <g transform="translate(0, 26)">
        <path d="M -32 -48 L -68 -10 L -56 14 L -30 -10 Z M 32 -48 L 68 -10 L 56 14 L 30 -10 Z" fill="#355B85" stroke={WARM_INK} strokeWidth={4} strokeLinejoin="round" />
        <rect x={-32} y={40} width={25} height={70} rx={8} fill="#355B85" stroke={WARM_INK} strokeWidth={4} />
        <rect x={7} y={40} width={25} height={70} rx={8} fill="#355B85" stroke={WARM_INK} strokeWidth={4} />
        <rect x={-34} y={92} width={29} height={24} rx={6} fill="#A6463D" stroke={WARM_INK} strokeWidth={4} />
        <rect x={5} y={92} width={29} height={24} rx={6} fill="#A6463D" stroke={WARM_INK} strokeWidth={4} />
        <rect x={-36} y={-40} width={72} height={86} rx={16} fill="#A6463D" stroke={WARM_INK} strokeWidth={4} />
        <polygon points="0,-22 18,-4 0,14 -18,-4" fill="#E5C675" stroke={WARM_INK} strokeWidth={3} />
        <circle cx={0} cy={-70} r={28} fill="#355B85" stroke={WARM_INK} strokeWidth={4} />
        <rect x={-16} y={-76} width={12} height={7} rx={3} fill="#FAF6EE" stroke={WARM_INK} strokeWidth={2} />
        <rect x={4} y={-76} width={12} height={7} rx={3} fill="#FAF6EE" stroke={WARM_INK} strokeWidth={2} />
      </g>
      <path d="M -112 -64 L -68 -64 L -112 24 Z" fill="#FAF6EC" opacity={0.48} />
      <text x={0} y={204} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={23} fontWeight={900} fill={WARM_INK}>
        AGES 4+ · MATTEL
      </text>
      {showPrice ? (
        <g transform="translate(152, -162) rotate(14)">
          <circle cx={0} cy={0} r={52} fill="#C83E37" stroke={WARM_INK} strokeWidth={4.5} />
          <text x={0} y={4} textAnchor="middle" dominantBaseline="middle" fontFamily="'Archivo Black', sans-serif" fontSize={30} fontWeight={900} fill="#FFFDF8">
            $4.99
          </text>
        </g>
      ) : null}
    </PaperCutoutGroup>
  </g>
);

/** Reusable grid of cloned Owen Reeces wired to one C4 switch (`1.3a`). */
const ClonedOwenGrid: React.FC<{ frame: number; glow?: boolean }> = ({ frame, glow = false }) => (
  <g>
    {[0, 1, 2, 3].map((col) =>
      [0, 1].map((row) => {
        const cx = 460 + col * 330;
        const cy = 335 + row * 290;
        const pulse = glow ? 1 + Math.sin(frame * 0.25 + col + row) * 0.05 : 1;
        return (
          <g key={`ow-g-${col}-${row}`} transform={`translate(${cx}, ${cy}) scale(${pulse.toFixed(3)})`}>
            <ShadowEdgeRect x={-110} y={-95} width={220} height={190} rx={18} fill={glow ? "#5E3A36" : "#3E4A4B"} baseWidth={4} />
            <circle cx={0} cy={-26} r={34} fill="#E6B490" stroke={WARM_INK} strokeWidth={3.6} />
            <path d="M -30 -40 L -18 -72 L -4 -52 L 10 -76 L 22 -52 L 34 -68 L 28 -36 Z" fill="#6D4B34" stroke={WARM_INK} strokeWidth={2.8} strokeLinejoin="round" />
            <circle cx={-11} cy={-28} r={4} fill={WARM_INK} />
            <circle cx={11} cy={-28} r={4} fill={WARM_INK} />
            <path d="M -32 54 L -24 8 L 24 8 L 32 54 Z" fill="#4E7A5F" stroke={WARM_INK} strokeWidth={3.4} />
            <text x={0} y={76} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={22} fontWeight={900} fill={glow ? "#FDE047" : "#F5EFE0"}>
              {`E-${col * 2 + row + 1}6`}
            </text>
          </g>
        );
      })
    )}
    <path d="M 460 430 L 1450 430 M 460 720 L 1450 720" stroke="#C83E37" strokeWidth={5} strokeDasharray="16 10" opacity={0.8} />
  </g>
);

export const SubBeatHero0To4: React.FC<{
  subBeatId: string;
  beatFrame: number;
  beatDuration: number;
  globalFrame: number;
  uidSeed?: string;
}> = ({ subBeatId, beatFrame, beatDuration, globalFrame, uidSeed = "sb0" }) => {
  const uid = sanitizeId(useId()) + uidSeed;
  const flashId = `c3-fl-${uid}`;
  const t = clamp(beatFrame / Math.max(1, beatDuration), 0, 1);
  const pop = popOvershoot(beatFrame, 0, 12);

  // Expressive multi-cue micro-acting (3 cues per sub-beat, ZERO repeated mannequin poses!)
  const hostLive = resolveActingState(
    beatFrame,
    makeAliveCues(
      ["confident", "smug", "confident"],
      ["chinRub", "airQuotes", "thumbsUpClear"],
      beatDuration,
      { leans: [-2.8, 3.4, -2.0], gazeXs: [2.6, -2.8, 1.8] }
    ),
    101
  );
  const hostDeadpan = resolveActingState(
    beatFrame,
    makeAliveCues(["deadpan", "deadpan", "deadpan"], ["chinRub", "chinRub", "chinRub"], beatDuration, { deadpanFreeze: true }),
    103
  );
  const doomCommand = resolveActingState(
    beatFrame,
    makeAliveCues(
      ["stern", "smug", "stern"],
      ["dramaticStop", "chinRub", "point"],
      beatDuration,
      { leans: [3.2, -1.8, 4.2], gazeXs: [2.4, 0.5, 3.2] }
    ),
    107
  );
  const doomScheme = resolveActingState(
    beatFrame,
    makeAliveCues(
      ["smug", "suspicious", "confident"],
      ["chinRub", "fingerWag", "dramaticStop"],
      beatDuration,
      { leans: [-2.2, 3.6, -1.8], gazeXs: [-2.2, 3.4, 1.2] }
    ),
    109
  );
  const reedLive = resolveActingState(
    beatFrame,
    makeAliveCues(
      ["worried", "stern", "confident"],
      ["chinRub", "point", "dramaticStop"],
      beatDuration,
      { leans: [-3.0, 2.8, -1.6], gazeXs: [2.2, -2.6, 2.4] }
    ),
    113
  );
  const reedPanic = resolveActingState(
    beatFrame,
    makeAliveCues(
      ["worried", "shocked", "shocked"],
      ["dramaticStop", "openExplain", "openExplain"],
      beatDuration,
      { leans: [5.5, 7.2, 6.4], gazeXs: [3.8, 4.2, 4.2], sweatAt: 1 }
    ),
    127
  );
  const owenLive = resolveActingState(
    beatFrame,
    makeAliveCues(
      ["neutral", "worried", "shocked"],
      ["chinRub", "facepalm", "dramaticStop"],
      beatDuration,
      { leans: [-2.4, 3.2, -4.5], gazeXs: [-2.0, 2.8, 0.0], sweatAt: 1 }
    ),
    131
  );
  const strangeLive = resolveActingState(
    beatFrame,
    makeAliveCues(
      ["stern", "worried", "deadpan"],
      ["chinRub", "dramaticStop", "chinRub"],
      beatDuration,
      { leans: [-1.8, 2.6, 0], gazeXs: [2.4, -3.2, 3.0] }
    ),
    137
  );
  const makerLive = resolveActingState(
    beatFrame,
    makeAliveCues(
      ["smug", "suspicious", "smug"],
      ["fingerWag", "chinRub", "point"],
      beatDuration,
      { leans: [2.8, -2.6, 3.4], gazeXs: [-2.4, 3.2, -1.8] }
    ),
    139
  );
  const milesLive = resolveActingState(
    beatFrame,
    makeAliveCues(
      ["suspicious", "confident", "smug"],
      ["chinRub", "propGrip", "thumbsUpClear"],
      beatDuration,
      { leans: [4.2, 2.0, -1.8], gazeXs: [-3.2, 2.8, 1.4] }
    ),
    149
  );
  const thanosLive = resolveActingState(
    beatFrame,
    makeAliveCues(
      ["smug", "stern", "smug"],
      ["fingerWag", "point", "dramaticStop"],
      beatDuration,
      { leans: [2.2, -3.0, 2.6], gazeXs: [-2.2, 2.6, -1.8] }
    ),
    151
  );

  switch (subBeatId) {
    /* ========================== ACT 0 HOOK (16 beats) ========================== */
    case "0.1a":
      return (
        <g>
          <MiniBrawlPlanetoid x={680} y={555} frame={globalFrame} />
          <RedPenCrossoutGag
            x={1375}
            y={420}
            wrongClaim="TOURNAMENT"
            stampText="WRONG DECADE"
            width={560}
            height={232}
            frame={beatFrame}
            enterFrame={10}
            strikeStartFrame={34}
            stampStartFrame={48}
          />
        </g>
      );

    case "0.1b":
      return (
        <g>
          <rect x={-360} y={-240} width={2640} height={1560} fill="#4E1F24" opacity={0.46} />
          <FallenHeroSilhouettes y={765} />
          <BurgerGodDoomRig
            x={960}
            y={710}
            scale={1.34}
            frame={globalFrame}
            acting={doomCommand}
            leftGesture="dramaticStop"
            leftTarget={{ x: -118, y: 12 }}
            rightGesture="point"
            rightTarget={{ x: 136, y: -36 }}
            visorGlow
          />
          <StickyNoteGag x={1440} y={295} text="KILLED EVERYONE" tone="butter" rotationDeg={5} frame={beatFrame} enterFrame={6} width={355} height={210} subLabel="2015" />
        </g>
      );

    case "0.1c":
      return (
        <g>
          <polygon points="730,360 1190,360 1440,860 480,860" fill="#F2D06B" opacity={0.28} />
          <BeyonderStandeeRig x={960} y={540} scale={0.96} frame={globalFrame} seed={0.8} />
          {[-210, -70, 75, 220].map((dx, i) => (
            <g key={`ab-${i}`} transform={`translate(${960 + dx}, ${(790 - ((beatFrame * 2.2 + i * 55) % 240)).toFixed(1)}) rotate(${(i % 2 === 0 ? -18 : 22) + beatFrame * 0.6})`}>
              <circle cx={0} cy={-16} r={14} fill="#E6B490" stroke={WARM_INK} strokeWidth={3} />
              <rect x={-16} y={-2} width={32} height={38} rx={8} fill={i % 2 === 0 ? "#B85343" : "#3B628A"} stroke={WARM_INK} strokeWidth={3} />
            </g>
          ))}
          <text x={960} y={248} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={50} fontWeight={900} fill="#FAF4E6" stroke={WARM_INK} strokeWidth={10} paintOrder="stroke fill">
            1984: THE BEYONDER
          </text>
        </g>
      );

    case "0.1d":
      return (
        <g>
          <BurgerHostRig x={700} y={725} scale={1.1} frame={globalFrame} acting={hostLive} leftGesture="chinRub" leftTarget={{ x: -58, y: -116 }} rightGesture="point" rightTarget={{ x: 132, y: -22 }} />
          <g transform={`translate(1215, 515) scale(${(0.72 + pop * 0.28).toFixed(3)})`}>
            <g transform="translate(-230, -248)">
              <ToyBlisterCardSvg frame={globalFrame} showPrice />
            </g>
          </g>
        </g>
      );

    case "0.2a":
      return (
        <g>
          <BurgerHostRig x={960} y={720} scale={1.34} frame={globalFrame} acting={hostDeadpan} />
          <AwkwardSilenceBeat x={1185} y={405} frame={beatFrame} triggerFrame={2} scale={1.5} />
        </g>
      );

    case "0.2b":
      return (
        <g>
          <g transform={`translate(${(960 + t * 760).toFixed(1)}, 470) rotate(${(t * 28).toFixed(1)})`}>
            <g transform="translate(-230, -248)">
              <ToyBlisterCardSvg frame={globalFrame} showPrice />
            </g>
          </g>
          <StickyNoteGag x={660} y={455} text="FORGET 1984" tone="peach" rotationDeg={-6} frame={beatFrame} enterFrame={4} width={380} height={225} />
        </g>
      );

    case "0.2c":
      return (
        <g>
          <text x={960} y={248} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={74} fontWeight={900} fill="#FAF4E6" stroke={WARM_INK} strokeWidth={13} paintOrder="stroke fill">
            SECRET WARS (2015)
          </text>
          <RedPenCrossoutGag
            x={960}
            y={565}
            wrongClaim="TOURNAMENT ARC"
            stampText="MULTIVERSE FUNERAL"
            width={760}
            height={250}
            frame={beatFrame}
            enterFrame={6}
            strikeStartFrame={24}
            stampStartFrame={40}
          />
        </g>
      );

    case "0.2d":
      return (
        <g>
          <ExplainerSpotlightDimmer frame={beatFrame} enterFrame={0} maxOpacity={0.38} focusX={960} focusY={470} stageWidth={1920} stageHeight={1080} />
          <PaperCutoutGroup enableRim enableShadow rimWidth={2.2} rimColor="#F3EDE0" shadowDx={5} shadowDy={10} shadowBlur={6}>
            <g transform="translate(960, 460) scale(1.88)">
              <MarvelUniverseOrbClusterProp x={0} y={0} frame={globalFrame} revealProgress={Math.max(0.28, 1.0 - t * 0.42)} />
            </g>
          </PaperCutoutGroup>
          <rect x={-320} y={-220} width={2560} height={1520} fill="#F5EFE0" opacity={Math.min(0.45, t * 0.45)} />
          <text x={960} y={845} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={54} fontWeight={900} fill="#FAF4E6" stroke={WARM_INK} strokeWidth={10} paintOrder="stroke fill">
            EVERY UNIVERSE AT ONCE
          </text>
        </g>
      );

    case "0.3a":
      return (
        <g>
          <CutawayEvidenceCard
            x={960}
            y={470}
            badgeText="ISSUE #1"
            headline="MAY 2015"
            variant="dossier"
            width={620}
            frame={beatFrame}
            enterFrame={2}
            rows={[
              { label: "WRITER", value: "JONATHAN HICKMAN" },
              { label: "ARTIST", value: "ESAD RIBIC" },
              { label: "STATUS", value: "ALREADY LOST", highlight: true },
            ]}
          />
        </g>
      );

    case "0.3b":
      return (
        <g>
          <PaperCutoutGroup enableRim enableShadow rimWidth={2.4} rimColor="#F3EDE0" shadowDx={6} shadowDy={10} shadowBlur={6}>
            <CollidingEarthsIncursionProp x={960} y={475} scale={1.78} progress={0.35 + t * 0.5} frame={globalFrame} />
          </PaperCutoutGroup>
          <text x={495} y={248} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={56} fontWeight={900} fill="#FAF4E6" stroke={WARM_INK} strokeWidth={10} paintOrder="stroke fill">616</text>
          <text x={1425} y={248} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={56} fontWeight={900} fill="#E5C675" stroke={WARM_INK} strokeWidth={10} paintOrder="stroke fill">1610</text>
        </g>
      );

    case "0.3c":
      return (
        <g>
          <PaperCutoutGroup enableRim enableShadow rimWidth={2.2} rimColor="#F3EDE0" shadowDx={5} shadowDy={9} shadowBlur={5}>
            <EightHourClockProp x={690} y={475} radius={168} frame={globalFrame} />
          </PaperCutoutGroup>
          <ShadowEdgeRect x={975} y={365} width={520} height={220} rx={26} fill="#252B3B" baseWidth={6} />
          <text x={1235} y={430} textAnchor="middle" fontFamily="'Archivo', sans-serif" fontSize={28} fontWeight={900} fill="#E5C675">
            MULTIVERSE CLOCK
          </text>
          <text x={1235} y={512} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={78} fontWeight={900} fill="#DF786C">
            00:00:00
          </text>
        </g>
      );

    case "0.3d":
      return (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <ellipse key={`smk-${i}`} cx={640 + i * 210 + Math.sin(beatFrame * 0.08 + i) * 30} cy={790 - i * 25} rx={220} ry={95} fill="#DFD7C8" opacity={0.42} />
          ))}
          <BurgerGodDoomRig x={960} y={715} scale={1.32} frame={globalFrame} acting={doomCommand} leftGesture="chinRub" leftTarget={{ x: -64, y: -112 }} visorGlow />
        </g>
      );

    case "0.4a":
      return (
        <g>
          <RedPenCrossoutGag
            x={960}
            y={475}
            wrongClaim="GLADIATOR PIT"
            stampText="STOLE GODHOOD"
            width={740}
            height={244}
            frame={beatFrame}
            enterFrame={4}
            strikeStartFrame={20}
            stampStartFrame={34}
          />
        </g>
      );

    case "0.4b":
      return (
        <g>
          <ExplainerSpotlightDimmer frame={beatFrame} enterFrame={0} maxOpacity={0.34} focusX={960} focusY={500} stageWidth={1920} stageHeight={1080} />
          <BurgerGodDoomRig x={960} y={735} scale={1.42} frame={globalFrame} acting={doomScheme} leftGesture="dramaticStop" leftTarget={{ x: -120, y: 8 }} rightGesture="chinRub" visorGlow />
          <DeadpanReactionCallout x={1405} y={295} text="SOMEBODY HAD TO" stageMode="16x9" width={400} height={144} frame={beatFrame} enterFrame={8} />
        </g>
      );

    case "0.4c":
      return (
        <g>
          <AnimatedTimelineStrip
            x={960}
            y={475}
            heading="THE WHOLE 9-ISSUE SAGA"
            nodes={[
              { tag: "ACT 1", title: "25-YR BOMB", color: "#6E5A88" },
              { tag: "ACT 5", title: "GOD DOOM", color: "#4E7A5F" },
              { tag: "ACT 7", title: "BURGER", color: "#C99A4E" },
            ]}
            itemFrames={[4, 28, 52]}
            frame={beatFrame}
            enterFrame={0}
            width={1180}
            height={285}
          />
        </g>
      );

    case "0.4d":
      return (
        <g>
          <FoilBurgerProp x={960} y={485} scale={1.85} frame={globalFrame} squished glowIntensity={0.95} />
          <StickyNoteGag x={1440} y={320} text="ENDED A GOD" tone="butter" rotationDeg={6} frame={beatFrame} enterFrame={6} width={350} height={212} />
        </g>
      );

    /* ========================== ACT 1 (1.1..1.4) ========================== */
    case "1.1a":
      return (
        <g>
          <BurgerHostRig x={620} y={715} scale={1.2} frame={globalFrame} acting={hostLive} leftGesture="chinRub" leftTarget={{ x: -58, y: -116 }} />
          <StickyNoteGag x={1295} y={425} text="SCARIEST NERDS" tone="lavender" rotationDeg={-4} frame={beatFrame} enterFrame={8} width={380} height={228} subLabel="REWIND" />
        </g>
      );
    case "1.1b":
      return (
        <g>
          <BeyonderStandeeRig x={480} y={565} scale={0.96} frame={globalFrame} seed={0} />
          <BeyonderStandeeRig x={960} y={515} scale={1.12} frame={globalFrame} seed={1.6} />
          <BeyonderStandeeRig x={1440} y={565} scale={0.96} frame={globalFrame} seed={3.1} />
          <text x={960} y={195} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={54} fontWeight={900} fill="#FAF4E6" stroke={WARM_INK} strokeWidth={10} paintOrder="stroke fill">
            BEYONDERS · PLURAL
          </text>
        </g>
      );
    case "1.1c":
      return (
        <g>
          <rect x={-260} y={-180} width={2440} height={1440} fill="#EAE3D2" opacity={0.44} />
          <BeyonderStandeeRig x={960} y={540} scale={1.24} frame={globalFrame} seed={2.4} />
          <StickyNoteGag x={1450} y={330} text="OUTSIDE REALITY" tone="sky" rotationDeg={5} frame={beatFrame} enterFrame={8} width={365} height={220} />
        </g>
      );
    case "1.1d":
      return (
        <g>
          <RedPenCrossoutGag x={960} y={475} wrongClaim="LAWS OF PHYSICS" stampText="OPTIONAL" width={680} height={240} frame={beatFrame} enterFrame={4} strikeStartFrame={20} stampStartFrame={34} />
        </g>
      );
    case "1.1e":
      return (
        <g>
          <BeyonderStandeeRig x={560} y={555} scale={1.06} frame={globalFrame} seed={0.5} />
          <MarvelUniverseOrbClusterProp x={1285} y={470} frame={globalFrame} revealProgress={1.0} />
          <StickyNoteGag x={1290} y={240} text="SCIENCE PROJECT" tone="lavender" rotationDeg={4} frame={beatFrame} enterFrame={10} width={365} height={212} />
        </g>
      );

    case "1.2a":
      return (
        <g>
          <BurgerOwenRig x={960} y={715} scale={1.28} frame={globalFrame} acting={owenLive} />
          <DeadpanReactionCallout x={1380} y={320} text="LAB EQUIPMENT" stageMode="16x9" width={390} height={140} frame={beatFrame} enterFrame={8} />
        </g>
      );
    case "1.2b":
      return (
        <g>
          <BurgerOwenRig x={580} y={720} scale={1.16} frame={globalFrame} acting={owenLive} />
          <MoleculeBombProp x={1295} y={470} scale={1.28} frame={globalFrame} shatter={0.2} />
          <text x={1295} y={720} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={42} fontWeight={900} fill="#FAF4E6" stroke={WARM_INK} strokeWidth={8} paintOrder="stroke fill">
            MOLECULE MAN
          </text>
        </g>
      );
    case "1.2c":
      return (
        <g>
          <BurgerOwenRig x={520} y={720} scale={1.12} frame={globalFrame} acting={owenLive} />
          <CutawayEvidenceCard
            x={1295}
            y={470}
            badgeText="NEW AVENGERS #33"
            headline="MULTIVERSAL BOMB"
            variant="dossier"
            width={620}
            frame={beatFrame}
            enterFrame={4}
            rows={[
              { label: "SUBJECT", value: "OWEN REECE" },
              { label: "ORIGIN", value: "ENGINEERED", highlight: true },
              { label: "SWITCH", value: "ALL LINKED" },
            ]}
          />
        </g>
      );
    case "1.2d":
      return (
        <g>
          <RedPenCrossoutGag x={960} y={470} wrongClaim="LAB ACCIDENT" stampText="ON PURPOSE" width={700} height={240} frame={beatFrame} enterFrame={4} strikeStartFrame={20} stampStartFrame={34} />
        </g>
      );
    case "1.2e":
      return (
        <g>
          <ClonedOwenGrid frame={globalFrame} />
        </g>
      );

    case "1.3a":
      return (
        <g>
          <ClonedOwenGrid frame={globalFrame} glow />
          <StickyNoteGag x={960} y={195} text="SAME SWITCH" tone="butter" rotationDeg={-3} frame={beatFrame} enterFrame={6} width={360} height={188} />
        </g>
      );
    case "1.3b":
      return (
        <g>
          {Array.from({ length: 8 }).map((_, i) => {
            const thresh = i / 8;
            const rot = t > thresh ? Math.min(68, ((t - thresh) / 0.14) * 68) : 0;
            return (
              <g key={`dom-${i}`} transform={`translate(${405 + i * 160}, 765) rotate(${rot.toFixed(1)})`}>
                <ShadowEdgeRect x={-34} y={-240} width={68} height={240} rx={10} fill={i === 7 ? "#B85343" : "#EFE8D6"} baseWidth={4} />
                <text x={0} y={-118} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={30} fontWeight={900} fill={i === 7 ? "#FFFDF8" : WARM_INK}>
                  C4
                </text>
              </g>
            );
          })}
        </g>
      );
    case "1.3c":
      return (
        <g>
          <PaperCutoutGroup enableRim enableShadow rimWidth={2.2} rimColor="#F3EDE0" shadowDx={5} shadowDy={9} shadowBlur={5}>
            <MoleculeBombProp x={960} y={565} scale={1.38} frame={globalFrame} shatter={t * 0.45} />
          </PaperCutoutGroup>
          <AnimatedTimelineStrip x={960} y={285} heading="25-YEAR COUNTDOWN" nodes={[{ tag: "YR 0", title: "WIRED", color: "#3B6275" }, { tag: "YR 25", title: "BOOM", color: "#B85343" }]} itemFrames={[4, 34]} frame={beatFrame} enterFrame={0} width={680} height={195} />
        </g>
      );
    case "1.3d":
      return (
        <g>
          <circle cx={960} cy={500} r={90 + t * 620} fill="none" stroke="#E5C675" strokeWidth={24} opacity={Math.max(0.2, 1 - t * 0.6)} />
          <text x={960} y={505} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={128} fontWeight={900} fill="#B85343" stroke={WARM_INK} strokeWidth={18} paintOrder="stroke fill">
            BOOM
          </text>
        </g>
      );
    case "1.3e":
      return (
        <g>
          <BeyonderStandeeRig x={620} y={540} scale={1.06} frame={globalFrame} seed={1.2} />
          <CutawayEvidenceCard
            x={1295}
            y={470}
            badgeText="BEYONDER LOG"
            headline="RAW DATA"
            variant="receipt"
            width={520}
            frame={beatFrame}
            enterFrame={4}
            rows={[
              { label: "MULTIVERSE", value: "0 LEFT", highlight: true },
              { label: "BEVERAGE", value: "COFFEE" },
            ]}
          />
        </g>
      );

    case "1.4a":
      return (
        <g>
          <EightHourClockProp x={960} y={465} radius={155} frame={globalFrame} />
          <text x={960} y={725} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={48} fontWeight={900} fill="#FAF4E6" stroke={WARM_INK} strokeWidth={9} paintOrder="stroke fill">
            NOBODY HEARD IT TICKING
          </text>
        </g>
      );
    case "1.4b":
      return (
        <g>
          <ReedRichardsRig x={960} y={715} scale={1.24} frame={globalFrame} acting={reedLive} leftGesture="chinRub" />
          <RedPenCrossoutGag x={1440} y={335} wrongClaim="REED NOTICED?" stampText="NOPE" width={460} height={210} frame={beatFrame} enterFrame={6} strikeStartFrame={20} stampStartFrame={34} />
        </g>
      );
    case "1.4c":
      return (
        <g>
          <BurgerHostRig x={960} y={720} scale={1.3} frame={globalFrame} acting={hostLive} leftGesture="dramaticStop" leftTarget={{ x: -112, y: 12 }} />
          <DeadpanReactionCallout x={1380} y={305} text="GUESS WHO DID" stageMode="16x9" width={390} height={140} frame={beatFrame} enterFrame={6} />
        </g>
      );
    case "1.4d":
      return (
        <g>
          <ShadowEdgePath d="M 1140 0 L 1920 0 L 1920 1080 L 1180 1080 Q 1080 540 1140 0 Z" fill="#2A3A36" baseWidth={5} />
          <BurgerGodDoomRig x={960} y={715} scale={1.3} frame={globalFrame} acting={doomScheme} leftGesture="chinRub" leftTarget={{ x: -62, y: -112 }} visorGlow />
        </g>
      );
    case "1.4e":
      return (
        <g>
          <BurgerGodDoomRig x={960} y={740} scale={1.48} frame={globalFrame} acting={doomCommand} rightGesture="dramaticStop" visorGlow />
          <StickyNoteGag x={1450} y={295} text="LATVERIA" tone="butter" rotationDeg={4} frame={beatFrame} enterFrame={6} width={340} height={204} subLabel="STEEL MASK" />
        </g>
      );

    /* ========================== ACT 2 (2.1..2.4) ========================== */
    case "2.1a":
      return (
        <g>
          <BurgerGodDoomRig x={660} y={715} scale={1.2} frame={globalFrame} acting={doomScheme} visorGlow />
          <EightHourClockProp x={1320} y={465} radius={132} frame={globalFrame} />
        </g>
      );
    case "2.1b":
      return (
        <g>
          <ReedRichardsRig x={1280} y={715} scale={1.14} frame={globalFrame} acting={reedLive} />
          <BurgerGodDoomRig x={580} y={715} scale={1.2} frame={globalFrame} acting={doomScheme} rightGesture="fingerWag" />
          <RedPenCrossoutGag x={960} y={295} wrongClaim="CALL REED?" stampText="BITE GLASS" width={540} height={218} frame={beatFrame} enterFrame={4} strikeStartFrame={20} stampStartFrame={34} />
        </g>
      );
    case "2.1c":
      return (
        <g>
          <BurgerGodDoomRig x={620} y={715} scale={1.18} frame={globalFrame} acting={doomScheme} leftGesture="chinRub" leftTarget={{ x: -62, y: -112 }} />
          <BurgerOwenRig x={1280} y={720} scale={1.2} frame={globalFrame} acting={owenLive} powerGlow />
        </g>
      );
    case "2.1d":
      return (
        <g>
          <rect x={-260} y={-200} width={2440} height={1480} fill="#362C4A" opacity={0.4} />
          <BurgerGodDoomRig x={960} y={710} scale={1.22} frame={globalFrame} acting={doomCommand} leftGesture="dramaticStop" leftTarget={{ x: -114, y: 10 }} />
          <text x={960} y={210} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={54} fontWeight={900} fill="#E5C675" stroke={WARM_INK} strokeWidth={10} paintOrder="stroke fill">
            OUTSIDE TIME
          </text>
        </g>
      );
    case "2.1e":
      return (
        <g>
          <BurgerGodDoomRig x={560} y={715} scale={1.16} frame={globalFrame} acting={doomScheme} />
          <CutawayEvidenceCard
            x={1300}
            y={470}
            badgeText="SAFE HOUSE"
            headline="LIBRARY OF WORLDS"
            variant="fact"
            width={620}
            frame={beatFrame}
            enterFrame={4}
            rows={[
              { label: "VISIBILITY", value: "BLIND SPOT", highlight: true },
              { label: "PARTNER", value: "OWEN REECE" },
            ]}
          />
        </g>
      );

    case "2.2a":
      return (
        <g>
          <BurgerGodDoomRig x={960} y={715} scale={1.28} frame={globalFrame} acting={doomCommand} leftGesture="dramaticStop" leftTarget={{ x: -118, y: 10 }} visorGlow />
          <text x={960} y={215} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={58} fontWeight={900} fill="#DF786C" stroke={WARM_INK} strokeWidth={11} paintOrder="stroke fill">
            RABUM ALAL
          </text>
        </g>
      );
    case "2.2b":
      return (
        <g>
          <AnimatedStepListCard
            x={960}
            y={470}
            title="RABUM ALAL PLAYBOOK"
            items={[
              { label: "1. CULT", detail: "THE GREAT DESTROYER", accent: "#6E5A88" },
              { label: "2. SWANS", detail: "MULTIVERSAL FOLLOWERS", accent: "#353E4D" },
              { label: "3. HUNT", detail: "POP OWENS EARLY", accent: "#B85343" },
            ]}
            itemFrames={[4, 28, 52]}
            frame={beatFrame}
            enterFrame={0}
            width={720}
          />
        </g>
      );
    case "2.2c":
      return (
        <g>
          {[-280, 0, 280].map((dx, i) => (
            <g key={`sw-${i}`} transform={`translate(${960 + dx}, ${655 + (i === 1 ? -25 : 0)})`}>
              <ShadowEdgePath d="M -52 145 L -38 -25 Q 0 -55 38 -25 L 52 145 Z" fill="#2A2B36" baseWidth={4} />
              <path d="M -42 -42 Q 0 -104 42 -42 L 32 10 L -32 10 Z" fill="#1E1E28" stroke={WARM_INK} strokeWidth={3.6} />
              <polygon points="-16,-34 -4,-30 -6,-22 -14,-24" fill="#F2ECDC" />
              <polygon points="16,-34 4,-30 6,-22 14,-24" fill="#F2ECDC" />
            </g>
          ))}
          <StickyNoteGag x={960} y={240} text="BLACK SWANS" tone="lavender" rotationDeg={-3} frame={beatFrame} enterFrame={6} width={365} height={198} />
        </g>
      );
    case "2.2d":
      return (
        <g>
          <MarvelUniverseOrbClusterProp x={960} y={470} frame={globalFrame} revealProgress={1.0} />
          <SelfDrawingAnnotation kind="arrow" frame={beatFrame} startFrame={4} drawFrames={18} x1={520} y1={310} x2={890} y2={445} curveOffset={-36} color="#B85343" strokeWidth={10} />
        </g>
      );
    case "2.2e":
      return (
        <g>
          <MoleculeBombProp x={960} y={480} scale={1.45} frame={globalFrame} shatter={t * 0.55} />
          <StickyNoteGag x={1440} y={320} text="POP EARLY" tone="peach" rotationDeg={6} frame={beatFrame} enterFrame={8} width={340} height={206} />
        </g>
      );

    case "2.3a":
      return (
        <g>
          <MiniWhiteboardGag
            x={960}
            y={475}
            title="INCURSION MATH"
            mode="comparison"
            leftItem={{ label: "ALL AT ONCE", value: "0% LEFT", heightRatio: 0.96, color: "#B85343" }}
            rightItem={{ label: "ONE BY ONE", value: "8 HOURS", heightRatio: 0.52, color: "#3A6475" }}
            frame={beatFrame}
            enterFrame={2}
            width={760}
            height={455}
          />
        </g>
      );
    case "2.3b":
      return (
        <g>
          <BurgerGodDoomRig x={540} y={715} scale={1.18} frame={globalFrame} acting={doomScheme} rightGesture="chinRub" />
          <RedPenCrossoutGag x={1295} y={465} wrongClaim="CLEAN FIX" stampText="SIDE EFFECT" width={580} height={232} frame={beatFrame} enterFrame={4} strikeStartFrame={18} stampStartFrame={32} />
        </g>
      );
    case "2.3c":
      return (
        <g>
          <PaperCutoutGroup enableRim enableShadow rimWidth={2.2} rimColor="#F3EDE0" shadowDx={5} shadowDy={9} shadowBlur={5}>
            <CollidingEarthsIncursionProp x={960} y={475} scale={1.68} progress={0.3 + t * 0.45} frame={globalFrame} />
          </PaperCutoutGroup>
          <text x={960} y={205} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={54} fontWeight={900} fill="#E5C675" stroke={WARM_INK} strokeWidth={10} paintOrder="stroke fill">
            INCURSIONS
          </text>
        </g>
      );
    case "2.3d":
      return (
        <g>
          <PaperCutoutGroup enableRim enableShadow rimWidth={2.2} rimColor="#F3EDE0" shadowDx={5} shadowDy={9} shadowBlur={5}>
            <EightHourClockProp x={690} y={470} radius={162} frame={globalFrame} />
          </PaperCutoutGroup>
          <StickyNoteGag x={1295} y={465} text="8 HOURS TO LIVE" tone="butter" rotationDeg={4} frame={beatFrame} enterFrame={6} width={390} height={232} />
        </g>
      );
    case "2.3e":
      return (
        <g>
          <ExplainerSpotlightDimmer frame={beatFrame} enterFrame={0} maxOpacity={0.36} focusX={960} focusY={480} stageWidth={1920} stageHeight={1080} />
          <ShadowEdgeRect x={580} y={320} width={760} height={320} rx={36} fill="#252B3B" baseWidth={7} />
          <text x={960} y={410} textAnchor="middle" fontFamily="'Archivo', sans-serif" fontSize={36} fontWeight={900} fill="#E5C675">
            BLOW UP ONE EARTH OR...
          </text>
          <text x={960} y={535} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={82} fontWeight={900} fill="#DF786C">
            BOTH DIE
          </text>
        </g>
      );

    case "2.4a":
      return (
        <g>
          <IlluminatiTableTrio x={960} y={665} scale={1.24} frame={globalFrame} />
          <StickyNoteGag x={960} y={240} text="THE ILLUMINATI" tone="sky" rotationDeg={-3} frame={beatFrame} enterFrame={6} width={375} height={198} />
        </g>
      );
    case "2.4b":
      return (
        <g>
          <IlluminatiTableTrio x={680} y={675} scale={1.08} frame={globalFrame} />
          <RedPenCrossoutGag x={1415} y={435} wrongClaim="TELL CAP?" stampText="HID IT" width={480} height={216} frame={beatFrame} enterFrame={6} strikeStartFrame={20} stampStartFrame={34} />
        </g>
      );
    case "2.4c":
      return (
        <g>
          <EightHourClockProp x={960} y={475} radius={156} frame={globalFrame} />
          <DeadpanReactionCallout x={1415} y={295} text="NO SLEEP" stageMode="16x9" width={360} height={138} frame={beatFrame} enterFrame={6} />
        </g>
      );
    case "2.4d":
      return (
        <g>
          <IlluminatiTableTrio x={960} y={665} scale={1.24} frame={globalFrame} />
          <DeadpanReactionCallout x={960} y={235} text="FIGHTING FATE?" stageMode="16x9" width={420} height={142} frame={beatFrame} enterFrame={8} />
        </g>
      );
    case "2.4e":
      return (
        <g>
          <BurgerGodDoomRig x={620} y={715} scale={1.22} frame={globalFrame} acting={doomScheme} leftGesture="chinRub" leftTarget={{ x: -62, y: -112 }} />
          <StickyNoteGag x={1310} y={445} text="VICTOR'S HOMEWORK" tone="butter" rotationDeg={5} frame={beatFrame} enterFrame={6} width={400} height={238} />
        </g>
      );

    /* ========================== ACT 3 (3.1..3.4) ========================== */
    case "3.1a":
      return (
        <g>
          <BurgerGodDoomRig x={540} y={715} scale={1.16} frame={globalFrame} acting={doomCommand} rightGesture="dramaticStop" visorGlow />
          <SheriffStrangeRig x={960} y={715} scale={1.14} frame={globalFrame} acting={strangeLive} />
          <BurgerOwenRig x={1380} y={720} scale={1.12} frame={globalFrame} acting={owenLive} powerGlow />
        </g>
      );
    case "3.1b":
      return (
        <g>
          {[480, 960, 1440].map((bx, i) => (
            <g key={`lc-${i}`} transform={`translate(${bx}, 615) rotate(${Math.min(76, Math.max(0, beatFrame - 6 - i * 10) * 1.9).toFixed(1)})`}>
              <BeyonderStandeeRig x={0} y={0} scale={0.78} frame={globalFrame} seed={i} />
            </g>
          ))}
          <RedPenCrossoutGag x={960} y={265} wrongClaim="COSMIC GODS" stampText="FOLDED" width={620} height={224} frame={beatFrame} enterFrame={4} strikeStartFrame={18} stampStartFrame={32} />
        </g>
      );
    case "3.1c":
      return (
        <g>
          <StickyNoteGag x={960} y={465} text="LAWN CHAIRS" tone="peach" rotationDeg={-5} frame={beatFrame} enterFrame={4} width={410} height={238} subLabel="50 YEARS WIPED" />
        </g>
      );
    case "3.1d":
      return (
        <g>
          <BurgerGodDoomRig x={560} y={715} scale={1.14} frame={globalFrame} acting={doomCommand} />
          <SheriffStrangeRig x={960} y={715} scale={1.12} frame={globalFrame} acting={strangeLive} />
          <BurgerOwenRig x={1360} y={720} scale={1.1} frame={globalFrame} acting={owenLive} />
          <text x={960} y={205} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={50} fontWeight={900} fill="#FAF4E6" stroke={WARM_INK} strokeWidth={9} paintOrder="stroke fill">
            TO THE FRONT DOOR
          </text>
        </g>
      );
    case "3.1e":
      return (
        <g>
          <rect x={-260} y={-200} width={2440} height={1480} fill="#EFE9DC" opacity={0.36} />
          <BurgerGodDoomRig x={960} y={725} scale={1.34} frame={globalFrame} acting={doomCommand} visorGlow />
        </g>
      );

    case "3.2a":
      return (
        <g>
          <BurgerGodDoomRig x={540} y={715} scale={1.14} frame={globalFrame} acting={doomCommand} leftGesture="chinRub" leftTarget={{ x: -62, y: -112 }} />
          <SheriffStrangeRig x={960} y={715} scale={1.12} frame={globalFrame} acting={strangeLive} />
          <BurgerOwenRig x={1380} y={720} scale={1.1} frame={globalFrame} acting={owenLive} />
        </g>
      );
    case "3.2b":
      return (
        <g>
          <BeyonderStandeeRig x={460} y={540} scale={1.18} frame={globalFrame} seed={0.2} />
          <BeyonderStandeeRig x={960} y={475} scale={1.36} frame={globalFrame} seed={1.5} />
          <BeyonderStandeeRig x={1460} y={540} scale={1.18} frame={globalFrame} seed={2.8} />
        </g>
      );
    case "3.2c":
      return (
        <g>
          <RedPenCrossoutGag x={960} y={470} wrongClaim="JUST PUNCH THEM" stampText="NOPE" width={680} height={240} frame={beatFrame} enterFrame={4} strikeStartFrame={20} stampStartFrame={34} />
        </g>
      );
    case "3.2d":
      return (
        <g>
          <MoleculeBombProp x={600} y={485} scale={1.08} frame={globalFrame} />
          <MoleculeBombProp x={960} y={455} scale={1.26} frame={globalFrame} />
          <MoleculeBombProp x={1320} y={485} scale={1.08} frame={globalFrame} />
          <text x={960} y={205} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={48} fontWeight={900} fill="#E5C675" stroke={WARM_INK} strokeWidth={9} paintOrder="stroke fill">
            THOUSANDS OF OWENS
          </text>
        </g>
      );
    case "3.2e":
      return (
        <g>
          <BurgerGodDoomRig x={960} y={715} scale={1.3} frame={globalFrame} acting={doomCommand} rightGesture="point" rightTarget={{ x: 146, y: -32 }} visorGlow />
          <StickyNoteGag x={1445} y={310} text="AIM BACKWARD" tone="butter" rotationDeg={5} frame={beatFrame} enterFrame={6} width={365} height={214} />
        </g>
      );

    case "3.3a":
      return (
        <g>
          <ExplainerSpotlightDimmer frame={beatFrame} enterFrame={0} maxOpacity={0.38} focusX={960} focusY={500} stageWidth={1920} stageHeight={1080} />
          <BurgerGodDoomRig x={960} y={735} scale={1.42} frame={globalFrame} acting={doomCommand} rightGesture="dramaticStop" visorGlow />
          <text x={960} y={210} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={58} fontWeight={900} fill="#F2D06B" stroke={WARM_INK} strokeWidth={11} paintOrder="stroke fill">
            PULL THE TRIGGER
          </text>
        </g>
      );
    case "3.3b":
      return (
        <g>
          <defs>
            <radialGradient id={flashId} cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#FFFDF5" stopOpacity={0.95} />
              <stop offset="50%" stopColor="#F2D06B" stopOpacity={0.62} />
              <stop offset="100%" stopColor="#68B894" stopOpacity={0} />
            </radialGradient>
          </defs>
          <rect x={-320} y={-220} width={2560} height={1520} fill={`url(#${flashId})`} />
          <circle cx={960} cy={510} r={110 + t * 650} fill="none" stroke="#F5EFE0" strokeWidth={24} opacity={Math.max(0.15, 1 - t * 0.7)} />
          <circle cx={960} cy={510} r={60 + t * 440} fill="none" stroke="#68B894" strokeWidth={18} opacity={Math.max(0.12, 1 - t * 0.7)} />
        </g>
      );
    case "3.3c":
      return (
        <g>
          <BurgerOwenRig x={960} y={715} scale={1.32} frame={globalFrame} acting={owenLive} powerGlow />
          <StickyNoteGag x={1425} y={325} text="CAUGHT THE FLOOD" tone="mint" rotationDeg={4} frame={beatFrame} enterFrame={6} width={375} height={218} />
        </g>
      );
    case "3.3d":
      return (
        <g>
          <SheriffStrangeRig x={960} y={725} scale={1.34} frame={globalFrame} acting={strangeLive} />
          <AwkwardSilenceBeat x={1210} y={405} frame={beatFrame} triggerFrame={2} scale={1.48} />
        </g>
      );
    case "3.3e":
      return (
        <g>
          <BurgerOwenRig x={580} y={720} scale={1.16} frame={globalFrame} acting={owenLive} powerGlow />
          <SelfDrawingAnnotation kind="arrow" frame={beatFrame} startFrame={4} drawFrames={16} x1={760} y1={480} x2={1160} y2={480} curveOffset={-75} color="#E5C675" strokeWidth={12} />
          <BurgerGodDoomRig x={1340} y={715} scale={1.2} frame={globalFrame} acting={doomCommand} visorGlow />
        </g>
      );

    case "3.4a":
      return (
        <g>
          <BurgerGodDoomRig x={620} y={715} scale={1.2} frame={globalFrame} acting={doomScheme} />
          <RedPenCrossoutGag x={1310} y={465} wrongClaim="WON SOLO?" stampText="OWNS NO BATTERY" width={580} height={236} frame={beatFrame} enterFrame={4} strikeStartFrame={20} stampStartFrame={34} />
        </g>
      );
    case "3.4b":
      return (
        <g>
          <MiniWhiteboardGag
            x={960}
            y={475}
            title="STOLEN COSMIC CAR"
            mode="comparison"
            leftItem={{ label: "BATTERY: OWEN", value: "99%", heightRatio: 0.94, color: "#4E7A5F" }}
            rightItem={{ label: "CREDIT: DOOM", value: "100%", heightRatio: 0.98, color: "#B85343" }}
            frame={beatFrame}
            enterFrame={2}
            width={760}
            height={445}
          />
        </g>
      );
    case "3.4c":
      return (
        <g>
          <BurgerOwenRig x={960} y={720} scale={1.26} frame={globalFrame} acting={owenLive} powerGlow />
          <StickyNoteGag x={1425} y={345} text="PAYING THE BILL" tone="butter" rotationDeg={4} frame={beatFrame} enterFrame={6} width={365} height={218} />
        </g>
      );
    case "3.4d":
      return (
        <g>
          <BurgerGodDoomRig x={960} y={715} scale={1.28} frame={globalFrame} acting={doomCommand} leftGesture="dramaticStop" leftTarget={{ x: -120, y: 8 }} rightGesture="chinRub" visorGlow />
          <text x={960} y={195} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={50} fontWeight={900} fill="#E5C675" stroke={WARM_INK} strokeWidth={9} paintOrder="stroke fill">
            GOD EMPEROR DOOM
          </text>
        </g>
      );
    case "3.4e":
      return (
        <g>
          <ExplainerSpotlightDimmer frame={beatFrame} enterFrame={0} maxOpacity={0.34} focusX={960} focusY={500} stageWidth={1920} stageHeight={1080} />
          <BurgerGodDoomRig x={960} y={740} scale={1.48} frame={globalFrame} acting={doomCommand} visorGlow />
        </g>
      );

    /* ========================== ACT 4 (4.1..4.4) ========================== */
    case "4.1a":
      return (
        <g>
          <EightHourClockProp x={960} y={465} radius={165} frame={globalFrame} />
          <text x={960} y={735} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={52} fontWeight={900} fill="#DF786C" stroke={WARM_INK} strokeWidth={10} paintOrder="stroke fill">
            FINAL CLOCK: ZERO
          </text>
        </g>
      );
    case "4.1b":
      return (
        <g>
          <PaperCutoutGroup enableRim enableShadow rimWidth={2.2} rimColor="#F3EDE0" shadowDx={5} shadowDy={9} shadowBlur={5}>
            <CollidingEarthsIncursionProp x={960} y={465} scale={1.74} progress={0.28 + t * 0.56} frame={globalFrame} />
          </PaperCutoutGroup>
          <text x={495} y={240} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={54} fontWeight={900} fill="#FAF4E6" stroke={WARM_INK} strokeWidth={10} paintOrder="stroke fill">616</text>
          <text x={1425} y={240} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={54} fontWeight={900} fill="#E5C675" stroke={WARM_INK} strokeWidth={10} paintOrder="stroke fill">1610</text>
        </g>
      );
    case "4.1c":
      return (
        <g>
          <MakerRig x={660} y={715} scale={1.2} frame={globalFrame} acting={makerLive} />
          <StickyNoteGag x={1295} y={395} text="THE MAKER" tone="lavender" rotationDeg={-4} frame={beatFrame} enterFrame={6} width={365} height={214} subLabel="EARTH-1610" />
        </g>
      );
    case "4.1d":
      return (
        <g>
          <MakerRig x={640} y={715} scale={1.14} frame={globalFrame} acting={makerLive} />
          <ThanosRig x={1280} y={705} scale={1.2} frame={globalFrame} acting={thanosLive} leftGesture="dramaticStop" leftTarget={{ x: -165, y: -32 }} rightGesture="point" rightTarget={{ x: 162, y: -48 }} />
        </g>
      );
    case "4.1e":
      return (
        <g>
          <AnimatedStepListCard
            x={960}
            y={470}
            title="THE CABAL'S PLAN"
            items={[
              { label: "STEP 1", detail: "BLOW UP 616 FIRST", accent: "#B85343" },
              { label: "STEP 2", detail: "SURVIVE", accent: "#3B628A" },
              { label: "STEP 3", detail: "GLOAT LATER", accent: "#6E5A88" },
            ]}
            itemFrames={[4, 26, 48]}
            frame={beatFrame}
            enterFrame={0}
            width={680}
          />
        </g>
      );

    case "4.2a":
      return (
        <g>
          <ReedRichardsRig x={540} y={715} scale={1.18} frame={globalFrame} acting={reedLive} />
          <PaperCutoutGroup enableRim enableShadow rimWidth={2.2} rimColor="#F3EDE0" shadowDx={5} shadowDy={9} shadowBlur={5}>
            <LifeRaftPodProp x={1265} y={665} scale={1.42} openProgress={Math.min(0.8, t * 0.9)} />
          </PaperCutoutGroup>
        </g>
      );
    case "4.2b":
      return (
        <g>
          <PaperCutoutGroup enableRim enableShadow rimWidth={2.4} rimColor="#F3EDE0" shadowDx={5} shadowDy={9} shadowBlur={5}>
            <LifeRaftPodProp x={960} y={625} scale={1.68} openProgress={0.45} />
          </PaperCutoutGroup>
          <text x={960} y={205} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={50} fontWeight={900} fill="#FAF4E6" stroke={WARM_INK} strokeWidth={9} paintOrder="stroke fill">
            REED'S LIFE RAFT
          </text>
        </g>
      );
    case "4.2c":
      return (
        <g>
          <ReedRichardsRig x={520} y={715} scale={1.14} frame={globalFrame} acting={reedLive} />
          <CutawayEvidenceCard
            x={1300}
            y={470}
            badgeText="EARTH-616"
            headline="LIFE RAFT MANIFEST"
            variant="fact"
            width={610}
            frame={beatFrame}
            enterFrame={4}
            rows={[
              { label: "CAPTAIN", value: "REED RICHARDS" },
              { label: "STOWAWAY", value: "PETER PARKER", highlight: true },
              { label: "CARGO", value: "PHOENIX EGG" },
            ]}
          />
        </g>
      );
    case "4.2d":
      return (
        <g>
          <LifeRaftPodProp x={960} y={655} scale={1.38} openProgress={0.85} />
          <StickyNoteGag x={1440} y={295} text="3 PANELS OF PAIN" tone="peach" rotationDeg={4} frame={beatFrame} enterFrame={6} width={385} height={222} />
        </g>
      );
    case "4.2e":
      return (
        <g>
          <ReedRichardsRig x={960} y={720} scale={1.3} frame={globalFrame} acting={reedPanic} sad />
        </g>
      );

    case "4.3a":
      // PURE EMOTIONAL BEAT — ZERO gags!
      return (
        <g>
          <TornPaperMemoryCard
            x={960}
            y={455}
            width={520}
            height={380}
            seed={431}
            rotationDeg={-3}
            frame={beatFrame}
            enterFrame={2}
            paperColor="#EFE7D5"
            innerBgColor="#728BA0"
            caption="BEFORE"
          >
            <g transform="translate(0, 72) scale(1.08)">
              <FamilySilhouetteCluster x={0} y={35} scale={0.95} warm frame={globalFrame} />
            </g>
          </TornPaperMemoryCard>
        </g>
      );
    case "4.3b":
      return (
        <g>
          <ExplainerSpotlightDimmer frame={beatFrame} enterFrame={0} maxOpacity={0.34} focusX={1240} focusY={490} stageWidth={1920} stageHeight={1080} />
          <ReedRichardsRig x={500} y={715} scale={1.18} frame={globalFrame} acting={reedPanic} stretchReachX={220 + t * 220} stretchReachY={-48} sad />
          <FamilySilhouetteCluster x={1320} y={525} scale={1.02} warm={false} frame={globalFrame} acting={reedPanic} reaching />
        </g>
      );
    case "4.3c":
      return (
        <g>
          <ExplainerSpotlightDimmer frame={beatFrame} enterFrame={0} maxOpacity={0.38} focusX={1280} focusY={490} stageWidth={1920} stageHeight={1080} />
          <ReedRichardsRig x={460} y={715} scale={1.2} frame={globalFrame} acting={reedPanic} stretchReachX={460 + t * 60} stretchReachY={-54} sad />
          <FamilySilhouetteCluster x={1360 + t * 48} y={515} scale={1.04} warm={false} frame={globalFrame} acting={reedPanic} reaching />
        </g>
      );
    case "4.3d":
      return (
        <g>
          <rect x={-320} y={-220} width={2560} height={1520} fill="#FAF6EC" opacity={Math.min(0.88, 0.2 + t * 0.72)} />
          <FamilySilhouetteCluster x={960} y={560} scale={1.18} warm={false} frame={globalFrame} reaching />
        </g>
      );
    case "4.3e":
      return (
        <g>
          <rect x={-320} y={-220} width={2560} height={1520} fill="#FAF6EC" opacity={0.92} />
          <text x={960} y={520} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={64} fontWeight={900} fill={WARM_INK}>
            BOTH EARTHS ERASED
          </text>
        </g>
      );

    case "4.4a":
      return (
        <g>
          <LifeRaftPodProp x={960} y={560} scale={1.38} openProgress={0.18} />
          <text x={960} y={240} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={48} fontWeight={900} fill="#FAF4E6" stroke={WARM_INK} strokeWidth={9} paintOrder="stroke fill">
            SURVIVORS IN THE DARK
          </text>
        </g>
      );
    case "4.4b":
      return (
        <g>
          <ShadowEdgeRect x={600} y={325} width={720} height={330} rx={48} fill="#222838" baseWidth={6} />
          <text x={960} y={445} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={46} fontWeight={900} fill="#E5C675">
            SECOND POD: 1610
          </text>
          <text x={960} y={528} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={36} fontWeight={900} fill="#FAF4E6">
            CABAL ABOARD
          </text>
        </g>
      );
    case "4.4c":
      return (
        <g>
          <MakerRig x={620} y={715} scale={1.14} frame={globalFrame} acting={makerLive} />
          <ThanosRig x={1280} y={705} scale={1.18} frame={globalFrame} acting={thanosLive} leftGesture="dramaticStop" leftTarget={{ x: -160, y: -24 }} />
        </g>
      );
    case "4.4d":
      return (
        <g>
          <BurgerMilesRig x={960} y={720} scale={1.32} frame={globalFrame} acting={milesLive} holdingBurger={false} />
          <SelfDrawingAnnotation kind="arrow" frame={beatFrame} startFrame={4} drawFrames={16} x1={1380} y1={350} x2={1145} y2={530} curveOffset={26} color="#68B894" strokeWidth={10} />
          <StickyNoteGag x={1445} y={295} text="SNEAKING ABOARD" tone="mint" rotationDeg={4} frame={beatFrame} enterFrame={6} width={375} height={218} />
        </g>
      );
    case "4.4e":
    default:
      return (
        <g>
          <MakerRig x={640} y={715} scale={1.12} frame={globalFrame} acting={makerLive} />
          <BurgerMilesRig x={1295} y={725} scale={1.1} frame={globalFrame} acting={milesLive} holdingBurger={false} />
        </g>
      );
  }
};

/** HTML-space `CardboardStandee3D` overlays for flagship Acts 0–4 moments. */
export const renderStandeeOverlay0To4 = (
  subBeatId: string,
  beatFrame: number,
  globalFrame: number
): React.ReactNode => {
  if (subBeatId === "0.1d") {
    return null; // Rendered cleanly inside camera ZoomDive space in 0.1d
  }
  if (subBeatId === "1.2c") {
    return (
      <CardboardStandee3D frame={beatFrame} triggerFrame={0} durationFrames={16} mode="flipY" left={260} top={145} width={320} height={170} showFloorShadow style={{ zIndex: 28 }}>
        <svg viewBox="0 0 320 170" style={{ width: "100%", height: "100%", overflow: "visible" }}>
          <rect x={12} y={12} width={296} height={146} rx={18} fill="#EFE0BE" stroke={WARM_INK} strokeWidth={5} />
          <text x={160} y={74} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={30} fontWeight={900} fill="#B85343">
            RETCON ALERT
          </text>
          <text x={160} y={122} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={26} fontWeight={900} fill={WARM_INK}>
            ISSUE #33
          </text>
        </svg>
      </CardboardStandee3D>
    );
  }
  void globalFrame;
  return null;
};
