import React, { useId } from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { CurvedCalloutLabel, type CurvedCalloutProps } from "../CurvedCalloutLabel";
import {
  CinemaMaterialDefs,
  DepthStageLayer,
  ImpactFX,
  RimLightOverlay,
  computeSpeechEnvelope,
  type ImpactCueSpec,
  type TimedCaptionLike,
} from "./CinemaFXLayer";
import {
  ArcReactorPodStreakProp,
  DOOMSDAY_PALETTE,
  DoctorDoomMovieRig,
  GodLokiMovieRig,
  ScarredDoomCloseUp,
  ShatteredIronManHelmetProp,
  SteveRogersMovieRig,
  ThorMovieRig,
  WorldHeartOrbProp,
  YggdrasilBackdrop,
} from "./DoomsdayRigs";
import {
  ShadowEdgePath,
  ShotCameraSpec,
  WARM_INK,
  clamp,
  computeShotCamera,
  popOvershoot,
} from "./puppetCraft";

export const DOOMSDAY_SCENE_IDS = [
  "hook_double_shock",
  "end_of_time",
  "world_heart_ripped",
  "odinforce_mask_rip",
  "buried_thousands",
  "one_stark_missed",
] as const;

export type DoomsdaySceneId = (typeof DOOMSDAY_SCENE_IDS)[number];

export const DOOMSDAY_DEFAULT_BEAT_FRAMES: Record<DoomsdaySceneId | "cta", number> = {
  hook_double_shock: 168,
  end_of_time: 198,
  world_heart_ripped: 210,
  odinforce_mask_rip: 224,
  buried_thousands: 210,
  one_stark_missed: 200,
  cta: 0,
};

/**
 * Lowered horizons (1446..1458) guarantee >= 45px vertical clearance below captions
 * (`CAPTION_Y = 1324`, max 2-line bottom ~`1390`, `horizonBarTop = horizonY - 6 >= 1440`).
 */
export const DOOMSDAY_SCENE_HORIZONS: Record<DoomsdaySceneId, number> = {
  hook_double_shock: 1452,
  end_of_time: 1450,
  world_heart_ripped: 1454,
  odinforce_mask_rip: 1456,
  buried_thousands: 1448,
  one_stark_missed: 1452,
};

export interface DoomsdaySubCut {
  id: string;
  startLocal: number;
  endLocal: number;
  camera: ShotCameraSpec;
}

/**
 * 12 dynamic sub-cuts (Cut A + Cut B across each of the 6 beats) with >= 2% continuous
 * computeShotCamera motion, hard cuts (fadeInFrames = 0), and dramatic impact timing.
 */
export const DOOMSDAY_SUBCUTS: Record<DoomsdaySceneId, [DoomsdaySubCut, DoomsdaySubCut]> = {
  hook_double_shock: [
    {
      id: "cut_1a_scarred_doom",
      startLocal: 0,
      endLocal: 86,
      camera: {
        scaleFrom: 1.0,
        scaleTo: 1.12,
        panXFrom: 12,
        panXTo: -10,
        panYFrom: 16,
        panYTo: -10,
        tiltFromDeg: -0.6,
        tiltToDeg: 0.4,
        creepAmpX: 4,
        creepAmpY: 4,
        impactFrame: 0,
        impactStrength: 9,
      },
    },
    {
      id: "cut_1b_petrified_loki",
      startLocal: 86,
      endLocal: 168,
      camera: {
        scaleFrom: 1.04,
        scaleTo: 1.16,
        panXFrom: -14,
        panXTo: 12,
        panYFrom: 12,
        panYTo: -12,
        tiltFromDeg: 0.5,
        tiltToDeg: -0.5,
        creepAmpX: 4,
        creepAmpY: 3,
        impactFrame: 0,
        impactStrength: 8,
      },
    },
  ],
  end_of_time: [
    {
      id: "cut_2a_yggdrasil_arrival",
      startLocal: 0,
      endLocal: 102,
      camera: {
        scaleFrom: 1.0,
        scaleTo: 1.09,
        panXFrom: -16,
        panXTo: 14,
        panYFrom: 18,
        panYTo: -12,
        creepAmpX: 4,
        creepAmpY: 4,
      },
    },
    {
      id: "cut_2b_dying_threads",
      startLocal: 102,
      endLocal: 198,
      camera: {
        scaleFrom: 1.08,
        scaleTo: 1.19,
        panXFrom: 12,
        panXTo: -12,
        panYFrom: 8,
        panYTo: -12,
        tiltFromDeg: -0.4,
        tiltToDeg: 0.4,
        creepAmpX: 4,
        creepAmpY: 3,
      },
    },
  ],
  world_heart_ripped: [
    {
      id: "cut_3a_heart_extraction",
      startLocal: 0,
      endLocal: 108,
      camera: {
        scaleFrom: 1.01,
        scaleTo: 1.13,
        panXFrom: -14,
        panXTo: 14,
        panYFrom: 12,
        panYTo: -10,
        impactFrame: 18,
        impactStrength: 9,
        creepAmpX: 4,
        creepAmpY: 4,
      },
    },
    {
      id: "cut_3b_yggdrasil_violet",
      startLocal: 108,
      endLocal: 210,
      camera: {
        scaleFrom: 1.12,
        scaleTo: 1.01,
        panXFrom: 14,
        panXTo: -14,
        panYFrom: -10,
        panYTo: 12,
        impactFrame: 4,
        impactStrength: 7,
        creepAmpX: 4,
        creepAmpY: 4,
      },
    },
  ],
  odinforce_mask_rip: [
    {
      id: "cut_4a_odinforce_erupt",
      startLocal: 0,
      endLocal: 112,
      camera: {
        scaleFrom: 1.01,
        scaleTo: 1.15,
        panXFrom: -14,
        panXTo: 16,
        panYFrom: 14,
        panYTo: -12,
        tiltFromDeg: -0.7,
        tiltToDeg: 0.6,
        impactFrame: 76,
        impactStrength: 10,
        creepAmpX: 4,
        creepAmpY: 4,
      },
    },
    {
      id: "cut_4b_thor_freezes_reveal",
      startLocal: 112,
      endLocal: 224,
      camera: {
        scaleFrom: 1.03,
        scaleTo: 1.15,
        panXFrom: 10,
        panXTo: -12,
        panYFrom: 10,
        panYTo: -12,
        impactFrame: 34,
        impactStrength: 8,
        creepAmpX: 3,
        creepAmpY: 3,
      },
    },
  ],
  buried_thousands: [
    {
      id: "cut_5a_crimson_blast",
      startLocal: 0,
      endLocal: 104,
      camera: {
        scaleFrom: 1.02,
        scaleTo: 1.15,
        panXFrom: -18,
        panXTo: 18,
        panYFrom: 10,
        panYTo: -10,
        impactFrame: 12,
        impactStrength: 11,
        creepAmpX: 4,
        creepAmpY: 4,
      },
    },
    {
      id: "cut_5b_helmets_wasteland",
      startLocal: 104,
      endLocal: 210,
      camera: {
        scaleFrom: 1.10,
        scaleTo: 1.01,
        panXFrom: 14,
        panXTo: -14,
        panYFrom: -12,
        panYTo: 14,
        creepAmpX: 4,
        creepAmpY: 3,
      },
    },
  ],
  one_stark_missed: [
    {
      id: "cut_6a_arc_pod_streak",
      startLocal: 0,
      endLocal: 104,
      camera: {
        scaleFrom: 1.0,
        scaleTo: 1.11,
        panXFrom: -14,
        panXTo: 14,
        panYFrom: 10,
        panYTo: -10,
        creepAmpX: 4,
        creepAmpY: 3,
      },
    },
    {
      id: "cut_6b_god_emperor_eyes",
      startLocal: 104,
      endLocal: 200,
      camera: {
        scaleFrom: 1.06,
        scaleTo: 1.24,
        panXFrom: 0,
        panXTo: 0,
        panYFrom: 12,
        panYTo: -14,
        creepAmpX: 3,
        creepAmpY: 3,
      },
    },
  ],
};

export interface SafeBox {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
}

/** Head/eye safe boxes for callout-avoidance unit checks. */
export const DOOMSDAY_FACE_SAFE_BOXES: Record<DoomsdaySceneId, SafeBox[]> = {
  hook_double_shock: [
    { xMin: 390, xMax: 690, yMin: 890, yMax: 1080 }, // Cut 1A Doom eyes/nose
    { xMin: 445, xMax: 675, yMin: 590, yMax: 865 }, // Cut 1B Loki head (x=560)
  ],
  end_of_time: [
    { xMin: 265, xMax: 415, yMin: 920, yMax: 1080 },
    { xMin: 655, xMax: 805, yMin: 930, yMax: 1090 },
  ],
  world_heart_ripped: [
    { xMin: 265, xMax: 430, yMin: 880, yMax: 1050 },
    { xMin: 625, xMax: 785, yMin: 925, yMax: 1095 },
  ],
  odinforce_mask_rip: [
    { xMin: 380, xMax: 700, yMin: 880, yMax: 1120 },
  ],
  buried_thousands: [
    { xMin: 320, xMax: 500, yMin: 730, yMax: 925 }, // Cut 5B Doom hooded head (x=410, scale=1.48)
  ],
  one_stark_missed: [
    { xMin: 445, xMax: 635, yMin: 775, yMax: 965 },
  ],
};

export interface DoomsdayCalloutSpec extends CurvedCalloutProps {
  sceneId: DoomsdaySceneId;
}

/**
 * Selective high-contrast CurvedCalloutLabels aimed strictly at scars, hollow bark chest,
 * wrenched World Heart orb, shattered helmets, or the arc-reactor pod streak —
 * NEVER crossing eyes or faces, and always <= 910.
 */
export const DOOMSDAY_CALLOUTS: readonly DoomsdayCalloutSpec[] = [
  {
    sceneId: "hook_double_shock",
    label: "STARK'S FACE?",
    sublabel: "MASK RIPPED OFF",
    x: 215,
    y: 415,
    anchorX: 482,
    anchorY: 705,
    curveBend: -32,
    accentColor: "#FF9524",
    align: "left",
    startFrame: 6,
    durationFrames: 60,
  },
  {
    sceneId: "hook_double_shock",
    label: "TURNED TO WOOD",
    sublabel: "DEAD YGGDRASIL BARK",
    x: 175,
    y: 515,
    anchorX: 505,
    anchorY: 1020,
    curveBend: 105,
    accentColor: "#A78BFA",
    align: "left",
    startFrame: 72,
    durationFrames: 76,
  },
  {
    sceneId: "world_heart_ripped",
    label: "WORLD HEART GONE",
    sublabel: "TIMELINES COLLAPSING",
    x: 205,
    y: 650,
    anchorX: 462,
    anchorY: 878,
    curveBend: -28,
    accentColor: "#2AF598",
    align: "left",
    startFrame: 112,
    durationFrames: 94,
  },
  {
    sceneId: "odinforce_mask_rip",
    label: "SCARRED STARK",
    sublabel: "GLOWING GREEN EYES",
    x: 880,
    y: 445,
    anchorX: 554,
    anchorY: 720,
    curveBend: 28,
    accentColor: "#35FF6A",
    align: "right",
    startFrame: 138,
    durationFrames: 82,
  },
  {
    sceneId: "buried_thousands",
    label: "THOUSANDS BURIED",
    sublabel: "SHATTERED STARK ARMOR",
    x: 775,
    y: 540,
    anchorX: 745,
    anchorY: 1135,
    curveBend: 24,
    accentColor: "#EF4444",
    align: "right",
    startFrame: 130,
    durationFrames: 78,
  },
  {
    sceneId: "one_stark_missed",
    label: "ONE SURVIVOR?",
    sublabel: "ARC-REACTOR POD",
    x: 215,
    y: 345,
    anchorX: 640,
    anchorY: 430,
    curveBend: 28,
    accentColor: "#38BDF8",
    align: "left",
    startFrame: 6,
    durationFrames: 108,
  },
];

const IMPACT_CUES_BY_SCENE: Record<DoomsdaySceneId, ImpactCueSpec[]> = {
  hook_double_shock: [
    { triggerFrame: 0, type: "shock", durationFrames: 4, intensity: 1.0 },
    { triggerFrame: 85, type: "glitch", durationFrames: 4, intensity: 1.15 },
  ],
  end_of_time: [],
  world_heart_ripped: [
    { triggerFrame: 18, type: "shock", durationFrames: 4, intensity: 1.05 },
    { triggerFrame: 108, type: "glitch", durationFrames: 3, intensity: 0.9 },
  ],
  odinforce_mask_rip: [
    { triggerFrame: 76, type: "shock", durationFrames: 5, intensity: 1.2 },
    { triggerFrame: 146, type: "glitch", durationFrames: 3, intensity: 1.0 },
  ],
  buried_thousands: [
    { triggerFrame: 12, type: "shock", durationFrames: 5, intensity: 1.25 },
    { triggerFrame: 104, type: "glitch", durationFrames: 3, intensity: 0.85 },
  ],
  one_stark_missed: [
    { triggerFrame: 104, type: "shock", durationFrames: 3, intensity: 0.7 },
  ],
};

const SCENE_BG: Record<DoomsdaySceneId, string> = {
  hook_double_shock: "#140A0E",
  end_of_time: "#050B14",
  world_heart_ripped: "#080B16",
  odinforce_mask_rip: "#120D08",
  buried_thousands: "#12070A",
  one_stark_missed: "#070910",
};

/** Battleworld Wasteland backdrop with >= 160px overscan rect and lowered perspective ground. */
const BattleworldWastelandBackdrop: React.FC<{
  frame: number;
  horizonY: number;
  variant: "crimson_blast" | "battleworld_field" | "god_throne";
}> = ({ frame, horizonY, variant }) => {
  const uid = useId().replace(/:/g, "");
  const skyTop = variant === "crimson_blast" ? "#1E080E" : variant === "god_throne" ? "#05070E" : "#0A0C16";
  const skyMid = variant === "crimson_blast" ? "#5E141C" : variant === "god_throne" ? "#121D33" : "#241628";
  const rimCol = variant === "crimson_blast" ? "#EF4444" : variant === "god_throne" ? "#38BDF8" : "#F97316";
  const glowPulse = 0.74 + 0.26 * Math.sin(frame * 0.08);

  return (
    <g>
      <defs>
        <linearGradient id={`bwSky-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="65%" stopColor={skyMid} />
          <stop offset="100%" stopColor="#08070D" />
        </linearGradient>
        <radialGradient id={`bwGlow-${uid}`} cx="50%" cy="54%" r="55%">
          <stop offset="0%" stopColor={rimCol} stopOpacity={0.38 * glowPulse} />
          <stop offset="65%" stopColor={rimCol} stopOpacity={0.1 * glowPulse} />
          <stop offset="100%" stopColor={skyTop} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`bwFloor-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={variant === "god_throne" ? "#182030" : "#2A1B24"} />
          <stop offset="100%" stopColor="#07070B" />
        </linearGradient>
      </defs>

      {/* >=160px overscan rect */}
      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#bwSky-${uid})`} />
      <ellipse cx={540} cy={920} rx={680} ry={580} fill={`url(#bwGlow-${uid})`} />

      {/* Jagged Battleworld mountain/ruin silhouettes */}
      <path
        d={`M -200 ${horizonY} L 60 ${horizonY - 240} L 280 ${horizonY - 90} L 540 ${horizonY - 290} L 800 ${horizonY - 110} L 1060 ${horizonY - 250} L 1280 ${horizonY} Z`}
        fill="#0C0D16"
        opacity={0.78}
      />

      {/* Lowered Horizon Ground Deck */}
      <rect x={-200} y={horizonY} width={1480} height={800} fill={`url(#bwFloor-${uid})`} />
      <rect x={-200} y={horizonY - 6} width={1480} height={12} fill={rimCol} opacity={0.75} />
      {[-480, -240, 0, 240, 480].map((off, idx) => (
        <line
          key={`bwg-${idx}`}
          x1={540 + off * 0.4}
          y1={horizonY}
          x2={540 + off * 1.9}
          y2={2040}
          stroke={rimCol}
          strokeWidth={2.5}
          opacity={0.22}
        />
      ))}
    </g>
  );
};

/* ============================================================================
 * SCENE 1: DOUBLE SHOCK HOOK (CUT 1A SCARRED DOOM -> GLITCH -> CUT 1B PETRIFIED LOKI)
 * ============================================================================ */
const Scene1HookDoubleShock: React.FC<{
  frame: number;
  splitFrame: number;
  parallaxX: number;
  talkOpen: number;
}> = ({ frame, splitFrame, parallaxX, talkOpen }) => {
  const uid = useId().replace(/:/g, "");
  const isCutB = frame >= splitFrame;
  const horizonY = DOOMSDAY_SCENE_HORIZONS.hook_double_shock;

  return (
    <DepthStageLayer
      cameraX={parallaxX}
      frame={frame}
      moteColor={isCutB ? "#A78BFA" : "#F59E0B"}
      background={
        <g>
          <CinemaMaterialDefs uid={uid} />
          <defs>
            <radialGradient id={`s1Bg-${uid}`} cx="38%" cy="42%" r="68%">
              <stop offset="0%" stopColor={isCutB ? "#4C1D95" : "#9A3412"} stopOpacity={0.72} />
              <stop offset="55%" stopColor={isCutB ? "#1E1B4B" : "#3B0F12"} />
              <stop offset="100%" stopColor="#09070D" />
            </radialGradient>
          </defs>
          {/* >= 160px overscan */}
          <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#s1Bg-${uid})`} />
          <rect x={-200} y={horizonY - 6} width={1480} height={12} fill={isCutB ? "#8B5CF6" : "#F97316"} opacity={0.8} />
          <rect x={-200} y={horizonY} width={1480} height={800} fill="#09070F" />
        </g>
      }
      midground={
        !isCutB ? (
          <g>
            <RimLightOverlay
              sourceX={220}
              sourceY={780}
              targetX={540}
              targetY={1020}
              targetScale={1.82}
              facingSide="left"
              color="#FF9524"
              intensity={0.95}
              radius={520}
            />
            <ScarredDoomCloseUp
              frame={frame}
              x={540}
              y={1020}
              scale={1.82}
              gazeX={1}
              gazeY={0}
              expression="stern"
              talkOpen={talkOpen}
              amberRimStrength={1.0}
              blinkSeed={11}
            />
          </g>
        ) : (
          <g>
            <RimLightOverlay
              sourceX={220}
              sourceY={820}
              targetX={560}
              targetY={1140}
              targetScale={2.25}
              facingSide="left"
              color="#7C3AED"
              intensity={0.95}
              radius={520}
            />
            <GodLokiMovieRig
              frame={frame}
              x={560}
              y={1140}
              scale={2.25}
              state="petrified_bark"
              pose="macro_bust"
              showLowerBody={false}
              showShadow={false}
            />
          </g>
        )
      }
    />
  );
};

/* ============================================================================
 * SCENE 2: SILENT END OF TIME (CUT 2A WIDE ARRIVAL -> CUT 2B DYING THREADS)
 * ============================================================================ */
const Scene2EndOfTime: React.FC<{
  frame: number;
  splitFrame: number;
  parallaxX: number;
}> = ({ frame, splitFrame, parallaxX }) => {
  const isCutB = frame >= splitFrame;
  const horizonY = DOOMSDAY_SCENE_HORIZONS.end_of_time;
  const corruption = isCutB ? 0.56 : 0.45;

  return (
    <DepthStageLayer
      cameraX={parallaxX}
      frame={frame}
      moteColor="#52E5A8"
      background={
        <g>
          <YggdrasilBackdrop frame={frame} corruption={corruption} horizonY={horizonY} />
          {/* Loki's empty root throne at Yggdrasil base */}
          <ShadowEdgePath
            d="M 470 1448 L 490 1240 Q 540 1200 590 1240 L 610 1448 Z"
            fill="#112A24"
            baseWidth={4.2}
          />
          {/* Dying emerald timeline threads flickering */}
          {[0, 1, 2, 3].map((i) => {
            const flicker = 0.28 + 0.45 * (0.5 + 0.5 * Math.sin(frame * 0.19 + i * 1.7));
            return (
              <path
                key={`dt-${i}`}
                d={`M ${240 + i * 195} 280 Q ${540 + (i - 1.5) * 80} 720 540 1180`}
                fill="none"
                stroke="#2AF598"
                strokeWidth={3.2}
                strokeDasharray={isCutB ? "24 18" : undefined}
                opacity={isCutB ? flicker * 0.55 : flicker}
              />
            );
          })}
        </g>
      }
      midground={
        <g>
          <ThorMovieRig
            frame={frame}
            x={isCutB ? 385 : 340}
            y={1225}
            scale={isCutB ? 1.24 : 1.16}
            angle="front"
            pose="arrive"
            expression="worried"
            gazeX={2}
            gazeY={-3}
            blinkSeed={43}
          />
          <SteveRogersMovieRig
            frame={frame}
            x={isCutB ? 695 : 730}
            y={1235}
            scale={isCutB ? 1.22 : 1.14}
            expression="worried"
            gazeX={-2}
            gazeY={-3}
            blinkSeed={53}
          />
        </g>
      }
    />
  );
};

/* ============================================================================
 * SCENE 3: WORLD HEART RIPPED OUT (CUT 3A EXTRACTION -> CUT 3B VIOLET PETRIFY)
 * ============================================================================ */
const Scene3WorldHeartRipped: React.FC<{
  frame: number;
  splitFrame: number;
  ripStartFrame: number;
  parallaxX: number;
}> = ({ frame, splitFrame, ripStartFrame, parallaxX }) => {
  const split = splitFrame;
  const isCutB = frame >= split;
  const horizonY = DOOMSDAY_SCENE_HORIZONS.world_heart_ripped;

  const corruption = isCutB
    ? interpolate(frame - split, [0, 38], [0.55, 1.0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : interpolate(frame, [0, split], [0.18, 0.55], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const orbScale = popOvershoot(frame, ripStartFrame, 16);
  const pullProgress = clamp((frame - ripStartFrame) / Math.max(1, split - ripStartFrame), 0, 1);
  const orbX = isCutB ? 485 : interpolate(pullProgress, [0, 1], [670, 465]);
  const orbY = isCutB ? 895 : interpolate(pullProgress, [0, 1], [1115, 965]);
  const tendrilColor = isCutB ? "#A855F7" : "#2AF598";

  return (
    <DepthStageLayer
      cameraX={parallaxX}
      frame={frame}
      moteColor={isCutB ? "#A855F7" : "#2AF598"}
      background={<YggdrasilBackdrop frame={frame} corruption={corruption} horizonY={horizonY} />}
      midground={
        <g>
          <RimLightOverlay
            sourceX={orbX}
            sourceY={orbY}
            targetX={345}
            targetY={1185}
            targetScale={1.24}
            facingSide="right"
            color={tendrilColor}
            intensity={0.96}
            radius={440}
          />
          <DoctorDoomMovieRig
            frame={frame}
            x={345}
            y={1185}
            scale={1.24}
            variant="classic"
            maskState="intact"
            pose="ripping_heart"
            blinkSeed={17}
          />
          <GodLokiMovieRig
            frame={frame}
            x={705}
            y={1220}
            scale={1.15}
            state={isCutB || frame >= ripStartFrame + 12 ? "petrified_bark" : "alive"}
            pose="chest_torn"
            expression="shocked"
            blinkSeed={31}
          />
          {/* Animated snapping emerald energy tendrils pulling from Loki's chest into Doom's gauntlet */}
          {frame >= ripStartFrame - 8 ? (
            <g opacity={isCutB ? 0.45 : 0.92}>
              {[
                `M 702 1142 Q 595 ${(1060 + Math.sin(frame * 0.45) * 18).toFixed(1)} ${orbX.toFixed(1)} ${orbY.toFixed(1)}`,
                `M 692 1158 Q 575 ${(1130 - Math.cos(frame * 0.38) * 22).toFixed(1)} ${(orbX - 10).toFixed(1)} ${(orbY + 8).toFixed(1)}`,
                `M 712 1130 Q 615 ${(1015 + Math.sin(frame * 0.52 + 1.2) * 15).toFixed(1)} ${(orbX + 6).toFixed(1)} ${(orbY - 8).toFixed(1)}`,
              ].map((td, idx) => (
                <g key={`wt-${idx}`}>
                  <path d={td} fill="none" stroke={tendrilColor} strokeWidth={9} strokeLinecap="round" opacity={0.42} />
                  <path
                    d={td}
                    fill="none"
                    stroke={isCutB ? "#DDD6FE" : "#A7F3D0"}
                    strokeWidth={3.2}
                    strokeLinecap="round"
                    strokeDasharray={isCutB ? "14 10" : undefined}
                  />
                </g>
              ))}
            </g>
          ) : null}
          <WorldHeartOrbProp frame={frame} x={orbX} y={orbY} scale={orbScale * 1.18} />
        </g>
      }
    />
  );
};

/* ============================================================================
 * SCENE 4: GOLDEN ODINFORCE & MASK RIP (CUT 4A ODINFORCE -> CUT 4B THOR FREEZES + REVEAL)
 * ============================================================================ */
const Scene4OdinforceMaskRip: React.FC<{
  frame: number;
  splitFrame: number;
  maskHitFrame: number;
  revealFrame: number;
  parallaxX: number;
  talkOpen: number;
}> = ({ frame, splitFrame, maskHitFrame, revealFrame, parallaxX, talkOpen }) => {
  const uid = useId().replace(/:/g, "");
  const isCutB = frame >= splitFrame;
  const horizonY = DOOMSDAY_SCENE_HORIZONS.odinforce_mask_rip;

  const showScarredReveal = frame >= revealFrame;
  const maskCracked = frame >= Math.max(40, maskHitFrame - 10);
  const shardFlight = clamp((frame - maskHitFrame) / 28, 0, 1);

  return (
    <DepthStageLayer
      cameraX={parallaxX}
      frame={frame}
      moteColor={showScarredReveal ? "#35FF6A" : "#FFD45C"}
      background={
        <g>
          <defs>
            <radialGradient id={`s4Bg-${uid}`} cx="50%" cy="46%" r="68%">
              <stop offset="0%" stopColor={showScarredReveal ? "#9A3412" : "#B45309"} stopOpacity={0.78} />
              <stop offset="56%" stopColor={showScarredReveal ? "#2E0F12" : "#1E140B"} />
              <stop offset="100%" stopColor="#07060A" />
            </radialGradient>
          </defs>
          <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#s4Bg-${uid})`} />
          <rect x={-200} y={horizonY - 6} width={1480} height={12} fill={showScarredReveal ? "#FF9524" : "#FFD45C"} opacity={0.85} />
          <rect x={-200} y={horizonY} width={1480} height={800} fill="#09070C" />
        </g>
      }
      midground={
        !isCutB ? (
          <g>
            <RimLightOverlay
              sourceX={340}
              sourceY={1040}
              targetX={735}
              targetY={1160}
              targetScale={1.16}
              facingSide="left"
              color="#FFD45C"
              intensity={0.95}
              radius={500}
            />
            <DoctorDoomMovieRig
              frame={frame}
              x={735}
              y={1160}
              scale={1.18}
              variant="classic"
              maskState={frame >= maskHitFrame + 16 ? "ripped_off" : maskCracked ? "cracking" : "intact"}
              pose="combat_defend"
              flipX={true}
              blinkSeed={17}
            />
            <ThorMovieRig
              frame={frame}
              x={330}
              y={1260}
              scale={1.36}
              angle="back_34"
              odinforceMode={true}
              pose="odinforce_charge"
              blinkSeed={43}
            />
            {/* Golden Odinforce lightning whip striking Doom's mask */}
            {frame >= maskHitFrame - 20 ? (
              <g>
                <path
                  d="M 418 1008 L 515 954 L 568 986 L 706 942"
                  fill="none"
                  stroke={DOOMSDAY_PALETTE.odinAmber}
                  strokeWidth={18}
                  strokeLinecap="round"
                  opacity={0.68}
                />
                <path
                  d="M 418 1008 L 515 954 L 568 986 L 706 942 M 568 986 L 638 906"
                  fill="none"
                  stroke={DOOMSDAY_PALETTE.odinCore}
                  strokeWidth={6}
                  strokeLinecap="round"
                />
              </g>
            ) : null}
            {/* Flying metallic iron mask shards spinning off on ImpactFX flash */}
            {frame >= maskHitFrame ? (
              <g opacity={1 - shardFlight * 0.35}>
                {[
                  [725, 940, 125, -105, 38],
                  [712, 965, -85, -75, -52],
                  [748, 956, 145, -35, 74],
                  [704, 932, -55, -120, -28],
                  [735, 976, 95, 45, 62],
                ].map(([sx, sy, vx, vy, rot], idx) => {
                  const px = sx + shardFlight * vx;
                  const py = sy + shardFlight * vy;
                  const r = shardFlight * rot;
                  return (
                    <g key={`ms-${idx}`} transform={`translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${r.toFixed(1)})`}>
                      <polygon
                        points="-14,-8 12,-12 16,8 -8,12"
                        fill={idx % 2 === 0 ? DOOMSDAY_PALETTE.maskLit : DOOMSDAY_PALETTE.steelLit}
                        stroke={WARM_INK}
                        strokeWidth={2.8}
                      />
                    </g>
                  );
                })}
              </g>
            ) : null}
          </g>
        ) : !showScarredReveal ? (
          /* Sharp close-up reaction on Thor's shrunk pupils ("Thor freezes...") */
          <g>
            <RimLightOverlay
              sourceX={540}
              sourceY={880}
              targetX={540}
              targetY={1315}
              targetScale={2.15}
              facingSide="right"
              color="#35FF6A"
              intensity={0.78}
              radius={480}
            />
            <ThorMovieRig
              frame={frame}
              x={540}
              y={1315}
              scale={2.15}
              angle="front"
              odinforceMode={false}
              pose="freeze_shock"
              expression="shocked"
              pupilScale={0.42}
              gazeX={0}
              gazeY={-1}
              showLowerBody={false}
              showShadow={false}
              blinkSeed={43}
            />
          </g>
        ) : (
          /* Hard cut right on "Tony Stark" to 15% tighter 3.5deg Dutch-tilted ScarredDoomCloseUp + flying mask shards + Odinforce rim sparks */
          <g>
            <RimLightOverlay
              sourceX={180}
              sourceY={790}
              targetX={540}
              targetY={1060}
              targetScale={2.08}
              facingSide="left"
              color="#FF9524"
              intensity={1.0}
              radius={560}
            />
            <ScarredDoomCloseUp
              frame={frame}
              x={540}
              y={1060}
              scale={2.08}
              rotationDeg={3.5}
              gazeX={-2}
              gazeY={1}
              headTiltDeg={2.5}
              expression="stern"
              talkOpen={talkOpen}
              amberRimStrength={1.0}
              eyeFlare={1.42}
              blinkSeed={11}
            />
            {/* Shattered gunmetal iron mask fragments flying off to the right edge + lingering golden Odinforce rim-sparks */}
            {[
              [815, 865, 22, 1.35],
              [875, 980, -34, 1.15],
              [785, 1110, 48, 0.95],
            ].map(([fx, fy, fr, fs], idx) => (
              <g
                key={`rs-${idx}`}
                transform={`translate(${(fx + Math.sin(frame * 0.14 + idx) * 8).toFixed(1)}, ${(fy + Math.cos(frame * 0.12 + idx) * 6).toFixed(1)}) rotate(${fr}) scale(${fs})`}
              >
                <polygon points="-24,-14 18,-18 24,10 -12,18" fill={idx === 1 ? DOOMSDAY_PALETTE.steelLit : DOOMSDAY_PALETTE.maskLit} stroke={WARM_INK} strokeWidth={3} />
                <path d="M -10 -8 L 12 4" stroke={DOOMSDAY_PALETTE.odinGold} strokeWidth={2.5} strokeLinecap="round" />
              </g>
            ))}
            {[
              "M 285 835 L 250 795 L 270 778 L 242 742",
              "M 760 805 L 796 768 L 775 748 L 812 712",
            ].map((sd, idx) => (
              <g key={`osp-${idx}`} opacity={0.62 + 0.35 * Math.sin(frame * 0.38 + idx * 1.6)}>
                <path d={sd} fill="none" stroke={DOOMSDAY_PALETTE.odinAmber} strokeWidth={9} strokeLinecap="round" opacity={0.55} />
                <path d={sd} fill="none" stroke={DOOMSDAY_PALETTE.odinCore} strokeWidth={3.2} strokeLinecap="round" />
              </g>
            ))}
          </g>
        )
      }
    />
  );
};

/* ============================================================================
 * SCENE 5: BURIED THOUSANDS (CUT 5A CRIMSON BLAST -> CUT 5B SHATTERED HELMETS)
 * ============================================================================ */
const Scene5BuriedThousands: React.FC<{
  frame: number;
  splitFrame: number;
  parallaxX: number;
}> = ({ frame, splitFrame, parallaxX }) => {
  const isCutB = frame >= splitFrame;
  const horizonY = DOOMSDAY_SCENE_HORIZONS.buried_thousands;
  const blastPulse = 0.8 + 0.2 * Math.sin(frame * 0.48);

  return (
    <DepthStageLayer
      cameraX={parallaxX}
      frame={frame}
      moteColor={isCutB ? "#F97316" : "#EF4444"}
      background={
        <BattleworldWastelandBackdrop
          frame={frame}
          horizonY={horizonY}
          variant={isCutB ? "battleworld_field" : "crimson_blast"}
        />
      }
      midground={
        !isCutB ? (
          <g>
            <RimLightOverlay
              sourceX={490}
              sourceY={1075}
              targetX={790}
              targetY={1245}
              targetScale={1.12}
              facingSide="left"
              color="#EF4444"
              intensity={1.0}
              radius={520}
            />
            <DoctorDoomMovieRig
              frame={frame}
              x={275}
              y={1210}
              scale={1.22}
              variant="classic"
              maskState="ripped_off"
              pose="blast_gauntlet"
              blinkSeed={17}
            />
            <ThorMovieRig
              frame={frame}
              x={790}
              y={1245}
              scale={1.12}
              angle="front"
              pose="knockback"
              expression="shocked"
              pupilScale={0.62}
              blinkSeed={43}
            />
            {/* Blinding crimson energy blast + directional radial speed-sparks & flying embers */}
            <g opacity={blastPulse}>
              <path d="M 410 1075 L 775 1145 L 775 1030 Z" fill="#EF4444" opacity={0.58} />
              <path d="M 415 1075 L 785 1110 L 785 1062 Z" fill="#FCA5A5" opacity={0.94} />
              <circle cx={415} cy={1075} r={46} fill="#EF4444" opacity={0.68} />
              <circle cx={415} cy={1075} r={22} fill="#FFF1F2" />
              {[
                [520, 1020, 620, 985],
                [560, 1130, 675, 1175],
                [610, 1045, 735, 1005],
                [645, 1115, 765, 1165],
                [715, 1085, 865, 1055],
                [735, 1110, 885, 1155],
              ].map(([x1, y1, x2, y2], idx) => {
                const shift = ((frame * 14 + idx * 19) % 45) * 0.45;
                return (
                  <line
                    key={`sp-${idx}`}
                    x1={x1 + shift}
                    y1={y1}
                    x2={x2 + shift}
                    y2={y2}
                    stroke={idx % 2 === 0 ? "#FCA5A5" : "#F97316"}
                    strokeWidth={4.5}
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          </g>
        ) : (
          <g>
            {/* Dark rocky rubble ridges across foreground/midground */}
            <ShadowEdgePath
              d="M -200 1448 L -40 1245 L 145 1290 L 290 1448 Z M 555 1448 L 690 1165 L 845 1125 L 1060 1255 L 1280 1448 Z"
              fill="#120E14"
              baseWidth={4.2}
            />
            {/* Commanding ~1.35x scaled Doctor Doom wearing shadowed pointed hood with cold glowing emerald eyes & crimson gauntlet smoke */}
            <DoctorDoomMovieRig
              frame={frame}
              x={410}
              y={1110}
              scale={1.48}
              variant="classic"
              maskState="hooded_shadow"
              pose="battleworld_silhouette"
              crimsonSmoke={true}
              blinkSeed={17}
            />
            {/* Varied-scale perspective-layered shattered Iron Man helmets partially buried in rocky rubble (target at 745,1135) */}
            {[
              [745, 1142, 1.38, -18, true],  // Prominent midground rocky ridge target above captions
              [875, 1218, 1.25, 22, false],
              [125, 1285, 1.32, 16, false],
              [115, 1545, 1.72, -16, false], // Large foreground left-edge helmet
              [275, 1485, 0.96, 14, false],
              [395, 1595, 1.48, -24, true],
              [555, 1495, 0.92, 12, false],
              [675, 1575, 1.44, -14, true],
              [835, 1515, 1.18, 26, false],
              [965, 1585, 1.82, -12, false], // Large foreground right-edge helmet
              [195, 1710, 1.92, 10, false],
              [755, 1715, 1.88, -19, false],
            ].map(([hx, hy, hs, hr, arc], idx) => (
              <ShatteredIronManHelmetProp
                key={`sh-${idx}`}
                x={Number(hx)}
                y={Number(hy)}
                scale={Number(hs)}
                rotateDeg={Number(hr)}
                dyingArcGlow={Boolean(arc)}
                frame={frame}
              />
            ))}
          </g>
        )
      }
    />
  );
};

/* ============================================================================
 * SCENE 6: THE ONE STARK HE MISSED (CUT 6A GOD EMPEROR + POD -> CUT 6B EYES PUSH)
 * ============================================================================ */
const Scene6OneStarkMissed: React.FC<{
  frame: number;
  splitFrame: number;
  parallaxX: number;
}> = ({ frame, splitFrame, parallaxX }) => {
  const split = splitFrame;
  const isCutB = frame >= split;
  const horizonY = DOOMSDAY_SCENE_HORIZONS.one_stark_missed;

  const podT = clamp(frame / Math.max(1, split), 0, 1);
  const podX = interpolate(podT, [0, 1], [230, 860]);
  const podY = interpolate(podT, [0, 1], [545, 365]);

  return (
    <DepthStageLayer
      cameraX={parallaxX}
      frame={frame}
      moteColor="#38BDF8"
      background={<BattleworldWastelandBackdrop frame={frame} horizonY={horizonY} variant="god_throne" />}
      midground={
        !isCutB ? (
          <g>
            {/* Fiery blue-white arc-reactor pod streaking across upper Battleworld sky */}
            <ArcReactorPodStreakProp frame={frame} x={podX} y={podY} scale={1.18} />

            <RimLightOverlay
              sourceX={podX}
              sourceY={podY}
              targetX={540}
              targetY={1135}
              targetScale={1.52}
              facingSide="right"
              color="#38BDF8"
              intensity={0.76}
              radius={520}
            />
            <DoctorDoomMovieRig
              frame={frame}
              x={540}
              y={1135}
              scale={1.52}
              variant="god_emperor"
              maskState="intact"
              pose="enthroned"
              blinkSeed={17}
            />
          </g>
        ) : (
          <g>
            <RimLightOverlay
              sourceX={540}
              sourceY={760}
              targetX={540}
              targetY={1265}
              targetScale={2.08}
              facingSide="right"
              color="#35FF6A"
              intensity={0.65}
              radius={460}
            />
            <DoctorDoomMovieRig
              frame={frame}
              x={540}
              y={1265}
              scale={2.08}
              variant="god_emperor"
              maskState="intact"
              pose="enthroned"
              showLowerBody={false}
              showShadow={false}
              blinkSeed={17}
            />
          </g>
        )
      }
    />
  );
};

export interface DoomsdaySceneRendererProps {
  sceneId: DoomsdaySceneId;
  durationFrames: number;
  sceneStartFrame?: number;
  captions?: readonly TimedCaptionLike[];
  freezeLocalFrame?: number;
}

const findWordLocalFrame = (
  captions: readonly TimedCaptionLike[],
  sceneStartFrame: number,
  durationFrames: number,
  targetWordUpper: string
): number | undefined => {
  const sceneEnd = sceneStartFrame + durationFrames;
  for (const ch of captions) {
    if (ch.endFrame <= sceneStartFrame || ch.startFrame >= sceneEnd) continue;
    const idx = ch.words.findIndex((w) => w.replace(/[^A-Z0-9]/gi, "").toUpperCase() === targetWordUpper);
    if (idx >= 0) {
      const span = Math.max(1, ch.endFrame - ch.startFrame);
      const frac = idx / Math.max(1, ch.words.length);
      return Math.round(ch.startFrame + span * frac - sceneStartFrame);
    }
  }
  return undefined;
};

export const DoomsdaySceneRenderer: React.FC<DoomsdaySceneRendererProps> = ({
  sceneId,
  durationFrames,
  sceneStartFrame = 0,
  captions = [],
  freezeLocalFrame,
}) => {
  const frame = useCurrentFrame();
  const segments = DOOMSDAY_SUBCUTS[sceneId];
  const defaultTotal = Math.max(2, DOOMSDAY_DEFAULT_BEAT_FRAMES[sceneId]);
  const defaultSplit = segments[1].startLocal;

  // Lock sub-cuts and ImpactFX directly to spoken VO cues in captions/Whisper when available
  let scaledSplit = clamp(Math.round((defaultSplit / defaultTotal) * durationFrames), 24, Math.max(25, durationFrames - 24));
  let ripStartLocal = Math.round((18 / defaultTotal) * durationFrames);
  let maskHitLocal = Math.round((76 / defaultTotal) * durationFrames);
  let revealLocal = clamp(scaledSplit + 34, 48, Math.max(49, durationFrames - 24));
  let blastHitLocal = Math.round((12 / defaultTotal) * durationFrames);

  if (sceneId === "hook_double_shock") {
    const andLoki = findWordLocalFrame(captions, sceneStartFrame, durationFrames, "AND");
    if (andLoki !== undefined) scaledSplit = clamp(andLoki - 3, 40, Math.max(41, durationFrames - 40));
  } else if (sceneId === "end_of_time") {
    const lokis = findWordLocalFrame(captions, sceneStartFrame, durationFrames, "LOKIS");
    if (lokis !== undefined) scaledSplit = clamp(lokis, 45, Math.max(46, durationFrames - 45));
  } else if (sceneId === "world_heart_ripped") {
    const ripped = findWordLocalFrame(captions, sceneStartFrame, durationFrames, "RIPPED");
    const leaving = findWordLocalFrame(captions, sceneStartFrame, durationFrames, "LEAVING");
    if (ripped !== undefined) ripStartLocal = clamp(ripped, 24, Math.max(25, durationFrames - 80));
    if (leaving !== undefined) scaledSplit = clamp(leaving, 60, Math.max(61, durationFrames - 45));
  } else if (sceneId === "odinforce_mask_rip") {
    const mask = findWordLocalFrame(captions, sceneStartFrame, durationFrames, "MASK");
    const tony = findWordLocalFrame(captions, sceneStartFrame, durationFrames, "TONY");
    if (freezeLocalFrame !== undefined) {
      scaledSplit = clamp(freezeLocalFrame, 45, Math.max(46, durationFrames - 60));
    }
    if (mask !== undefined) maskHitLocal = clamp(mask, 36, scaledSplit - 12);
    revealLocal = tony !== undefined ? clamp(tony - 3, scaledSplit + 24, Math.max(scaledSplit + 25, durationFrames - 28)) : clamp(scaledSplit + 72, scaledSplit + 24, Math.max(scaledSplit + 25, durationFrames - 28));
  } else if (sceneId === "buried_thousands") {
    const blasts = findWordLocalFrame(captions, sceneStartFrame, durationFrames, "BLASTS");
    const youKnew = findWordLocalFrame(captions, sceneStartFrame, durationFrames, "YOU");
    if (blasts !== undefined) blastHitLocal = clamp(blasts, 10, Math.max(11, durationFrames - 80));
    if (youKnew !== undefined) scaledSplit = clamp(youKnew, 60, Math.max(61, durationFrames - 45));
  } else if (sceneId === "one_stark_missed") {
    const who = findWordLocalFrame(captions, sceneStartFrame, durationFrames, "WHO");
    if (who !== undefined) scaledSplit = clamp(who + 7, 60, Math.max(61, durationFrames - 40));
  }

  const isCutB = frame >= scaledSplit;
  const activeSeg = isCutB ? segments[1] : segments[0];
  const activeFrame = isCutB ? Math.max(0, frame - scaledSplit) : Math.max(0, frame);
  const activeDur = isCutB ? Math.max(2, durationFrames - scaledSplit) : Math.max(2, scaledSplit);

  const cam = computeShotCamera(activeFrame, activeDur, activeSeg.camera);
  const rawCues = IMPACT_CUES_BY_SCENE[sceneId] ?? [];
  const impactCues: ImpactCueSpec[] = rawCues.map((c, idx) => {
    let trigger = Math.round((c.triggerFrame / defaultTotal) * durationFrames);
    if (sceneId === "hook_double_shock" && idx === 1) trigger = scaledSplit;
    if (sceneId === "world_heart_ripped") trigger = idx === 0 ? ripStartLocal : scaledSplit;
    if (sceneId === "odinforce_mask_rip") trigger = idx === 0 ? maskHitLocal : revealLocal;
    if (sceneId === "buried_thousands") trigger = idx === 0 ? blastHitLocal : scaledSplit;
    return { ...c, triggerFrame: trigger };
  });
  const speech = computeSpeechEnvelope(sceneStartFrame + frame, captions, 30);
  const sceneCallouts = DOOMSDAY_CALLOUTS.filter((c) => c.sceneId === sceneId);

  const flashColor =
    sceneId === "odinforce_mask_rip"
      ? "#FDE047"
      : sceneId === "world_heart_ripped"
        ? "#6EE7B7"
        : sceneId === "buried_thousands"
          ? "#FCA5A5"
          : "#E0F2FE";

  return (
    <AbsoluteFill style={{ backgroundColor: SCENE_BG[sceneId], overflow: "hidden" }}>
      <ImpactFX frame={frame} cues={impactCues} flashColor={flashColor}>
        <div style={{ width: "100%", height: "100%", transformOrigin: "50% 50%", transform: cam.transform }}>
          {sceneId === "hook_double_shock" && (
            <Scene1HookDoubleShock frame={frame} splitFrame={scaledSplit} parallaxX={cam.x} talkOpen={speech.talkOpen} />
          )}
          {sceneId === "end_of_time" && (
            <Scene2EndOfTime frame={frame} splitFrame={scaledSplit} parallaxX={cam.x} />
          )}
          {sceneId === "world_heart_ripped" && (
            <Scene3WorldHeartRipped
              frame={frame}
              splitFrame={scaledSplit}
              ripStartFrame={ripStartLocal}
              parallaxX={cam.x}
            />
          )}
          {sceneId === "odinforce_mask_rip" && (
            <Scene4OdinforceMaskRip
              frame={frame}
              splitFrame={scaledSplit}
              maskHitFrame={maskHitLocal}
              revealFrame={revealLocal}
              parallaxX={cam.x}
              talkOpen={speech.talkOpen}
            />
          )}
          {sceneId === "buried_thousands" && (
            <Scene5BuriedThousands frame={frame} splitFrame={scaledSplit} parallaxX={cam.x} />
          )}
          {sceneId === "one_stark_missed" && (
            <Scene6OneStarkMissed frame={frame} splitFrame={scaledSplit} parallaxX={cam.x} />
          )}
        </div>
      </ImpactFX>

      {/* Smooth Bottom Dark Scrim Anchored Cleanly Behind Captions */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1210,
          bottom: 0,
          background:
            "linear-gradient(180deg, rgba(7, 8, 15, 0) 0%, rgba(7, 8, 15, 0.44) 36%, rgba(7, 8, 15, 0.78) 100%)",
          pointerEvents: "none",
          zIndex: 25,
        }}
      />

      {sceneCallouts.map((c, idx) => {
        let sf = Math.round(((c.startFrame ?? 0) / defaultTotal) * durationFrames);
        let df = c.durationFrames ? Math.max(24, Math.round((c.durationFrames / defaultTotal) * durationFrames)) : undefined;
        if (sceneId === "hook_double_shock") {
          sf = idx === 0 ? 5 : scaledSplit + 4;
          df = idx === 0 ? Math.max(24, scaledSplit - 9) : Math.max(24, durationFrames - (scaledSplit + 6));
        } else if (sceneId === "world_heart_ripped") {
          sf = scaledSplit + 4;
          df = Math.max(24, durationFrames - (scaledSplit + 8));
        } else if (sceneId === "odinforce_mask_rip") {
          sf = revealLocal + 4;
          df = Math.max(24, durationFrames - (revealLocal + 8));
        } else if (sceneId === "buried_thousands") {
          sf = scaledSplit + 4;
          df = Math.max(24, durationFrames - (scaledSplit + 8));
        } else if (sceneId === "one_stark_missed") {
          sf = 6;
          df = Math.max(24, scaledSplit - 4);
        }
        return (
          <CurvedCalloutLabel
            key={`${c.sceneId}-co-${idx}`}
            {...c}
            startFrame={sf}
            durationFrames={df}
            stageWidth={1080}
            stageHeight={1920}
          />
        );
      })}
    </AbsoluteFill>
  );
};
