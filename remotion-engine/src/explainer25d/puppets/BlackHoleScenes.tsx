import React, { useId } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CurvedCalloutLabel, type CurvedCalloutProps } from "../CurvedCalloutLabel";
import {
  AstronautPuppetRig,
  BlackHoleOrbProp,
  CosmicVacuumMythProp,
  ObservatoryTelescopeProp,
  RelativityClockProp,
  SPACE_PALETTE,
} from "./SpacePuppetRigs";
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

export const BLACK_HOLE_SCENE_IDS = [
  "horizon_hook",
  "accretion_ring",
  "event_horizon",
  "space_betrayal",
  "spaghetti_stretch",
  "outside_watchers",
  "red_ghost",
  "universe_end",
] as const;

export type BlackHoleSceneId = (typeof BLACK_HOLE_SCENE_IDS)[number];

export const BLACK_HOLE_DEFAULT_BEAT_FRAMES: Record<BlackHoleSceneId | "cta", number> = {
  horizon_hook: 154,
  accretion_ring: 242,
  event_horizon: 233,
  space_betrayal: 219,
  spaghetti_stretch: 232,
  outside_watchers: 231,
  red_ghost: 153,
  universe_end: 160,
  cta: 0,
};

export const BLACK_HOLE_SCENE_HORIZONS: Record<BlackHoleSceneId, number> = {
  horizon_hook: 1390,
  accretion_ring: 1405,
  event_horizon: 1412,
  space_betrayal: 1420,
  spaghetti_stretch: 1425,
  outside_watchers: 1395,
  red_ghost: 1400,
  universe_end: 1392,
};

export const BLACK_HOLE_SCENE_CAMERAS: Record<BlackHoleSceneId, ShotCameraSpec> = {
  horizon_hook: {
    scaleFrom: 1.0,
    scaleTo: 1.09,
    panXFrom: 12,
    panXTo: -10,
    panYFrom: 12,
    panYTo: -6,
    arcY: -8,
    creepAmpX: 5,
    creepAmpY: 4,
    impactFrame: 0,
    impactStrength: 7,
  },
  accretion_ring: {
    scaleFrom: 1.11,
    scaleTo: 1.01,
    panXFrom: -14,
    panXTo: 12,
    panYFrom: -10,
    panYTo: 14,
    arcX: 11,
    creepAmpX: 6,
    creepAmpY: 4,
    impactFrame: 0,
    impactStrength: 9,
  },
  event_horizon: {
    scaleFrom: 1.0,
    scaleTo: 1.11,
    panXFrom: -10,
    panXTo: 10,
    panYFrom: 14,
    panYTo: -12,
    arcY: -9,
    creepAmpX: 5,
    creepAmpY: 4,
  },
  space_betrayal: {
    scaleFrom: 1.02,
    scaleTo: 1.12,
    panXFrom: 10,
    panXTo: -10,
    panYFrom: -12,
    panYTo: 16,
    tiltFromDeg: -3.2,
    tiltToDeg: 2.2,
    creepAmpX: 4,
    creepAmpY: 5,
  },
  spaghetti_stretch: {
    scaleFrom: 1.08,
    scaleTo: 1.0,
    panXFrom: -8,
    panXTo: 10,
    panYFrom: 20,
    panYTo: -26,
    creepAmpX: 5,
    creepAmpY: 4,
    impactFrame: 3,
    impactStrength: 10,
  },
  outside_watchers: {
    scaleFrom: 1.0,
    scaleTo: 1.08,
    panXFrom: 12,
    panXTo: -10,
    panYFrom: 8,
    panYTo: -10,
    arcY: -6,
    creepAmpX: 4,
    creepAmpY: 3,
  },
  red_ghost: {
    scaleFrom: 1.02,
    scaleTo: 1.11,
    panXFrom: -8,
    panXTo: 8,
    panYFrom: 8,
    panYTo: -8,
    creepAmpX: 3,
    creepAmpY: 3,
  },
  universe_end: {
    scaleFrom: 1.0,
    scaleTo: 1.1,
    panXFrom: 0,
    panXTo: 0,
    panYFrom: 14,
    panYTo: -10,
    creepAmpX: 4,
    creepAmpY: 3,
  },
};

export const BLACK_HOLE_HOOK_BOUNDS = {
  heroX: 356,
  heroY: 1344,
  heroScale: 1.64,
  orbX: 702,
  orbY: 790,
  orbScale: 0.92,
  orbOuterRadius: 142 * 0.92,
  // Peak camera zoom 1.09x around center 540 minus panXTo
  maxOrbWorldX: 540 + (702 + 142 * 0.92 - 540) * 1.09,
  heroHeadSafeBox: { xMin: 230, xMax: 485, yMin: 940, yMax: 1170 },
} as const;

export const BLACK_HOLE_SCENE_CALLOUTS: Partial<Record<BlackHoleSceneId, CurvedCalloutProps>> = {
  horizon_hook: {
    label: "BLACK HOLE",
    sublabel: "GRAVITY WELL — NOT A VACUUM",
    x: 155,
    y: 472,
    anchorX: 702,
    anchorY: 775,
    curveBend: 74,
    accentColor: "#FFD166",
    align: "left",
    startFrame: 12,
    durationFrames: 128,
  },
  accretion_ring: {
    label: "ACCRETION RING",
    sublabel: "SUPERHEATED PLASMA",
    x: 165,
    y: 380,
    anchorX: 595,
    anchorY: 575,
    curveBend: 62,
    accentColor: "#FDE047",
    align: "left",
    startFrame: 14,
    durationFrames: 205,
  },
  event_horizon: {
    label: "EVENT HORIZON",
    sublabel: "POINT OF NO RETURN",
    x: 840,
    y: 425,
    anchorX: 695,
    anchorY: 675,
    curveBend: -62,
    accentColor: "#52E5A8",
    align: "right",
    startFrame: 14,
    durationFrames: 195,
  },
  spaghetti_stretch: {
    label: "SPAGHETTIFICATION",
    sublabel: "10,000X TIDAL PULL ON BOOTS",
    x: 910,
    y: 345,
    anchorX: 545,
    anchorY: 1105,
    curveBend: -96,
    accentColor: "#FFD166",
    align: "right",
    startFrame: 12,
    durationFrames: 196,
  },
  outside_watchers: {
    label: "FROZEN TRAVELER",
    sublabel: "FROZEN AT THE HORIZON",
    x: 185,
    y: 420,
    anchorX: 692,
    anchorY: 694,
    curveBend: 68,
    accentColor: "#52E5A8",
    align: "left",
    startFrame: 14,
    durationFrames: 196,
  },
};

const DriftingCosmicMotes: React.FC<{
  frame: number;
  color: string;
  count?: number;
  rise?: boolean;
}> = ({ frame, color, count = 28, rise = true }) => (
  <g pointerEvents="none">
    {Array.from({ length: count }).map((_, i) => {
      const seedX = ((i * 149 + 47) % 1000) + 40;
      const speedY = 0.85 + (i % 5) * 0.45;
      const rawY = rise ? i * 193 - frame * speedY : i * 193 + frame * speedY * 0.65;
      const py = ((rawY % 1920) + 1920) % 1920;
      const px = seedX + Math.sin(frame * 0.042 + i * 0.85) * (11 + (i % 3) * 6);
      const r = 2.2 + (i % 4) * 1.1;
      const flicker = 0.48 + 0.52 * Math.sin(frame * 0.11 + i * 1.3);
      return (
        <circle
          key={`cm-${i}`}
          cx={px.toFixed(1)}
          cy={py.toFixed(1)}
          r={r}
          fill={color}
          opacity={(0.3 + (i % 3) * 0.14) * flicker}
        />
      );
    })}
  </g>
);

const StarFieldSparkles: React.FC<{ frame: number; color?: string; count?: number }> = ({
  frame,
  color = "#FFFBEB",
  count = 24,
}) => (
  <g pointerEvents="none">
    {Array.from({ length: count }).map((_, i) => {
      const x = ((i * 197 + 83) % 980) + 50;
      const y = ((i * 151 + 91) % 1180) + 80;
      const tw = 0.45 + 0.55 * Math.sin(frame * 0.12 + i * 1.7);
      const sz = 4 + (i % 3) * 3.2;
      return (
        <path
          key={`star-${i}`}
          d={`M ${x} ${y - sz} Q ${x} ${y} ${x + sz} ${y} Q ${x} ${y} ${x} ${y + sz} Q ${x} ${y} ${x - sz} ${y} Q ${x} ${y} ${x} ${y - sz} Z`}
          fill={color}
          opacity={tw * 0.72}
        />
      );
    })}
  </g>
);

const PerspectiveCosmicDeck: React.FC<{
  y: number;
  topColor: string;
  bodyTopColor: string;
  bodyBottomColor: string;
  accentColor: string;
  tileLineColor?: string;
  bevelHeight?: number;
}> = ({
  y,
  topColor,
  bodyTopColor,
  bodyBottomColor,
  accentColor,
  tileLineColor = "rgba(24, 18, 36, 0.25)",
  bevelHeight = 28,
}) => {
  const uid = useId().replace(/:/g, "");
  const stepRows = [34, 82, 146, 230, 336, 464];
  const rayOffsets = [-460, -240, -80, 80, 240, 460];

  return (
    <g>
      <defs>
        <linearGradient id={`deck-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={bodyTopColor} />
          <stop offset="55%" stopColor={bodyBottomColor} />
          <stop offset="100%" stopColor="#140E22" stopOpacity="0.96" />
        </linearGradient>
      </defs>
      <ShadowEdgeRect x={-220} y={y} width={1520} height={860} fill={`url(#deck-${uid})`} baseWidth={5} />

      {rayOffsets.map((rx, i) => (
        <line
          key={`dk-ray-${i}`}
          x1={540 + rx * 0.55}
          y1={y + bevelHeight}
          x2={540 + rx * 1.95}
          y2={y + 680}
          stroke={tileLineColor}
          strokeWidth={3.2}
        />
      ))}
      {stepRows.map((dy, i) => (
        <line
          key={`dk-row-${i}`}
          x1={-220}
          y1={y + dy}
          x2={1300}
          y2={y + dy}
          stroke={tileLineColor}
          strokeWidth={2.8}
        />
      ))}

      <rect x={-220} y={y} width={1520} height={bevelHeight} fill={topColor} {...variableInkStyle(3.8)} />
      <rect x={-220} y={y + bevelHeight + 6} width={1520} height={10} fill={accentColor} opacity={0.9} />
      <line
        x1={-220}
        y1={y + bevelHeight + 2}
        x2={1300}
        y2={y + bevelHeight + 2}
        stroke="rgba(255, 250, 235, 0.3)"
        strokeWidth={2.5}
      />
    </g>
  );
};

/* ---------------- SCENE 1: HORIZON HOOK ---------------- */
const Scene1HorizonHook: React.FC<{ frame: number; durationFrames: number }> = ({
  frame,
  durationFrames,
}) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = BLACK_HOLE_SCENE_HORIZONS.horizon_hook;
  const progress = clamp(frame / Math.max(1, durationFrames - 1), 0, 1);
  const pop = popOvershoot(frame, 0, 14);
  const mythPop = popOvershoot(frame, 62, 16);

  const gazeX = progress < 0.38 ? 4 : progress < 0.72 ? 0 : 4;
  const gazeY = progress < 0.38 ? -1 : 0;
  const headTilt = Math.sin(progress * Math.PI * 2) * 3.2;
  const showVacuumMyth = frame >= 62;

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`s1bg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#134E7A" />
          <stop offset="56%" stopColor="#1F8A9C" />
          <stop offset="100%" stopColor="#E6A94B" />
        </linearGradient>
        <linearGradient id={`s1beam-${uid}`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#s1bg-${uid})`} />
      {/* Sunlit orbital station framing ribs */}
      <rect x={-200} y={-220} width={290} height={1840} fill="#1E3A5F" opacity={0.38} />
      <rect x={990} y={-220} width={290} height={1840} fill="#1E3A5F" opacity={0.38} />
      <polygon points="160,-220 440,-220 840,1620 420,1620" fill={`url(#s1beam-${uid})`} />

      {/* Distant ringed planet (safely cleared above BLACK HOLE callout pill) */}
      <g transform="translate(205, 295)">
        <ShadowEdgeEllipse cx={0} cy={0} rx={52} ry={52} fill="#FBBF24" baseWidth={3.8} />
        <ellipse cx={0} cy={0} rx={94} ry={22} fill="none" stroke="#FEF08A" strokeWidth={8} transform="rotate(-18)" />
      </g>

      <StarFieldSparkles frame={frame} color="#FFFBEB" count={22} />
      <DriftingCosmicMotes frame={frame} color="#FDE68A" count={26} />

      {/* Hero Floating Miniature Black Hole on right (safely within x <= 910) */}
      <BlackHoleOrbProp
        x={BLACK_HOLE_HOOK_BOUNDS.orbX}
        y={BLACK_HOLE_HOOK_BOUNDS.orbY}
        scale={BLACK_HOLE_HOOK_BOUNDS.orbScale * pop}
        frame={frame}
      />

      {/* Pop-in crossed-out vacuum myth icon right as "wouldn't suck you in like a cosmic vacuum" hits */}
      {showVacuumMyth ? (
        <CosmicVacuumMythProp x={720} y={535} scale={0.98 * mythPop} frame={frame} />
      ) : null}

      {/* Hero Waist-Up Astronaut Rig */}
      <AstronautPuppetRig
        frame={frame}
        pose="present_orb"
        expression="confident"
        facing="right"
        gazeX={gazeX}
        gazeY={gazeY}
        headTiltDeg={headTilt}
        showLowerBody={false}
        x={BLACK_HOLE_HOOK_BOUNDS.heroX}
        y={BLACK_HOLE_HOOK_BOUNDS.heroY}
        scale={BLACK_HOLE_HOOK_BOUNDS.heroScale * pop}
        blinkSeed={7}
      />

      <PerspectiveCosmicDeck
        y={horizonY}
        topColor="#F4BE49"
        bodyTopColor="#334155"
        bodyBottomColor="#1E293B"
        accentColor="#38BDF8"
        bevelHeight={28}
      />
    </svg>
  );
};

/* ---------------- SCENE 2: ACCRETION RING ---------------- */
const Scene2AccretionRing: React.FC<{ frame: number; durationFrames: number }> = ({
  frame,
  durationFrames,
}) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = BLACK_HOLE_SCENE_HORIZONS.accretion_ring;
  const progress = clamp(frame / Math.max(1, durationFrames - 1), 0, 1);
  const pop = popOvershoot(frame, 0, 12);
  const ringSpin = frame * 2.1;

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`s2bg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7C2D12" />
          <stop offset="52%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#FDE047" />
        </linearGradient>
      </defs>

      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#s2bg-${uid})`} />

      {/* Blazing solar flare diagonal rays */}
      <polygon points="560,720 1240,120 1240,560" fill="rgba(254, 240, 138, 0.28)" />
      <polygon points="560,720 -120,260 -120,680" fill="rgba(251, 146, 60, 0.24)" />

      {/* Giant swirling Accretion Ring Plasma Vortex */}
      <g transform="translate(645, 625) scale(0.92)">
        <circle cx={0} cy={0} r={320} fill="rgba(254, 240, 138, 0.26)" />
        <g transform="rotate(-16)">
          <ellipse cx={0} cy={0} rx={360} ry={108} fill="none" stroke={WARM_INK} strokeWidth={42} />
          <ellipse cx={0} cy={0} rx={360} ry={108} fill="none" stroke="#F97316" strokeWidth={28} />
          <ellipse
            cx={0}
            cy={0}
            rx={310}
            ry={88}
            fill="none"
            stroke="#FDE047"
            strokeWidth={14}
            strokeDasharray="92 42"
            strokeDashoffset={-ringSpin * 2.2}
          />
          <ellipse
            cx={0}
            cy={0}
            rx={245}
            ry={64}
            fill="none"
            stroke="#FFFBEB"
            strokeWidth={8}
            strokeDasharray="60 36"
            strokeDashoffset={ringSpin * 1.8}
          />
        </g>
        <circle cx={0} cy={0} r={96} fill="#160C22" stroke="#FDE047" strokeWidth={8} />
        <circle cx={0} cy={0} r={82} fill="#09050F" />
      </g>

      {/* High-speed plasma streaks whipping left to right */}
      {Array.from({ length: 12 }).map((_, i) => {
        const y = 320 + i * 74;
        const speed = 26 + (i % 4) * 9;
        const sx = ((frame * speed + i * 210) % 1400) - 220;
        return (
          <line
            key={`plasma-${i}`}
            x1={sx}
            y1={y}
            x2={sx + 135}
            y2={y - 16}
            stroke={i % 2 === 0 ? "#FEF08A" : "#FB7185"}
            strokeWidth={5 + (i % 3) * 2}
            strokeLinecap="round"
            opacity={0.68}
          />
        );
      })}

      <DriftingCosmicMotes frame={frame} color="#FEF08A" count={30} rise={false} />

      {/* Raised Bronze Orbital Step so full boots clear the caption band */}
      <ShadowEdgePath d="M 110 1405 L 160 1280 L 495 1280 L 535 1405 Z" fill="#B45309" baseWidth={4.5} />
      <rect x={156} y={1280} width={342} height={16} rx={5} fill="#FDBA74" {...variableInkStyle(3.2)} />

      {/* Full-body Hero braced against blistering plasma wind */}
      <AstronautPuppetRig
        frame={frame}
        pose="shield_visor"
        expression="worried"
        facing="right"
        gazeX={3}
        gazeY={-2}
        headTiltDeg={lerp(-5, -2, progress)}
        showLowerBody={true}
        x={325}
        y={1012}
        scale={1.14 * pop}
        rotationDeg={-6}
        blinkSeed={11}
      />

      <PerspectiveCosmicDeck
        y={horizonY}
        topColor="#FDBA74"
        bodyTopColor="#9A3412"
        bodyBottomColor="#451A03"
        accentColor="#FDE047"
        bevelHeight={28}
      />
    </svg>
  );
};

/* ---------------- SCENE 3: EVENT HORIZON WATERFALL ---------------- */
const Scene3EventHorizon: React.FC<{ frame: number; durationFrames: number }> = ({
  frame,
  durationFrames,
}) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = BLACK_HOLE_SCENE_HORIZONS.event_horizon;
  const progress = clamp(frame / Math.max(1, durationFrames - 1), 0, 1);
  const gridOffset = (frame * 5.2) % 90;

  // Photon dart tries to escape upward-left, stalls, then sweeps backward across horizon
  const photonShift = interpolate(progress, [0, 0.4, 1], [0, -28, 120]);
  const heroX = lerp(310, 470, progress);
  const heroY = lerp(890, 995, progress);

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`s3bg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0E5B6B" />
          <stop offset="52%" stopColor="#1CA3B8" />
          <stop offset="100%" stopColor="#818CF8" />
        </linearGradient>
      </defs>

      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#s3bg-${uid})`} />

      {/* Warped Spacetime Grid Funnel curving inward */}
      <g opacity={0.42} stroke="#E0F2FE" strokeWidth={3.5} fill="none">
        {[-320, -160, 0, 160, 320].map((dx, i) => (
          <path
            key={`wg-${i}`}
            d={`M ${540 + dx * 1.4} -60 Q ${540 + dx * 0.9} 680 ${640 + dx * 0.35} 1440`}
          />
        ))}
        {Array.from({ length: 14 }).map((_, i) => {
          const y = i * 95 + gridOffset - 80;
          const sag = clamp((y - 200) * 0.14, 10, 140);
          return <path key={`wr-${i}`} d={`M -80 ${y} Q 580 ${y + sag} 1160 ${y}`} />;
        })}
      </g>

      {/* Luminous Cyan Event Horizon Boundary Curtain */}
      <path
        d="M 650 -100 Q 745 640 660 1440"
        fill="none"
        stroke={WARM_INK}
        strokeWidth={24}
        strokeLinecap="round"
      />
      <path
        d="M 650 -100 Q 745 640 660 1440"
        fill="none"
        stroke="#52E5A8"
        strokeWidth={12}
        strokeLinecap="round"
      />
      <path
        d="M 650 -100 Q 745 640 660 1440"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={4}
        strokeDasharray="24 18"
        strokeDashoffset={-frame * 4}
      />

      {/* Animated inward spacetime flow chevrons */}
      {[0, 1, 2].map((i) => {
        const cx = ((300 + i * 160 + frame * 4.5) % 620) + 180;
        const cy = 480 + i * 210;
        return (
          <path
            key={`chev-${i}`}
            d={`M ${cx - 24} ${cy - 22} L ${cx + 8} ${cy} L ${cx - 24} ${cy + 22}`}
            fill="none"
            stroke="#FDE047"
            strokeWidth={7}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.78}
          />
        );
      })}

      {/* Bouncing Photon Light Arrow swept inward */}
      <g transform={`translate(${(630 + photonShift).toFixed(1)}, 610) rotate(-14)`}>
        <ShadowEdgePath d="M 48 0 L -24 -22 L -14 -7 L -64 -7 L -64 7 L -14 7 L -24 22 Z" fill="#FDE047" baseWidth={3.4} />
      </g>

      <StarFieldSparkles frame={frame} color="#E0F2FE" count={20} />

      {/* Freefalling Hero slipping past the glowing boundary */}
      <AstronautPuppetRig
        frame={frame}
        pose="freefall"
        expression={progress < 0.45 ? "worried" : "shocked"}
        facing="right"
        gazeX={4}
        gazeY={2}
        headTiltDeg={lerp(-3, 5, progress)}
        showLowerBody={true}
        showShadow={false}
        x={heroX}
        y={heroY}
        scale={1.22}
        rotationDeg={lerp(14, 34, progress)}
        blinkSeed={17}
      />

      <PerspectiveCosmicDeck
        y={horizonY}
        topColor="#5EEAD4"
        bodyTopColor="#1E3A8A"
        bodyBottomColor="#1E1B4B"
        accentColor="#F4BE49"
        bevelHeight={28}
      />
    </svg>
  );
};

/* ---------------- SCENE 4: SPACE BETRAYAL (ALL ARROWS POINT DOWN) ---------------- */
const Scene4SpaceBetrayal: React.FC<{ frame: number; durationFrames: number }> = ({
  frame,
  durationFrames,
}) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = BLACK_HOLE_SCENE_HORIZONS.space_betrayal;
  const progress = clamp(frame / Math.max(1, durationFrames - 1), 0, 1);

  // All compass arrows lock downward as "every direction now points straight down" hits
  const flipPhase = interpolate(progress, [0.22, 0.58], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const compassSpecs = [
    { x: 205, y: 540, startDeg: -90 }, // Up -> flips 180 to Down (+90)
    { x: 830, y: 560, startDeg: -180 }, // Left -> Down (+90)
    { x: 215, y: 920, startDeg: 0 }, // Right -> Down (+90)
    { x: 825, y: 940, startDeg: -90 }, // Up -> Down (+90)
  ];

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`s4bg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3B175E" />
          <stop offset="56%" stopColor="#6D28D9" />
          <stop offset="100%" stopColor="#F0ABFC" />
        </linearGradient>
      </defs>

      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#s4bg-${uid})`} />

      {/* Converging cosmic tunnel arches & ribs pulling everything downward */}
      <g opacity={0.34} stroke="#F5D0FE" strokeWidth={4} fill="none">
        {[160, 340, 540, 740, 920].map((cx, idx) => (
          <line key={`rib-${idx}`} x1={cx} y1={-220} x2={540 + (cx - 540) * 0.48} y2={1660} />
        ))}
        {[380, 680, 980].map((ay, idx) => (
          <path
            key={`arch4-${idx}`}
            d={`M -200 ${ay + 40} Q 540 ${ay - 120} 1280 ${ay + 40}`}
            strokeDasharray="18 14"
          />
        ))}
      </g>

      {/* Four Bold Golden Gravity Compass Arrows Bending Straight Down */}
      {compassSpecs.map((spec, idx) => {
        const angleDeg = lerp(spec.startDeg, 90, flipPhase);
        const pulse = 1 + Math.sin(frame * 0.16 + idx) * 0.05;
        return (
          <g
            key={`arr-${idx}`}
            transform={`translate(${spec.x}, ${spec.y}) rotate(${angleDeg.toFixed(1)}) scale(${pulse.toFixed(3)})`}
          >
            <circle cx={0} cy={0} r={66} fill="rgba(253, 224, 71, 0.16)" stroke="#FDE047" strokeWidth={3} strokeDasharray="10 8" />
            <ShadowEdgePath
              d="M 52 0 L -4 -36 L -4 -14 L -48 -14 L -48 14 L -4 14 L -4 36 Z"
              fill={flipPhase > 0.75 ? "#FF6B6B" : "#FDE047"}
              baseWidth={4}
            />
          </g>
        );
      })}

      <DriftingCosmicMotes frame={frame} color="#F5D0FE" count={28} rise={false} />

      {/* Hero desperately reaching upward while sinking downward (clear of captions) */}
      <AstronautPuppetRig
        frame={frame}
        pose="reach_up"
        expression="worried"
        facing="front"
        gazeX={0}
        gazeY={-4}
        headTiltDeg={lerp(-4, 4, progress)}
        showLowerBody={true}
        showShadow={false}
        x={535}
        y={lerp(825, 965, progress)}
        scale={1.24}
        blinkSeed={23}
      />

      <PerspectiveCosmicDeck
        y={horizonY}
        topColor="#E879F9"
        bodyTopColor="#4C1D95"
        bodyBottomColor="#2E1065"
        accentColor="#FDE047"
        bevelHeight={28}
      />
    </svg>
  );
};

/* ---------------- SCENE 5: SPAGHETTIFICATION (BOOTS PULL -> GLOWING THREAD) ---------------- */
const Scene5SpaghettiStretch: React.FC<{ frame: number; durationFrames: number }> = ({
  frame,
  durationFrames,
}) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = BLACK_HOLE_SCENE_HORIZONS.spaghetti_stretch;
  const progress = clamp(frame / Math.max(1, durationFrames - 1), 0, 1);

  // First half highlights 10,000x gravity pull on boots; second half stretches vertically into glowing thread
  const stretchAmt = interpolate(progress, [0.48, 0.92], [0, 0.88], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const heroShakeX = Math.sin(frame * 1.1) * (2.5 + stretchAmt * 3.5);

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`s5bg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#881337" />
          <stop offset="56%" stopColor="#E11D48" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>

      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#s5bg-${uid})`} />

      {/* High-contrast comic sunburst tidal rays */}
      <g transform="translate(540, 1520)" opacity={0.28}>
        {Array.from({ length: 14 }).map((_, i) => {
          const deg = -165 + i * 25;
          return (
            <polygon
              key={`ray5-${i}`}
              points="0,0 -44,-1750 44,-1750"
              fill={i % 2 === 0 ? "#FDE047" : "#FDA4AF"}
              transform={`rotate(${deg})`}
            />
          );
        })}
      </g>

      {/* Luminous vertical atomic ribbon trails appearing during stretch */}
      {stretchAmt > 0.05 ? (
        <g opacity={stretchAmt}>
          {[-48, -20, 20, 48].map((dx, i) => (
            <line
              key={`thr-${i}`}
              x1={470 + dx}
              y1={420}
              x2={470 + dx * 0.5}
              y2={1320}
              stroke={i % 2 === 0 ? "#FDE047" : "#67E8F9"}
              strokeWidth={9}
              strokeLinecap="round"
              strokeDasharray="42 20"
              strokeDashoffset={-frame * 14}
            />
          ))}
        </g>
      ) : null}

      {/* Hero Astronaut stretching vertically while boots get hammered by tidal force */}
      <AstronautPuppetRig
        frame={frame}
        pose="brace_stretch"
        expression="shocked"
        facing="front"
        gazeX={0}
        gazeY={4}
        headTiltDeg={Math.sin(frame * 0.45) * 3}
        showLowerBody={true}
        showShadow={false}
        showTether={false}
        stretchFactor={stretchAmt}
        x={470 + heroShakeX}
        y={lerp(875, 845, stretchAmt)}
        scale={1.24}
        blinkSeed={29}
      />

      {/* Tidal Tension Gravity Rings gripping the heavy Space Boots cleanly above captions */}
      <g transform={`translate(470, ${lerp(1105, 1170, stretchAmt).toFixed(1)})`}>
        {[0, 1, 2].map((i) => {
          const rOff = ((frame * 2.4 + i * 28) % 84);
          return (
            <ellipse
              key={`pull-${i}`}
              cx={0}
              cy={rOff}
              rx={106 - rOff * 0.4}
              ry={20}
              fill="none"
              stroke="#FDE047"
              strokeWidth={6}
              opacity={1 - rOff / 84}
            />
          );
        })}
        {/* Twin thick downward gravity force arrows flanking the boots */}
        <ShadowEdgePath d="M -145 -35 L -115 -35 L -115 35 L -95 35 L -130 78 L -165 35 L -145 35 Z" fill="#FDE047" baseWidth={3.6} />
        <ShadowEdgePath d="M 115 -35 L 145 -35 L 145 35 L 165 35 L 130 78 L 95 35 L 115 35 Z" fill="#FDE047" baseWidth={3.6} />
      </g>

      <DriftingCosmicMotes frame={frame} color="#FDE68A" count={26} rise={false} />

      <PerspectiveCosmicDeck
        y={horizonY}
        topColor="#FDE047"
        bodyTopColor="#9F1239"
        bodyBottomColor="#4C0519"
        accentColor="#52E5A8"
        bevelHeight={28}
      />
    </svg>
  );
};

/* ---------------- SCENE 6: OUTSIDE WATCHERS (OBSERVATORY TWO-SHOT) ---------------- */
const Scene6OutsideWatchers: React.FC<{ frame: number; durationFrames: number }> = ({
  frame,
  durationFrames,
}) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = BLACK_HOLE_SCENE_HORIZONS.outside_watchers;
  const progress = clamp(frame / Math.max(1, durationFrames - 1), 0, 1);
  const pop = popOvershoot(frame, 0, 14);

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`s6bg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0F766E" />
          <stop offset="56%" stopColor="#2DD4BF" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
      </defs>

      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#s6bg-${uid})`} />

      {/* Observatory Dome Arch Framing */}
      <path
        d="M -60 1440 L -60 440 Q 540 160 1140 440 L 1140 1440"
        fill="none"
        stroke="rgba(15, 118, 110, 0.35)"
        strokeWidth={36}
      />

      {/* Dotted optical sightline from telescope to distant frozen astronaut */}
      <line
        x1={565}
        y1={990}
        x2={745}
        y2={720}
        stroke="#FEF08A"
        strokeWidth={5}
        strokeDasharray="16 14"
        opacity={0.85}
      />

      {/* Distant Black Hole + Tiny Frozen Hero Silhouette hovering outside its border */}
      <g transform="translate(765, 705)">
        <BlackHoleOrbProp x={0} y={0} scale={0.72} frame={frame} showRays={true} />
        {/* Tiny frozen red-tinted astronaut right on the outer edge */}
        <g transform="translate(-74, -18) rotate(14) scale(0.18)">
          <AstronautPuppetRig
            frame={12}
            pose="freefall"
            expression="shocked"
            redshift={0.75}
            showShadow={false}
            showTether={false}
            blinkSeed={7}
          />
        </g>
      </g>

      <StarFieldSparkles frame={frame} color="#FFFBEB" count={18} />
      <DriftingCosmicMotes frame={frame} color="#FEF3C7" count={22} />

      {/* Raised Observatory Platform Step so Watcher & Telescope clear the captions */}
      <ShadowEdgePath d="M 130 1400 L 175 1292 L 660 1292 L 700 1400 Z" fill="#0F766E" baseWidth={4.5} />
      <rect x={172} y={1292} width={492} height={16} rx={5} fill="#F4BE49" {...variableInkStyle(3.2)} />

      {/* Brass Observatory Telescope */}
      <ObservatoryTelescopeProp x={498} y={1132} scale={1.12 * pop} tiltDeg={-38} />

      {/* Secondary Watcher Astronaut Rig (distinct teal/coral suit, staggered blinkSeed 41) */}
      <AstronautPuppetRig
        frame={frame}
        pose="telescope"
        expression={progress < 0.3 ? "shocked" : "worried"}
        facing="right"
        gazeX={4}
        gazeY={-2}
        headTiltDeg={-3}
        suitColor={SPACE_PALETTE.watcherSuitLit}
        trimColor={SPACE_PALETTE.watcherTrim}
        irisColor={SPACE_PALETTE.watcherIris}
        showLowerBody={true}
        x={295}
        y={1048}
        scale={1.12 * pop}
        blinkSeed={41}
      />

      <PerspectiveCosmicDeck
        y={horizonY}
        topColor="#F4BE49"
        bodyTopColor="#115E59"
        bodyBottomColor="#134E4A"
        accentColor="#FB7185"
        bevelHeight={28}
      />
    </svg>
  );
};

/* ---------------- SCENE 7: RED GHOST (TIME FREEZES & REDSHIFT) ---------------- */
const Scene7RedGhost: React.FC<{ frame: number; durationFrames: number }> = ({
  frame,
  durationFrames,
}) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = BLACK_HOLE_SCENE_HORIZONS.red_ghost;
  const progress = clamp(frame / Math.max(1, durationFrames - 1), 0, 1);

  // Clock spins swiftly early then decelerates to a frozen stop
  const clockAngle = interpolate(progress, [0, 0.55, 1], [0, 310, 322], {
    extrapolateRight: "clamp",
  });
  const frozen = progress > 0.6;
  const redshiftAmt = lerp(0.18, 0.92, progress);
  const ghostTrailX = lerp(0, -34, progress);

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`s7bg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#701A3B" />
          <stop offset="56%" stopColor="#BE123C" />
          <stop offset="100%" stopColor="#FDA4AF" />
        </linearGradient>
      </defs>

      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#s7bg-${uid})`} />

      {/* Luminous Event Horizon Border Arc */}
      <path
        d="M 540 1440 A 560 560 0 0 1 1140 880"
        fill="none"
        stroke="#FFE4E6"
        strokeWidth={14}
        opacity={0.7}
      />

      {/* Concentric Time-Dilation Ripple Rings */}
      {[180, 290, 410].map((r, i) => (
        <circle
          key={`rip-${i}`}
          cx={415}
          cy={890}
          r={r + Math.sin(frame * 0.04 + i) * 6}
          fill="none"
          stroke="#FECDD3"
          strokeWidth={3.5}
          strokeDasharray="18 14"
          opacity={0.42 - i * 0.08}
        />
      ))}

      {/* Translucent Redshift Ghost Echo Silhouettes */}
      <g opacity={0.32}>
        <AstronautPuppetRig
          frame={10}
          pose="freefall"
          expression="shocked"
          facing="right"
          redshift={0.95}
          showShadow={false}
          x={415 + ghostTrailX * 1.3}
          y={955}
          scale={1.38}
          rotationDeg={10}
          blinkSeed={7}
        />
      </g>

      {/* Main Hero Astronaut slowing to freeze and fading into crimson redshift */}
      <AstronautPuppetRig
        frame={Math.round(frame * (1 - progress * 0.85))}
        pose="freefall"
        expression="shocked"
        facing="right"
        gazeX={3}
        gazeY={-1}
        headTiltDeg={4}
        redshift={redshiftAmt}
        showLowerBody={true}
        showShadow={false}
        x={415}
        y={955}
        scale={1.4}
        rotationDeg={10}
        blinkSeed={7}
      />

      {/* Giant Cosmic Chronometer Grinding to a Stop (safely clear of raised hand & x <= 910) */}
      <RelativityClockProp x={775} y={645} scale={1.1} handDeg={clockAngle} frozen={frozen} />

      <DriftingCosmicMotes frame={Math.round(frame * 0.25)} color="#FFE4E6" count={24} />

      <PerspectiveCosmicDeck
        y={horizonY}
        topColor="#FDA4AF"
        bodyTopColor="#881337"
        bodyBottomColor="#4C0519"
        accentColor="#FDE047"
        bevelHeight={28}
      />
    </svg>
  );
};

/* ---------------- SCENE 8: UNIVERSE FAST-FORWARDS TO DYING LIGHT ---------------- */
const Scene8UniverseEnd: React.FC<{ frame: number; durationFrames: number }> = ({
  frame,
  durationFrames,
}) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = BLACK_HOLE_SCENE_HORIZONS.universe_end;
  const progress = clamp(frame / Math.max(1, durationFrames - 1), 0, 1);

  // Sky shifts from vibrant fast-forward starlight into twilight dying light on final frames
  const fadeDying = interpolate(progress, [0.72, 1], [1, 0.42], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const streakSpin = frame * 7.5;

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`s8bg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E3A8A" />
          <stop offset="56%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>

      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#s8bg-${uid})`} />

      {/* Hyper-speed fast-forwarding star trails & swirling cosmic arcs behind hero */}
      <g transform="translate(540, 720)" opacity={fadeDying}>
        {Array.from({ length: 18 }).map((_, i) => {
          const r = 180 + i * 38;
          const dir = i % 2 === 0 ? 1 : -1;
          return (
            <circle
              key={`arc-${i}`}
              cx={0}
              cy={0}
              r={r}
              fill="none"
              stroke={i % 3 === 0 ? "#FDE047" : i % 3 === 1 ? "#67E8F9" : "#F472B6"}
              strokeWidth={5 + (i % 3) * 2.5}
              strokeDasharray={`${55 + (i % 4) * 28} ${80 + (i % 3) * 35}`}
              strokeDashoffset={dir * streakSpin * (0.8 + (i % 4) * 0.35)}
              opacity={0.78}
            />
          );
        })}

        {/* Stylized fast-forwarding spiral galaxies */}
        {[
          { x: -245, y: -320, rot: frame * 3.8, s: 0.9 },
          { x: 255, y: -260, rot: -frame * 4.4, s: 0.78 },
        ].map((gal, idx) => (
          <g
            key={`gal-${idx}`}
            transform={`translate(${gal.x}, ${gal.y}) rotate(${gal.rot.toFixed(1)}) scale(${gal.s})`}
          >
            <ellipse cx={0} cy={0} rx={52} ry={20} fill="rgba(253, 224, 71, 0.25)" />
            <path d="M -44 0 Q -12 -24 28 -10 Q 52 2 18 18" fill="none" stroke="#FEF08A" strokeWidth={6} strokeLinecap="round" />
            <path d="M 44 0 Q 12 24 -28 10 Q -52 -2 -18 -18" fill="none" stroke="#67E8F9" strokeWidth={6} strokeLinecap="round" />
            <circle cx={0} cy={0} r={10} fill="#FFFBEB" />
          </g>
        ))}

        {/* Fast-forwarding starburst supernovae */}
        {[
          { x: -290, y: -120, s: 1.0 },
          { x: 270, y: -80, s: 1.15 },
          { x: -240, y: 150, s: 0.85 },
          { x: 310, y: 190, s: 0.95 },
        ].map((nova, idx) => {
          const pulse = 0.75 + 0.55 * Math.abs(Math.sin(frame * 0.28 + idx * 1.4));
          return (
            <g
              key={`nova-${idx}`}
              transform={`translate(${nova.x}, ${nova.y}) scale(${(nova.s * pulse).toFixed(3)})`}
            >
              <circle cx={0} cy={0} r={24} fill="rgba(253, 224, 71, 0.45)" />
              <path
                d="M 0 -36 L 6 -6 L 36 0 L 6 6 L 0 36 L -6 6 L -36 0 L -6 -6 Z"
                fill="#FFFBEB"
              />
            </g>
          );
        })}
      </g>

      {/* Twilight veil gently dimming as universe reaches dying light */}
      <rect
        x={-200}
        y={-220}
        width={1480}
        height={2360}
        fill="#0B091A"
        opacity={(1 - fadeDying) * 0.62}
      />

      <DriftingCosmicMotes frame={frame} color="#FEF08A" count={24} />

      {/* Symmetrical Chest-Up Hero Close-Up (Anubis Scene 7 signature silhouette!) */}
      <AstronautPuppetRig
        frame={frame}
        pose="front_awe"
        expression={progress < 0.5 ? "shocked" : "worried"}
        facing="front"
        gazeX={0}
        gazeY={-2}
        headTiltDeg={lerp(-2, 0, clamp(progress * 2, 0, 1))}
        redshift={0.38}
        showLowerBody={false}
        showTether={false}
        x={540}
        y={1358}
        scale={1.88}
        blinkSeed={13}
      />

      <PerspectiveCosmicDeck
        y={horizonY}
        topColor="#F4BE49"
        bodyTopColor="#1E3A8A"
        bodyBottomColor="#0F172A"
        accentColor="#F43F5E"
        bevelHeight={32}
      />
    </svg>
  );
};

const BLACK_HOLE_SCENE_BG: Record<BlackHoleSceneId, string> = {
  horizon_hook: "#134E7A",
  accretion_ring: "#7C2D12",
  event_horizon: "#0E5B6B",
  space_betrayal: "#3B175E",
  spaghetti_stretch: "#881337",
  outside_watchers: "#0F766E",
  red_ghost: "#701A3B",
  universe_end: "#1E3A8A",
};

export interface BlackHoleSceneRendererProps {
  sceneId: BlackHoleSceneId;
  durationFrames: number;
}

/**
 * Renders one of the 8 full-bleed 1080x1920 flat-vector Black Hole cosmic puppet scenes
 * driven deterministically by local sequence `frame` + `computeShotCamera` + selective `CurvedCalloutLabel`.
 */
export const BlackHoleSceneRenderer: React.FC<BlackHoleSceneRendererProps> = ({
  sceneId,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const cameraSpec = BLACK_HOLE_SCENE_CAMERAS[sceneId];
  const camera = computeShotCamera(frame, durationFrames, cameraSpec);
  const callout = BLACK_HOLE_SCENE_CALLOUTS[sceneId];

  const renderSceneContent = () => {
    switch (sceneId) {
      case "horizon_hook":
        return <Scene1HorizonHook frame={frame} durationFrames={durationFrames} />;
      case "accretion_ring":
        return <Scene2AccretionRing frame={frame} durationFrames={durationFrames} />;
      case "event_horizon":
        return <Scene3EventHorizon frame={frame} durationFrames={durationFrames} />;
      case "space_betrayal":
        return <Scene4SpaceBetrayal frame={frame} durationFrames={durationFrames} />;
      case "spaghetti_stretch":
        return <Scene5SpaghettiStretch frame={frame} durationFrames={durationFrames} />;
      case "outside_watchers":
        return <Scene6OutsideWatchers frame={frame} durationFrames={durationFrames} />;
      case "red_ghost":
        return <Scene7RedGhost frame={frame} durationFrames={durationFrames} />;
      case "universe_end":
        return <Scene8UniverseEnd frame={frame} durationFrames={durationFrames} />;
    }
  };

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: BLACK_HOLE_SCENE_BG[sceneId] }}>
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

      {/* Subtle dark-warm bottom gradient scrim below y=1260 for caption contrast over perspective scenery */}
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
