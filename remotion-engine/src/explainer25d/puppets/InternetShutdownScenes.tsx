import React, { useId } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CurvedCalloutLabel, type CurvedCalloutProps } from "../CurvedCalloutLabel";
import {
  CinemaMaterialDefs,
  DepthStageLayer,
  ImpactFX,
  RimLightOverlay,
  cinemaMaterialIds,
  computeSpeechEnvelope,
  springPopScale,
  type ImpactCueSpec,
  type TimedCaptionLike,
} from "./CinemaFXLayer";
import {
  CitizenHeroRig,
  ExtrudedDepthShell,
  FrozenFeedPhoneProp,
  GlassSheenStrip,
  GlobalNetworkGlobeProp,
  GroceryCheckoutProp,
  HitLikeBadgeProp,
  OfflineAtmKioskProp,
  PharmacyScannerProp,
  RideshareDeadMapProp,
  ServerRackProp,
  SoftContactShadow,
} from "./InternetShutdownRigs";
import {
  ShadowEdgePath,
  ShadowEdgeRect,
  ShotCameraSpec,
  WARM_INK,
  clamp,
  computeShotCamera,
  variableInkStyle,
} from "./puppetCraft";

export const INTERNET_SHUTDOWN_SCENE_IDS = [
  "hook_blackout",
  "minute_one_freeze",
  "hour_two_gridlock",
  "hour_eight_hospitals",
  "hour_eighteen_grid",
  "hour_thirty_analog",
  "hour_fortytwo_reboot",
  "closing_punch",
] as const;

export type InternetShutdownSceneId = (typeof INTERNET_SHUTDOWN_SCENE_IDS)[number];

export const INTERNET_SHUTDOWN_DEFAULT_BEAT_FRAMES: Record<InternetShutdownSceneId | "cta", number> = {
  hook_blackout: 160,
  minute_one_freeze: 219,
  hour_two_gridlock: 220,
  hour_eight_hospitals: 231,
  hour_eighteen_grid: 200,
  hour_thirty_analog: 218,
  hour_fortytwo_reboot: 214,
  closing_punch: 126,
  cta: 0,
};

/**
 * Lowered horizons (1450..1458) provide >= 50px clean vertical clearance below captions
 * (`CAPTION_Y = 1324`, max 2-line bottom edge ~`1390`) on every single cut.
 */
export const INTERNET_SHUTDOWN_SCENE_HORIZONS: Record<InternetShutdownSceneId, number> = {
  hook_blackout: 1452,
  minute_one_freeze: 1456,
  hour_two_gridlock: 1454,
  hour_eight_hospitals: 1458,
  hour_eighteen_grid: 1454,
  hour_thirty_analog: 1456,
  hour_fortytwo_reboot: 1454,
  closing_punch: 1452,
};

export interface InternetShutdownCutPair {
  splitRatio: number;
  cutA: ShotCameraSpec;
  cutB: ShotCameraSpec;
}

export const INTERNET_SHUTDOWN_SCENE_CAMERAS: Record<InternetShutdownSceneId, InternetShutdownCutPair> = {
  hook_blackout: {
    splitRatio: 0.68,
    cutA: { scaleFrom: 1.0, scaleTo: 1.11, panXFrom: 16, panXTo: -14, panYFrom: 14, panYTo: -8, tiltFromDeg: -0.6, tiltToDeg: 0.4, creepAmpX: 5, creepAmpY: 4, impactFrame: 0, impactStrength: 9 },
    cutB: { scaleFrom: 1.05, scaleTo: 1.16, panXFrom: -10, panXTo: 10, panYFrom: 12, panYTo: -12, tiltFromDeg: 0.7, tiltToDeg: -0.4, creepAmpX: 4, creepAmpY: 3 },
  },
  minute_one_freeze: {
    splitRatio: 0.44,
    cutA: { scaleFrom: 1.01, scaleTo: 1.12, panXFrom: -14, panXTo: 14, panYFrom: 10, panYTo: -10, arcY: -6, creepAmpX: 4, creepAmpY: 4 },
    cutB: { scaleFrom: 1.11, scaleTo: 1.01, panXFrom: 16, panXTo: -14, panYFrom: -10, panYTo: 12, tiltFromDeg: -0.5, tiltToDeg: 0.5, creepAmpX: 4, creepAmpY: 3 },
  },
  hour_two_gridlock: {
    splitRatio: 0.60,
    cutA: { scaleFrom: 1.0, scaleTo: 1.10, panXFrom: -14, panXTo: 16, panYFrom: 10, panYTo: -10, creepAmpX: 4, creepAmpY: 4 },
    cutB: { scaleFrom: 1.02, scaleTo: 1.13, panXFrom: 14, panXTo: -14, panYFrom: 10, panYTo: -10, creepAmpX: 4, creepAmpY: 3 },
  },
  hour_eight_hospitals: {
    splitRatio: 0.70,
    cutA: { scaleFrom: 1.01, scaleTo: 1.11, panXFrom: -12, panXTo: 14, panYFrom: 10, panYTo: -8, creepAmpX: 4, creepAmpY: 3, impactFrame: 4, impactStrength: 7 },
    cutB: { scaleFrom: 1.12, scaleTo: 1.01, panXFrom: -16, panXTo: 16, panYFrom: -8, panYTo: 12, arcY: -8, creepAmpX: 4, creepAmpY: 4 },
  },
  hour_eighteen_grid: {
    splitRatio: 0.53,
    cutA: { scaleFrom: 1.02, scaleTo: 1.12, panXFrom: 14, panXTo: -14, panYFrom: 10, panYTo: -8, creepAmpX: 4, creepAmpY: 4 },
    cutB: { scaleFrom: 1.0, scaleTo: 1.12, panXFrom: -14, panXTo: 14, panYFrom: 12, panYTo: -10, arcY: -6, creepAmpX: 4, creepAmpY: 4 },
  },
  hour_thirty_analog: {
    splitRatio: 0.58,
    cutA: { scaleFrom: 1.01, scaleTo: 1.12, panXFrom: 14, panXTo: -14, panYFrom: 10, panYTo: -8, creepAmpX: 4, creepAmpY: 3 },
    cutB: { scaleFrom: 1.10, scaleTo: 1.01, panXFrom: -14, panXTo: 14, panYFrom: 10, panYTo: -10, creepAmpX: 4, creepAmpY: 3 },
  },
  hour_fortytwo_reboot: {
    splitRatio: 0.48,
    cutA: { scaleFrom: 1.01, scaleTo: 1.12, panXFrom: -14, panXTo: 14, panYFrom: 10, panYTo: -8, creepAmpX: 4, creepAmpY: 4 },
    cutB: { scaleFrom: 1.03, scaleTo: 1.15, panXFrom: 14, panXTo: -14, panYFrom: 12, panYTo: -12, tiltFromDeg: -0.8, tiltToDeg: 0.8, creepAmpX: 4, creepAmpY: 4, impactFrame: 10, impactStrength: 9 },
  },
  closing_punch: {
    splitRatio: 0.48,
    cutA: { scaleFrom: 1.02, scaleTo: 1.11, panXFrom: 0, panXTo: 0, panYFrom: 10, panYTo: -10, creepAmpX: 3, creepAmpY: 3 },
    cutB: { scaleFrom: 1.11, scaleTo: 1.01, panXFrom: 0, panXTo: 0, panYFrom: -10, panYTo: 12, creepAmpX: 3, creepAmpY: 3 },
  },
};

export interface SubCutSegment {
  startLocal: number;
  endLocal: number;
  camera: ShotCameraSpec;
}

/** 22 visual micro-cuts across the 8 timeline beats, each driving independent dolly/pan/tilt/impact motion. */
export const INTERNET_SHUTDOWN_SUBCUTS: Record<InternetShutdownSceneId, SubCutSegment[]> = {
  hook_blackout: [
    { startLocal: 0, endLocal: 111, camera: INTERNET_SHUTDOWN_SCENE_CAMERAS.hook_blackout.cutA },
    { startLocal: 111, endLocal: 160, camera: INTERNET_SHUTDOWN_SCENE_CAMERAS.hook_blackout.cutB },
  ],
  minute_one_freeze: [
    { startLocal: 0, endLocal: 74, camera: { scaleFrom: 1.01, scaleTo: 1.12, panXFrom: -14, panXTo: 14, panYFrom: 10, panYTo: -10, tiltFromDeg: -0.4, tiltToDeg: 0.4, creepAmpX: 4, creepAmpY: 4 } },
    { startLocal: 74, endLocal: 145, camera: { scaleFrom: 1.03, scaleTo: 1.13, panXFrom: 16, panXTo: -14, panYFrom: 8, panYTo: -10, impactFrame: 4, impactStrength: 7, creepAmpX: 4, creepAmpY: 3 } },
    { startLocal: 145, endLocal: 219, camera: { scaleFrom: 1.09, scaleTo: 1.01, panXFrom: -12, panXTo: 12, panYFrom: -8, panYTo: 10, creepAmpX: 4, creepAmpY: 3 } },
  ],
  hour_two_gridlock: [
    { startLocal: 0, endLocal: 100, camera: { scaleFrom: 1.0, scaleTo: 1.11, panXFrom: -16, panXTo: 16, panYFrom: 10, panYTo: -8, creepAmpX: 4, creepAmpY: 4 } },
    { startLocal: 100, endLocal: 136, camera: { scaleFrom: 1.04, scaleTo: 1.14, panXFrom: 12, panXTo: -12, panYFrom: 10, panYTo: -10, tiltFromDeg: 0.6, tiltToDeg: -0.5, creepAmpX: 4, creepAmpY: 4 } },
    { startLocal: 136, endLocal: 220, camera: { scaleFrom: 1.11, scaleTo: 1.01, panXFrom: -14, panXTo: 14, panYFrom: -10, panYTo: 10, creepAmpX: 4, creepAmpY: 3 } },
  ],
  hour_eight_hospitals: [
    { startLocal: 0, endLocal: 119, camera: { scaleFrom: 1.01, scaleTo: 1.11, panXFrom: -14, panXTo: 14, panYFrom: 10, panYTo: -8, impactFrame: 4, impactStrength: 7, creepAmpX: 4, creepAmpY: 3 } },
    { startLocal: 119, endLocal: 162, camera: { scaleFrom: 1.03, scaleTo: 1.14, panXFrom: 14, panXTo: -12, panYFrom: 8, panYTo: -10, tiltFromDeg: -0.6, tiltToDeg: 0.4, creepAmpX: 4, creepAmpY: 4 } },
    { startLocal: 162, endLocal: 231, camera: { scaleFrom: 1.11, scaleTo: 1.01, panXFrom: -14, panXTo: 16, panYFrom: 12, panYTo: -10, arcY: -8, creepAmpX: 4, creepAmpY: 4 } },
  ],
  hour_eighteen_grid: [
    { startLocal: 0, endLocal: 106, camera: { scaleFrom: 1.02, scaleTo: 1.12, panXFrom: 14, panXTo: -14, panYFrom: 10, panYTo: -8, creepAmpX: 4, creepAmpY: 4 } },
    { startLocal: 106, endLocal: 135, camera: { scaleFrom: 1.04, scaleTo: 1.15, panXFrom: -10, panXTo: 12, panYFrom: 12, panYTo: -12, impactFrame: 4, impactStrength: 8, creepAmpX: 4, creepAmpY: 4 } },
    { startLocal: 135, endLocal: 200, camera: { scaleFrom: 1.01, scaleTo: 1.12, panXFrom: 14, panXTo: -14, panYFrom: 12, panYTo: -10, arcY: -6, creepAmpX: 4, creepAmpY: 4 } },
  ],
  hour_thirty_analog: [
    { startLocal: 0, endLocal: 69, camera: { scaleFrom: 1.01, scaleTo: 1.12, panXFrom: 14, panXTo: -14, panYFrom: 10, panYTo: -8, creepAmpX: 4, creepAmpY: 3 } },
    { startLocal: 69, endLocal: 126, camera: { scaleFrom: 1.12, scaleTo: 1.01, panXFrom: -16, panXTo: 16, panYFrom: -10, panYTo: 10, creepAmpX: 4, creepAmpY: 3 } },
    { startLocal: 126, endLocal: 218, camera: { scaleFrom: 1.01, scaleTo: 1.11, panXFrom: 12, panXTo: -12, panYFrom: 10, panYTo: -10, creepAmpX: 4, creepAmpY: 3 } },
  ],
  hour_fortytwo_reboot: [
    { startLocal: 0, endLocal: 103, camera: { scaleFrom: 1.01, scaleTo: 1.12, panXFrom: -14, panXTo: 14, panYFrom: 10, panYTo: -8, creepAmpX: 4, creepAmpY: 4 } },
    { startLocal: 103, endLocal: 159, camera: { scaleFrom: 1.02, scaleTo: 1.14, panXFrom: 12, panXTo: -12, panYFrom: 10, panYTo: -10, tiltFromDeg: -0.7, tiltToDeg: 0.7, creepAmpX: 4, creepAmpY: 4 } },
    { startLocal: 159, endLocal: 214, camera: { scaleFrom: 1.04, scaleTo: 1.16, panXFrom: -14, panXTo: 14, panYFrom: 12, panYTo: -12, impactFrame: 4, impactStrength: 10, creepAmpX: 4, creepAmpY: 4 } },
  ],
  closing_punch: [
    { startLocal: 0, endLocal: 61, camera: INTERNET_SHUTDOWN_SCENE_CAMERAS.closing_punch.cutA },
    { startLocal: 61, endLocal: 126, camera: INTERNET_SHUTDOWN_SCENE_CAMERAS.closing_punch.cutB },
  ],
};

export const INTERNET_SHUTDOWN_HOOK_BOUNDS = {
  heroX: 335,
  heroY: 1218,
  globeX: 695,
  globeY: 575,
  heroHeadSafeBox: { xMin: 235, xMax: 435, yMin: 860, yMax: 1105 },
} as const;

/**
 * Callouts placed strictly right above each focal prop (no cross-screen diagonal arrows,
 * zero overlap with BlackoutTimerHUD at y=188..234, and zero hero head overlap).
 */
export const INTERNET_SHUTDOWN_CALLOUTS: Partial<Record<InternetShutdownSceneId, CurvedCalloutProps>> = {
  hook_blackout: {
    label: "GLOBAL BACKBONE",
    sublabel: "42-HOUR BLACKOUT",
    x: 165,
    y: 335,
    anchorX: 590,
    anchorY: 550,
    curveBend: 38,
    accentColor: "#FF6B6B",
    align: "left",
    startFrame: 6,
    durationFrames: 96,
  },
  minute_one_freeze: {
    label: "CARD TERMINAL",
    sublabel: "ZERO CLOUD AUTH",
    x: 875,
    y: 445,
    anchorX: 810,
    anchorY: 1030,
    curveBend: 24,
    accentColor: "#FF6B6B",
    align: "right",
    startFrame: 78,
    durationFrames: 62,
  },
  hour_two_gridlock: {
    label: "ATM OFFLINE",
    sublabel: "BANK RAILS FROZEN",
    x: 880,
    y: 430,
    anchorX: 745,
    anchorY: 1035,
    curveBend: 24,
    accentColor: "#FFD166",
    align: "right",
    startFrame: 8,
    durationFrames: 84,
  },
  hour_eight_hospitals: {
    label: "PAPER CHARTS",
    sublabel: "NO DIGITAL RECORDS",
    x: 875,
    y: 435,
    anchorX: 745,
    anchorY: 1075,
    curveBend: 24,
    accentColor: "#38BDF8",
    align: "right",
    startFrame: 12,
    durationFrames: 96,
  },
  hour_eighteen_grid: {
    label: "GRID SYNC LOST",
    sublabel: "MANUAL BACKUP RADIO",
    x: 875,
    y: 370,
    anchorX: 720,
    anchorY: 550,
    curveBend: 22,
    accentColor: "#52E5A8",
    align: "right",
    startFrame: 10,
    durationFrames: 88,
  },
  hour_thirty_analog: {
    label: "SMART LOCK DEAD",
    sublabel: "KEYPADS OFFLINE",
    x: 875,
    y: 360,
    anchorX: 705,
    anchorY: 525,
    curveBend: 22,
    accentColor: "#FF6B6B",
    align: "right",
    startFrame: 6,
    durationFrames: 56,
  },
  hour_fortytwo_reboot: {
    label: "SUBSEA BACKBONE",
    sublabel: "UNDERWATER FIBER TRUNK",
    x: 875,
    y: 350,
    anchorX: 695,
    anchorY: 635,
    curveBend: 22,
    accentColor: "#38BDF8",
    align: "right",
    startFrame: 8,
    durationFrames: 86,
  },
};

const BLACKOUT_BG: Record<InternetShutdownSceneId, string> = {
  hook_blackout: "#0B1120",
  minute_one_freeze: "#1E1B4B",
  hour_two_gridlock: "#311022",
  hour_eight_hospitals: "#0C2D3E",
  hour_eighteen_grid: "#1F160C",
  hour_thirty_analog: "#111827",
  hour_fortytwo_reboot: "#041E30",
  closing_punch: "#0F172A",
};

const IMPACT_CUES_BY_SCENE: Partial<Record<InternetShutdownSceneId, ImpactCueSpec[]>> = {
  hook_blackout: [
    { triggerFrame: 34, type: "glitch", durationFrames: 4, intensity: 1.0 },
    { triggerFrame: 111, type: "shock", durationFrames: 4, intensity: 0.9 },
  ],
  minute_one_freeze: [{ triggerFrame: 78, type: "glitch", durationFrames: 4, intensity: 0.95 }],
  hour_eight_hospitals: [{ triggerFrame: 4, type: "shock", durationFrames: 3, intensity: 0.75 }],
  hour_eighteen_grid: [{ triggerFrame: 109, type: "glitch", durationFrames: 4, intensity: 1.05 }],
  hour_fortytwo_reboot: [
    { triggerFrame: 162, type: "glitch", durationFrames: 4, intensity: 1.05 },
    { triggerFrame: 192, type: "glitch", durationFrames: 4, intensity: 1.1 },
  ],
};

/** Subtle textured atmosphere backdrop (never creates flat solid-fill backgrounds). */
const SmoothAtmosphereBackdrop: React.FC<{
  topColor: string;
  midColor: string;
  bottomColor: string;
  glowColor: string;
  spotlightX?: number;
  beamColor?: string;
}> = ({ topColor, midColor, bottomColor, glowColor, spotlightX = 540, beamColor }) => {
  const uid = useId().replace(/:/g, "");
  const mat = cinemaMaterialIds(uid);
  return (
    <g pointerEvents="none">
      <CinemaMaterialDefs uid={uid} />
      <defs>
        <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={topColor} />
          <stop offset="56%" stopColor={midColor} />
          <stop offset="100%" stopColor={bottomColor} />
        </linearGradient>
        <radialGradient id={`atm-${uid}`} cx="50%" cy="34%" r="65%">
          <stop offset="0%" stopColor={glowColor} stopOpacity="0.22" />
          <stop offset="70%" stopColor={glowColor} stopOpacity="0.04" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0.34" />
        </radialGradient>
        {beamColor ? (
          <linearGradient id={`beam-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={beamColor} stopOpacity="0.26" />
            <stop offset="100%" stopColor={beamColor} stopOpacity="0" />
          </linearGradient>
        ) : null}
      </defs>
      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#bg-${uid})`} />
      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#atm-${uid})`} />
      {beamColor ? (
        <polygon
          points={`${spotlightX - 95},160 ${spotlightX + 95},160 ${spotlightX + 350},1450 ${spotlightX - 350},1450`}
          fill={`url(#beam-${uid})`}
        />
      ) : null}
      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#${mat.asphalt})`} />
    </g>
  );
};

/**
 * Perspective deck anchored at y >= 1452 (bar top edge at y - 6 >= 1446) so
 * captions at y=1324 keep >= 50px clean separation on every single cut.
 */
const PerspectiveGridDeck: React.FC<{
  y: number;
  topColor: string;
  bodyTopColor: string;
  bodyBottomColor: string;
  accentColor: string;
}> = ({ y, topColor, bodyTopColor, bodyBottomColor, accentColor }) => {
  const uid = useId().replace(/:/g, "");
  const mat = cinemaMaterialIds(uid);
  return (
    <g pointerEvents="none">
      <CinemaMaterialDefs uid={uid} />
      <defs>
        <linearGradient id={`dk-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={bodyTopColor} />
          <stop offset="50%" stopColor={bodyBottomColor} />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>
      </defs>
      <rect x={-200} y={y} width={1480} height={600} fill={`url(#dk-${uid})`} />
      <rect x={-200} y={y} width={1480} height={600} fill={`url(#${mat.asphalt})`} />
      <rect x={-200} y={y + 12} width={1480} height={46} fill={accentColor} opacity={0.07} />
      {[-160, 40, 240, 440, 640, 840, 1040, 1240].map((lx, idx) => (
        <line key={`fgrid-${idx}`} x1={540 + (lx - 540) * 0.6} y1={y + 8} x2={lx} y2={y + 520} stroke={accentColor} strokeWidth={2} opacity={0.14} />
      ))}
      {[y + 72, y + 160, y + 275].map((gy, idx) => (
        <line key={`hgrid-${idx}`} x1={-200} y1={gy} x2={1280} y2={gy} stroke={accentColor} strokeWidth={1.6} opacity={0.12} />
      ))}
      <rect x={-200} y={y - 6} width={1480} height={14} fill={topColor} {...variableInkStyle(3)} />
      <line x1={-200} y1={y + 12} x2={1280} y2={y + 12} stroke={accentColor} strokeWidth={3.5} opacity={0.8} />
    </g>
  );
};

/** Blurred background skyline silhouettes (0.55x parallax plane) with optional moonlight rooftop rims. */
const DarkCitySkyline: React.FC<{
  horizonY: number;
  litColor?: string;
  windowOpacity?: number;
  rimHighlightColor?: string;
}> = ({ horizonY, litColor = "#334155", windowOpacity = 0.25, rimHighlightColor = "#334155" }) => (
  <g pointerEvents="none">
    {[
      { x: -60, w: 175, h: 420 },
      { x: 135, w: 195, h: 520 },
      { x: 350, w: 155, h: 360 },
      { x: 535, w: 210, h: 470 },
      { x: 770, w: 175, h: 540 },
      { x: 960, w: 185, h: 410 },
    ].map((b, i) => (
      <g key={`city-${i}`}>
        <polygon
          points={`${b.x + b.w},${horizonY - b.h} ${b.x + b.w + 26},${horizonY - b.h + 18} ${b.x + b.w + 26},${horizonY} ${b.x + b.w},${horizonY}`}
          fill="#050814"
          opacity={0.92}
        />
        <rect x={b.x} y={horizonY - b.h} width={b.w} height={b.h} fill={i % 2 === 0 ? "#0F172A" : "#1E293B"} opacity={0.88} />
        <rect x={b.x - 4} y={horizonY - b.h} width={b.w + 8} height={12} rx={2} fill={rimHighlightColor} opacity={0.78} />
        {i % 2 === 1 ? (
          <g>
            <line x1={b.x + b.w * 0.5} y1={horizonY - b.h} x2={b.x + b.w * 0.5} y2={horizonY - b.h - 46} stroke="#475569" strokeWidth={4} />
            <circle cx={b.x + b.w * 0.5} cy={horizonY - b.h - 48} r={5} fill="#EF4444" opacity={0.85} />
          </g>
        ) : null}
        {[0, 1, 2].map((row) =>
          [0, 1].map((col) => (
            <rect
              key={`cw-${row}-${col}`}
              x={b.x + 28 + col * 58}
              y={horizonY - b.h + 44 + row * 70}
              width={26}
              height={32}
              rx={3}
              fill={litColor}
              opacity={windowOpacity}
            />
          ))
        )}
      </g>
    ))}
  </g>
);

/* ---------------- SCENE 1: HOOK BLACKOUT (ROOFTOP FIBER SNAP -> CHEST-UP DREAD CLOSEUP) ---------------- */
const Scene1HookBlackout: React.FC<{
  frame: number;
  parallaxX: number;
  talkOpen: number;
  browLift: number;
}> = ({ frame, parallaxX, talkOpen, browLift }) => {
  const horizonY = INTERNET_SHUTDOWN_SCENE_HORIZONS.hook_blackout;
  const cutB = frame >= 111;
  const pop = Math.max(0.72, springPopScale(frame, 1, 30, 11, 210));

  return (
    <DepthStageLayer
      cameraX={parallaxX}
      frame={frame}
      moteColor="#FCA5A5"
      background={
        <g>
          <SmoothAtmosphereBackdrop
            topColor="#090D16"
            midColor="#1E1B4B"
            bottomColor="#450A0A"
            glowColor="#EF4444"
            spotlightX={695}
            beamColor="rgba(239,68,68,0.58)"
          />
          <DarkCitySkyline horizonY={horizonY} litColor="#EF4444" windowOpacity={0.2} rimHighlightColor="#475569" />
          {/* Rooftop Water Tank Silhouette */}
          <g transform={`translate(115, ${horizonY - 430})`} opacity={0.62}>
            <line x1={-32} y1={0} x2={-42} y2={95} stroke="#0F172A" strokeWidth={8} />
            <line x1={32} y1={0} x2={42} y2={95} stroke="#0F172A" strokeWidth={8} />
            <rect x={-42} y={-68} width={84} height={72} rx={8} fill="#1E293B" />
            <polygon points="-50,-68 0,-96 50,-68" fill="#334155" />
          </g>
        </g>
      }
      midground={
        <g>
          {!cutB ? (
            <g>
              <RimLightOverlay
                sourceX={695}
                sourceY={575}
                targetX={335}
                targetY={1218}
                targetScale={1.48}
                facingSide="right"
                color="#EF4444"
                intensity={0.82}
              />
              <g transform={`translate(695, 575) scale(${pop.toFixed(3)})`}>
                <GlobalNetworkGlobeProp x={0} y={0} radius={168} frame={frame} offlineRatio={clamp(frame / 36, 0, 1)} />
                <g transform="translate(0, -210)">
                  <ShadowEdgeRect x={-110} y={-28} width={220} height={56} rx={16} fill="#991B1B" baseWidth={3.6} />
                  <text x={0} y={9} textAnchor="middle" fontFamily="ArchivoBlack, Impact, sans-serif" fontSize={28} fontWeight={900} fill="#FFFFFF">
                    NO NETWORK
                  </text>
                </g>
              </g>
              <CitizenHeroRig
                frame={frame}
                role="citizen"
                pose="check_pocket"
                expression="shocked"
                facing="right"
                gazeX={3}
                gazeY={-4}
                talkOpen={talkOpen}
                browLift={browLift}
                x={335}
                y={1218}
                scale={1.48}
              />
            </g>
          ) : (
            <g>
              <RimLightOverlay
                sourceX={540}
                sourceY={700}
                targetX={540}
                targetY={1448}
                targetScale={2.36}
                facingSide="right"
                color="#EF4444"
                intensity={0.85}
                radius={400}
              />
              <g transform="translate(540, 740)" opacity={0.54} pointerEvents="none">
                <circle cx={0} cy={0} r={320} fill="none" stroke="#EF4444" strokeWidth={8} strokeDasharray="24 14" />
                <circle cx={0} cy={0} r={220} fill="none" stroke="#FCA5A5" strokeWidth={4} />
                <text x={0} y={-245} textAnchor="middle" fontFamily="monospace" fontSize={36} fontWeight={900} fill="#EF4444">
                  42:00:00 OFFLINE
                </text>
              </g>
              <CitizenHeroRig
                frame={frame}
                role="citizen"
                pose="hands_on_head"
                expression="shocked"
                facing="front"
                gazeX={0}
                gazeY={-3}
                pupilScale={0.56}
                squint={0.12}
                talkOpen={talkOpen}
                browLift={browLift}
                blinkSeed={11}
                showLowerBody={false}
                x={540}
                y={1448}
                scale={2.36}
              />
            </g>
          )}
          <PerspectiveGridDeck y={horizonY} topColor="#EF4444" bodyTopColor="#1E293B" bodyBottomColor="#090D16" accentColor="#EF4444" />
        </g>
      }
      foregroundPreset={!cutB ? "street_curb" : "none"}
    />
  );
};

/* ---------------- SCENE 2: MINUTE 1 (OVER-SHOULDER PHONE -> SUPERMARKET LANE -> CAR CABIN POV) ---------------- */
const Scene2MinuteOneFreeze: React.FC<{
  frame: number;
  parallaxX: number;
  talkOpen: number;
  browLift: number;
}> = ({ frame, parallaxX, talkOpen, browLift }) => {
  const uid = useId().replace(/:/g, "");
  const mat = cinemaMaterialIds(uid);
  const horizonY = INTERNET_SHUTDOWN_SCENE_HORIZONS.minute_one_freeze;
  const sub = frame < 74 ? "feed" : frame < 145 ? "checkout" : "gps";
  const popCheck = Math.max(0.7, springPopScale(frame, 76, 30, 12, 220));
  const popGps = Math.max(0.7, springPopScale(frame, 146, 30, 12, 220));

  return (
    <DepthStageLayer
      cameraX={parallaxX}
      frame={frame}
      rainStreaks={sub === "gps"}
      moteColor={sub === "checkout" ? "#FDE047" : "#7DD3FC"}
      foregroundPreset={sub === "checkout" ? "grocery_lane" : sub === "gps" ? "car_cabin" : "none"}
      background={
        sub === "checkout" ? (
          <g>
            {/* Supermarket Interior Back Wall & Blurred Aisles */}
            <SmoothAtmosphereBackdrop
              topColor="#0F172A"
              midColor="#1E293B"
              bottomColor="#4C0519"
              glowColor="#38BDF8"
              spotlightX={540}
              beamColor="rgba(224, 242, 254, 0.3)"
            />
            {[160, 540, 920].map((lx, i) => (
              <g key={`isle-${i}`} opacity={0.55}>
                <rect x={lx - 105} y={240} width={210} height={18} rx={9} fill="#E0F2FE" />
                <rect x={lx - 135} y={760} width={250} height={660} rx={8} fill="#0F172A" />
                {[820, 960, 1100, 1240].map((sy, si) => (
                  <rect key={`sh-${si}`} x={lx - 115} y={sy} width={210} height={22} rx={4} fill="#334155" />
                ))}
              </g>
            ))}
            <g transform="translate(260, 495)" opacity={0.85}>
              <rect x={-130} y={-28} width={260} height={56} rx={10} fill="#1E293B" stroke="#38BDF8" strokeWidth={3} />
              <text x={0} y={8} textAnchor="middle" fontFamily="monospace" fontSize={22} fontWeight={900} fill="#7DD3FC">
                LANE 04 CHECKOUT
              </text>
            </g>
          </g>
        ) : sub === "gps" ? (
          <g>
            {/* Rainy Blurred Night Highway Lights Outside Windshield */}
            <SmoothAtmosphereBackdrop topColor="#020617" midColor="#0F172A" bottomColor="#1E293B" glowColor="#EF4444" spotlightX={540} />
            <ellipse cx={260} cy={780} rx={90} ry={48} fill="#FACC15" opacity={0.28} />
            <ellipse cx={820} cy={760} rx={80} ry={44} fill="#EF4444" opacity={0.32} />
            <ellipse cx={540} cy={835} rx={130} ry={34} fill="#F8FAFC" opacity={0.14} />
            <path d="M 120 1440 L 420 870 L 660 870 L 960 1440 Z" fill="#090D16" opacity={0.85} />
            <line x1={540} y1={890} x2={540} y2={1400} stroke="#FACC15" strokeWidth={10} strokeDasharray="34 26" opacity={0.48} />
          </g>
        ) : (
          <g>
            {/* Over-the-Shoulder Living-Room Bokeh Night Window */}
            <SmoothAtmosphereBackdrop
              topColor="#0F172A"
              midColor="#1E1B4B"
              bottomColor="#312E81"
              glowColor="#38BDF8"
              spotlightX={640}
              beamColor="rgba(56, 189, 248, 0.38)"
            />
            <circle cx={220} cy={520} r={68} fill="#F59E0B" opacity={0.18} />
            <circle cx={880} cy={430} r={54} fill="#EF4444" opacity={0.2} />
            <DarkCitySkyline horizonY={horizonY} litColor="#38BDF8" windowOpacity={0.18} rimHighlightColor="#334155" />
          </g>
        )
      }
      midground={
        sub === "feed" ? (
          <g>
            {/* Over-The-Shoulder POV Looking Into Glowing Frozen Phone Screen */}
            <RimLightOverlay
              sourceX={655}
              sourceY={720}
              targetX={290}
              targetY={1258}
              targetScale={1.72}
              facingSide="right"
              color="#38BDF8"
              intensity={0.86}
            />
            <FrozenFeedPhoneProp x={675} y={715} scale={1.34} frame={frame} />
            <CitizenHeroRig
              frame={frame}
              role="citizen"
              pose="check_pocket"
              expression="shocked"
              facing="right"
              gazeX={5}
              gazeY={-3}
              talkOpen={talkOpen}
              browLift={browLift}
              x={290}
              y={1258}
              scale={1.68}
            />
            <PerspectiveGridDeck y={horizonY} topColor="#38BDF8" bodyTopColor="#1E1B4B" bodyBottomColor="#090D16" accentColor="#38BDF8" />
          </g>
        ) : sub === "checkout" ? (
          <g>
            <RimLightOverlay
              sourceX={775}
              sourceY={895}
              targetX={295}
              targetY={1235}
              targetScale={1.5}
              facingSide="right"
              color="#EF4444"
              intensity={0.9}
              radius={360}
            />
            <g transform={`translate(640, ${horizonY - 8}) scale(${popCheck.toFixed(3)})`}>
              <GroceryCheckoutProp x={0} y={0} scale={1.34} frame={frame} />
            </g>
            <CitizenHeroRig
              frame={frame}
              role="citizen"
              pose="lean_over_counter"
              expression="stern"
              facing="right"
              gazeX={4}
              gazeY={0}
              talkOpen={talkOpen}
              browLift={browLift}
              x={295}
              y={1235}
              scale={1.5}
            />
            <PerspectiveGridDeck y={horizonY} topColor="#EF4444" bodyTopColor="#311022" bodyBottomColor="#090D16" accentColor="#F87171" />
          </g>
        ) : (
          <g>
            <CinemaMaterialDefs uid={uid} metalLight="#475569" metalDark="#0F172A" />
            <RimLightOverlay
              sourceX={540}
              sourceY={645}
              targetX={540}
              targetY={1445}
              targetScale={2.05}
              facingSide="right"
              color="#EF4444"
              intensity={0.92}
              radius={390}
            />
            {/* Brushed Steel Dashboard Deck Inside Car Cabin */}
            <path
              d="M -60 980 Q 540 895 1140 980 L 1160 1540 L -80 1540 Z"
              fill={`url(#${mat.metal})`}
              stroke={WARM_INK}
              strokeWidth={5}
            />
            <g transform={`translate(540, 640) scale(${popGps.toFixed(3)})`}>
              <ExtrudedDepthShell x={-260} y={-165} w={520} h={310} depthX={18} depthY={-14} sideColor="#020617" topColor="#475569" />
              <ShadowEdgeRect x={-260} y={-165} width={520} height={310} rx={24} fill={`url(#${mat.metal})`} baseWidth={5} />
              <rect x={-236} y={-140} width={472} height={260} rx={14} fill="#0F172A" />
              <path d="M -200 60 L -75 -30 L 65 25 L 200 -75" fill="none" stroke="#334155" strokeWidth={12} strokeDasharray="14 10" />
              <circle cx={0} cy={-10} r={58} fill="rgba(239, 68, 68, 0.28)" stroke="#EF4444" strokeWidth={5} />
              <text x={0} y={2} textAnchor="middle" fontFamily="ArchivoBlack, Impact, sans-serif" fontSize={28} fontWeight={900} fill="#FCA5A5">
                NO GPS
              </text>
              <GlassSheenStrip x={-236} y={-140} w={472} h={260} opacity={0.14} />
            </g>
            {/* Driver Peering Over Foreground Steering Rim */}
            <CitizenHeroRig
              frame={frame}
              role="citizen"
              pose="hands_on_head"
              expression="worried"
              facing="front"
              gazeX={-3}
              gazeY={-4}
              squint={0.18}
              talkOpen={talkOpen}
              browLift={browLift}
              blinkSeed={29}
              showLowerBody={false}
              x={540}
              y={1450}
              scale={1.96}
            />
            {/* Foreground Steering Wheel Upper Arc Cleanly Below Captions */}
            <g transform="translate(540, 1615)" pointerEvents="none">
              <circle cx={0} cy={0} r={190} fill="none" stroke={WARM_INK} strokeWidth={30} opacity={0.92} />
              <circle cx={0} cy={0} r={190} fill="none" stroke="#1E293B" strokeWidth={18} />
              <line x1={-158} y1={-40} x2={-42} y2={-10} stroke="#334155" strokeWidth={24} strokeLinecap="round" />
              <line x1={158} y1={-40} x2={42} y2={-10} stroke="#334155" strokeWidth={24} strokeLinecap="round" />
            </g>
          </g>
        )
      }
    />
  );
};

/* ---------------- SCENE 3: HOUR 2 (BANK ATM -> CURBSIDE RIDESHARE -> AIRPORT SPLIT-FLAP BOARD) ---------------- */
const Scene3HourTwoGridlock: React.FC<{
  frame: number;
  parallaxX: number;
  talkOpen: number;
  browLift: number;
}> = ({ frame, parallaxX, talkOpen, browLift }) => {
  const uid = useId().replace(/:/g, "");
  const mat = cinemaMaterialIds(uid);
  const horizonY = INTERNET_SHUTDOWN_SCENE_HORIZONS.hour_two_gridlock;
  const sub = frame < 100 ? "atm" : frame < 136 ? "rideshare" : "airlines";

  return (
    <DepthStageLayer
      cameraX={parallaxX}
      frame={frame}
      rainStreaks={sub === "rideshare"}
      moteColor="#FACC15"
      foregroundPreset={sub === "rideshare" ? "street_curb" : "none"}
      background={
        <g>
          <SmoothAtmosphereBackdrop
            topColor="#1E1B2E"
            midColor="#6D1D3A"
            bottomColor="#D97706"
            glowColor="#F59E0B"
            spotlightX={sub === "airlines" ? 765 : 680}
            beamColor="rgba(250, 204, 21, 0.34)"
          />
          <DarkCitySkyline horizonY={horizonY} litColor="#F59E0B" windowOpacity={0.14} rimHighlightColor="#475569" />
        </g>
      }
      midground={
        <g>
          {sub === "atm" ? (
            <g>
              <RimLightOverlay
                sourceX={715}
                sourceY={895}
                targetX={335}
                targetY={1226}
                targetScale={1.48}
                facingSide="right"
                color="#EF4444"
                intensity={0.86}
              />
              {/* Bank Entrance Alcove Framing Behind ATM */}
              <g transform={`translate(715, ${horizonY - 8})`} opacity={0.65}>
                <rect x={-215} y={-520} width={430} height={520} rx={18} fill="#0F172A" stroke="#475569" strokeWidth={5} />
              </g>
              <OfflineAtmKioskProp x={715} y={horizonY - 4} scale={1.54} frame={frame} />
              <CitizenHeroRig
                frame={frame}
                role="citizen"
                pose="shake_fist"
                expression="stern"
                facing="right"
                gazeX={4}
                gazeY={-2}
                talkOpen={talkOpen}
                browLift={browLift}
                x={335}
                y={1226}
                scale={1.48}
              />
            </g>
          ) : sub === "rideshare" ? (
            <g>
              <RimLightOverlay
                sourceX={685}
                sourceY={680}
                targetX={315}
                targetY={1228}
                targetScale={1.48}
                facingSide="right"
                color="#FF6B6B"
                intensity={0.86}
              />
              <RideshareDeadMapProp x={685} y={690} scale={1.18} frame={frame} />
              <CitizenHeroRig
                frame={frame}
                role="citizen"
                pose="check_pocket"
                expression="worried"
                facing="right"
                gazeX={4}
                gazeY={-3}
                talkOpen={talkOpen}
                browLift={browLift}
                blinkSeed={37}
                x={315}
                y={1228}
                scale={1.48}
              />
            </g>
          ) : (
            <g>
              <CinemaMaterialDefs uid={uid} metalLight="#475569" metalDark="#1E293B" />
              <RimLightOverlay
                sourceX={295}
                sourceY={520}
                targetX={365}
                targetY={1445}
                targetScale={2.02}
                facingSide="right"
                color="#EF4444"
                intensity={0.82}
              />
              {/* Control Tower */}
              <g transform="translate(805, 1445)">
                <ExtrudedDepthShell x={-26} y={-540} w={52} h={540} depthX={14} depthY={-10} sideColor="#1E293B" topColor="#475569" />
                <ShadowEdgeRect x={-26} y={-540} width={52} height={540} rx={4} fill={`url(#${mat.metal})`} baseWidth={3.6} />
                <ShadowEdgePath d="M -76 -540 L 76 -540 L 54 -635 L -54 -635 Z" fill="#475569" baseWidth={4} />
                <rect x={-52} y={-610} width={104} height={42} rx={4} fill="#0F172A" />
                <line x1={0} y1={-635} x2={0} y2={-710} stroke="#E2E8F0" strokeWidth={5} />
                <circle cx={0} cy={-716} r={10} fill="#EF4444" />
              </g>
              {/* Animated Split-Flap Airport Departure Board */}
              <g transform="translate(345, 505)">
                <ExtrudedDepthShell x={-215} y={-145} w={430} h={290} depthX={16} depthY={-12} sideColor="#020617" topColor="#334155" />
                <ShadowEdgeRect x={-215} y={-145} width={430} height={290} rx={16} fill="#0F172A" baseWidth={4.5} />
                <text x={0} y={-102} textAnchor="middle" fontFamily="monospace" fontSize={22} fontWeight={900} fill="#FACC15">
                  DEPARTURES STATUS
                </text>
                {[
                  { flt: "FLT 402 LON", y: -58 },
                  { flt: "FLT 819 TYO", y: 12 },
                  { flt: "FLT 114 NYC", y: 82 },
                ].map((row, rIdx) => {
                  const redOn = (Math.floor(frame / 8) + rIdx) % 2 === 0;
                  return (
                    <g key={`dep-${rIdx}`} transform={`translate(0, ${row.y})`}>
                      <rect x={-190} y={-24} width={380} height={48} rx={6} fill="#1E293B" stroke="#334155" strokeWidth={2} />
                      <text x={-172} y={8} fontFamily="monospace" fontSize={20} fontWeight={700} fill="#E2E8F0">
                        {row.flt}
                      </text>
                      <rect x={28} y={-18} width={150} height={36} rx={4} fill={redOn ? "#DC2626" : "#991B1B"} />
                      <text x={103} y={6} textAnchor="middle" fontFamily="ArchivoBlack, Impact, sans-serif" fontSize={18} fontWeight={900} fill="#FFFFFF">
                        CANCELLED
                      </text>
                    </g>
                  );
                })}
                <GlassSheenStrip x={-215} y={-145} w={430} h={290} opacity={0.12} />
              </g>
              {/* Parked Grounded Airliner Wing Silhouettes */}
              {[
                { px: 255, py: 850, s: 0.9 },
              ].map((jet, idx) => (
                <g key={`jet-${idx}`} transform={`translate(${jet.px}, ${jet.py}) scale(${jet.s})`}>
                  <ShadowEdgePath d="M -140 12 Q -110 -18 90 -16 L 145 0 L 90 18 Q -110 20 -140 12 Z" fill="#E2E8F0" baseWidth={3.8} />
                  <ShadowEdgePath d="M -30 -4 L 40 -72 L 62 -72 L 18 -4 Z" fill="#CBD5E1" baseWidth={3.2} />
                  <ShadowEdgePath d="M -135 6 L -158 -52 L -132 -52 L -105 6 Z" fill="#EF4444" baseWidth={3.2} />
                </g>
              ))}
              <CitizenHeroRig
                frame={frame}
                role="citizen"
                pose="hands_on_head"
                expression="worried"
                facing="front"
                gazeX={2}
                gazeY={-4}
                squint={0.14}
                talkOpen={talkOpen}
                browLift={browLift}
                blinkSeed={19}
                showLowerBody={false}
                x={415}
                y={1445}
                scale={2.08}
              />
            </g>
          )}
          <PerspectiveGridDeck y={horizonY} topColor="#FACC15" bodyTopColor="#4C0519" bodyBottomColor="#090D16" accentColor="#FACC15" />
        </g>
      }
    />
  );
};

/* ---------------- SCENE 4: HOUR 8 (HOSPITAL ER CORRIDOR -> PHARMACY LASER -> LOW-ANGLE CRANE) ---------------- */
const Scene4HourEightHospitals: React.FC<{
  frame: number;
  parallaxX: number;
  talkOpen: number;
  browLift: number;
}> = ({ frame, parallaxX, talkOpen, browLift }) => {
  const uid = useId().replace(/:/g, "");
  const mat = cinemaMaterialIds(uid);
  const horizonY = INTERNET_SHUTDOWN_SCENE_HORIZONS.hour_eight_hospitals;
  const sub = frame < 119 ? "hospital" : frame < 162 ? "pharmacy" : "port";
  const craneSway = Math.sin(frame * 0.08) * 1.4;

  return (
    <DepthStageLayer
      cameraX={parallaxX}
      frame={frame}
      moteColor="#7DD3FC"
      foregroundPreset={sub === "hospital" ? "hospital_corridor" : sub === "port" ? "port_railing" : "none"}
      background={
        sub === "port" ? (
          <g>
            <SmoothAtmosphereBackdrop
              topColor="#041524"
              midColor="#0C4A6E"
              bottomColor="#1E293B"
              glowColor="#38BDF8"
              spotlightX={460}
              beamColor="rgba(125, 211, 252, 0.25)"
            />
            <DarkCitySkyline horizonY={horizonY} litColor="#38BDF8" windowOpacity={0.12} rimHighlightColor="#334155" />
          </g>
        ) : (
          <g>
            {/* Full Architectural Hospital / Pharmacy Corridor Interior (ZERO stray wireframe border!) */}
            <SmoothAtmosphereBackdrop
              topColor="#062333"
              midColor="#0E5168"
              bottomColor="#13263A"
              glowColor="#38BDF8"
              spotlightX={540}
              beamColor="rgba(186, 230, 253, 0.28)"
            />
            {/* Corridor Ceiling Lights & Dado Trim */}
            <rect x={-160} y={980} width={1400} height={24} fill="#082F49" opacity={0.78} />
            {[290, 540, 790].map((cx, ci) => (
              <rect key={`clight-${ci}`} x={cx - 80} y={240} width={160} height={18} rx={9} fill="#E0F2FE" opacity={0.55} />
            ))}
            {/* Wall Mounted Heart-Monitor Panel & Emergency Door Frame */}
            <rect x={140} y={530} width={210} height={490} rx={8} fill="#082F49" opacity={0.72} />
            <circle cx={245} cy={705} r={26} fill="#DC2626" opacity={0.75} />
            <rect x={232} y={699} width={26} height={12} fill="#FFFFFF" opacity={0.85} />
            <rect x={239} y={692} width={12} height={26} fill="#FFFFFF" opacity={0.85} />
          </g>
        )
      }
      midground={
        <g>
          {sub === "hospital" ? (
            <g>
              <CinemaMaterialDefs uid={uid} metalLight="#475569" metalDark="#1E293B" />
              <RimLightOverlay
                sourceX={540}
                sourceY={520}
                targetX={320}
                targetY={1232}
                targetScale={1.48}
                facingSide="right"
                color="#38BDF8"
                intensity={0.76}
              />
              {/* Wall Vitals Monitor Flashing Flat OFFLINE */}
              <g transform="translate(520, 625)">
                <ExtrudedDepthShell x={-125} y={-76} w={250} h={152} depthX={12} depthY={-9} sideColor="#0F172A" topColor="#475569" />
                <ShadowEdgeRect x={-125} y={-76} width={250} height={152} rx={12} fill={`url(#${mat.metal})`} baseWidth={3.8} />
                <rect x={-108} y={-60} width={216} height={120} rx={6} fill="#090D16" />
                <polyline points="-94,10 -46,10 -28,-32 -12,24 6,10 96,10" fill="none" stroke="#EF4444" strokeWidth={4} />
                <text x={0} y={-24} textAnchor="middle" fontFamily="monospace" fontSize={18} fontWeight={900} fill="#FCA5A5">
                  EHR SYSTEM OFFLINE
                </text>
              </g>
              {/* Nurses' Station Desk + Stacked Manila Paper Charts */}
              <g transform={`translate(720, ${horizonY - 8})`}>
                <SoftContactShadow cx={0} cy={6} rx={168} ry={22} opacity={0.58} />
                <ExtrudedDepthShell x={-150} y={-260} w={300} h={260} depthX={16} depthY={-12} sideColor="#1E293B" topColor="#64748B" />
                <ShadowEdgeRect x={-150} y={-260} width={300} height={260} rx={10} fill={`url(#${mat.metal})`} baseWidth={4} />
                {[0, 1, 2, 3].map((st) => (
                  <g key={`pf-${st}`}>
                    <ShadowEdgeRect
                      x={-110 + st * 4}
                      y={-305 - st * 28}
                      width={220}
                      height={32}
                      rx={4}
                      fill={st % 2 === 0 ? "#FEF3C7" : "#FFFFFF"}
                      baseWidth={2.6}
                    />
                    <rect x={-96 + st * 4} y={-297 - st * 28} width={62} height={8} rx={2} fill={st % 2 === 0 ? "#0284C7" : "#EF4444"} />
                  </g>
                ))}
              </g>
              <CitizenHeroRig
                frame={frame}
                role="medic"
                pose="write_clipboard"
                expression="worried"
                facing="right"
                gazeX={2}
                gazeY={2}
                squint={0.14}
                talkOpen={talkOpen}
                browLift={browLift}
                x={320}
                y={1232}
                scale={1.48}
              />
            </g>
          ) : sub === "pharmacy" ? (
            <g>
              <RimLightOverlay
                sourceX={675}
                sourceY={1040}
                targetX={285}
                targetY={1232}
                targetScale={1.48}
                facingSide="right"
                color="#EF4444"
                intensity={0.85}
              />
              <PharmacyScannerProp x={675} y={horizonY - 6} scale={1.25} frame={frame} />
              <CitizenHeroRig
                frame={frame}
                role="medic"
                pose="lean_over_counter"
                expression="stern"
                facing="right"
                gazeX={3}
                gazeY={0}
                talkOpen={talkOpen}
                browLift={browLift}
                blinkSeed={41}
                x={285}
                y={1232}
                scale={1.48}
              />
            </g>
          ) : (
            <g>
              {/* Dramatic Low-Angle Shot Looking Up At Towering Gantry Crane */}
              <g transform="translate(300, 1456) rotate(-2)">
                <ShadowEdgeRect x={-38} y={-920} width={76} height={920} rx={4} fill="#F59E0B" baseWidth={4} />
                {[-820, -680, -540, -400, -260, -120].map((ly, idx) => (
                  <path key={`truss-${idx}`} d={`M -32 ${ly} L 32 ${ly + 120} M 32 ${ly} L -32 ${ly + 120}`} stroke={WARM_INK} strokeWidth={4.5} />
                ))}
                <ShadowEdgeRect x={-120} y={-935} width={860} height={54} rx={4} fill="#D97706" baseWidth={4.2} />
                <ShadowEdgeRect x={-56} y={-880} width={112} height={72} rx={6} fill="#334155" baseWidth={3.6} />
                <line x1={0} y1={-1035} x2={590} y2={-935} stroke={WARM_INK} strokeWidth={8} />
                <line x1={0} y1={-1035} x2={-105} y2={-935} stroke={WARM_INK} strokeWidth={8} />
                <g transform={`translate(455, -880) rotate(${craneSway.toFixed(2)})`}>
                  <line x1={-14} y1={0} x2={-14} y2={285} stroke="#CBD5E1" strokeWidth={5} />
                  <line x1={14} y1={0} x2={14} y2={285} stroke="#CBD5E1" strokeWidth={5} />
                  <ShadowEdgeRect x={-32} y={285} width={64} height={36} rx={4} fill="#FACC15" baseWidth={3} />
                  <ShadowEdgeRect x={-130} y={320} width={260} height={130} rx={6} fill="#DC2626" baseWidth={4.2} />
                  {[-90, -45, 0, 45, 90].map((rx, ri) => (
                    <line key={`crib1-${ri}`} x1={rx} y1={335} x2={rx} y2={435} stroke="#7F1D1D" strokeWidth={4} />
                  ))}
                </g>
              </g>
            </g>
          )}
          <PerspectiveGridDeck y={horizonY} topColor="#38BDF8" bodyTopColor="#0E7490" bodyBottomColor="#082F49" accentColor="#38BDF8" />
        </g>
      }
    />
  );
};

/* ---------------- SCENE 5: HOUR 18 (VHF RADIO WAVEFORM -> LOW-ANGLE ARC SNAP -> WATER MANIFOLD) ---------------- */
const Scene5HourEighteenGrid: React.FC<{
  frame: number;
  parallaxX: number;
  talkOpen: number;
  browLift: number;
  waveformBars: number[];
}> = ({ frame, parallaxX, talkOpen, browLift, waveformBars }) => {
  const uid = useId().replace(/:/g, "");
  const mat = cinemaMaterialIds(uid);
  const horizonY = INTERNET_SHUTDOWN_SCENE_HORIZONS.hour_eighteen_grid;
  const sub = frame < 106 ? "radio" : frame < 135 ? "power" : "water";

  return (
    <DepthStageLayer
      cameraX={parallaxX}
      frame={frame}
      moteColor={sub === "power" ? "#7DD3FC" : "#FACC15"}
      foregroundPreset={sub === "radio" ? "control_console" : "none"}
      background={
        <g>
          <SmoothAtmosphereBackdrop
            topColor="#1C1917"
            midColor={sub === "power" ? "#1E293B" : "#78350F"}
            bottomColor="#D97706"
            glowColor={sub === "power" ? "#38BDF8" : "#F59E0B"}
            spotlightX={540}
            beamColor={sub === "power" ? "rgba(125, 211, 252, 0.34)" : "rgba(251, 191, 36, 0.28)"}
          />
          {sub === "power" ? (
            <g opacity={0.45}>
              <ellipse cx={250} cy={420} rx={210} ry={65} fill="#0F172A" />
              <ellipse cx={790} cy={380} rx={240} ry={74} fill="#0F172A" />
            </g>
          ) : null}
        </g>
      }
      midground={
        <g>
          {sub === "radio" ? (
            <g>
              <CinemaMaterialDefs uid={uid} metalLight="#475569" metalDark="#0F172A" />
              <RimLightOverlay
                sourceX={715}
                sourceY={660}
                targetX={330}
                targetY={1228}
                targetScale={1.48}
                facingSide="right"
                color="#FACC15"
                intensity={0.78}
              />
              <g transform="translate(715, 650)">
                <ExtrudedDepthShell x={-165} y={-150} w={330} h={310} depthX={16} depthY={-12} sideColor="#0F172A" topColor="#475569" />
                <ShadowEdgeRect x={-165} y={-150} width={330} height={310} rx={18} fill={`url(#${mat.metal})`} baseWidth={4.5} />
                <circle cx={-68} cy={-40} r={54} fill="#FEF3C7" stroke={WARM_INK} strokeWidth={4} />
                <line x1={-68} y1={-40} x2={-105} y2={-14} stroke="#EF4444" strokeWidth={6} strokeLinecap="round" />
                {/* Live VHF Waveform Synced To Spoken Envelope */}
                <rect x={6} y={-90} width={132} height={96} rx={10} fill="#090D16" stroke="#334155" strokeWidth={3} />
                {waveformBars.map((barVal, bi) => {
                  const bh = Math.round(12 + barVal * 52);
                  return (
                    <rect
                      key={`wb-${bi}`}
                      x={20 + bi * 18}
                      y={-18 - bh}
                      width={11}
                      height={bh}
                      rx={3}
                      fill="#52E5A8"
                    />
                  );
                })}
                <rect x={-125} y={48} width={250} height={68} rx={10} fill="#450A0A" stroke="#EF4444" strokeWidth={3} />
                <text x={0} y={92} textAnchor="middle" fontFamily="monospace" fontSize={26} fontWeight={900} fill="#FCA5A5">
                  SYNC LOST
                </text>
              </g>
              <CitizenHeroRig
                frame={frame}
                role="engineer"
                pose="hold_walkie"
                expression="stern"
                facing="right"
                gazeX={3}
                gazeY={-3}
                talkOpen={talkOpen}
                browLift={browLift}
                x={330}
                y={1228}
                scale={1.48}
              />
            </g>
          ) : sub === "power" ? (
            <g>
              {/* Dramatic Low-Angle Upward Shot On Snapping Transmission Towers */}
              <RimLightOverlay sourceX={530} sourceY={720} color="#7DD3FC" intensity={0.95} radius={460} />
              {[
                { px: 280, skew: -8 },
                { px: 790, skew: 8 },
              ].map((tw, ti) => (
                <g key={`pylon-${ti}`} transform={`translate(${tw.px}, ${horizonY}) skewX(${tw.skew})`}>
                  <SoftContactShadow cx={0} cy={6} rx={145} ry={22} opacity={0.6} />
                  <ExtrudedDepthShell x={-115} y={-44} w={230} h={44} depthX={14} depthY={-10} sideColor="#1E293B" topColor="#64748B" />
                  <ShadowEdgeRect x={-115} y={-44} width={230} height={44} rx={6} fill="#334155" baseWidth={3.6} />
                  <path
                    d="M -90 -44 L 0 -860 L 90 -44 M -150 -620 L 150 -620 M -120 -380 L 120 -380 M -80 -195 L 80 -380 M 80 -195 L -80 -380 M -62 -460 L 62 -620 M 62 -460 L -62 -620"
                    fill="none"
                    stroke={WARM_INK}
                    strokeWidth={18}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  <path
                    d="M -90 -44 L 0 -860 L 90 -44 M -150 -620 L 150 -620 M -120 -380 L 120 -380 M -80 -195 L 80 -380 M 80 -195 L -80 -380 M -62 -460 L 62 -620 M 62 -460 L -62 -620"
                    fill="none"
                    stroke="#CBD5E1"
                    strokeWidth={10}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  {[-150, 150].map((cx, ci) => (
                    <g key={`ins-${ci}`} transform={`translate(${cx}, -620)`}>
                      <line x1={0} y1={0} x2={0} y2={42} stroke={WARM_INK} strokeWidth={8} />
                      <ellipse cx={0} cy={14} rx={14} ry={6} fill="#0EA5E9" stroke={WARM_INK} strokeWidth={2.5} />
                      <ellipse cx={0} cy={28} rx={14} ry={6} fill="#0EA5E9" stroke={WARM_INK} strokeWidth={2.5} />
                      <circle cx={0} cy={44} r={12} fill="#EF4444" stroke={WARM_INK} strokeWidth={3} />
                    </g>
                  ))}
                </g>
              ))}
              {/* Cyan-White Plasma Arc + Falling Embers */}
              <path d="M 395 855 L 475 805 L 525 895 L 585 820 L 660 855" fill="none" stroke="#38BDF8" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" opacity={0.65} />
              <path d="M 395 855 L 475 805 L 525 895 L 585 820 L 660 855" fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
              {[0, 1, 2, 3, 4].map((ei) => {
                const fall = ((frame - 106) * 26 + ei * 42) % 340;
                return (
                  <circle
                    key={`emb-${ei}`}
                    cx={460 + ei * 42}
                    cy={860 + fall}
                    r={6 - (ei % 2) * 2}
                    fill={ei % 2 === 0 ? "#FEF08A" : "#38BDF8"}
                  />
                );
              })}
            </g>
          ) : (
            <g>
              <CinemaMaterialDefs uid={uid} metalLight="#475569" metalDark="#1E293B" />
              <g transform={`translate(540, ${horizonY - 12})`}>
                <SoftContactShadow cx={0} cy={8} rx={250} ry={28} opacity={0.64} />
                <ExtrudedDepthShell x={-325} y={-270} w={130} h={72} depthX={14} depthY={-10} sideColor="#1E293B" topColor="#94A3B8" />
                <ShadowEdgeRect x={-325} y={-270} width={130} height={72} rx={6} fill={`url(#${mat.metal})`} baseWidth={3.8} />
                <ShadowEdgeRect x={-232} y={-284} width={28} height={100} rx={4} fill="#64748B" baseWidth={3.2} />
                <ExtrudedDepthShell x={195} y={-270} w={130} h={72} depthX={14} depthY={-10} sideColor="#1E293B" topColor="#94A3B8" />
                <ShadowEdgeRect x={195} y={-270} width={130} height={72} rx={6} fill={`url(#${mat.metal})`} baseWidth={3.8} />
                <ShadowEdgeRect x={204} y={-284} width={28} height={100} rx={4} fill="#64748B" baseWidth={3.2} />
                <ExtrudedDepthShell x={-195} y={-445} w={390} h={445} depthX={20} depthY={-16} sideColor="#1E293B" topColor="#64748B" />
                <ShadowEdgeRect x={-195} y={-445} width={390} height={445} rx={14} fill={`url(#${mat.metal})`} baseWidth={4.5} />
                <ShadowEdgeRect x={-230} y={-520} width={460} height={74} rx={12} fill="#0284C7" baseWidth={4.2} />
                <ShadowEdgeRect x={-32} y={-655} width={64} height={135} rx={6} fill="#475569" baseWidth={3.6} />
                <circle cx={0} cy={-680} r={82} fill="none" stroke={WARM_INK} strokeWidth={24} />
                <circle cx={0} cy={-680} r={82} fill="none" stroke="#EF4444" strokeWidth={15} />
                <line x1={-82} y1={-680} x2={82} y2={-680} stroke="#EF4444" strokeWidth={11} />
                <line x1={0} y1={-762} x2={0} y2={-598} stroke="#EF4444" strokeWidth={11} />
                <circle cx={0} cy={-310} r={72} fill="#FEF3C7" stroke={WARM_INK} strokeWidth={4} />
                <line x1={0} y1={-310} x2={-44} y2={-272} stroke="#EF4444" strokeWidth={7} strokeLinecap="round" />
                <rect x={-110} y={-215} width={220} height={54} rx={8} fill="#7F1D1D" stroke="#EF4444" strokeWidth={3} />
                <text x={0} y={-180} textAnchor="middle" fontFamily="monospace" fontSize={22} fontWeight={900} fill="#FCA5A5">
                  FIBER OFFLINE
                </text>
              </g>
            </g>
          )}
          <PerspectiveGridDeck y={horizonY} topColor="#F59E0B" bodyTopColor="#451A03" bodyBottomColor="#1C1917" accentColor="#FACC15" />
        </g>
      }
    />
  );
};

/* ---------------- SCENE 6: HOUR 30 (SMART LOCK -> MOONLIT QUIET INTERSECTION -> WARM PORCH NEIGHBORS) ---------------- */
const Scene6HourThirtyAnalog: React.FC<{
  frame: number;
  parallaxX: number;
  talkOpen: number;
  browLift: number;
}> = ({ frame, parallaxX, talkOpen, browLift }) => {
  const uid = useId().replace(/:/g, "");
  const mat = cinemaMaterialIds(uid);
  const horizonY = INTERNET_SHUTDOWN_SCENE_HORIZONS.hour_thirty_analog;
  const sub = frame < 69 ? "lock" : frame < 126 ? "quiet" : "neighbors";

  return (
    <DepthStageLayer
      cameraX={parallaxX}
      frame={frame}
      moteColor={sub === "neighbors" ? "#FDE047" : "#93C5FD"}
      foregroundPreset={sub === "quiet" ? "street_curb" : "none"}
      background={
        sub === "lock" ? (
          <g>
            <SmoothAtmosphereBackdrop
              topColor="#0F172A"
              midColor="#334155"
              bottomColor="#1E293B"
              glowColor="#EF4444"
              spotlightX={690}
            />
            <polygon points="340,410 740,410 830,1456 250,1456" fill="#090D16" opacity={0.45} />
          </g>
        ) : sub === "quiet" ? (
          <g>
            {/* High-Contrast Moonlit Twilight Street */}
            <SmoothAtmosphereBackdrop
              topColor="#0D2246"
              midColor="#1D4470"
              bottomColor="#1E293B"
              glowColor="#93C5FD"
              spotlightX={220}
            />
            {/* Clean Pure-Path Crescent Moon Over Rooftops */}
            <g transform="translate(220, 390)">
              <path d="M -18 -46 A 48 48 0 1 0 36 28 A 38 38 0 1 1 -18 -46 Z" fill="#E0F2FE" opacity={0.92} />
            </g>
            <DarkCitySkyline horizonY={horizonY} litColor="#38BDF8" windowOpacity={0.14} rimHighlightColor="#93C5FD" />
          </g>
        ) : (
          <g>
            {/* Warm Porchlight Dusk Brownstone Steps */}
            <SmoothAtmosphereBackdrop
              topColor="#1C1917"
              midColor="#57341B"
              bottomColor="#B45309"
              glowColor="#FACC15"
              spotlightX={540}
              beamColor="rgba(253, 224, 71, 0.36)"
            />
            <DarkCitySkyline horizonY={horizonY} litColor="#FEF08A" windowOpacity={0.4} rimHighlightColor="#64748B" />
          </g>
        )
      }
      midground={
        <g>
          {sub === "lock" ? (
            <g>
              <CinemaMaterialDefs uid={uid} metalLight="#475569" metalDark="#1E293B" />
              <RimLightOverlay
                sourceX={690}
                sourceY={615}
                targetX={345}
                targetY={1226}
                targetScale={1.48}
                facingSide="right"
                color="#EF4444"
                intensity={0.82}
              />
              {[
                { x: 45, w: 250, h: 520, wall: "#475569", tag: "4B", knobX: 252 },
                { x: 785, w: 250, h: 540, wall: "#334155", tag: "4C", knobX: 828 },
              ].map((b, i) => (
                <g key={`apt-${i}`}>
                  <ExtrudedDepthShell x={b.x} y={horizonY - b.h} w={b.w} h={b.h} depthX={16} depthY={-12} sideColor="#1E293B" topColor="#64748B" />
                  <ShadowEdgeRect x={b.x} y={horizonY - b.h} width={b.w} height={b.h} rx={6} fill={b.wall} baseWidth={4} />
                  <rect x={b.x + 28} y={horizonY - b.h + 36} width={b.w - 56} height={190} rx={6} fill="rgba(15, 23, 42, 0.25)" stroke="#1E293B" strokeWidth={3} />
                  <rect x={b.x + 28} y={horizonY - b.h + 254} width={b.w - 56} height={210} rx={6} fill="rgba(15, 23, 42, 0.25)" stroke="#1E293B" strokeWidth={3} />
                  <circle cx={b.knobX} cy={horizonY - b.h + 245} r={11} fill="#FACC15" stroke={WARM_INK} strokeWidth={3} />
                  <text x={b.x + b.w / 2} y={horizonY - b.h + 142} textAnchor="middle" fontFamily="ArchivoBlack, Impact, sans-serif" fontSize={32} fontWeight={900} fill="#94A3B8" opacity={0.65}>
                    {b.tag}
                  </text>
                </g>
              ))}
              <g transform="translate(690, 620)">
                <ExtrudedDepthShell x={-120} y={-165} w={240} h={330} depthX={14} depthY={-10} sideColor="#0F172A" topColor="#475569" />
                <ShadowEdgeRect x={-120} y={-165} width={240} height={330} rx={24} fill={`url(#${mat.metal})`} baseWidth={4.5} />
                <rect x={-82} y={-130} width={164} height={95} rx={10} fill="#7F1D1D" />
                <text x={0} y={-74} textAnchor="middle" fontFamily="ArchivoBlack, Impact, sans-serif" fontSize={28} fontWeight={900} fill="#FFFFFF">
                  DEAD LOCK
                </text>
                {[0, 1, 2].map((row) =>
                  [0, 1, 2].map((col) => (
                    <circle key={`kp-${row}-${col}`} cx={-48 + col * 48} cy={10 + row * 44} r={14} fill="#475569" stroke={WARM_INK} strokeWidth={2.5} />
                  ))
                )}
                <GlassSheenStrip x={-82} y={-130} w={164} h={95} opacity={0.18} />
              </g>
              <CitizenHeroRig
                frame={frame}
                role="citizen"
                pose="check_pocket"
                expression="worried"
                facing="front"
                gazeX={2}
                gazeY={-2}
                squint={0.14}
                talkOpen={talkOpen}
                browLift={browLift}
                x={345}
                y={1226}
                scale={1.48}
              />
            </g>
          ) : sub === "quiet" ? (
            <g>
              {/* High-Contrast Dead Cantilever Traffic Signal With Glass Lens Highlights */}
              <g transform="translate(215, 1454)" opacity={0.72}>
                <ShadowEdgeRect x={-8} y={-440} width={16} height={440} rx={3} fill="#475569" baseWidth={2.5} />
                <path d="M 0 -440 Q 45 -470 95 -450" fill="none" stroke="#64748B" strokeWidth={8} strokeLinecap="round" />
                <ellipse cx={95} cy={-444} rx={22} ry={9} fill="#1E293B" stroke={WARM_INK} strokeWidth={2.5} />
              </g>
              <g transform={`translate(690, ${horizonY})`}>
                <SoftContactShadow cx={0} cy={6} rx={95} ry={18} opacity={0.6} />
                <ExtrudedDepthShell x={-52} y={-150} w={104} h={150} depthX={12} depthY={-9} sideColor="#0F172A" topColor="#93C5FD" />
                <ShadowEdgeRect x={-52} y={-150} width={104} height={150} rx={8} fill="#334155" baseWidth={3.4} />
                <ExtrudedDepthShell x={-18} y={-760} w={36} h={610} depthX={10} depthY={-8} sideColor="#1E293B" topColor="#94A3B8" />
                <ShadowEdgeRect x={-18} y={-760} width={36} height={610} rx={4} fill="#64748B" baseWidth={3.5} />
                <ShadowEdgeRect x={-395} y={-740} width={410} height={28} rx={6} fill="#64748B" baseWidth={3.6} />
                <g transform="translate(-195, -726)">
                  <ExtrudedDepthShell x={-120} y={-42} w={240} h={84} depthX={12} depthY={-9} sideColor="#020617" topColor="#475569" />
                  <ShadowEdgeRect x={-120} y={-42} width={240} height={84} rx={12} fill="#1E293B" baseWidth={4} />
                  {[-68, 0, 68].map((lx, idx) => (
                    <g key={`hl-${idx}`}>
                      <circle cx={lx} cy={0} r={22} fill="#090D16" stroke="#64748B" strokeWidth={3} />
                      <path d={`M ${lx - 11} -9 A 14 14 0 0 1 ${lx + 6} -12`} fill="none" stroke="#93C5FD" strokeWidth={3} strokeLinecap="round" opacity={0.65} />
                    </g>
                  ))}
                </g>
                <ExtrudedDepthShell x={-54} y={-795} w={108} h={240} depthX={14} depthY={-10} sideColor="#020617" topColor="#475569" />
                <ShadowEdgeRect x={-54} y={-795} width={108} height={240} rx={14} fill="#1E293B" baseWidth={4.2} />
                {[-745, -675, -605].map((ly, idx) => (
                  <g key={`tl-${idx}`}>
                    <circle cx={0} cy={ly} r={24} fill="#090D16" stroke="#64748B" strokeWidth={3} />
                    <path d={`M -11 ${ly - 10} A 14 14 0 0 1 6 ${ly - 13}`} fill="none" stroke="#93C5FD" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
                  </g>
                ))}
              </g>
            </g>
          ) : (
            <g>
              <RimLightOverlay
                sourceX={540}
                sourceY={520}
                targetX={340}
                targetY={1232}
                targetScale={1.52}
                facingSide="right"
                color="#FACC15"
                intensity={0.65}
              />
              <CitizenHeroRig
                frame={frame}
                role="citizen"
                pose="hold_flyer"
                expression="confident"
                facing="right"
                gazeX={3}
                gazeY={0}
                talkOpen={talkOpen}
                browLift={browLift}
                blinkSeed={13}
                x={340}
                y={1232}
                scale={1.52}
              />
              <CitizenHeroRig
                frame={frame}
                role="neighbor"
                pose="open_wave_clean"
                expression="confident"
                facing="left"
                gazeX={-3}
                gazeY={0}
                blinkSeed={29}
                x={735}
                y={1232}
                scale={1.52}
              />
            </g>
          )}
          <PerspectiveGridDeck y={horizonY} topColor="#94A3B8" bodyTopColor="#1E293B" bodyBottomColor="#090D16" accentColor="#52E5A8" />
        </g>
      }
    />
  );
};

/* ---------------- SCENE 7: HOUR 42 (MACRO SUBSEA BREAKER -> SURGE GLOBE -> CRISP 503 CRASH) ---------------- */
const Scene7HourFortytwoReboot: React.FC<{
  frame: number;
  parallaxX: number;
  talkOpen: number;
  browLift: number;
}> = ({ frame, parallaxX, talkOpen, browLift }) => {
  const uid = useId().replace(/:/g, "");
  const mat = cinemaMaterialIds(uid);
  const horizonY = INTERNET_SHUTDOWN_SCENE_HORIZONS.hour_fortytwo_reboot;
  const sub = frame < 103 ? "reboot" : frame < 159 ? "surge" : "crash";

  return (
    <DepthStageLayer
      cameraX={parallaxX}
      frame={frame}
      moteColor={sub === "crash" ? "#FCA5A5" : "#38BDF8"}
      foregroundPreset={sub === "reboot" ? "control_console" : "none"}
      background={
        <SmoothAtmosphereBackdrop
          topColor="#04182B"
          midColor={sub === "reboot" ? "#065F46" : "#0369A1"}
          bottomColor={sub === "crash" ? "#7F1D1D" : "#0C4A6E"}
          glowColor={sub === "crash" ? "#EF4444" : sub === "reboot" ? "#34D399" : "#38BDF8"}
          spotlightX={540}
          beamColor={sub === "reboot" ? "rgba(52, 211, 153, 0.3)" : "rgba(250, 204, 21, 0.28)"}
        />
      }
      midground={
        <g>
          {sub === "reboot" ? (
            <g>
              <CinemaMaterialDefs uid={uid} metalLight="#475569" metalDark="#0F172A" />
              <RimLightOverlay
                sourceX={660}
                sourceY={640}
                targetX={330}
                targetY={1226}
                targetScale={1.48}
                facingSide="right"
                color="#34D399"
                intensity={0.82}
              />
              {/* Multi-Core Pressurized Glass Underwater Fiber Trunk + Animated Packets */}
              <path d="M -140 725 Q 340 595 645 655 T 1220 555" fill="none" stroke={WARM_INK} strokeWidth={58} strokeLinecap="round" />
              <path d="M -140 725 Q 340 595 645 655 T 1220 555" fill="none" stroke="#F59E0B" strokeWidth={40} strokeLinecap="round" />
              <path d="M -140 725 Q 340 595 645 655 T 1220 555" fill="none" stroke="#38BDF8" strokeWidth={16} strokeLinecap="round" />
              {[0, 1, 2, 3].map((pi) => {
                const px = ((frame * 22 + pi * 260) % 1160) - 40;
                const py = 655 + Math.sin(px * 0.008) * 38;
                return <circle key={`fp-${pi}`} cx={px} cy={py} r={18} fill="#FEF08A" stroke="#34D399" strokeWidth={5} />;
              })}
              {/* Brushed Steel Industrial Breaker Console */}
              <g transform={`translate(665, ${horizonY - 8})`}>
                <SoftContactShadow cx={0} cy={8} rx={135} ry={22} opacity={0.62} />
                <ExtrudedDepthShell x={-110} y={-430} w={220} h={430} depthX={16} depthY={-12} sideColor="#0F172A" topColor="#475569" />
                <ShadowEdgeRect x={-110} y={-430} width={220} height={430} rx={14} fill={`url(#${mat.metal})`} baseWidth={4.2} />
                <rect x={-78} y={-392} width={156} height={82} rx={8} fill="#064E3B" stroke="#34D399" strokeWidth={3} />
                <text x={0} y={-342} textAnchor="middle" fontFamily="monospace" fontSize={23} fontWeight={900} fill="#6EE7B7">
                  REBOOT ON
                </text>
                <line x1={-125} y1={-252} x2={-58} y2={-315} stroke="#FACC15" strokeWidth={15} strokeLinecap="round" />
                <circle cx={-125} cy={-252} r={20} fill="#EF4444" stroke={WARM_INK} strokeWidth={3.5} />
                <GlassSheenStrip x={-110} y={-430} w={220} h={430} opacity={0.09} />
              </g>
              <CitizenHeroRig
                frame={frame}
                role="engineer"
                pose="pull_lever"
                expression="confident"
                facing="right"
                gazeX={2}
                gazeY={-4}
                talkOpen={talkOpen}
                browLift={browLift}
                blinkSeed={31}
                x={330}
                y={1226}
                scale={1.48}
              />
            </g>
          ) : sub === "surge" ? (
            <g>
              <circle cx={540} cy={760} r={270 + ((frame * 6) % 70)} fill="none" stroke="#FACC15" strokeWidth={4} opacity={0.35} />
              <GlobalNetworkGlobeProp x={540} y={760} radius={225} frame={frame} offlineRatio={0.2} />
              {[-260, -140, 140, 260].map((dx, i) => (
                <g key={`pkt-${i}`} transform={`translate(${540 + dx}, ${455 + (frame * 12 + i * 50) % 160})`}>
                  <ShadowEdgePath d="M -20 -34 L 20 -34 L 20 8 L 38 8 L 0 46 L -38 8 L -20 8 Z" fill="#FACC15" baseWidth={3} />
                </g>
              ))}
            </g>
          ) : (
            <g>
              {/* Clear Server Meltdown: Blinking Brushed Racks, Snapped Yellow Fiber Cords & Jagged Crash Lightning */}
              <RimLightOverlay sourceX={540} sourceY={720} color="#EF4444" intensity={0.9} radius={440} />
              <ServerRackProp x={345} y={horizonY - 8} scale={1.16} frame={frame} alertMode={true} />
              <ServerRackProp x={735} y={horizonY - 8} scale={1.16} frame={frame + 6} alertMode={true} />
              {/* Snapping Severed Patch Fiber Cords Cleanly Above Caption Zone */}
              <path d="M 455 1130 Q 492 1168 486 1205" fill="none" stroke="#FACC15" strokeWidth={8} strokeLinecap="round" />
              <circle cx={486} cy={1208} r={7} fill="#EF4444" stroke={WARM_INK} strokeWidth={2.5} />
              <path d="M 625 1110 Q 588 1152 594 1192" fill="none" stroke="#FACC15" strokeWidth={8} strokeLinecap="round" />
              <circle cx={594} cy={1195} r={7} fill="#EF4444" stroke={WARM_INK} strokeWidth={2.5} />
              {/* Jagged Crimson & Gold Crash Lightning Bolts Above Racks */}
              {[345, 540, 735].map((lx, bi) => (
                <g key={`cbolt-${bi}`} transform={`translate(${lx}, 845)`}>
                  <path
                    d="M -18 -90 L 18 -38 L -8 -26 L 24 44"
                    fill="none"
                    stroke={WARM_INK}
                    strokeWidth={16}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M -18 -90 L 18 -38 L -8 -26 L 24 44"
                    fill="none"
                    stroke={bi === 1 ? "#FACC15" : "#EF4444"}
                    strokeWidth={9}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              ))}
              <g transform="translate(540, 560)">
                <ShadowEdgeRect x={-165} y={-40} width={330} height={80} rx={20} fill="#DC2626" baseWidth={4.5} />
                <text x={0} y={13} textAnchor="middle" fontFamily="ArchivoBlack, Impact, sans-serif" fontSize={38} fontWeight={900} fill="#FFFFFF">
                  503 CRASH x2
                </text>
              </g>
            </g>
          )}
          <PerspectiveGridDeck y={horizonY} topColor="#38BDF8" bodyTopColor="#0C4A6E" bodyBottomColor="#082F49" accentColor="#FACC15" />
        </g>
      }
    />
  );
};

/* ---------------- SCENE 8: CLEAN CTA CLOSER (NO STRAY ORB, NO PHONE IN HAND, WIDE WAVE CLEAR OF FACE) ---------------- */
const Scene8ClosingPunch: React.FC<{
  frame: number;
  likePopLocalFrame: number;
  parallaxX: number;
  talkOpen: number;
  browLift: number;
}> = ({ frame, likePopLocalFrame, parallaxX, talkOpen, browLift }) => {
  const horizonY = INTERNET_SHUTDOWN_SCENE_HORIZONS.closing_punch;
  const isCutB = frame >= 61;
  const cardPop = Math.max(0.8, springPopScale(frame, 61, 30, 12, 220));

  return (
    <DepthStageLayer
      cameraX={parallaxX}
      frame={frame}
      moteColor="#FEF08A"
      background={
        <g>
          <SmoothAtmosphereBackdrop
            topColor="#0F172A"
            midColor="#1D4ED8"
            bottomColor="#38BDF8"
            glowColor="#52E5A8"
            spotlightX={540}
            beamColor="rgba(56, 189, 248, 0.25)"
          />
          <DarkCitySkyline horizonY={horizonY} litColor="#FEF08A" windowOpacity={0.34} rimHighlightColor="#60A5FA" />
        </g>
      }
      midground={
        <g>
          {!isCutB ? (
            <g>
              <RimLightOverlay
                sourceX={540}
                sourceY={520}
                targetX={540}
                targetY={1448}
                targetScale={2.26}
                facingSide="right"
                color="#52E5A8"
                intensity={0.55}
              />
              <HitLikeBadgeProp x={540} y={530} frame={frame} triggerFrame={likePopLocalFrame} />
              <CitizenHeroRig
                frame={frame}
                role="citizen"
                pose="open_wave_clean"
                expression="confident"
                facing="front"
                gazeX={0}
                gazeY={0}
                talkOpen={talkOpen}
                browLift={browLift}
                blinkSeed={7}
                showLowerBody={false}
                x={540}
                y={1448}
                scale={2.26}
              />
            </g>
          ) : (
            <g>
              <g transform={`translate(540, 505) scale(${cardPop.toFixed(3)})`}>
                <ExtrudedDepthShell x={-215} y={-62} w={430} h={124} depthX={14} depthY={-10} sideColor="#CA8A04" topColor="#FEF08A" />
                <ShadowEdgeRect x={-215} y={-62} width={430} height={124} rx={28} fill="#FACC15" baseWidth={4.5} />
                <text x={0} y={-6} textAnchor="middle" fontFamily="ArchivoBlack, Impact, sans-serif" fontSize={36} fontWeight={900} fill={WARM_INK}>
                  WHAT BREAKS
                </text>
                <text x={0} y={38} textAnchor="middle" fontFamily="ArchivoBlack, Impact, sans-serif" fontSize={38} fontWeight={900} fill="#B91C1C">
                  FIRST?
                </text>
              </g>
              <CitizenHeroRig
                frame={frame}
                role="citizen"
                pose="open_wave_clean"
                expression="confident"
                facing="front"
                gazeX={2}
                gazeY={-2}
                talkOpen={talkOpen}
                browLift={browLift}
                blinkSeed={11}
                showLowerBody={false}
                x={540}
                y={1448}
                scale={2.12}
              />
            </g>
          )}
          <PerspectiveGridDeck y={horizonY} topColor="#38BDF8" bodyTopColor="#1E3A8A" bodyBottomColor="#0F172A" accentColor="#52E5A8" />
        </g>
      }
    />
  );
};

export interface InternetShutdownSceneRendererProps {
  sceneId: InternetShutdownSceneId;
  durationFrames: number;
  likePopLocalFrame?: number;
  sceneStartFrame?: number;
  captions?: readonly TimedCaptionLike[];
}

/**
 * 22-cut 2.5D cinema scene stage renderer powered by CinemaFXLayer:
 * 3-plane parallax depth, tactile brushed metal/asphalt fills, diegetic colored rim lights,
 * speech-envelope lip sync, spring overshoot entrances, and transient RGB impact glitches.
 */
export const InternetShutdownSceneRenderer: React.FC<InternetShutdownSceneRendererProps> = ({
  sceneId,
  durationFrames: _durationFrames,
  likePopLocalFrame = 8,
  sceneStartFrame = 0,
  captions = [],
}) => {
  const frame = useCurrentFrame();
  const segments = INTERNET_SHUTDOWN_SUBCUTS[sceneId];
  const activeSeg =
    segments.find((s) => frame >= s.startLocal && frame < s.endLocal) ?? segments[segments.length - 1];
  const activeFrame = Math.max(0, frame - activeSeg.startLocal);
  const activeDur = Math.max(2, activeSeg.endLocal - activeSeg.startLocal);

  const cam = computeShotCamera(activeFrame, activeDur, activeSeg.camera);
  const callout = INTERNET_SHUTDOWN_CALLOUTS[sceneId];
  const impactCues = IMPACT_CUES_BY_SCENE[sceneId] ?? [];
  const speech = computeSpeechEnvelope(sceneStartFrame + frame, captions, 30);

  return (
    <AbsoluteFill style={{ backgroundColor: BLACKOUT_BG[sceneId], overflow: "hidden" }}>
      <ImpactFX
        frame={frame}
        cues={impactCues}
        flashColor={sceneId === "hour_eighteen_grid" ? "#E0F2FE" : "#FCA5A5"}
      >
        <div style={{ width: "100%", height: "100%", transformOrigin: "50% 50%", transform: cam.transform }}>
          {sceneId === "hook_blackout" && (
            <Scene1HookBlackout frame={frame} parallaxX={cam.x} talkOpen={speech.talkOpen} browLift={speech.browLift} />
          )}
          {sceneId === "minute_one_freeze" && (
            <Scene2MinuteOneFreeze frame={frame} parallaxX={cam.x} talkOpen={speech.talkOpen} browLift={speech.browLift} />
          )}
          {sceneId === "hour_two_gridlock" && (
            <Scene3HourTwoGridlock frame={frame} parallaxX={cam.x} talkOpen={speech.talkOpen} browLift={speech.browLift} />
          )}
          {sceneId === "hour_eight_hospitals" && (
            <Scene4HourEightHospitals frame={frame} parallaxX={cam.x} talkOpen={speech.talkOpen} browLift={speech.browLift} />
          )}
          {sceneId === "hour_eighteen_grid" && (
            <Scene5HourEighteenGrid
              frame={frame}
              parallaxX={cam.x}
              talkOpen={speech.talkOpen}
              browLift={speech.browLift}
              waveformBars={speech.waveformBars}
            />
          )}
          {sceneId === "hour_thirty_analog" && (
            <Scene6HourThirtyAnalog frame={frame} parallaxX={cam.x} talkOpen={speech.talkOpen} browLift={speech.browLift} />
          )}
          {sceneId === "hour_fortytwo_reboot" && (
            <Scene7HourFortytwoReboot frame={frame} parallaxX={cam.x} talkOpen={speech.talkOpen} browLift={speech.browLift} />
          )}
          {sceneId === "closing_punch" && (
            <Scene8ClosingPunch
              frame={frame}
              likePopLocalFrame={likePopLocalFrame}
              parallaxX={cam.x}
              talkOpen={speech.talkOpen}
              browLift={speech.browLift}
            />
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
            "linear-gradient(180deg, rgba(9, 13, 24, 0) 0%, rgba(9, 13, 24, 0.42) 34%, rgba(9, 13, 24, 0.72) 100%)",
          pointerEvents: "none",
          zIndex: 25,
        }}
      />
      {callout ? <CurvedCalloutLabel {...callout} stageWidth={1080} stageHeight={1920} /> : null}
    </AbsoluteFill>
  );
};
