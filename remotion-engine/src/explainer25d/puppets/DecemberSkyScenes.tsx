import React, { useId } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CurvedCalloutLabel, type CurvedCalloutProps } from "../CurvedCalloutLabel";
import {
  BandedJupiterProp,
  BrassTelescopeProp,
  CrateredColdMoonProp,
  HitLikeBadgeProp,
  LivingEarthProp,
  RustMarsProp,
  StargazerHeroRig,
} from "./DecemberSkyRigs";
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

export const DECEMBER_SKY_SCENE_IDS = [
  "sky_hook",
  "geminids_afterglow",
  "planet_parade",
  "retrograde_illusion",
  "solstice_tilt",
  "cold_supermoon_hook",
  "perigee_giant",
  "closing_punch",
] as const;

export type DecemberSkySceneId = (typeof DECEMBER_SKY_SCENE_IDS)[number];

export const DECEMBER_SKY_DEFAULT_BEAT_FRAMES: Record<DecemberSkySceneId | "cta", number> = {
  sky_hook: 172,
  geminids_afterglow: 231,
  planet_parade: 184,
  retrograde_illusion: 189,
  solstice_tilt: 221,
  cold_supermoon_hook: 225,
  perigee_giant: 157,
  closing_punch: 177,
  cta: 0,
};

export const DECEMBER_SKY_SCENE_HORIZONS: Record<DecemberSkySceneId, number> = {
  sky_hook: 1390,
  geminids_afterglow: 1404,
  planet_parade: 1398,
  retrograde_illusion: 1406,
  solstice_tilt: 1412,
  cold_supermoon_hook: 1400,
  perigee_giant: 1416,
  closing_punch: 1392,
};

export interface DecemberSkyCutPair {
  splitRatio: number;
  cutA: ShotCameraSpec;
  cutB: ShotCameraSpec;
}

export const DECEMBER_SKY_SCENE_CAMERAS: Record<DecemberSkySceneId, DecemberSkyCutPair> = {
  sky_hook: {
    splitRatio: 0.50,
    cutA: { scaleFrom: 1.0, scaleTo: 1.09, panXFrom: 14, panXTo: -10, panYFrom: 12, panYTo: -6, creepAmpX: 5, creepAmpY: 4, impactFrame: 0, impactStrength: 8 },
    cutB: { scaleFrom: 1.03, scaleTo: 1.13, panXFrom: -8, panXTo: 8, panYFrom: 10, panYTo: -10, creepAmpX: 4, creepAmpY: 3 },
  },
  geminids_afterglow: {
    splitRatio: 0.44,
    cutA: { scaleFrom: 1.02, scaleTo: 1.11, panXFrom: -12, panXTo: 12, panYFrom: 8, panYTo: -8, arcY: -6, creepAmpX: 5, creepAmpY: 4 },
    cutB: { scaleFrom: 1.10, scaleTo: 1.01, panXFrom: 12, panXTo: -10, panYFrom: -10, panYTo: 12, arcX: 9, creepAmpX: 4, creepAmpY: 4 },
  },
  planet_parade: {
    splitRatio: 0.54,
    cutA: { scaleFrom: 1.0, scaleTo: 1.09, panXFrom: -10, panXTo: 10, panYFrom: 12, panYTo: -8, creepAmpX: 4, creepAmpY: 4 },
    cutB: { scaleFrom: 1.02, scaleTo: 1.12, panXFrom: 10, panXTo: -8, panYFrom: 8, panYTo: -10, creepAmpX: 3, creepAmpY: 3 },
  },
  retrograde_illusion: {
    splitRatio: 0.48,
    cutA: { scaleFrom: 1.02, scaleTo: 1.10, panXFrom: -8, panXTo: 8, panYFrom: 6, panYTo: -8, creepAmpX: 3, creepAmpY: 3 },
    cutB: { scaleFrom: 1.10, scaleTo: 1.01, panXFrom: -12, panXTo: 12, panYFrom: -8, panYTo: 10, arcY: -8, creepAmpX: 4, creepAmpY: 4 },
  },
  solstice_tilt: {
    splitRatio: 0.54,
    cutA: { scaleFrom: 1.01, scaleTo: 1.10, panXFrom: 10, panXTo: -10, panYFrom: -10, panYTo: 10, creepAmpX: 4, creepAmpY: 4 },
    cutB: { scaleFrom: 1.0, scaleTo: 1.09, panXFrom: -10, panXTo: 12, panYFrom: 8, panYTo: -8, arcY: -5, creepAmpX: 4, creepAmpY: 4 },
  },
  cold_supermoon_hook: {
    splitRatio: 0.44,
    cutA: { scaleFrom: 1.02, scaleTo: 1.11, panXFrom: 8, panXTo: -8, panYFrom: 8, panYTo: -8, creepAmpX: 3, creepAmpY: 3 },
    cutB: { scaleFrom: 1.09, scaleTo: 1.01, panXFrom: -10, panXTo: 10, panYFrom: 10, panYTo: -12, arcX: 8, creepAmpX: 4, creepAmpY: 4 },
  },
  perigee_giant: {
    splitRatio: 0.46,
    cutA: { scaleFrom: 1.01, scaleTo: 1.10, panXFrom: -10, panXTo: 10, panYFrom: 8, panYTo: -10, creepAmpX: 4, creepAmpY: 4 },
    cutB: { scaleFrom: 1.03, scaleTo: 1.13, panXFrom: 8, panXTo: -8, panYFrom: 12, panYTo: -10, creepAmpX: 4, creepAmpY: 3, impactFrame: 8, impactStrength: 7 },
  },
  closing_punch: {
    splitRatio: 0.48,
    cutA: { scaleFrom: 1.02, scaleTo: 1.11, panXFrom: 0, panXTo: 0, panYFrom: 8, panYTo: -8, creepAmpX: 3, creepAmpY: 3 },
    cutB: { scaleFrom: 1.10, scaleTo: 1.01, panXFrom: 0, panXTo: 0, panYFrom: -8, panYTo: 10, creepAmpX: 3, creepAmpY: 3 },
  },
};

export const DECEMBER_SKY_HOOK_BOUNDS = {
  heroX: 345,
  heroY: 1172,
  lineupX: 690,
  lineupY: 575,
  heroHeadSafeBox: { xMin: 245, xMax: 445, yMin: 820, yMax: 1060 },
} as const;

export const DECEMBER_SKY_CALLOUTS: Partial<Record<DecemberSkySceneId, CurvedCalloutProps>> = {
  sky_hook: {
    label: "COSMIC LINEUP",
    sublabel: "DECEMBER 2026 ONLY",
    x: 205,
    y: 410,
    anchorX: 660,
    anchorY: 545,
    curveBend: 58,
    accentColor: "#52E5A8",
    align: "left",
    startFrame: 8,
    durationFrames: 68,
  },
  geminids_afterglow: {
    label: "GEMINID STREAM",
    sublabel: "3200 PHAETHON DEBRIS",
    x: 185,
    y: 365,
    anchorX: 705,
    anchorY: 605,
    curveBend: 54,
    accentColor: "#34D399",
    align: "left",
    startFrame: 12,
    durationFrames: 82,
  },
  planet_parade: {
    label: "JUPITER & MARS",
    sublabel: "SIDE BY SIDE IN LEO",
    x: 195,
    y: 315,
    anchorX: 395,
    anchorY: 535,
    curveBend: 48,
    accentColor: "#FFD166",
    align: "left",
    startFrame: 10,
    durationFrames: 80,
  },
  retrograde_illusion: {
    label: "RETROGRADE LOOP",
    sublabel: "APPARENT BACKWARD DRIFT",
    x: 185,
    y: 325,
    anchorX: 665,
    anchorY: 525,
    curveBend: 52,
    accentColor: "#38BDF8",
    align: "left",
    startFrame: 104,
    durationFrames: 78,
  },
  solstice_tilt: {
    label: "WINTER SOLSTICE",
    sublabel: "DEC 21 • 23.5° TILT",
    x: 180,
    y: 345,
    anchorX: 610,
    anchorY: 535,
    curveBend: 50,
    accentColor: "#FFD166",
    align: "left",
    startFrame: 12,
    durationFrames: 96,
  },
  cold_supermoon_hook: {
    label: "COLD MOON",
    sublabel: "DEC 23 PEAK GLOW",
    x: 185,
    y: 340,
    anchorX: 595,
    anchorY: 515,
    curveBend: 48,
    accentColor: "#E0F2FE",
    align: "left",
    startFrame: 106,
    durationFrames: 96,
  },
  perigee_giant: {
    label: "PERIGEE ORBIT",
    sublabel: "CLOSEST POINT TO EARTH",
    x: 185,
    y: 345,
    anchorX: 660,
    anchorY: 645,
    curveBend: 52,
    accentColor: "#FFD166",
    align: "left",
    startFrame: 8,
    durationFrames: 58,
  },
};

const BLACK_BG: Record<DecemberSkySceneId, string> = {
  sky_hook: "#0F172A",
  geminids_afterglow: "#064E3B",
  planet_parade: "#1E1B4B",
  retrograde_illusion: "#0C4A6E",
  solstice_tilt: "#1E293B",
  cold_supermoon_hook: "#172554",
  perigee_giant: "#0F172A",
  closing_punch: "#312E81",
};

const TwinklingStars: React.FC<{ frame: number; color?: string; count?: number }> = ({
  frame,
  color = "#FEF9C3",
  count = 28,
}) => (
  <g pointerEvents="none">
    {Array.from({ length: count }).map((_, i) => {
      const x = ((i * 173 + 57) % 1020) + 30;
      const y = ((i * 211 + 85) % 1180) + 40;
      const tw = 0.35 + 0.6 * Math.abs(Math.sin(frame * 0.08 + i * 1.1));
      return <circle key={`st-${i}`} cx={x} cy={y} r={2 + (i % 3)} fill={color} opacity={tw.toFixed(2)} />;
    })}
  </g>
);

const PerspectiveSnowDeck: React.FC<{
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
        <linearGradient id={`dsdeck-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={bodyTopColor} />
          <stop offset="55%" stopColor={bodyBottomColor} />
          <stop offset="100%" stopColor="#090D1A" stopOpacity="0.96" />
        </linearGradient>
      </defs>
      <ShadowEdgeRect x={-220} y={y} width={1520} height={860} fill={`url(#dsdeck-${uid})`} baseWidth={5} />
      {rayOffsets.map((rx, i) => (
        <line
          key={`dsr-${i}`}
          x1={540 + rx * 0.55}
          y1={y + 28}
          x2={540 + rx * 1.95}
          y2={y + 680}
          stroke="rgba(15, 23, 42, 0.28)"
          strokeWidth={3.2}
        />
      ))}
      {stepRows.map((dy, i) => (
        <line key={`dss-${i}`} x1={-220} y1={y + dy} x2={1300} y2={y + dy} stroke="rgba(15, 23, 42, 0.28)" strokeWidth={2.8} />
      ))}
      <rect x={-220} y={y} width={1520} height={28} fill={topColor} {...variableInkStyle(3.8)} />
      <rect x={-220} y={y + 34} width={1520} height={10} fill={accentColor} opacity={0.9} />
    </g>
  );
};

const SnowyPineRidge: React.FC<{ horizonY: number; ridgeColor?: string; pineColor?: string }> = ({
  horizonY,
  ridgeColor = "#1E293B",
  pineColor = "#064E3B",
}) => (
  <g pointerEvents="none">
    <path
      d={`M -200 ${horizonY} L 40 ${horizonY - 320} L 280 ${horizonY - 145} L 540 ${horizonY - 375} L 810 ${horizonY - 165} L 1060 ${horizonY - 310} L 1280 ${horizonY - 170} L 1280 ${horizonY} Z`}
      fill={ridgeColor}
      opacity={0.78}
    />
    {[60, 175, 315, 765, 895, 1020].map((px, i) => {
      const h = 155 + (i % 3) * 42;
      const py = horizonY;
      return (
        <g key={`pine-${i}`} transform={`translate(${px}, ${py})`}>
          <polygon points={`-42,0 0,${-h} 42,0`} fill={pineColor} stroke={WARM_INK} strokeWidth={2.8} />
          <polygon points={`-28,${-h * 0.45} 0,${-h} 28,${-h * 0.45}`} fill="#E2E8F0" opacity={0.82} />
        </g>
      );
    })}
  </g>
);

const WinterNordicVillage: React.FC<{ horizonY: number }> = ({ horizonY }) => (
  <g pointerEvents="none">
    <SnowyPineRidge horizonY={horizonY} ridgeColor="#1E1B4B" pineColor="#0F766E" />
    {[
      { x: 52, w: 235, h: 350, wall: "#94A3B8", roof: "#312E81" },
      { x: 785, w: 245, h: 365, wall: "#CBD5E1", roof: "#3B0764" },
    ].map((h, i) => {
      const topY = horizonY - h.h;
      return (
        <g key={`vh-${i}`}>
          {/* Cozy Chimney */}
          <ShadowEdgeRect x={h.x + h.w * 0.72} y={topY - 92} width={28} height={64} rx={3} fill="#475569" baseWidth={3} />
          <ShadowEdgeRect x={h.x} y={topY} width={h.w} height={h.h} rx={4} fill={h.wall} baseWidth={3.6} />
          <ShadowEdgePath
            d={`M ${h.x - 16} ${topY + 8} L ${h.x + h.w * 0.5} ${topY - 96} L ${h.x + h.w + 16} ${topY + 8} Z`}
            fill={h.roof}
            baseWidth={3.8}
          />
          <path d={`M ${h.x - 16} ${topY + 8} L ${h.x + h.w * 0.5} ${topY - 96} L ${h.x + h.w + 16} ${topY + 8}`} fill="none" stroke="#F8FAFC" strokeWidth={8} strokeLinecap="round" />
          {[h.x + 34, h.x + h.w - 78].map((wx, wi) => (
            <g key={`win-${wi}`}>
              <circle cx={wx + 22} cy={topY + 62} r={34} fill="rgba(253, 224, 71, 0.22)" />
              <rect x={wx} y={topY + 38} width={44} height={48} rx={4} fill="#FDE047" {...variableInkStyle(2.8)} />
              <line x1={wx + 22} y1={topY + 38} x2={wx + 22} y2={topY + 86} stroke={WARM_INK} strokeWidth={2.4} />
              <line x1={wx} y1={topY + 62} x2={wx + 44} y2={topY + 62} stroke={WARM_INK} strokeWidth={2.4} />
            </g>
          ))}
          <rect x={h.x + h.w * 0.5 - 24} y={horizonY - 108} width={48} height={108} rx={4} fill="#451A03" {...variableInkStyle(3)} />
        </g>
      );
    })}
    {/* Center Valley Snowy Pine Trees Leaving Center Sky Clear for Hero & Cold Supermoon */}
    {[420, 540, 665].map((px, pi) => (
      <g key={`cpine-${pi}`} transform={`translate(${px}, ${horizonY})`}>
        <polygon points={`-38,0 0,${-125 - (pi % 2) * 35} 38,0`} fill="#0F766E" stroke={WARM_INK} strokeWidth={2.8} />
        <polygon points={`-24,${-65 - (pi % 2) * 18} 0,${-125 - (pi % 2) * 35} 24,${-65 - (pi % 2) * 18}`} fill="#F8FAFC" opacity={0.85} />
      </g>
    ))}
  </g>
);

/* ---------------- SCENE 1: SKY HOOK (LOOKOUT SETUP -> TIGHT STARGAZER AWE) ---------------- */
const Scene1SkyHook: React.FC<{ frame: number; durationFrames: number }> = ({ frame, durationFrames }) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = DECEMBER_SKY_SCENE_HORIZONS.sky_hook;
  const splitF = Math.round(durationFrames * DECEMBER_SKY_SCENE_CAMERAS.sky_hook.splitRatio);
  const isCutB = frame >= splitF;
  const pop = popOvershoot(frame, 4, 14);

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`ds1-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="52%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#ds1-${uid})`} />
      <TwinklingStars frame={frame} count={34} />
      <SnowyPineRidge horizonY={horizonY} ridgeColor="#1E293B" pineColor="#0F766E" />

      {!isCutB ? (
        <g>
          {/* Floating Cosmic Alignment Trio in Open Night Sky */}
          <g transform={`translate(690, 560) scale(${pop.toFixed(3)})`}>
            <circle cx={0} cy={0} r={168} fill="none" stroke="rgba(167, 243, 208, 0.36)" strokeWidth={4} strokeDasharray="14 10" />
            <BandedJupiterProp x={-72} y={-35} radius={58} frame={frame} />
            <RustMarsProp x={42} y={-78} radius={34} />
            <CrateredColdMoonProp x={72} y={48} radius={56} frame={frame} bloomStrength={0.7} />
          </g>
          {/* Shooting Green Geminid Streak */}
          <line x1={210 + frame * 2.2} y1={240 + frame * 0.9} x2={340 + frame * 2.2} y2={295 + frame * 0.9} stroke="#34D399" strokeWidth={7} strokeLinecap="round" opacity={0.85} />
          <BrassTelescopeProp x={745} y={horizonY - 8} scale={1.55} tiltDeg={-34} />
          <StargazerHeroRig
            frame={frame}
            pose="point_up"
            expression="confident"
            facing="right"
            gazeX={3}
            gazeY={-4}
            talkOpen={Math.abs(Math.sin(frame * 0.3)) * 0.42}
            frostBreath={true}
            x={345}
            y={1172}
            scale={1.48}
          />
        </g>
      ) : (
        <g>
          {/* Cut B: Tight Rover Close-Up Gazing in Wonder */}
          <CrateredColdMoonProp x={785} y={530} radius={110} frame={frame} bloomStrength={0.9} />
          <line x1={180} y1={420} x2={460} y2={545} stroke="#34D399" strokeWidth={10} strokeLinecap="round" opacity={0.88} />
          <line x1={230} y1={442} x2={460} y2={545} stroke="#FEF9C3" strokeWidth={4} strokeLinecap="round" />
          <StargazerHeroRig
            frame={frame}
            pose="shield_awe"
            expression="worried"
            facing="front"
            gazeX={2}
            gazeY={-4}
            squint={0.12}
            pupilScale={0.78}
            frostBreath={true}
            showLowerBody={false}
            x={520}
            y={1415}
            scale={2.26}
          />
        </g>
      )}

      <PerspectiveSnowDeck y={horizonY} topColor="#E0F2FE" bodyTopColor="#1E3A8A" bodyBottomColor="#0F172A" accentColor="#34D399" />
    </svg>
  );
};

/* ---------------- SCENE 2: GEMINIDS AFTERGLOW (ORBIT STREAM -> METEOR SHOWER HORIZON) ---------------- */
const Scene2GeminidsAfterglow: React.FC<{ frame: number; durationFrames: number }> = ({ frame, durationFrames }) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = DECEMBER_SKY_SCENE_HORIZONS.geminids_afterglow;
  const splitF = Math.round(durationFrames * DECEMBER_SKY_SCENE_CAMERAS.geminids_afterglow.splitRatio);
  const isCutB = frame >= splitF;

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`ds2-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#022C22" />
          <stop offset="56%" stopColor="#0F766E" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#ds2-${uid})`} />
      <TwinklingStars frame={frame} color="#A7F3D0" count={32} />

      {!isCutB ? (
        <g>
          {/* Asteroidal 3200 Phaethon Debris Band across Orbital Space */}
          <path d="M -140 940 Q 480 680 1180 420" fill="none" stroke="rgba(253, 224, 71, 0.25)" strokeWidth={135} strokeLinecap="round" />
          {Array.from({ length: 16 }).map((_, i) => {
            const prog = ((i * 0.08 + frame * 0.012) % 1);
            const dx = lerp(-80, 1120, prog);
            const dy = lerp(910, 440, prog) + Math.sin(i * 2.1) * 42;
            return (
              <g key={`deb-${i}`} transform={`translate(${dx.toFixed(1)}, ${dy.toFixed(1)}) rotate(${i * 35})`}>
                <polygon points="-14,-6 6,-12 16,4 -4,12" fill={i % 2 === 0 ? "#FACC15" : "#34D399"} stroke={WARM_INK} strokeWidth={2.4} />
              </g>
            );
          })}
          <LivingEarthProp x={425} y={760} radius={180} frame={frame} />
          <SnowyPineRidge horizonY={horizonY} ridgeColor="#064E3B" pineColor="#022C22" />
        </g>
      ) : (
        <g>
          <SnowyPineRidge horizonY={horizonY} ridgeColor="#064E3B" pineColor="#022C22" />
          {/* Blazing Multi-Color Green & Gold Fireball Meteors Tearing Across Sky */}
          {[
            { x0: 150, y0: 250, speed: 15, c: "#34D399", len: 220 },
            { x0: 420, y0: 180, speed: 19, c: "#FDE047", len: 255 },
            { x0: 760, y0: 290, speed: 17, c: "#34D399", len: 210 },
            { x0: 280, y0: 440, speed: 14, c: "#FACC15", len: 185 },
            { x0: 610, y0: 380, speed: 21, c: "#6EE7B7", len: 240 },
          ].map((m, idx) => {
            const dt = (frame + idx * 14) % 45;
            const hx = m.x0 + dt * m.speed * 0.9;
            const hy = m.y0 + dt * m.speed * 0.65;
            return (
              <g key={`met-${idx}`}>
                <line x1={hx - m.len * 0.8} y1={hy - m.len * 0.56} x2={hx} y2={hy} stroke={m.c} strokeWidth={13} strokeLinecap="round" opacity={0.86} />
                <line x1={hx - m.len * 0.45} y1={hy - m.len * 0.32} x2={hx} y2={hy} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
                <circle cx={hx} cy={hy} r={11} fill="#FFFFFF" stroke={WARM_INK} strokeWidth={2.5} />
              </g>
            );
          })}
          <StargazerHeroRig
            frame={frame}
            pose="shield_awe"
            expression="shocked"
            facing="front"
            gazeX={1}
            gazeY={-4}
            pupilScale={0.68}
            showLowerBody={false}
            x={540}
            y={1405}
            scale={1.88}
          />
        </g>
      )}

      <PerspectiveSnowDeck y={horizonY} topColor="#6EE7B7" bodyTopColor="#065F46" bodyBottomColor="#022C22" accentColor="#FDE047" />
    </svg>
  );
};

/* ---------------- SCENE 3: PLANET PARADE (JUPITER & MARS IN LEO -> NAKED-EYE FOCUS) ---------------- */
const Scene3PlanetParade: React.FC<{ frame: number; durationFrames: number }> = ({ frame, durationFrames }) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = DECEMBER_SKY_SCENE_HORIZONS.planet_parade;
  const splitF = Math.round(durationFrames * DECEMBER_SKY_SCENE_CAMERAS.planet_parade.splitRatio);
  const isCutB = frame >= splitF;

  const leoStars = [
    [220, 440], [310, 385], [415, 425], [380, 520], [560, 540], [740, 495], [820, 610], [645, 650], [380, 520],
  ];

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`ds3-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E1B4B" />
          <stop offset="56%" stopColor="#4338CA" />
          <stop offset="100%" stopColor="#818CF8" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#ds3-${uid})`} />
      <TwinklingStars frame={frame} count={30} />
      <SnowyPineRidge horizonY={horizonY} ridgeColor="#1E1B4B" pineColor="#0F172A" />

      {/* Glowing Constellation Leo Backdrop Lines */}
      <g opacity={0.55} pointerEvents="none">
        <polyline points={leoStars.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke="#FDE047" strokeWidth={3.5} strokeDasharray="8 7" />
        {leoStars.slice(0, -1).map(([sx, sy], idx) => (
          <circle key={`leo-${idx}`} cx={sx} cy={sy} r={6} fill="#FEF9C3" />
        ))}
      </g>

      {!isCutB ? (
        <g>
          {/* Jupiter & Mars Side-by-Side Showcase */}
          <BandedJupiterProp x={380} y={585} radius={136} frame={frame} />
          <RustMarsProp x={735} y={580} radius={78} />
          <StargazerHeroRig
            frame={frame}
            pose="point_up"
            expression="confident"
            facing="right"
            gazeX={2}
            gazeY={-4}
            showLowerBody={true}
            x={375}
            y={1178}
            scale={1.42}
          />
        </g>
      ) : (
        <g>
          {/* Cut B: Macro Naked-Eye Optical Circle + Tight Curious Stargazer */}
          <circle cx={590} cy={620} r={225} fill="rgba(15, 23, 42, 0.56)" stroke="#FDE047" strokeWidth={7} />
          <circle cx={590} cy={620} r={244} fill="none" stroke="#38BDF8" strokeWidth={3} strokeDasharray="14 10" />
          <BandedJupiterProp x={515} y={625} radius={86} frame={frame} />
          <RustMarsProp x={700} y={595} radius={54} />
          {/* Slashed Telescope Mini Emblem Showing Naked-Eye Visibility */}
          <g transform="translate(820, 445)">
            <circle cx={0} cy={0} r={46} fill="#1E293B" stroke="#EF4444" strokeWidth={5.5} />
            <g transform="rotate(-26)">
              <rect x={-22} y={-7} width={34} height={14} rx={3} fill="#F59E0B" stroke={WARM_INK} strokeWidth={2.4} />
              <rect x={10} y={-9} width={10} height={18} rx={2} fill="#FDE047" stroke={WARM_INK} strokeWidth={2.2} />
              <line x1={-8} y1={7} x2={-16} y2={24} stroke="#92400E" strokeWidth={4} strokeLinecap="round" />
              <line x1={2} y1={7} x2={12} y2={24} stroke="#92400E" strokeWidth={4} strokeLinecap="round" />
            </g>
            <line x1={-28} y1={-28} x2={28} y2={28} stroke="#EF4444" strokeWidth={6.5} strokeLinecap="round" />
          </g>
          <StargazerHeroRig
            frame={frame}
            pose="thinking_chin"
            expression="confident"
            facing="front"
            gazeX={2}
            gazeY={-3}
            squint={0.14}
            showLowerBody={false}
            x={480}
            y={1418}
            scale={2.24}
          />
        </g>
      )}

      <PerspectiveSnowDeck y={horizonY} topColor="#FACC15" bodyTopColor="#312E81" bodyBottomColor="#1E1B4B" accentColor="#38BDF8" />
    </svg>
  );
};

/* ---------------- SCENE 4: RETROGRADE ILLUSION (CURIOUS SQUINT -> BACKWARD LOOP DIAGRAM) ---------------- */
const Scene4RetrogradeIllusion: React.FC<{ frame: number; durationFrames: number }> = ({ frame, durationFrames }) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = DECEMBER_SKY_SCENE_HORIZONS.retrograde_illusion;
  const splitF = Math.round(durationFrames * DECEMBER_SKY_SCENE_CAMERAS.retrograde_illusion.splitRatio);
  const isCutB = frame >= splitF;
  const loopT = clamp((frame - splitF) / Math.max(1, durationFrames - splitF), 0, 1);

  const earthX = lerp(220, 460, loopT);
  const earthY = 930 - Math.sin(loopT * Math.PI) * 95;
  const jupX = lerp(520, 620, loopT);
  const jupY = 760 - loopT * 45;

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`ds4-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0C4A6E" />
          <stop offset="56%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#7DD3FC" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#ds4-${uid})`} />
      <TwinklingStars frame={frame} color="#E0F2FE" count={32} />

      {!isCutB ? (
        <g>
          {/* Sweeping Celestial Astrolabe Rings + Tiny Orbiting Planet Icons Behind Stargazer */}
          <g transform="translate(540, 740)" pointerEvents="none">
            <g opacity={0.4}>
              <circle cx={0} cy={0} r={320} fill="none" stroke="#FDE047" strokeWidth={6} strokeDasharray="24 14" />
              <circle cx={0} cy={0} r={220} fill="none" stroke="#BAE6FD" strokeWidth={4} />
              <path d="M -360 0 L 360 0 M 0 -360 L 0 360" stroke="#BAE6FD" strokeWidth={2.5} />
            </g>
            <g opacity={0.78}>
              <RustMarsProp x={-230} y={-140} radius={22} />
              <BandedJupiterProp x={245} y={-110} radius={32} frame={frame} />
            </g>
          </g>
          <SnowyPineRidge horizonY={horizonY} ridgeColor="#0369A1" pineColor="#0F172A" />
          <StargazerHeroRig
            frame={frame}
            pose="thinking_chin"
            expression="worried"
            facing="front"
            gazeX={Math.sin(frame * 0.25) * 4.5}
            gazeY={-2}
            squint={0.42}
            showLowerBody={false}
            x={540}
            y={1422}
            scale={2.28}
          />
        </g>
      ) : (
        <g>
          {/* Animated Astronomical S-Loop Retrograde Motion Diagram */}
          <SnowyPineRidge horizonY={horizonY} ridgeColor="#075985" pineColor="#0F172A" />
          {/* Orbit Arcs */}
          <path d="M 110 960 Q 380 790 680 990" fill="none" stroke="#38BDF8" strokeWidth={5} strokeDasharray="12 10" />
          <path d="M 380 820 Q 590 660 850 755" fill="none" stroke="#FDE047" strokeWidth={5} strokeDasharray="12 10" />

          {/* Glowing S-Curve Retrograde Loop Projected Across Upper Starfield */}
          <path
            d="M 250 560 C 480 515 745 505 710 565 C 675 620 465 550 545 480 C 615 430 790 435 885 410"
            fill="none"
            stroke="#F43F5E"
            strokeWidth={11}
            strokeLinecap="round"
          />
          <path
            d="M 250 560 C 480 515 745 505 710 565 C 675 620 465 550 545 480 C 615 430 790 435 885 410"
            fill="none"
            stroke="#FEF08A"
            strokeWidth={4}
            strokeLinecap="round"
          />
          {/* Sightline Projection Beam Earth -> Jupiter -> Loop */}
          <line x1={earthX} y1={earthY} x2={680} y2={540} stroke="#67E8F9" strokeWidth={4.5} strokeDasharray="8 6" />
          <LivingEarthProp x={earthX} y={earthY} radius={54} frame={frame} />
          <BandedJupiterProp x={jupX} y={jupY} radius={64} frame={frame} />
          {/* Apparent Mars Projection Reversing Along Retrograde Loop */}
          <RustMarsProp x={lerp(560, 680, Math.sin(loopT * Math.PI))} y={540} radius={32} />
        </g>
      )}

      <PerspectiveSnowDeck y={horizonY} topColor="#7DD3FC" bodyTopColor="#075985" bodyBottomColor="#082F49" accentColor="#FACC15" />
    </svg>
  );
};

/* ---------------- SCENE 5: SOLSTICE TILT (23.5° EARTH DIAGRAM -> WINTER VILLAGE LONGEST NIGHT) ---------------- */
const Scene5SolsticeTilt: React.FC<{ frame: number; durationFrames: number }> = ({ frame, durationFrames }) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = DECEMBER_SKY_SCENE_HORIZONS.solstice_tilt;
  const splitF = Math.round(durationFrames * DECEMBER_SKY_SCENE_CAMERAS.solstice_tilt.splitRatio);
  const isCutB = frame >= splitF;

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`ds5-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="56%" stopColor="#334155" />
          <stop offset="100%" stopColor={isCutB ? "#F59E0B" : "#64748B"} />
        </linearGradient>
      </defs>
      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#ds5-${uid})`} />
      <TwinklingStars frame={frame} count={30} />

      {!isCutB ? (
        <g>
          {/* Radiant Winter Sun Beams Streaming From Far Right Edge */}
          <circle cx={995} cy={760} r={145} fill="#FDE047" stroke={WARM_INK} strokeWidth={4.5} />
          <circle cx={995} cy={760} r={190} fill="rgba(253, 224, 71, 0.25)" />
          {[580, 680, 780, 880, 960].map((ry, i) => (
            <line key={`ray-${i}`} x1={870} y1={ry} x2={690} y2={ry + (i - 2) * 14} stroke="#FEF08A" strokeWidth={6} strokeLinecap="round" strokeDasharray="18 12" opacity={0.82} />
          ))}
          <LivingEarthProp x={490} y={760} radius={195} frame={frame} solsticeMode={true} />
          <SnowyPineRidge horizonY={horizonY} ridgeColor="#0F172A" pineColor="#1E293B" />
        </g>
      ) : (
        <g>
          <WinterNordicVillage horizonY={horizonY} />
          {/* Golden Solstice Star Crest Overhead */}
          <g transform="translate(540, 480)">
            <circle cx={0} cy={0} r={115} fill="rgba(253, 224, 71, 0.16)" />
            <polygon points="0,-78 18,-18 78,0 18,18 0,78 -18,18 -78,0 -18,-18" fill="#FEF08A" stroke={WARM_INK} strokeWidth={3.5} />
          </g>
          <StargazerHeroRig
            frame={frame}
            pose="hold_mug"
            expression="confident"
            facing="right"
            gazeX={2}
            gazeY={-2}
            frostBreath={true}
            showLowerBody={true}
            x={475}
            y={1192}
            scale={1.48}
          />
        </g>
      )}

      <PerspectiveSnowDeck y={horizonY} topColor="#94A3B8" bodyTopColor="#1E293B" bodyBottomColor="#090D1A" accentColor="#FDE047" />
    </svg>
  );
};

/* ---------------- SCENE 6: COLD SUPERMOON HOOK (FROST LOOKOUT -> SILVER COLD MOONRISE) ---------------- */
const Scene6ColdSupermoonHook: React.FC<{ frame: number; durationFrames: number }> = ({ frame, durationFrames }) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = DECEMBER_SKY_SCENE_HORIZONS.cold_supermoon_hook;
  const splitF = Math.round(durationFrames * DECEMBER_SKY_SCENE_CAMERAS.cold_supermoon_hook.splitRatio);
  const isCutB = frame >= splitF;
  const moonY = interpolate(frame, [splitF, durationFrames], [755, 575], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`ds6-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#172554" />
          <stop offset="56%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#93C5FD" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#ds6-${uid})`} />
      <TwinklingStars frame={frame} color="#E0F2FE" count={34} />

      {!isCutB ? (
        <g>
          {/* Festive Snowy Skyline & Warm Horizon Amber Lamp Glows Behind Tight Dread/Wonder Stargazer */}
          <WinterNordicVillage horizonY={horizonY} />
          <StargazerHeroRig
            frame={frame}
            pose="dazed_wonder"
            expression="worried"
            facing="front"
            gazeX={2}
            gazeY={-3}
            pupilScale={0.62}
            squint={0.14}
            frostBreath={true}
            showLowerBody={false}
            x={540}
            y={1422}
            scale={2.32}
          />
        </g>
      ) : (
        <g>
          <CrateredColdMoonProp x={540} y={moonY} radius={225} frame={frame} bloomStrength={1.2} />
          <WinterNordicVillage horizonY={horizonY} />
        </g>
      )}

      <PerspectiveSnowDeck y={horizonY} topColor="#E0F2FE" bodyTopColor="#1E3A8A" bodyBottomColor="#0F172A" accentColor="#FDE047" />
    </svg>
  );
};

/* ---------------- SCENE 7: PERIGEE GIANT (ELLIPTICAL ORBIT SCALE -> COLOSSAL SUPERMOON HORIZON) ---------------- */
const Scene7PerigeeGiant: React.FC<{ frame: number; durationFrames: number }> = ({ frame, durationFrames }) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = DECEMBER_SKY_SCENE_HORIZONS.perigee_giant;
  const splitF = Math.round(durationFrames * DECEMBER_SKY_SCENE_CAMERAS.perigee_giant.splitRatio);
  const isCutB = frame >= splitF;
  const swingT = clamp(frame / Math.max(1, splitF), 0, 1);

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`ds7-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="56%" stopColor="#312E81" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#ds7-${uid})`} />
      <TwinklingStars frame={frame} count={32} />

      {!isCutB ? (
        <g>
          {/* Elliptical Apogee-vs-Perigee Lunar Orbit Scale */}
          <ellipse cx={505} cy={740} rx={360} ry={175} fill="none" stroke="#93C5FD" strokeWidth={5} strokeDasharray="16 12" transform="rotate(-14 505 740)" />
          <LivingEarthProp x={425} y={760} radius={115} frame={frame} />
          {/* Tiny Distant Apogee Moon Silhouette on Left */}
          <g opacity={0.46}>
            <CrateredColdMoonProp x={185} y={845} radius={44} frame={frame} bloomStrength={0.2} />
          </g>
          {/* Giant Approaching Perigee Moon on Right */}
          <CrateredColdMoonProp
            x={lerp(765, 675, swingT)}
            y={lerp(665, 685, swingT)}
            radius={116}
            frame={frame}
            bloomStrength={1.35}
          />
          <SnowyPineRidge horizonY={horizonY} ridgeColor="#1E1B4B" pineColor="#0F172A" />
        </g>
      ) : (
        <g>
          {/* Blinding Colossal Supermoon Illusion Looming Behind Mountain Ridge */}
          <CrateredColdMoonProp x={540} y={660} radius={295} frame={frame} bloomStrength={1.55} />
          <SnowyPineRidge horizonY={horizonY} ridgeColor="#0F172A" pineColor="#020617" />
          <BrassTelescopeProp x={745} y={horizonY - 6} scale={1.18} tiltDeg={-38} />
          <StargazerHeroRig
            frame={frame}
            pose="shield_awe"
            expression="shocked"
            facing="right"
            gazeX={2}
            gazeY={-4}
            showLowerBody={true}
            x={365}
            y={1210}
            scale={1.16}
          />
        </g>
      )}

      <PerspectiveSnowDeck y={horizonY} topColor="#FEF08A" bodyTopColor="#312E81" bodyBottomColor="#0F172A" accentColor="#34D399" />
    </svg>
  );
};

/* ---------------- SCENE 8: CLOSING PUNCH ("HIT LIKE & STEP OUTSIDE" -> FINALE PULLBACK) ---------------- */
const Scene8ClosingPunch: React.FC<{
  frame: number;
  durationFrames: number;
  likePopLocalFrame: number;
}> = ({ frame, durationFrames, likePopLocalFrame }) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = DECEMBER_SKY_SCENE_HORIZONS.closing_punch;
  const splitF = Math.round(durationFrames * DECEMBER_SKY_SCENE_CAMERAS.closing_punch.splitRatio);
  const isCutB = frame >= splitF;
  const dimFade = interpolate(frame, [splitF, durationFrames], [1.0, 0.35], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`ds8-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isCutB ? "#0F172A" : "#312E81"} />
          <stop offset="56%" stopColor={isCutB ? "#1D4ED8" : "#6366F1"} />
          <stop offset="100%" stopColor={isCutB ? "#38BDF8" : "#FB923C"} />
        </linearGradient>
      </defs>
      <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#ds8-${uid})`} />
      <TwinklingStars frame={frame} count={32} />
      <SnowyPineRidge horizonY={horizonY} ridgeColor="#1E1B4B" pineColor="#0F172A" />

      {!isCutB ? (
        <g>
          {/* Warm After-Sunset Sky Lineup + Popping "HIT LIKE!" Badge Synced to Spoken "Hit like" */}
          <g opacity={0.9}>
            <BandedJupiterProp x={235} y={420} radius={62} frame={frame} />
            <CrateredColdMoonProp x={835} y={445} radius={92} frame={frame} bloomStrength={0.85} />
          </g>
          <HitLikeBadgeProp x={540} y={540} frame={frame} triggerFrame={likePopLocalFrame} />
          <StargazerHeroRig
            frame={frame}
            pose="thumbs_up_wave"
            expression="confident"
            facing="front"
            gazeX={0}
            gazeY={0}
            frostBreath={true}
            blinkSeed={7}
            showLowerBody={false}
            x={540}
            y={1428}
            scale={2.42}
          />
        </g>
      ) : (
        <g>
          {/* Sweeping Rare December Finale Gradually Slipping Away */}
          <g opacity={dimFade}>
            <BandedJupiterProp x={265} y={480} radius={76} frame={frame} />
            <RustMarsProp x={425} y={420} radius={44} />
            <CrateredColdMoonProp x={720} y={525} radius={148} frame={frame} bloomStrength={0.9} />
            <line x1={180} y1={310} x2={520} y2={425} stroke="#34D399" strokeWidth={8} strokeLinecap="round" />
          </g>
          <BrassTelescopeProp x={755} y={horizonY - 8} scale={1.38} tiltDeg={-35} />
          <StargazerHeroRig
            frame={frame}
            pose="dazed_wonder"
            expression="confident"
            facing="front"
            gazeX={0}
            gazeY={-3}
            headTiltDeg={2.5}
            frostBreath={true}
            showLowerBody={false}
            x={475}
            y={1425}
            scale={2.15}
          />
        </g>
      )}

      <PerspectiveSnowDeck y={horizonY} topColor="#FDE047" bodyTopColor="#1E3A8A" bodyBottomColor="#0F172A" accentColor="#52E5A8" />
    </svg>
  );
};

export interface DecemberSkySceneRendererProps {
  sceneId: DecemberSkySceneId;
  durationFrames: number;
  likePopLocalFrame?: number;
}

/**
 * Renders one of the 8 beats (16 Rover-style visual camera cuts) for DecemberSkyVerticalShort.
 */
export const DecemberSkySceneRenderer: React.FC<DecemberSkySceneRendererProps> = ({
  sceneId,
  durationFrames,
  likePopLocalFrame = 15,
}) => {
  const frame = useCurrentFrame();
  const pair = DECEMBER_SKY_SCENE_CAMERAS[sceneId];
  const splitF = Math.max(1, Math.round(durationFrames * pair.splitRatio));
  const isCutB = frame >= splitF;

  const camera = isCutB
    ? computeShotCamera(frame - splitF, Math.max(2, durationFrames - splitF), pair.cutB)
    : computeShotCamera(frame, Math.max(2, splitF), pair.cutA);

  const callout = DECEMBER_SKY_CALLOUTS[sceneId];

  const renderSceneContent = () => {
    switch (sceneId) {
      case "sky_hook":
        return <Scene1SkyHook frame={frame} durationFrames={durationFrames} />;
      case "geminids_afterglow":
        return <Scene2GeminidsAfterglow frame={frame} durationFrames={durationFrames} />;
      case "planet_parade":
        return <Scene3PlanetParade frame={frame} durationFrames={durationFrames} />;
      case "retrograde_illusion":
        return <Scene4RetrogradeIllusion frame={frame} durationFrames={durationFrames} />;
      case "solstice_tilt":
        return <Scene5SolsticeTilt frame={frame} durationFrames={durationFrames} />;
      case "cold_supermoon_hook":
        return <Scene6ColdSupermoonHook frame={frame} durationFrames={durationFrames} />;
      case "perigee_giant":
        return <Scene7PerigeeGiant frame={frame} durationFrames={durationFrames} />;
      case "closing_punch":
        return (
          <Scene8ClosingPunch
            frame={frame}
            durationFrames={durationFrames}
            likePopLocalFrame={likePopLocalFrame}
          />
        );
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

      {callout ? <CurvedCalloutLabel {...callout} stageWidth={1080} stageHeight={1920} /> : null}
    </AbsoluteFill>
  );
};
