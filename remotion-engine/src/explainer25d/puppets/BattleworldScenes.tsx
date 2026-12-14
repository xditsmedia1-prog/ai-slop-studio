import React, { useId } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CurvedCalloutLabel, type CurvedCalloutProps } from "../CurvedCalloutLabel";
import {
  AlienSwarmBugProp,
  BattleworldSurvivorRig,
  RoverThorCorpsRig,
  UltronSentryRig,
  WastelandZombieRig,
} from "./BattleworldPuppetRigs";
import {
  ArcaneSpellCircleProp,
  CollidingEarthsIncursionProp,
  GodEmperorDoomRig,
  PatchworkEarthGlobeProp,
} from "./SecretWarsPuppetRigs";
import {
  ShadowEdgeEllipse,
  ShadowEdgePath,
  ShadowEdgeRect,
  ShotCameraSpec,
  WARM_INK,
  clamp,
  computeShotCamera,
  lerp,
  popOvershoot,
  variableInkStyle,
} from "./puppetCraft";

export const BATTLEWORLD_SCENE_IDS = [
  "patchwork_hook",
  "void_border",
  "god_emperor_throne",
  "thor_corps_law",
  "step_out_of_line",
  "beyond_the_shield",
  "memory_wipe",
  "coldest_truth",
] as const;

export type BattleworldSceneId = (typeof BATTLEWORLD_SCENE_IDS)[number];

export const BATTLEWORLD_DEFAULT_BEAT_FRAMES: Record<BattleworldSceneId | "cta", number> = {
  patchwork_hook: 136,
  void_border: 222,
  god_emperor_throne: 215,
  thor_corps_law: 174,
  step_out_of_line: 208,
  beyond_the_shield: 234,
  memory_wipe: 192,
  coldest_truth: 137,
  cta: 0,
};

export const BATTLEWORLD_SCENE_HORIZONS: Record<BattleworldSceneId, number> = {
  patchwork_hook: 1390,
  void_border: 1402,
  god_emperor_throne: 1396,
  thor_corps_law: 1408,
  step_out_of_line: 1418,
  beyond_the_shield: 1422,
  memory_wipe: 1395,
  coldest_truth: 1392,
};

export interface BattleworldCutPair {
  splitRatio: number;
  cutA: ShotCameraSpec;
  cutB: ShotCameraSpec;
}

export const BATTLEWORLD_SCENE_CAMERAS: Record<BattleworldSceneId, BattleworldCutPair> = {
  patchwork_hook: {
    splitRatio: 0.52,
    cutA: { scaleFrom: 1.0, scaleTo: 1.08, panXFrom: 14, panXTo: -10, panYFrom: 10, panYTo: -6, creepAmpX: 5, creepAmpY: 4, impactFrame: 0, impactStrength: 8 },
    cutB: { scaleFrom: 1.03, scaleTo: 1.13, panXFrom: -8, panXTo: 8, panYFrom: 12, panYTo: -8, creepAmpX: 4, creepAmpY: 3 },
  },
  void_border: {
    splitRatio: 0.44,
    cutA: { scaleFrom: 1.02, scaleTo: 1.12, panXFrom: -12, panXTo: 12, panYFrom: 8, panYTo: -10, arcY: -7, creepAmpX: 5, creepAmpY: 4, impactFrame: 4, impactStrength: 9 },
    cutB: { scaleFrom: 1.10, scaleTo: 1.01, panXFrom: 12, panXTo: -10, panYFrom: -10, panYTo: 12, arcX: 9, creepAmpX: 4, creepAmpY: 4 },
  },
  god_emperor_throne: {
    splitRatio: 0.50,
    cutA: { scaleFrom: 1.0, scaleTo: 1.09, panXFrom: -10, panXTo: 10, panYFrom: 14, panYTo: -8, creepAmpX: 4, creepAmpY: 4 },
    cutB: { scaleFrom: 1.02, scaleTo: 1.12, panXFrom: 10, panXTo: -8, panYFrom: 10, panYTo: -10, creepAmpX: 3, creepAmpY: 3 },
  },
  thor_corps_law: {
    splitRatio: 0.48,
    cutA: { scaleFrom: 1.02, scaleTo: 1.10, panXFrom: -8, panXTo: 8, panYFrom: 6, panYTo: -8, creepAmpX: 3, creepAmpY: 3 },
    cutB: { scaleFrom: 1.11, scaleTo: 1.01, panXFrom: -14, panXTo: 14, panYFrom: -8, panYTo: 10, arcY: -8, creepAmpX: 5, creepAmpY: 4 },
  },
  step_out_of_line: {
    splitRatio: 0.50,
    cutA: { scaleFrom: 1.04, scaleTo: 1.12, panXFrom: 10, panXTo: -10, panYFrom: -12, panYTo: 12, tiltFromDeg: -2.2, tiltToDeg: 1.8, creepAmpX: 5, creepAmpY: 4, impactFrame: 12, impactStrength: 11 },
    cutB: { scaleFrom: 1.0, scaleTo: 1.10, panXFrom: -12, panXTo: 14, panYFrom: 10, panYTo: -8, arcY: -6, creepAmpX: 4, creepAmpY: 4 },
  },
  beyond_the_shield: {
    splitRatio: 0.42,
    cutA: { scaleFrom: 1.02, scaleTo: 1.11, panXFrom: 8, panXTo: -8, panYFrom: 8, panYTo: -8, creepAmpX: 3, creepAmpY: 3 },
    cutB: { scaleFrom: 1.10, scaleTo: 1.01, panXFrom: -12, panXTo: 12, panYFrom: 12, panYTo: -10, arcX: 10, creepAmpX: 5, creepAmpY: 4 },
  },
  memory_wipe: {
    splitRatio: 0.48,
    cutA: { scaleFrom: 1.0, scaleTo: 1.09, panXFrom: -10, panXTo: 10, panYFrom: 8, panYTo: -10, creepAmpX: 4, creepAmpY: 4, impactFrame: 18, impactStrength: 8 },
    cutB: { scaleFrom: 1.02, scaleTo: 1.12, panXFrom: 10, panXTo: -8, panYFrom: -8, panYTo: 8, creepAmpX: 4, creepAmpY: 3 },
  },
  coldest_truth: {
    splitRatio: 0.42,
    cutA: { scaleFrom: 1.01, scaleTo: 1.08, panXFrom: 0, panXTo: 0, panYFrom: 10, panYTo: -6, creepAmpX: 3, creepAmpY: 3 },
    cutB: { scaleFrom: 1.02, scaleTo: 1.12, panXFrom: 0, panXTo: 0, panYFrom: 8, panYTo: -12, creepAmpX: 3, creepAmpY: 3 },
  },
};

export const BATTLEWORLD_HOOK_BOUNDS = {
  heroX: 455,
  heroY: 1350,
  heroScale: 1.56,
  crestX: 720,
  crestY: 640,
  heroHeadSafeBox: { xMin: 340, xMax: 575, yMin: 920, yMax: 1180 },
} as const;

export const BATTLEWORLD_SCENE_CALLOUTS: Partial<Record<BattleworldSceneId, CurvedCalloutProps>> = {
  patchwork_hook: {
    label: "NO AVENGERS",
    sublabel: "BATTLEWORLD REALITY",
    x: 165,
    y: 420,
    anchorX: 705,
    anchorY: 640,
    curveBend: 66,
    accentColor: "#FF6B6B",
    align: "left",
    startFrame: 10,
    durationFrames: 56,
  },
  god_emperor_throne: {
    label: "GOD EMPEROR DOOM",
    sublabel: "RULING REALITY AS A GOD",
    x: 615,
    y: 445,
    anchorX: 880,
    anchorY: 970,
    curveBend: -42,
    accentColor: "#52E5A8",
    align: "center",
    startFrame: 114,
    durationFrames: 92,
  },
  thor_corps_law: {
    label: "THOR CORPS",
    sublabel: "BATTLEWORLD ENFORCERS",
    x: 605,
    y: 295,
    anchorX: 652,
    anchorY: 712,
    curveBend: -36,
    accentColor: "#FFD166",
    align: "center",
    startFrame: 90,
    durationFrames: 76,
  },
  step_out_of_line: {
    label: "THE SHIELD",
    sublabel: "EXILE WALL",
    x: 195,
    y: 325,
    anchorX: 645,
    anchorY: 485,
    curveBend: 55,
    accentColor: "#FFD166",
    align: "left",
    startFrame: 112,
    durationFrames: 88,
  },
  beyond_the_shield: {
    label: "DEADLANDS",
    sublabel: "ZOMBIES, ULTRON & SWARMS",
    x: 175,
    y: 375,
    anchorX: 705,
    anchorY: 735,
    curveBend: 54,
    accentColor: "#FF6B6B",
    align: "left",
    startFrame: 104,
    durationFrames: 116,
  },
};

const BLACK_BG: Record<BattleworldSceneId, string> = {
  patchwork_hook: "#1D4ED8",
  void_border: "#1E1B4B",
  god_emperor_throne: "#B45309",
  thor_corps_law: "#0F766E",
  step_out_of_line: "#9A3412",
  beyond_the_shield: "#881337",
  memory_wipe: "#0E7490",
  coldest_truth: "#1E3A8A",
};

const DriftingSparks: React.FC<{ frame: number; color: string; count?: number }> = ({
  frame,
  color,
  count = 24,
}) => (
  <g pointerEvents="none">
    {Array.from({ length: count }).map((_, i) => {
      const x = ((i * 157 + 39) % 1000) + 40;
      const y = (((i * 181 - frame * (0.9 + (i % 4) * 0.45)) % 1920) + 1920) % 1920;
      const px = x + Math.sin(frame * 0.05 + i) * 12;
      const op = 0.35 + 0.45 * Math.sin(frame * 0.12 + i * 1.4);
      return <circle key={`sp-${i}`} cx={px.toFixed(1)} cy={y.toFixed(1)} r={2.5 + (i % 3)} fill={color} opacity={op} />;
    })}
  </g>
);

const PerspectiveStoneDeck: React.FC<{
  y: number;
  topColor: string;
  bodyTopColor: string;
  bodyBottomColor: string;
  accentColor: string;
}> = ({ y, topColor, bodyTopColor, bodyBottomColor, accentColor }) => {
  const uid = useId().replace(/:/g, "");
  const stepRows = [34, 82, 146, 230, 336, 464];
  const rayOffsets = [-460, -240, -80, 80, 240, 460];

  return (
    <g>
      <defs>
        <linearGradient id={`bwdeck-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={bodyTopColor} />
          <stop offset="55%" stopColor={bodyBottomColor} />
          <stop offset="100%" stopColor="#140E22" stopOpacity="0.96" />
        </linearGradient>
      </defs>
      <ShadowEdgeRect x={-220} y={y} width={1520} height={860} fill={`url(#bwdeck-${uid})`} baseWidth={5} />
      {rayOffsets.map((rx, i) => (
        <line
          key={`bwr-${i}`}
          x1={540 + rx * 0.55}
          y1={y + 28}
          x2={540 + rx * 1.95}
          y2={y + 680}
          stroke="rgba(24, 18, 36, 0.25)"
          strokeWidth={3.2}
        />
      ))}
      {stepRows.map((dy, i) => (
        <line key={`bws-${i}`} x1={-220} y1={y + dy} x2={1300} y2={y + dy} stroke="rgba(24, 18, 36, 0.25)" strokeWidth={2.8} />
      ))}
      <rect x={-220} y={y} width={1520} height={28} fill={topColor} {...variableInkStyle(3.8)} />
      <rect x={-220} y={y + 34} width={1520} height={10} fill={accentColor} opacity={0.9} />
    </g>
  );
};

/** Rover-style Latverian Half-Timbered Village Street (Daylight or Dusk Twilight) */
const LatverianStreetBackdrop: React.FC<{
  horizonY: number;
  doomBanners?: boolean;
  dusk?: boolean;
}> = ({ horizonY, doomBanners = true, dusk = false }) => {
  const mountainColor = dusk ? "#312E81" : "#64748B";
  const windowColor = dusk ? "#FDE047" : "#93C5FD";
  const beamColor = dusk ? "#1E1B4B" : "#451A03";
  const doorColor = dusk ? "#3F2E21" : "#78350F";
  const houses = dusk
    ? [
        { x: 40, w: 260, h: 420, wall: "#B4BECB", roof: "#3B0764" },
        { x: 340, w: 300, h: 460, wall: "#94A3B8", roof: "#311042" },
        { x: 690, w: 280, h: 430, wall: "#B4BECB", roof: "#4C1D95" },
      ]
    : [
        { x: 40, w: 260, h: 420, wall: "#F5EFE6", roof: "#9A3412" },
        { x: 340, w: 300, h: 460, wall: "#E7DFD1", roof: "#7C2D12" },
        { x: 690, w: 280, h: 430, wall: "#F5EFE6", roof: "#B45309" },
      ];

  return (
    <g>
      {/* Distant mountain peaks */}
      <path
        d={`M -200 ${horizonY} L 90 920 L 340 1120 L 620 860 L 920 1100 L 1280 940 L 1280 ${horizonY} Z`}
        fill={mountainColor}
        opacity={dusk ? 0.62 : 0.42}
      />
      {/* Half-timbered medieval cottages */}
      {houses.map((b, i) => {
        const topY = horizonY - b.h;
        return (
          <g key={`house-${i}`}>
            <ShadowEdgeRect x={b.x} y={topY} width={b.w} height={b.h} rx={4} fill={b.wall} baseWidth={4} />
            <ShadowEdgePath
              d={`M ${b.x - 18} ${topY + 8} L ${b.x + b.w * 0.5} ${topY - 115} L ${b.x + b.w + 18} ${topY + 8} Z`}
              fill={b.roof}
              baseWidth={4}
            />
            {/* Timber framing beams placed high above doorways so foreground subjects read cleanly */}
            <line x1={b.x + 20} y1={topY + 95} x2={b.x + b.w - 20} y2={topY + 95} stroke={beamColor} strokeWidth={8} />
            <line x1={b.x + 20} y1={topY + 12} x2={b.x + 20} y2={topY + 95} stroke={beamColor} strokeWidth={5} />
            <line x1={b.x + b.w - 20} y1={topY + 12} x2={b.x + b.w - 20} y2={topY + 95} stroke={beamColor} strokeWidth={5} />
            <rect x={b.x + 42} y={topY + 34} width={48} height={50} rx={4} fill={windowColor} {...variableInkStyle(3)} />
            <rect x={b.x + b.w - 90} y={topY + 34} width={48} height={50} rx={4} fill={windowColor} {...variableInkStyle(3)} />
            {dusk ? (
              <g opacity={0.28}>
                <circle cx={b.x + 66} cy={topY + 59} r={42} fill="#FDE047" />
                <circle cx={b.x + b.w - 66} cy={topY + 59} r={42} fill="#FDE047" />
              </g>
            ) : null}
            <rect x={b.x + b.w * 0.5 - 26} y={horizonY - 120} width={52} height={120} rx={4} fill={doorColor} {...variableInkStyle(3.2)} />
            {doomBanners ? (
              <g>
                <ShadowEdgePath
                  d={`M ${b.x + b.w * 0.5 - 24} ${topY + 115} L ${b.x + b.w * 0.5 + 24} ${topY + 115} L ${b.x + b.w * 0.5 + 24} ${topY + 205} L ${b.x + b.w * 0.5} ${topY + 225} L ${b.x + b.w * 0.5 - 24} ${topY + 205} Z`}
                  fill="#16A34A"
                  baseWidth={3}
                />
                <polygon
                  points={`${b.x + b.w * 0.5},${topY + 140} ${b.x + b.w * 0.5 + 12},${topY + 165} ${b.x + b.w * 0.5},${topY + 190} ${b.x + b.w * 0.5 - 12},${topY + 165}`}
                  fill="#F4BE49"
                />
              </g>
            ) : null}
          </g>
        );
      })}
    </g>
  );
};

/** Rover-style Yggdrasil Ivory & Emerald Throne Room (yt-ZfffqOOlLAY) */
const YggdrasilThroneHallBackdrop: React.FC<{ horizonY: number; frame: number }> = ({
  horizonY,
  frame,
}) => {
  const glow = 0.72 + 0.28 * Math.sin(frame * 0.16);
  return (
    <g>
      {/* Arched Night-Sky Cosmic Castle Windows */}
      <path d={`M 160 ${horizonY} L 160 540 Q 540 240 920 540 L 920 ${horizonY} Z`} fill="#1E293B" {...variableInkStyle(4.5)} />
      {/* Celestial Golden Astrolabe Halo behind Throne */}
      <g transform="translate(540, 740)">
        <circle cx={0} cy={0} r={245} fill="none" stroke="#F4BE49" strokeWidth={12} opacity={0.85} />
        <circle cx={0} cy={0} r={195} fill="none" stroke="#FDE047" strokeWidth={5} strokeDasharray="24 18" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => (
          <polygon
            key={`ast-${idx}`}
            points="0,-280 -14,-245 14,-245"
            fill="#F4BE49"
            transform={`rotate(${deg})`}
          />
        ))}
      </g>

      {/* Stylized Gnarled Yggdrasil World-Tree Trunk, Roots & Luminous Canopy */}
      <g>
        {/* Cosmic Leaf Canopy Clusters Behind Astrolabe & Arch */}
        <circle cx={540} cy={510} r={175} fill="#065F46" opacity={0.82} stroke={WARM_INK} strokeWidth={4} />
        <circle cx={385} cy={590} r={126} fill="#047857" opacity={0.88} stroke={WARM_INK} strokeWidth={3.6} />
        <circle cx={695} cy={590} r={126} fill="#047857" opacity={0.88} stroke={WARM_INK} strokeWidth={3.6} />
        <circle cx={475} cy={465} r={104} fill="#10B981" opacity={0.78} />
        <circle cx={615} cy={475} r={96} fill="#10B981" opacity={0.78} />
        <circle cx={540} cy={555} r={88} fill={`rgba(52, 211, 153, ${(0.36 * glow).toFixed(2)})`} />

        {/* Gnarled Golden-Brown Trunk & Tapered Limbs Nestled Inside Canopy */}
        <ShadowEdgePath
          d="M 488 1280 Q 505 1120 492 940 Q 478 810 420 715 Q 388 655 370 612 Q 390 610 412 630 Q 445 680 468 722 Q 508 770 520 695 Q 530 620 520 535 L 542 530 Q 554 620 552 700 Q 570 765 628 690 Q 655 648 688 618 Q 708 602 718 612 Q 685 675 642 745 Q 588 830 588 945 Q 578 1110 602 1280 L 560 1280 Q 545 1235 538 1280 Z"
          fill="#92400E"
          baseWidth={4.2}
        />
        {/* Golden-Amber Bark Highlights & Glowing Emerald World-Tree Runes */}
        <path
          d="M 526 1255 Q 536 1040 528 840 Q 536 720 528 552"
          fill="none"
          stroke="#D97706"
          strokeWidth={14}
          strokeLinecap="round"
        />
        <path
          d="M 540 1230 Q 544 1020 538 835 Q 485 750 398 625 M 538 835 Q 605 745 696 622 M 538 785 Q 542 640 530 550"
          fill="none"
          stroke="#34D399"
          strokeWidth={6}
          strokeLinecap="round"
          opacity={glow}
        />
        {/* Shimmering Golden Blossom Nodes */}
        {[
          [385, 555], [460, 445], [540, 415], [630, 460], [695, 560], [425, 635], [655, 630],
        ].map(([bx, by], idx) => (
          <circle key={`blos-${idx}`} cx={bx} cy={by} r={8 + (idx % 2) * 3} fill="#FEF08A" opacity={0.55 + 0.4 * glow} />
        ))}
      </g>
      {/* Ivory Marble Columns & Emerald Banners */}
      {[100, 910].map((cx, i) => (
        <g key={`col-${i}`}>
          <ShadowEdgeRect x={cx} y={-200} width={76} height={1620} fill="#F5EFE6" baseWidth={4} />
          <ShadowEdgeRect x={cx - 12} y={320} width={100} height={36} rx={6} fill="#F4BE49" baseWidth={3.4} />
          <ShadowEdgePath
            d={`M ${cx + 12} 410 L ${cx + 64} 410 L ${cx + 64} 610 L ${cx + 38} 645 L ${cx + 12} 610 Z`}
            fill="#16A34A"
            baseWidth={3.2}
          />
        </g>
      ))}
      {/* Twin Blue-Flame Cosmic Braziers */}
      {[255, 825].map((bx, i) => (
        <g key={`bz-${i}`} transform={`translate(${bx}, ${horizonY - 95})`}>
          <circle cx={0} cy={-36} r={58} fill={`rgba(56, 189, 248, ${(0.25 * glow).toFixed(2)})`} />
          <path d="M -22 -16 Q 0 -76 22 -16 Z" fill="#38BDF8" {...variableInkStyle(3)} />
          <path d="M -10 -16 Q 0 -52 10 -16 Z" fill="#E0F2FE" />
          <ShadowEdgePath d="M -32 -16 L 32 -16 L 22 14 L -22 14 Z" fill="#F4BE49" baseWidth={3.2} />
          <ShadowEdgeRect x={-9} y={14} width={18} height={82} fill="#D97706" baseWidth={3.2} />
        </g>
      ))}
    </g>
  );
};

/* ---------------- SCENE 1: PATCHWORK HOOK (CUT A: STREET -> CUT B: FACE PUNCH-IN) ---------------- */
const Scene1PatchworkHook: React.FC<{ frame: number; durationFrames: number }> = ({
  frame,
  durationFrames,
}) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = BATTLEWORLD_SCENE_HORIZONS.patchwork_hook;
  const splitF = Math.round(durationFrames * BATTLEWORLD_SCENE_CAMERAS.patchwork_hook.splitRatio);
  const isCutB = frame >= splitF;
  const pop = popOvershoot(frame, 0, 14);
  const gazeX = Math.sin(frame * 0.16) * 4.5;

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`bw1-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1D4ED8" />
          <stop offset="56%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
      </defs>

      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#bw1-${uid})`} />
      <DriftingSparks frame={frame} color="#FEF08A" count={22} />

      {!isCutB ? (
        <g>
          <LatverianStreetBackdrop horizonY={horizonY} doomBanners={true} />

          {/* Shattering Avengers 'A' Emblem Overhead (safely inside x <= 910) */}
          <g transform={`translate(705, 640) scale(${(1.15 * pop).toFixed(3)})`}>
            <circle cx={0} cy={0} r={82} fill="rgba(239, 68, 68, 0.22)" />
            <circle cx={0} cy={0} r={66} fill="#FFFFFF" {...variableInkStyle(4.5)} />
            <path d="M -24 38 L 0 -38 L 24 38 M -15 14 L 18 14" fill="none" stroke="#1E3A8A" strokeWidth={11} strokeLinecap="round" />
            <path d="M -42 -42 L 42 42 M 42 -42 L -42 42" stroke="#EF4444" strokeWidth={10} strokeLinecap="round" />
          </g>

          <BattleworldSurvivorRig
            frame={frame}
            pose="waking_confused"
            expression="worried"
            facing="right"
            gazeX={gazeX}
            gazeY={-1}
            talkOpen={0.28}
            sweatDrop={true}
            showLowerBody={true}
            x={380}
            y={1145}
            scale={1.2 * pop}
            blinkSeed={19}
          />
          <PerspectiveStoneDeck y={horizonY} topColor="#F4BE49" bodyTopColor="#475569" bodyBottomColor="#1E293B" accentColor="#16A34A" />
        </g>
      ) : (
        <g>
          {/* Cut B: Tight Chest-Up Rover Shocked Face Punch-In + Thor Shadow Passing */}
          <g transform={`translate(${lerp(820, 220, (frame - splitF) / Math.max(1, durationFrames - splitF)).toFixed(1)}, 690) scale(0.76)`} opacity={0.85}>
            <RoverThorCorpsRig frame={frame} pose="hover_patrol" expression="stern" blinkSeed={41} />
          </g>

          <BattleworldSurvivorRig
            frame={frame}
            pose="look_around"
            expression="shocked"
            facing="front"
            gazeX={Math.sin(frame * 0.22) * 3}
            gazeY={-2}
            talkOpen={0.42}
            sweatDrop={true}
            showLowerBody={false}
            x={510}
            y={1358}
            scale={1.82}
            blinkSeed={19}
          />
          <PerspectiveStoneDeck y={horizonY} topColor="#F4BE49" bodyTopColor="#334155" bodyBottomColor="#1E293B" accentColor="#EF4444" />
        </g>
      )}
    </svg>
  );
};

/* ---------------- SCENE 2: VOID BORDER (INCURSION CRASH -> PATCHWORK PLANET) ---------------- */
const Scene2VoidBorder: React.FC<{ frame: number; durationFrames: number }> = ({
  frame,
  durationFrames,
}) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = BATTLEWORLD_SCENE_HORIZONS.void_border;
  const splitF = Math.round(durationFrames * BATTLEWORLD_SCENE_CAMERAS.void_border.splitRatio);
  const isCutB = frame >= splitF;
  const pop = popOvershoot(frame, splitF, 14);

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`bw2-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E1B4B" />
          <stop offset="56%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>

      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#bw2-${uid})`} />
      <DriftingSparks frame={frame} color="#FEF08A" count={30} />

      {!isCutB ? (
        <g>
          <CollidingEarthsIncursionProp
            x={540}
            y={735}
            scale={1.55}
            progress={clamp(frame / Math.max(1, splitF), 0.1, 1)}
            frame={frame}
          />
          <BattleworldSurvivorRig
            frame={frame}
            pose="shield_eyes"
            expression="shocked"
            facing="right"
            gazeX={2}
            gazeY={-4}
            talkOpen={0.45}
            showLowerBody={false}
            x={330}
            y={1358}
            scale={1.58}
            blinkSeed={19}
          />
        </g>
      ) : (
        <g>
          <PatchworkEarthGlobeProp
            x={540}
            y={695}
            radius={Math.round(235 * pop)}
            frame={frame}
          />
          <BattleworldSurvivorRig
            frame={frame}
            pose="cower_dodge"
            expression="worried"
            facing="front"
            gazeX={0}
            gazeY={-3}
            sweatDrop={true}
            showLowerBody={false}
            x={540}
            y={1360}
            scale={1.64}
            blinkSeed={19}
          />
        </g>
      )}

      <PerspectiveStoneDeck y={horizonY} topColor="#FDE047" bodyTopColor="#1E3A8A" bodyBottomColor="#0F172A" accentColor="#38BDF8" />
    </svg>
  );
};

/* ---------------- SCENE 3: GOD EMPEROR THRONE (WIDE HALL -> TIGHT DOOM CLOSE-UP) ---------------- */
const Scene3GodEmperorThrone: React.FC<{ frame: number; durationFrames: number }> = ({
  frame,
  durationFrames,
}) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = BATTLEWORLD_SCENE_HORIZONS.god_emperor_throne;
  const splitF = Math.round(durationFrames * BATTLEWORLD_SCENE_CAMERAS.god_emperor_throne.splitRatio);
  const isCutB = frame >= splitF;

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`bw3-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B45309" />
          <stop offset="56%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
      </defs>

      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#bw3-${uid})`} />
      <YggdrasilThroneHallBackdrop horizonY={horizonY} frame={frame} />
      <DriftingSparks frame={frame} color="#34D399" count={26} />

      {!isCutB ? (
        <g>
          {/* Carved Golden Throne Base */}
          <ShadowEdgeRect x={395} y={1020} width={290} height={240} rx={12} fill="#F4BE49" baseWidth={4.5} />
          <ShadowEdgeRect x={355} y={1240} width={370} height={60} rx={8} fill="#D97706" baseWidth={4.2} />
          <GodEmperorDoomRig
            x={540}
            y={1285}
            scale={1.45}
            facing="front"
            variant="god_emperor_ivory"
            pose="throne"
            expression="stern"
            propRight="scepter"
            frame={frame}
            gazeX={0}
            gazeY={0.2}
            talkEnergy={0.25}
            blinkSeed={11}
          />
          <PerspectiveStoneDeck y={horizonY} topColor="#F4BE49" bodyTopColor="#92400E" bodyBottomColor="#451A03" accentColor="#16A34A" />
        </g>
      ) : (
        <g>
          {/* Cut B: Tight Chest-Up Doom Close-Up + Glowing Emerald Cosmic Orb */}
          <ArcaneSpellCircleProp x={540} y={780} radius={260} color="#34D399" frame={frame} />
          <GodEmperorDoomRig
            x={505}
            y={1520}
            scale={2.28}
            facing="right"
            variant="god_emperor_ivory"
            pose="ward"
            expression="stern"
            propRight="orb"
            showLowerBody={false}
            showShadow={false}
            frame={frame}
            gazeX={0.2}
            gazeY={0}
            talkEnergy={0.35}
            blinkSeed={11}
          />
          <PerspectiveStoneDeck y={horizonY} topColor="#F4BE49" bodyTopColor="#78350F" bodyBottomColor="#451A03" accentColor="#34D399" />
        </g>
      )}
    </svg>
  );
};

/* ---------------- SCENE 4: THOR CORPS LAW (SQUINT CLOSE-UP -> SKY PATROL) ---------------- */
const Scene4ThorCorpsLaw: React.FC<{ frame: number; durationFrames: number }> = ({
  frame,
  durationFrames,
}) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = BATTLEWORLD_SCENE_HORIZONS.thor_corps_law;
  const splitF = Math.round(durationFrames * BATTLEWORLD_SCENE_CAMERAS.thor_corps_law.splitRatio);
  const isCutB = frame >= splitF;

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`bw4-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0F766E" />
          <stop offset="56%" stopColor="#2DD4BF" />
          <stop offset="100%" stopColor="#FEF08A" />
        </linearGradient>
      </defs>

      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#bw4-${uid})`} />

      {!isCutB ? (
        <g>
          {/* Storm Cloud Bands & Distant Hammer Silhouette */}
          <g opacity={0.28} pointerEvents="none">
            <path d="M -180 640 Q 80 560 320 620 Q 540 530 780 610 Q 1020 545 1260 630 L 1260 880 L -180 880 Z" fill="#134E4A" />
            <path d="M -180 780 Q 140 700 410 760 Q 720 680 1260 770 L 1260 1120 L -180 1120 Z" fill="#0F766E" />
            <path d="M 790 380 L 710 550 L 760 565 L 675 740" fill="none" stroke="#FEF08A" strokeWidth={8} strokeLinecap="round" />
          </g>
          {/* Rover Signature Suspicious Squint Close-Up */}
          <DriftingSparks frame={frame} color="#FEF9C3" count={20} />
          <BattleworldSurvivorRig
            frame={frame}
            pose="peek_dread"
            expression="worried"
            facing="front"
            gazeX={Math.sin(frame * 0.25) * 4.5}
            gazeY={-3}
            squint={0.44}
            sweatDrop={true}
            showLowerBody={false}
            x={520}
            y={1358}
            scale={2.18}
            blinkSeed={19}
          />
        </g>
      ) : (
        <g>
          {/* Cut B: 3 Thor Corps Flyers in Wedge Sky Patrol */}
          {[
            { x: 235, y: 695, s: 0.92, f: false },
            { x: 825, y: 715, s: 0.92, f: true },
            { x: 515, y: 945, s: 1.32, f: false },
          ].map((th, idx) => (
            <RoverThorCorpsRig
              key={`th-${idx}`}
              frame={frame + idx * 9}
              x={th.x}
              y={th.y}
              scale={th.s}
              pose="hover_patrol"
              expression="stern"
              blinkSeed={37 + idx * 13}
              flipX={th.f}
            />
          ))}
        </g>
      )}

      <PerspectiveStoneDeck y={horizonY} topColor="#FACC15" bodyTopColor="#115E59" bodyBottomColor="#134E4A" accentColor="#EF4444" />
    </svg>
  );
};

/* ---------------- SCENE 5: STEP OUT OF LINE (LIGHTNING STRIKE -> SHIELD BANISH) ---------------- */
const Scene5StepOutOfLine: React.FC<{ frame: number; durationFrames: number }> = ({
  frame,
  durationFrames,
}) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = BATTLEWORLD_SCENE_HORIZONS.step_out_of_line;
  const splitF = Math.round(durationFrames * BATTLEWORLD_SCENE_CAMERAS.step_out_of_line.splitRatio);
  const isCutB = frame >= splitF;
  const strikePulse = Math.abs(Math.sin(frame * 0.45));

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`bw5-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9A3412" />
          <stop offset="56%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#FDE047" />
        </linearGradient>
      </defs>

      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#bw5-${uid})`} />

      {!isCutB ? (
        <g>
          {/* Jagged Cyan-Gold Lightning Bolt + Shockwave Burst from Mjolnir */}
          <path
            d="M 650 540 L 520 790 L 585 815 L 420 1385"
            fill="none"
            stroke="#38BDF8"
            strokeWidth={28 * (0.75 + strikePulse * 0.4)}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 650 540 L 520 790 L 585 815 L 420 1385"
            fill="none"
            stroke="#FFFBEB"
            strokeWidth={11}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <ellipse cx={420} cy={1385} rx={120 + strikePulse * 28} ry={34} fill="rgba(56, 189, 248, 0.36)" />
          <ellipse cx={420} cy={1385} rx={72} ry={20} fill="#E0F2FE" opacity={0.85} />
          <RoverThorCorpsRig frame={frame} x={640} y={660} scale={1.18} pose="hammer_strike" expression="stern" blinkSeed={43} flipX={true} />
          <BattleworldSurvivorRig
            frame={frame}
            pose="cower_dodge"
            expression="shocked"
            facing="left"
            gazeX={3}
            gazeY={-4}
            sweatDrop={true}
            showLowerBody={true}
            showShadow={false}
            x={290}
            y={1045}
            scale={1.06}
            rotationDeg={-14}
            blinkSeed={19}
          />
        </g>
      ) : (
        <g>
          {/* Massive Fortified Dark-Stone & Bolted Steel Citadel Fortress Rampart ("The Shield") */}
          <g>
            {/* Citadel Wall Buttress Silhouette Behind Main Tower */}
            <ShadowEdgeRect x={555} y={470} width={195} height={990} rx={4} fill="#1E293B" baseWidth={4.5} />
            {/* Main Armored Dark-Basalt Stone Core */}
            <ShadowEdgeRect x={570} y={425} width={165} height={1035} rx={3} fill="#334155" baseWidth={5} />
            {/* Lit Steel Left Parapet Trim & Energy Perimeter Conduit */}
            <rect x={572} y={428} width={18} height={1028} fill="#64748B" />
            <line x1={592} y1={435} x2={592} y2={1418} stroke="#F59E0B" strokeWidth={4.5} opacity={0.85} />
            {/* Stepped Crenelated Fortress Battlements at Top */}
            <ShadowEdgePath
              d="M 550 425 L 550 385 L 592 385 L 592 406 L 632 406 L 632 378 L 672 378 L 672 406 L 712 406 L 712 385 L 755 385 L 755 425 Z"
              fill="#475569"
              baseWidth={4.2}
            />
            {/* Staggered Masonry Stone Block Courses */}
            {[500, 580, 660, 740, 820, 900, 980, 1060, 1140, 1220, 1300].map((sy, idx) => (
              <g key={`mas-${idx}`}>
                <line x1={594} y1={sy} x2={733} y2={sy} stroke="#1E293B" strokeWidth={4} />
                <line
                  x1={idx % 2 === 0 ? 645 : 685}
                  y1={sy}
                  x2={idx % 2 === 0 ? 645 : 685}
                  y2={sy + 80}
                  stroke="#1E293B"
                  strokeWidth={3.5}
                />
              </g>
            ))}
            {/* Heavy Riveted Steel Armor Reinforcement Bands */}
            {[545, 785, 1025, 1265].map((by, bi) => (
              <g key={`band-${bi}`}>
                <ShadowEdgeRect x={564} y={by} width={177} height={38} rx={3} fill="#64748B" baseWidth={3.4} />
                {[580, 616, 652, 688, 722].map((rx, ri) => (
                  <circle key={`rv-${bi}-${ri}`} cx={rx} cy={by + 19} r={5} fill="#CBD5E1" stroke={WARM_INK} strokeWidth={2} />
                ))}
              </g>
            ))}
          </g>

          <RoverThorCorpsRig frame={frame} x={315} y={840} scale={1.12} pose="banish_blast" expression="stern" blinkSeed={43} />
          {/* Survivor Launched South Across the Shield Wall */}
          <BattleworldSurvivorRig
            frame={frame}
            pose="run_banished"
            expression="shocked"
            facing="right"
            showLowerBody={true}
            showShadow={false}
            x={lerp(560, 815, (frame - splitF) / Math.max(1, durationFrames - splitF))}
            y={lerp(760, 1030, (frame - splitF) / Math.max(1, durationFrames - splitF))}
            scale={0.82}
            rotationDeg={28}
            blinkSeed={19}
          />
        </g>
      )}

      <PerspectiveStoneDeck y={horizonY} topColor="#FDE047" bodyTopColor="#9A3412" bodyBottomColor="#451A03" accentColor="#38BDF8" />
    </svg>
  );
};

/* ---------------- SCENE 6: BEYOND THE SHIELD (DREAD CLOSE-UP -> MONSTERS WIDE) ---------------- */
const Scene6BeyondTheShield: React.FC<{ frame: number; durationFrames: number }> = ({
  frame,
  durationFrames,
}) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = BATTLEWORLD_SCENE_HORIZONS.beyond_the_shield;
  const splitF = Math.round(durationFrames * BATTLEWORLD_SCENE_CAMERAS.beyond_the_shield.splitRatio);
  const isCutB = frame >= splitF;

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`bw6-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#881337" />
          <stop offset="56%" stopColor="#E11D48" />
          <stop offset="100%" stopColor="#FB923C" />
        </linearGradient>
      </defs>

      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#bw6-${uid})`} />

      {!isCutB ? (
        <g>
          {/* Jagged Deadlands Volcanic Ruins & Glowing Eyes Silhouette Behind Hero */}
          <g opacity={0.44} pointerEvents="none">
            <polygon points="-160,1418 65,780 245,1040 430,690 610,1010 795,730 980,990 1240,810 1240,1418" fill="#4C0519" />
            <circle cx={810} cy={835} r={8} fill="#FCA5A5" />
            <circle cx={838} cy={835} r={8} fill="#FCA5A5" />
          </g>
          {/* Shrinking-Pupil Dread Close-Up */}
          <DriftingSparks frame={frame} color="#FDE047" count={24} />
          <BattleworldSurvivorRig
            frame={frame}
            pose="peek_dread"
            expression="worried"
            facing="front"
            gazeX={2}
            gazeY={0}
            pupilScale={0.56}
            squint={0.18}
            sweatDrop={true}
            showLowerBody={false}
            x={540}
            y={1442}
            scale={2.56}
            blinkSeed={19}
          />
        </g>
      ) : (
        <g>
          {/* Ruined Deadlands Crags Horizon Backdrop */}
          <polygon points="-160,1418 45,940 215,1140 470,890 690,1115 950,920 1240,1120 1240,1418" fill="#4C0519" opacity={0.46} />
          {/* Wasteland Monster Menagerie (Zombies + Hover-Thrusting Ultron Drone + Alien Swarm) */}
          <WastelandZombieRig frame={frame} x={280} y={1135} scale={1.22} />
          {/* Plasma Thruster Plumes Under Hovering Ultron */}
          <ellipse cx={705} cy={1040} rx={36} ry={78 + Math.sin(frame * 0.6) * 12} fill="rgba(56, 189, 248, 0.42)" />
          <ellipse cx={705} cy={1028} rx={18} ry={46} fill="#E0F2FE" opacity={0.88} />
          <UltronSentryRig frame={frame} x={705} y={975} scale={1.32} />
          {[
            { x: 255, y: 745, s: 1.2 },
            { x: 585, y: 495, s: 1.35 },
            { x: 800, y: 585, s: 1.18 },
            { x: 430, y: 460, s: 1.08 },
          ].map((b, i) => (
            <AlienSwarmBugProp
              key={`bug-${i}`}
              frame={frame}
              x={b.x + Math.sin(frame * 0.16 + i) * 24}
              y={b.y + Math.cos(frame * 0.2 + i) * 16}
              scale={b.s}
            />
          ))}
        </g>
      )}

      <PerspectiveStoneDeck y={horizonY} topColor="#FB923C" bodyTopColor="#881337" bodyBottomColor="#4C0519" accentColor="#A855F7" />
    </svg>
  );
};

/* ---------------- SCENE 7: MEMORY WIPE (REALITY CRACKS -> EMERALD SPELL) ---------------- */
const Scene7MemoryWipe: React.FC<{ frame: number; durationFrames: number }> = ({
  frame,
  durationFrames,
}) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = BATTLEWORLD_SCENE_HORIZONS.memory_wipe;
  const splitF = Math.round(durationFrames * BATTLEWORLD_SCENE_CAMERAS.memory_wipe.splitRatio);
  const isCutB = frame >= splitF;
  const wipeT = clamp((frame - splitF) / Math.max(1, durationFrames - splitF), 0, 1);

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`bw7-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isCutB ? "#0E7490" : "#1E1B4B"} />
          <stop offset="56%" stopColor={isCutB ? "#38BDF8" : "#4338CA"} />
          <stop offset="100%" stopColor={isCutB ? "#FEF3C7" : "#F59E0B"} />
        </linearGradient>
      </defs>

      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#bw7-${uid})`} />

      {!isCutB ? (
        <g>
          {/* Dusk Stars Glowing Above Twilight Village */}
          <DriftingSparks frame={frame} color="#FEF08A" count={22} />
          <LatverianStreetBackdrop horizonY={horizonY} doomBanners={false} dusk={true} />
          {/* Multi-Pronged Branched Crystalline Reality Fractures Across Dusk Sky */}
          <g pointerEvents="none">
            <path
              d="M 120 265 L 295 435 L 255 545 L 445 735 L 395 865 L 585 1040 M 295 435 L 425 385 L 545 250 M 255 545 L 155 645 M 940 285 L 785 455 L 845 585 L 650 795 M 785 455 L 645 415"
              fill="none"
              stroke="rgba(16, 185, 129, 0.42)"
              strokeWidth={28}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 120 265 L 295 435 L 255 545 L 445 735 L 395 865 L 585 1040 M 295 435 L 425 385 L 545 250 M 255 545 L 155 645 M 940 285 L 785 455 L 845 585 L 650 795 M 785 455 L 645 415"
              fill="none"
              stroke="#34D399"
              strokeWidth={12}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 120 265 L 295 435 L 255 545 L 445 735 L 395 865 L 585 1040 M 295 435 L 425 385 L 545 250 M 255 545 L 155 645 M 940 285 L 785 455 L 845 585 L 650 795 M 785 455 L 645 415"
              fill="none"
              stroke="#ECFDF5"
              strokeWidth={4.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Floating Reality Glass Shards */}
            {[
              [345, 515, -18], [505, 620, 24], [695, 520, -28], [765, 680, 14],
            ].map(([sx, sy, rot], si) => (
              <polygon
                key={`sh-${si}`}
                points="0,-18 14,4 0,16 -12,2"
                fill="rgba(167, 243, 208, 0.78)"
                stroke="#ECFDF5"
                strokeWidth={2}
                transform={`translate(${sx}, ${(sy + Math.sin(frame * 0.14 + si) * 8).toFixed(1)}) rotate(${rot})`}
              />
            ))}
          </g>
          <BattleworldSurvivorRig
            frame={frame}
            pose="look_around"
            expression="worried"
            facing="right"
            gazeX={-2}
            gazeY={-4}
            sweatDrop={true}
            showLowerBody={true}
            x={505}
            y={1145}
            scale={1.24}
            blinkSeed={19}
          />
        </g>
      ) : (
        <g>
          <defs>
            <clipPath id={`doomPortal-${uid}`}>
              <circle cx={725} cy={695} r={195} />
            </clipPath>
          </defs>
          {/* Emerald Memory-Rewrite Energy Waves */}
          <path
            d={`M -160 880 Q 220 ${810 + Math.sin(frame * 0.15) * 40} 540 960 T 1240 860`}
            fill="none"
            stroke="#6EE7B7"
            strokeWidth={18}
            opacity={0.38}
          />
          {/* Doom Astral Projection Framed Inside Glowing Circular Spell Portal (no cropped sky torso!) */}
          <ArcaneSpellCircleProp x={725} y={695} radius={228} color="#34D399" frame={frame} />
          <circle cx={725} cy={695} r={198} fill="rgba(6, 78, 59, 0.56)" stroke="#A7F3D0" strokeWidth={6} />
          <g clipPath={`url(#doomPortal-${uid})`}>
            <GodEmperorDoomRig
              x={725}
              y={940}
              scale={1.24}
              facing="left"
              variant="god_emperor_ivory"
              pose="blast"
              expression="stern"
              showLowerBody={false}
              showShadow={false}
              frame={frame}
              blinkSeed={11}
            />
          </g>
          <BattleworldSurvivorRig
            frame={frame}
            pose={wipeT > 0.55 ? "dazed_calm" : "shield_eyes"}
            expression={wipeT > 0.55 ? "neutral" : "worried"}
            facing="front"
            mindControlled={wipeT > 0.35}
            showLowerBody={false}
            x={395}
            y={1358}
            scale={2.02}
            blinkSeed={19}
          />
        </g>
      )}

      <PerspectiveStoneDeck y={horizonY} topColor="#34D399" bodyTopColor="#0F766E" bodyBottomColor="#134E4A" accentColor="#F4BE49" />
    </svg>
  );
};

/* ---------------- SCENE 8: COLDEST TRUTH (OBLIVIOUS CALM -> FADING ORIGINAL EARTH) ---------------- */
const Scene8ColdestTruth: React.FC<{ frame: number; durationFrames: number }> = ({
  frame,
  durationFrames,
}) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = BATTLEWORLD_SCENE_HORIZONS.coldest_truth;
  const splitF = Math.round(durationFrames * BATTLEWORLD_SCENE_CAMERAS.coldest_truth.splitRatio);
  const isCutB = frame >= splitF;
  const fadeEarth = interpolate(frame, [splitF, durationFrames], [0.95, 0.14], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`bw8-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E3A8A" />
          <stop offset="56%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
      </defs>

      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#bw8-${uid})`} />
      {/* Twilight Latverian Rooftop & Spire Silhouettes */}
      <g opacity={0.28} pointerEvents="none">
        <polygon points="-160,1414 40,1080 240,1210 380,1030 560,1240 740,1010 920,1220 1120,1060 1240,1190 1240,1414" fill="#0F172A" />
      </g>
      <DriftingSparks frame={frame} color="#A7F3D0" count={24} />

      {/* Ghosted Original Earth Fading Behind Oblivious Survivor */}
      {isCutB ? (
        <g transform="translate(540, 520)" opacity={Math.max(0.28, fadeEarth)}>
          <circle cx={0} cy={0} r={218} fill="rgba(56, 189, 248, 0.25)" />
          <circle cx={0} cy={0} r={198} fill="none" stroke="#93C5FD" strokeWidth={4} strokeDasharray="16 12" />
          <ShadowEdgeEllipse cx={0} cy={0} rx={172} ry={172} fill="#2563EB" baseWidth={4.5} />
          <path d="M -98 -42 Q -32 -104 48 -54 Q 94 12 22 84 Q -50 66 -98 -42 Z" fill="#22C55E" />
          <path d="M 48 -98 Q 120 -54 104 44 Q 48 8 48 -98 Z" fill="#22C55E" />
        </g>
      ) : null}

      <BattleworldSurvivorRig
        frame={frame}
        pose="dazed_calm"
        expression="neutral"
        facing="front"
        gazeX={0}
        gazeY={0}
        headTiltDeg={isCutB ? 3.5 : -2}
        showLowerBody={false}
        x={540}
        y={1438}
        scale={isCutB ? 2.42 : 2.58}
        blinkSeed={19}
      />

      <PerspectiveStoneDeck y={horizonY} topColor="#F4BE49" bodyTopColor="#1E3A8A" bodyBottomColor="#0F172A" accentColor="#34D399" />
    </svg>
  );
};

export interface BattleworldSceneRendererProps {
  sceneId: BattleworldSceneId;
  durationFrames: number;
}

/**
 * Renders one of the 8 beats (16 Rover-style visual camera cuts) for BattleworldVerticalShort.
 */
export const BattleworldSceneRenderer: React.FC<BattleworldSceneRendererProps> = ({
  sceneId,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const pair = BATTLEWORLD_SCENE_CAMERAS[sceneId];
  const splitF = Math.max(1, Math.round(durationFrames * pair.splitRatio));
  const isCutB = frame >= splitF;

  const camera = isCutB
    ? computeShotCamera(frame - splitF, Math.max(2, durationFrames - splitF), pair.cutB)
    : computeShotCamera(frame, Math.max(2, splitF), pair.cutA);

  const callout = BATTLEWORLD_SCENE_CALLOUTS[sceneId];

  const renderSceneContent = () => {
    switch (sceneId) {
      case "patchwork_hook":
        return <Scene1PatchworkHook frame={frame} durationFrames={durationFrames} />;
      case "void_border":
        return <Scene2VoidBorder frame={frame} durationFrames={durationFrames} />;
      case "god_emperor_throne":
        return <Scene3GodEmperorThrone frame={frame} durationFrames={durationFrames} />;
      case "thor_corps_law":
        return <Scene4ThorCorpsLaw frame={frame} durationFrames={durationFrames} />;
      case "step_out_of_line":
        return <Scene5StepOutOfLine frame={frame} durationFrames={durationFrames} />;
      case "beyond_the_shield":
        return <Scene6BeyondTheShield frame={frame} durationFrames={durationFrames} />;
      case "memory_wipe":
        return <Scene7MemoryWipe frame={frame} durationFrames={durationFrames} />;
      case "coldest_truth":
        return <Scene8ColdestTruth frame={frame} durationFrames={durationFrames} />;
    }
  };

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: BLACK_BG[sceneId] }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: camera.transform,
          transformOrigin: "center center",
        }}
      >
        {renderSceneContent()}
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1260,
          bottom: 0,
          background:
            "linear-gradient(180deg, rgba(18, 12, 22, 0) 0%, rgba(18, 12, 22, 0.24) 38%, rgba(18, 12, 22, 0.40) 100%)",
          pointerEvents: "none",
          zIndex: 25,
        }}
      />

      {callout ? (
        <CurvedCalloutLabel {...callout} stageWidth={1080} stageHeight={1920} />
      ) : null}
    </AbsoluteFill>
  );
};
