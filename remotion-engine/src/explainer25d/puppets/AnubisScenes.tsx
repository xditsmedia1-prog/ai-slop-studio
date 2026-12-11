import React, { useId } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { CurvedCalloutLabel, type CurvedCalloutProps } from "../CurvedCalloutLabel";
import {
  ANUBIS_PALETTE,
  AnubisPuppetRig,
  GoldenScalesProp,
  HeavyHeartProp,
} from "./AnubisPuppetRig";
import {
  AmmitMonsterRig,
  BribingGodRig,
  OsirisAltarRig,
  SoulFigureRig,
} from "./MythologyCastRigs";
import {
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

export const ANUBIS_SCENE_IDS = [
  "scales_hook",
  "osiris_mummy",
  "hall_wide",
  "scales_detail",
  "paradise_gates",
  "ammit_monster",
  "unbribable_close",
] as const;

export type AnubisSceneId = (typeof ANUBIS_SCENE_IDS)[number];

export const ANUBIS_DEFAULT_BEAT_FRAMES = {
  scales_hook: 180,
  osiris_mummy: 210,
  hall_wide: 210,
  scales_detail: 75,
  paradise_gates: 75,
  ammit_monster: 225,
  unbribable_close: 150,
  cta: 150,
} as const;

export const ANUBIS_SCENE_CAMERAS: Record<AnubisSceneId, ShotCameraSpec> = {
  scales_hook: {
    scaleFrom: 1.0,
    scaleTo: 1.09,
    panXFrom: 14,
    panXTo: -12,
    panYFrom: 12,
    panYTo: -6,
    arcY: -8,
    creepAmpX: 5,
    creepAmpY: 4,
  },
  osiris_mummy: {
    scaleFrom: 1.1,
    scaleTo: 1.01,
    panXFrom: -14,
    panXTo: 12,
    panYFrom: -8,
    panYTo: 12,
    arcX: 10,
    creepAmpX: 5,
    creepAmpY: 4,
  },
  hall_wide: {
    scaleFrom: 1.0,
    scaleTo: 1.12,
    panXFrom: -12,
    panXTo: 10,
    panYFrom: 16,
    panYTo: -14,
    arcY: -10,
    creepAmpX: 6,
    creepAmpY: 4,
  },
  scales_detail: {
    scaleFrom: 1.02,
    scaleTo: 1.11,
    panXFrom: -8,
    panXTo: 8,
    panYFrom: 10,
    panYTo: -8,
    creepAmpX: 4,
    creepAmpY: 4,
  },
  paradise_gates: {
    scaleFrom: 1.0,
    scaleTo: 1.08,
    panXFrom: 8,
    panXTo: -10,
    panYFrom: 26,
    panYTo: -18,
    arcY: -8,
    creepAmpX: 5,
    creepAmpY: 4,
  },
  ammit_monster: {
    scaleFrom: 1.01,
    scaleTo: 1.1,
    panXFrom: 16,
    panXTo: -14,
    panYFrom: 8,
    panYTo: -10,
    tiltFromDeg: -0.5,
    tiltToDeg: 1.8,
    impactFrame: 118,
    impactStrength: 11,
    creepAmpX: 5,
    creepAmpY: 4,
  },
  unbribable_close: {
    scaleFrom: 1.0,
    scaleTo: 1.07,
    panXFrom: -10,
    panXTo: 4,
    panYFrom: 10,
    panYTo: -6,
    creepAmpX: 4,
    creepAmpY: 3.5,
  },
};

export const ANUBIS_SCENE_HORIZONS: Record<AnubisSceneId, number> = {
  scales_hook: 1390,
  osiris_mummy: 1420,
  hall_wide: 1400,
  scales_detail: 1410,
  paradise_gates: 1390,
  ammit_monster: 1430,
  unbribable_close: 1415,
};

export const ANUBIS_SCALES_HOOK_BOUNDS = {
  anubisX: 396,
  anubisY: 1384,
  anubisScale: 1.66,
  handScalesScale: 0.66,
  // Shoulder (72) + hold_scales handX (98) + prop offset (2) + (beamRadius 112 + panHalf 42) * 0.66
  rightPanEdgeSvgX: 396 + (72 + 98 + 2 + (112 + 42) * 0.66) * 1.66,
  // Peak camera zoom 1.09x around center (540) + panXTo (-12) / panXFrom (+14)
  maxFeatherPanWorldX: 540 + (396 + (72 + 98 + 2 + (112 + 42) * 0.66) * 1.66 - 540) * 1.09,
} as const;

export const ANUBIS_SCENE_CALLOUTS: Partial<Record<AnubisSceneId, CurvedCalloutProps>> = {
  scales_hook: {
    label: "ANUBIS",
    sublabel: "GUARDIAN OF THE SCALES",
    x: 165,
    y: 540,
    anchorX: 396,
    anchorY: 1192,
    curveBend: 72,
    accentColor: "#F4BE49",
    align: "left",
    startFrame: 12,
    durationFrames: 150,
  },
  osiris_mummy: {
    label: "OSIRIS",
    sublabel: "FIRST MUMMY",
    x: 880,
    y: 640,
    anchorX: 785,
    anchorY: 1185,
    curveBend: -72,
    accentColor: "#52E5A8",
    align: "right",
    startFrame: 14,
    durationFrames: 170,
  },
  hall_wide: {
    label: "HALL OF TWO TRUTHS",
    x: 130,
    y: 420,
    anchorX: 480,
    anchorY: 735,
    curveBend: 76,
    accentColor: "#F4BE49",
    align: "left",
    startFrame: 14,
    durationFrames: 175,
  },
  ammit_monster: {
    label: "AMMIT",
    sublabel: "DEVOURER OF HEARTS",
    x: 845,
    y: 640,
    anchorX: 650,
    anchorY: 1120,
    curveBend: -62,
    accentColor: "#FF6B6B",
    align: "right",
    startFrame: 12,
    durationFrames: 190,
  },
};

const DriftingDustMotes: React.FC<{
  frame: number;
  color: string;
  count?: number;
  rise?: boolean;
}> = ({ frame, color, count = 26, rise = true }) => (
  <g pointerEvents="none">
    {Array.from({ length: count }).map((_, i) => {
      const seedX = ((i * 137 + 53) % 1020) + 30;
      const speedY = 0.8 + (i % 5) * 0.45;
      const rawY = rise ? i * 199 - frame * speedY : i * 199 + frame * speedY * 0.55;
      const py = ((rawY % 1920) + 1920) % 1920;
      const px = seedX + Math.sin(frame * 0.045 + i * 0.9) * (12 + (i % 3) * 6);
      const r = 2.2 + (i % 4) * 1.1;
      const flicker = 0.45 + 0.55 * Math.sin(frame * 0.1 + i * 1.4);
      return (
        <circle
          key={`mote-${i}`}
          cx={px.toFixed(1)}
          cy={py.toFixed(1)}
          r={r}
          fill={color}
          opacity={(0.26 + (i % 3) * 0.12) * flicker}
        />
      );
    })}
  </g>
);

const GoldenBrazier: React.FC<{ x: number; y: number; frame: number; phase?: number }> = ({
  x,
  y,
  frame,
  phase = 0,
}) => {
  const f1 = Math.sin(frame * 0.25 + phase);
  const f2 = Math.cos(frame * 0.37 + phase);
  const flameH = 54 + f1 * 9;
  const flameTilt = f2 * 7;
  const glowR = 92 + f1 * 12;

  return (
    <g transform={`translate(${x}, ${y})`}>
      <circle cx={0} cy={-46} r={glowR} fill="rgba(255, 196, 72, 0.24)" />
      {/* Animated twin-tongue flame */}
      <path
        d={`M -28 -24 Q ${-32 + flameTilt} ${-24 - flameH * 0.65} ${flameTilt} ${-24 - flameH} Q ${32 + flameTilt} ${-24 - flameH * 0.6} 28 -24 Z`}
        fill="#F97316"
        {...variableInkStyle(3.2)}
      />
      <path
        d={`M -16 -24 Q ${-14 + flameTilt * 0.7} ${-24 - flameH * 0.5} ${flameTilt * 0.7} ${-24 - flameH * 0.74} Q ${16 + flameTilt * 0.7} ${-24 - flameH * 0.45} 16 -24 Z`}
        fill="#FDE047"
      />
      {/* Brass bowl & stand */}
      <ShadowEdgePath d="M -42 -24 L 42 -24 Q 32 6 0 10 Q -32 6 -42 -24 Z" fill="#E0AC54" baseWidth={3.8} />
      <ShadowEdgeRect x={-10} y={8} width={20} height={88} rx={4} fill="#C58B34" baseWidth={3.6} />
      <ShadowEdgePath d="M -36 104 L 36 104 L 24 88 L -24 88 Z" fill="#A87024" baseWidth={3.6} />
    </g>
  );
};

const TempleHieroglyphWall: React.FC<{ color: string; opacity?: number }> = ({
  color,
  opacity = 0.16,
}) => (
  <g opacity={opacity} stroke={color} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round">
    {[180, 440, 700, 920].map((colX, idx) => (
      <g key={`hg-${idx}`} transform={`translate(${colX}, 290)`}>
        {/* Eye of Horus / Ankh / Sun Disk stylized bands */}
        <circle cx={0} cy={0} r={18} />
        <line x1={-22} y1={42} x2={22} y2={42} />
        <path d="M -18 76 Q 0 58 18 76 Q 0 94 -18 76 Z" />
        <circle cx={0} cy={76} r={5} fill={color} />
        <path d="M 0 116 L 0 162 M -16 132 L 16 132" />
        <circle cx={0} cy={110} r={8} />
        <polygon points="-14,198 14,198 0,174" />
      </g>
    ))}
  </g>
);

const PerspectiveFloorDeck: React.FC<{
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
  tileLineColor = "rgba(36, 23, 38, 0.22)",
  bevelHeight = 28,
}) => {
  const uid = useId().replace(/:/g, "");
  const stepRows = [34, 82, 146, 230, 336, 464];
  const rayOffsets = [-460, -240, -80, 80, 240, 460];

  return (
    <g>
      <defs>
        <linearGradient id={`ledge-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={bodyTopColor} />
          <stop offset="55%" stopColor={bodyBottomColor} />
          <stop offset="100%" stopColor="#261712" stopOpacity="0.96" />
        </linearGradient>
      </defs>
      <ShadowEdgeRect x={-180} y={y} width={1440} height={820} fill={`url(#ledge-${uid})`} baseWidth={5} />

      {/* Warm perspective floor tile courses & converging seams */}
      {rayOffsets.map((rx, i) => (
        <line
          key={`fl-ray-${i}`}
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
          key={`fl-row-${i}`}
          x1={-180}
          y1={y + dy}
          x2={1260}
          y2={y + dy}
          stroke={tileLineColor}
          strokeWidth={2.8}
        />
      ))}

      {/* Carved stone lip & turquoise/gold accent inlay */}
      <rect x={-180} y={y} width={1440} height={bevelHeight} fill={topColor} {...variableInkStyle(3.8)} />
      <rect x={-180} y={y + bevelHeight + 6} width={1440} height={10} fill={accentColor} opacity={0.88} />
      <line
        x1={-180}
        y1={y + bevelHeight + 2}
        x2={1260}
        y2={y + bevelHeight + 2}
        stroke="rgba(255, 245, 220, 0.25)"
        strokeWidth={2.5}
      />
    </g>
  );
};

const Scene1ScalesHook: React.FC<{ frame: number; durationFrames: number }> = ({
  frame,
  durationFrames,
}) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = ANUBIS_SCENE_HORIZONS.scales_hook;
  const progress = clamp(frame / Math.max(1, durationFrames - 1), 0, 1);
  const pop = popOvershoot(frame, 0, 14);

  // Anubis eyes shift from scales (+4) -> viewer (0) -> feather (+3)
  const gazeX = progress < 0.36 ? 4 : progress < 0.78 ? 0 : 4;
  const gazeY = progress < 0.36 ? 1.5 : 0;
  const scalesTilt = -5 + Math.sin(frame * 0.08) * 6;
  const headTilt = Math.sin(progress * Math.PI * 2) * 3.2;

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block" }}>
      <defs>
        <linearGradient id={`s1bg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1B5E68" />
          <stop offset="56%" stopColor="#298991" />
          <stop offset="100%" stopColor="#D79E54" />
        </linearGradient>
        <linearGradient id={`s1beam-${uid}`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Overscanned full-bleed background */}
      <rect x={-140} y={-180} width={1360} height={2280} fill={`url(#s1bg-${uid})`} />
      {/* Warm sandstone carved rear columns reaching lowered horizon */}
      <rect x={-90} y={-120} width={210} height={1720} fill="#C68E4E" opacity={0.42} />
      <rect x={960} y={-120} width={210} height={1720} fill="#C68E4E" opacity={0.42} />
      <TempleHieroglyphWall color="#FEF3C7" opacity={0.18} />

      {/* Diagonal sunlit beams */}
      <polygon points="180,-120 460,-120 820,1620 420,1620" fill={`url(#s1beam-${uid})`} />
      <polygon points="560,-120 790,-120 1140,1620 860,1620" fill={`url(#s1beam-${uid})`} />

      {/* Ambient dust motes */}
      <DriftingDustMotes frame={frame} color="#FDE68A" count={28} />

      {/* Hero Anubis (+20% scale) shifted slightly left so right feather pan stays x <= 910 */}
      <AnubisPuppetRig
        frame={frame}
        pose="hold_scales"
        expression="confident"
        facing="right"
        gazeX={gazeX}
        gazeY={gazeY}
        headTiltDeg={headTilt}
        scalesTiltDeg={scalesTilt}
        showLowerBody={false}
        x={ANUBIS_SCALES_HOOK_BOUNDS.anubisX}
        y={ANUBIS_SCALES_HOOK_BOUNDS.anubisY}
        scale={ANUBIS_SCALES_HOOK_BOUNDS.anubisScale * pop}
      />

      {/* Lowered sandstone foreground parapet & perspective floor tiles (horizon y=1390) */}
      <PerspectiveFloorDeck
        y={horizonY}
        topColor="#E6B97A"
        bodyTopColor="#C9914F"
        bodyBottomColor="#9B6933"
        accentColor="#29989E"
        bevelHeight={32}
      />
    </svg>
  );
};

const Scene2OsirisMummy: React.FC<{ frame: number; durationFrames: number }> = ({
  frame,
  durationFrames,
}) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = ANUBIS_SCENE_HORIZONS.osiris_mummy;
  const progress = clamp(frame / Math.max(1, durationFrames - 1), 0, 1);
  const wrapProgress = interpolate(progress, [0, 1], [0.16, 0.96], {
    easing: Easing.inOut(Easing.sin),
  });
  const anubisScale = 1.28;
  const osirisScale = 1.3;
  const anubisX = 310;
  const anubisY = 1130;
  const osirisX = 625;
  const osirisY = 1285;
  const ribbonX = osirisX + (-110 + wrapProgress * 205) * osirisScale;
  const ribbonY = osirisY - 35 * osirisScale;
  const wrapOsc = Math.sin(frame * 0.14) * 14;
  const handWorldX = anubisX + (168 - wrapOsc * 0.5) * anubisScale;
  const handWorldY = anubisY + (-20 + wrapOsc * 0.25) * anubisScale;

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block" }}>
      <defs>
        <linearGradient id={`s2bg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F3D5A5" />
          <stop offset="56%" stopColor="#DFB172" />
          <stop offset="100%" stopColor="#B8763C" />
        </linearGradient>
        <radialGradient id={`s2glow-${uid}`} cx="50%" cy="54%" r="54%">
          <stop offset="0%" stopColor="#FFF7E6" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#C98B4B" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x={-140} y={-180} width={1360} height={2280} fill={`url(#s2bg-${uid})`} />
      <rect x={-140} y={-180} width={1360} height={2280} fill={`url(#s2glow-${uid})`} />

      {/* Torchlit tomb stone arches extending down to lowered horizon */}
      <path
        d={`M 70 ${horizonY + 40} L 70 500 Q 540 160 1010 500 L 1010 ${horizonY + 40}`}
        fill="none"
        stroke="#B67A40"
        strokeWidth={48}
        opacity={0.45}
      />
      <TempleHieroglyphWall color="#945B29" opacity={0.22} />

      {/* Lowered tomb floor with perspective sandstone slabs (horizon y=1420) */}
      <PerspectiveFloorDeck
        y={horizonY}
        topColor="#D9A062"
        bodyTopColor="#B77942"
        bodyBottomColor="#8F5729"
        accentColor="#F4BE49"
        bevelHeight={24}
      />

      {/* Twin flickering golden braziers grounded cleanly */}
      <g transform="translate(115, 1310) scale(1.15)">
        <GoldenBrazier x={0} y={0} frame={frame} phase={0} />
      </g>
      <g transform="translate(965, 1310) scale(1.15)">
        <GoldenBrazier x={0} y={0} frame={frame} phase={2.1} />
      </g>

      {/* Anubis (+20% scale) leaning tenderly left over altar */}
      <AnubisPuppetRig
        frame={frame}
        pose="wrap_linen"
        expression="worried"
        facing="right"
        gazeX={3}
        gazeY={4}
        headTiltDeg={5.5}
        showLowerBody={true}
        x={anubisX}
        y={anubisY}
        scale={anubisScale}
      />

      {/* Osiris (+20% scale) resting on sandstone altar */}
      <OsirisAltarRig frame={frame} wrapProgress={wrapProgress} x={osirisX} y={osirisY} scale={osirisScale} />

      {/* Crisp animated linen ribbon held directly from Anubis's hand to Osiris's wrap seam */}
      <path
        d={`M ${handWorldX.toFixed(1)} ${handWorldY.toFixed(1)} Q ${((handWorldX + ribbonX) * 0.5 + 16).toFixed(1)} ${(handWorldY + 22).toFixed(1)} ${ribbonX.toFixed(1)} ${ribbonY.toFixed(1)}`}
        fill="none"
        stroke={WARM_INK}
        strokeWidth={17}
        strokeLinecap="round"
      />
      <path
        d={`M ${handWorldX.toFixed(1)} ${handWorldY.toFixed(1)} Q ${((handWorldX + ribbonX) * 0.5 + 16).toFixed(1)} ${(handWorldY + 22).toFixed(1)} ${ribbonX.toFixed(1)} ${ribbonY.toFixed(1)}`}
        fill="none"
        stroke="#F7F2E7"
        strokeWidth={11}
        strokeLinecap="round"
      />

      {/* Rising amber ember motes */}
      <DriftingDustMotes frame={frame} color="#FEF08A" count={30} />
    </svg>
  );
};

const Scene3HallWide: React.FC<{ frame: number; durationFrames: number }> = ({
  frame,
  durationFrames,
}) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = ANUBIS_SCENE_HORIZONS.hall_wide;
  const progress = clamp(frame / Math.max(1, durationFrames - 1), 0, 1);

  // 4-plane parallax offsets matching 0.45x / 0.75x / 1.0x / 1.30x ratios
  const camTravel = interpolate(progress, [0, 1], [-18, 22]);
  const walkPhase = frame * 0.22;
  const groupAdvance = interpolate(progress, [0, 1], [-22, 26]);
  const scalesTilt = Math.sin(frame * 0.05) * 4;

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block" }}>
      <defs>
        <linearGradient id={`s3sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#66C7E0" />
          <stop offset="44%" stopColor="#F5DDA9" />
          <stop offset="100%" stopColor="#E9C893" />
        </linearGradient>
      </defs>

      {/* Layer 0 (0.45x): Bright sunlit sky opening & colossal Hall backdrop */}
      <g transform={`translate(${(camTravel * 0.45).toFixed(1)}, 0)`}>
        <rect x={-160} y={-180} width={1400} height={2280} fill={`url(#s3sky-${uid})`} />
        {/* Sunlit skylight arch reaching back hall horizon (y=1040) */}
        <path
          d="M 190 1040 L 190 480 Q 540 190 890 480 L 890 1040 Z"
          fill="#FFF7DE"
          opacity={0.78}
        />
        {/* Grounded sandstone altar/plinth resting cleanly on back hall horizon (y=1040) */}
        <ellipse cx={540} cy={1042} rx={165} ry={18} fill="rgba(36, 23, 38, 0.25)" />
        <ShadowEdgeRect x={402} y={966} width={276} height={74} rx={6} fill="#C8924F" baseWidth={4} />
        <ShadowEdgeRect x={384} y={954} width={312} height={20} rx={5} fill="#E6BE82" baseWidth={3.8} />
        <rect x={482} y={982} width={116} height={44} rx={4} fill="#29989E" {...variableInkStyle(2.8)} />
        {/* Giant glowing golden scales (+20% scale) seated flush on the sandstone plinth */}
        <GoldenScalesProp
          x={540}
          y={762}
          scale={1.04}
          tiltDeg={scalesTilt}
          frame={frame}
          showColumn={true}
        />
      </g>

      {/* Layer 1 (0.75x): Midground perspective pillars & sunlit tile walkway down to y=1400 */}
      <g transform={`translate(${(camTravel * 0.75).toFixed(1)}, 0)`}>
        {/* Perspective tile walkway */}
        <polygon points={`320,1040 760,1040 1220,${horizonY} -140,${horizonY}`} fill="#F2D9AE" {...variableInkStyle(4)} />
        <line x1={540} y1={1040} x2={540} y2={horizonY} stroke="#D4AD73" strokeWidth={4} />
        <line x1={420} y1={1040} x2={160} y2={horizonY} stroke="#D4AD73" strokeWidth={3.5} />
        <line x1={660} y1={1040} x2={920} y2={horizonY} stroke="#D4AD73" strokeWidth={3.5} />
        <line x1={180} y1={1165} x2={900} y2={1165} stroke="#D4AD73" strokeWidth={3} opacity={0.7} />
        <line x1={40} y1={1285} x2={1040} y2={1285} stroke="#D4AD73" strokeWidth={3} opacity={0.7} />

        {/* Midground sandstone & turquoise lotus columns */}
        {[235, 845].map((cx, i) => (
          <g key={`midcol-${i}`} transform={`translate(${cx}, 290)`}>
            <ShadowEdgeRect x={-40} y={90} width={80} height={680} fill="#E4BA7E" baseWidth={4} />
            <ShadowEdgePath d="M -62 90 L 62 90 L 44 34 L -44 34 Z" fill="#29989E" baseWidth={4} />
            <rect x={-40} y={145} width={80} height={26} fill="#F4BE49" />
          </g>
        ))}

        {/* Lowered foreground sandstone terrace & perspective stone steps (horizon y=1400) */}
        <PerspectiveFloorDeck
          y={horizonY}
          topColor="#F4BE49"
          bodyTopColor="#D19D5C"
          bodyBottomColor="#9B662E"
          accentColor="#29989E"
          bevelHeight={24}
        />
      </g>

      {/* Layer 2 (1.0x): Anubis, Pharaoh & Peasant (+20% scale) walking along sunlit walkway */}
      <g transform={`translate(${(groupAdvance + camTravel).toFixed(1)}, 0)`}>
        <SoulFigureRig
          variant="peasant"
          mood="nervous"
          frame={frame}
          blinkSeed={29}
          walkPhase={walkPhase + 1.2}
          x={272}
          y={1210}
          scale={0.94}
        />
        <SoulFigureRig
          variant="pharaoh"
          mood="nervous"
          frame={frame}
          blinkSeed={19}
          walkPhase={walkPhase + 0.5}
          x={448}
          y={1190}
          scale={0.98}
        />
        <AnubisPuppetRig
          frame={frame}
          pose="lead_staff"
          expression="neutral"
          facing="right"
          gazeX={-2}
          gazeY={1}
          walkPhase={walkPhase}
          x={692}
          y={1138}
          scale={0.94}
        />
      </g>

      {/* Layer 3 (1.30x): Tall foreground framing columns extending cleanly past viewport bottom */}
      <g transform={`translate(${(camTravel * 1.3).toFixed(1)}, 0)`}>
        <ShadowEdgeRect x={-45} y={-180} width={155} height={2280} fill="#C68C49" baseWidth={5} />
        <rect x={58} y={-180} width={22} height={2280} fill="#B37B3C" opacity={0.45} />
        <ShadowEdgeRect x={-55} y={140} width={175} height={68} rx={8} fill="#29989E" baseWidth={4.5} />
        <ShadowEdgeRect x={970} y={-180} width={155} height={2280} fill="#C68C49" baseWidth={5} />
        <rect x={1000} y={-180} width={22} height={2280} fill="#B37B3C" opacity={0.45} />
        <ShadowEdgeRect x={960} y={140} width={175} height={68} rx={8} fill="#29989E" baseWidth={4.5} />
      </g>

      <DriftingDustMotes frame={frame} color="#FFFBEB" count={24} />
    </svg>
  );
};

const Scene4ScalesDetail: React.FC<{ frame: number; durationFrames: number }> = ({
  frame,
  durationFrames,
}) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = ANUBIS_SCENE_HORIZONS.scales_detail;
  const progress = clamp(frame / Math.max(1, durationFrames - 1), 0, 1);

  // Feather is heavier/steady on right (+12.5° tilt), crimson heart floats higher on left!
  const tiltDeg = interpolate(progress, [0, 0.72, 1], [-2, 12.5, 11.5], {
    easing: Easing.out(Easing.cubic),
  });
  const rayRotate = progress * 14;

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block" }}>
      <defs>
        <linearGradient id={`s4bg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#177882" />
          <stop offset="52%" stopColor="#2DA7B0" />
          <stop offset="100%" stopColor="#14565E" />
        </linearGradient>
        <radialGradient id={`s4halo-${uid}`} cx="50%" cy="48%" r="48%">
          <stop offset="0%" stopColor="#FEF9C3" stopOpacity="0.62" />
          <stop offset="60%" stopColor="#F4BE49" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#177882" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x={-140} y={-180} width={1360} height={2280} fill={`url(#s4bg-${uid})`} />
      <rect x={-140} y={-180} width={1360} height={2280} fill={`url(#s4halo-${uid})`} />

      {/* Rotating golden radial sunrays behind the macro scales */}
      <g transform={`translate(540, 910) rotate(${rayRotate.toFixed(2)})`} opacity={0.28}>
        {Array.from({ length: 12 }).map((_, i) => (
          <polygon
            key={`ray-${i}`}
            points="0,0 -52,-860 52,-860"
            fill="#FEF08A"
            transform={`rotate(${i * 30})`}
          />
        ))}
      </g>

      {/* Lowered stone pedestal shelf with perspective tiles (horizon y=1410) */}
      <PerspectiveFloorDeck
        y={horizonY}
        topColor="#F4BE49"
        bodyTopColor="#196970"
        bodyBottomColor="#0D3C42"
        accentColor="#29989E"
        tileLineColor="rgba(255, 247, 224, 0.14)"
        bevelHeight={24}
      />

      {/* Grounded contact shadow directly beneath the pedestal base on y=1410 shelf */}
      <ellipse cx={540} cy={horizonY + 2} rx={148} ry={18} fill="rgba(12, 34, 38, 0.44)" />

      {/* Tight centered macro GoldenScalesProp (+20% scale = 2.42) seated flush on y=1410 (935.7 + 196 * 2.42 = 1410) */}
      <GoldenScalesProp
        x={540}
        y={936}
        scale={2.42}
        tiltDeg={tiltDeg}
        frame={frame}
        showColumn={true}
        heartScale={0.76}
        featherScale={1.08}
      />

      {/* Sparkling golden motes */}
      <DriftingDustMotes frame={frame} color="#FEF9C3" count={32} />
    </svg>
  );
};

const Scene5ParadiseGates: React.FC<{ frame: number; durationFrames: number }> = ({
  frame,
  durationFrames,
}) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = ANUBIS_SCENE_HORIZONS.paradise_gates;
  const progress = clamp(frame / Math.max(1, durationFrames - 1), 0, 1);

  // Doors swing open cleanly across the 2.5s beat
  const openAmt = interpolate(progress, [0.04, 0.72], [0.06, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const doorScaleX = clamp(Math.cos(openAmt * 1.25), 0.22, 1);
  const palmSway = Math.sin(frame * 0.085) * 6.5;
  const soulWalkX = lerp(520, 565, progress);
  const soulWalkY = lerp(980, 935, progress);
  const soulScale = lerp(0.84, 0.96, progress);

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block" }}>
      <defs>
        <linearGradient id={`s5sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4BB6DC" />
          <stop offset="60%" stopColor="#BCEAF5" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <linearGradient id={`s5river-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
      </defs>

      {/* Vivid sunlit sky */}
      <rect x={-140} y={-180} width={1360} height={2280} fill={`url(#s5sky-${uid})`} />

      {/* Oversized stylized golden sun */}
      <circle cx={850} cy={318} r={148} fill="rgba(253, 224, 71, 0.34)" />
      <circle cx={850} cy={318} r={100} fill="#FDE047" {...variableInkStyle(4.5)} />

      {/* Emerald hills & golden Field of Reeds horizon reaching lowered shoreline */}
      <path
        d={`M -140 ${horizonY - 260} Q 240 ${horizonY - 410} 540 ${horizonY - 295} Q 860 ${horizonY - 415} 1220 ${horizonY - 270} L 1220 ${horizonY + 120} L -140 ${horizonY + 120} Z`}
        fill="#46B877"
      />

      {/* Swaying Emerald Palm Trees grounded at shoreline */}
      {[
        { x: 130, y: horizonY - 230, flip: 1 },
        { x: 965, y: horizonY - 230, flip: -1 },
      ].map((palm, pi) => (
        <g key={`palm-${pi}`} transform={`translate(${palm.x}, ${palm.y}) scale(${palm.flip * 1.12}, 1.12)`}>
          <ShadowEdgePath d="M -14 0 Q 26 -190 42 -360 L 66 -356 Q 52 -180 18 0 Z" fill="#9A6438" baseWidth={4} />
          <g transform={`translate(52, -356) rotate(${(palmSway * palm.flip).toFixed(1)})`}>
            {[-48, -12, 22, 58].map((ang, li) => (
              <ShadowEdgePath
                key={`leaf-${li}`}
                d="M 0 0 Q 70 -44 132 10 Q 68 -4 0 8 Z"
                fill="#2FA866"
                baseWidth={3.4}
                transform={`rotate(${ang})`}
              />
            ))}
          </g>
        </g>
      ))}

      {/* Sparkling Blue Nile River shoreline at horizonY (~1390) with stepping stones below */}
      <path
        d={`M -140 ${horizonY + 10} Q 280 ${horizonY - 60} 540 ${horizonY - 25} Q 840 ${horizonY + 15} 1220 ${horizonY - 70} L 1220 2120 L -140 2120 Z`}
        fill={`url(#s5river-${uid})`}
        {...variableInkStyle(4.5)}
      />
      {[180, 440, 720, 310, 620].map((rx, ri) => (
        <line
          key={`rip-${ri}`}
          x1={rx + Math.sin(frame * 0.12 + ri) * 16}
          y1={horizonY + 42 + ri * 58}
          x2={rx + 110 + Math.sin(frame * 0.12 + ri) * 16}
          y2={horizonY + 42 + ri * 58}
          stroke="#E0F2FE"
          strokeWidth={5}
          strokeLinecap="round"
          opacity={0.68}
        />
      ))}

      {/* Swaying Golden Wheat Stalks flanking shoreline */}
      {Array.from({ length: 12 }).map((_, wi) => {
        const wx = wi < 6 ? 38 + wi * 44 : 815 + (wi - 6) * 44;
        const sway = Math.sin(frame * 0.1 + wi * 0.6) * 11;
        return (
          <g key={`wheat-${wi}`} transform={`translate(${wx}, ${horizonY - 12})`}>
            <path
              d={`M 0 0 Q ${(sway * 0.6).toFixed(1)} -75 ${sway.toFixed(1)} -145`}
              fill="none"
              stroke="#D97706"
              strokeWidth={5.5}
              strokeLinecap="round"
            />
            {[-122, -142, -162].map((ky, ki) => (
              <g key={`k-${ki}`} transform={`translate(${(sway * (0.85 + ki * 0.08)).toFixed(1)}, ${ky})`}>
                <ellipse cx={-6} cy={0} rx={5.5} ry={10} transform="rotate(-24 -6 0)" fill="#FDE047" {...variableInkStyle(2.2)} />
                <ellipse cx={6} cy={0} rx={5.5} ry={10} transform="rotate(24 6 0)" fill="#FACC15" {...variableInkStyle(2.2)} />
              </g>
            ))}
          </g>
        );
      })}

      {/* Tall Ivory & Gold Gates of Paradise (+20% scale) grounded near shoreline */}
      <g transform="translate(540, 1185) scale(1.2)">
        {/* Radiant open doorway light */}
        <rect x={-165} y={-340} width={330} height={470} rx={165} fill="#FFFBEB" opacity={0.92} />

        {/* Left & Right Stone Gate Piers */}
        <ShadowEdgeRect x={-215} y={-360} width={54} height={495} rx={8} fill="#F4EFE2" baseWidth={4.5} />
        <ShadowEdgeRect x={161} y={-360} width={54} height={495} rx={8} fill="#F4EFE2" baseWidth={4.5} />
        {/* Winged Sun Gate Lintel */}
        <ShadowEdgeRect x={-245} y={-410} width={490} height={64} rx={12} fill="#F4BE49" baseWidth={4.5} />
        <circle cx={0} cy={-378} r={22} fill="#FFFBEB" {...variableInkStyle(3.2)} />

        {/* Relieved joyful soul stepping into Paradise */}
        <SoulFigureRig
          variant="peasant"
          mood="relieved"
          frame={frame}
          blinkSeed={31}
          walkPhase={frame * 0.24}
          x={soulWalkX - 540}
          y={soulWalkY - 825}
          scale={soulScale}
        />

        {/* Swinging Left Gate Leaf */}
        <g transform={`translate(-161, 0) scale(${doorScaleX.toFixed(3)}, 1)`}>
          <ShadowEdgeRect x={0} y={-330} width={160} height={460} rx={4} fill="#F7F3E8" baseWidth={4.2} />
          <rect x={22} y={-285} width={114} height={170} rx={6} fill="#29989E" {...variableInkStyle(3)} />
          <rect x={22} y={-85} width={114} height={175} rx={6} fill="#F4BE49" {...variableInkStyle(3)} />
        </g>

        {/* Swinging Right Gate Leaf */}
        <g transform={`translate(161, 0) scale(${doorScaleX.toFixed(3)}, 1)`}>
          <ShadowEdgeRect x={-160} y={-330} width={160} height={460} rx={4} fill="#F7F3E8" baseWidth={4.2} />
          <rect x={-136} y={-285} width={114} height={170} rx={6} fill="#29989E" {...variableInkStyle(3)} />
          <rect x={-136} y={-85} width={114} height={175} rx={6} fill="#F4BE49" {...variableInkStyle(3)} />
        </g>
      </g>

      <DriftingDustMotes frame={frame} color="#FFFBEB" count={26} />
    </svg>
  );
};

const Scene6AmmitMonster: React.FC<{ frame: number; durationFrames: number }> = ({
  frame,
  durationFrames,
}) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = ANUBIS_SCENE_HORIZONS.ammit_monster;
  const progress = clamp(frame / Math.max(1, durationFrames - 1), 0, 1);

  const tossStart = 36;
  const impactFrame = 118;

  // Parabolic arc from Anubis throwing hand (468, 932) -> peak -> Ammit open jaws (590, 1182)
  const inFlight = frame >= tossStart && frame <= impactFrame;
  const flightT = clamp((frame - tossStart) / (impactFrame - tossStart), 0, 1);
  const heartX = lerp(468, 590, flightT);
  const heartY = lerp(932, 1182, flightT) - Math.sin(flightT * Math.PI) * 290;
  const heartRot = flightT * 420;

  // Ammit pose phases: stalk (0..82) -> windup/open jaw (82..116) -> SNAP impact (118..134) -> chew (134..225)
  let ammitJaw = 0.25 + 0.15 * Math.sin(frame * 0.15);
  let ammitLungeX = 0;
  let ammitSquashY = 1;
  let ammitStretchX = 1;

  if (frame >= 72 && frame < impactFrame) {
    const openT = clamp((frame - 72) / 38, 0, 1);
    ammitJaw = lerp(0.28, 0.96, openT);
    ammitLungeX = lerp(0, -34, openT);
    ammitStretchX = lerp(1, 1.08, openT);
    ammitSquashY = lerp(1, 0.94, openT);
  } else if (frame >= impactFrame && frame < impactFrame + 16) {
    const dt = frame - impactFrame;
    ammitJaw = dt < 6 ? 0.02 : 0.15;
    ammitLungeX = -34 * Math.exp(-dt * 0.18);
    ammitStretchX = 1 - 0.12 * Math.exp(-dt * 0.28);
    ammitSquashY = 1 + 0.14 * Math.exp(-dt * 0.28);
  } else if (frame >= impactFrame + 16) {
    ammitJaw = 0.08 + 0.26 * Math.abs(Math.sin((frame - impactFrame) * 0.38));
  }

  const snapBurstOpacity =
    frame >= impactFrame && frame <= impactFrame + 14
      ? 1 - (frame - impactFrame) / 14
      : 0;

  const anubisPose = frame < 34 ? "open_palm" : "toss_heart";
  const heatPulse = 0.55 + 0.35 * Math.sin(frame * 0.14);

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block" }}>
      <defs>
        <linearGradient id={`s6bg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9A261B" />
          <stop offset="52%" stopColor="#D65A2B" />
          <stop offset="100%" stopColor="#E67635" />
        </linearGradient>
        <radialGradient id={`s6heat-${uid}`} cx="56%" cy="56%" r="55%">
          <stop offset="0%" stopColor="#FDE047" stopOpacity={(0.42 * heatPulse).toFixed(2)} />
          <stop offset="58%" stopColor="#DC2626" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#7C1D18" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* High-contrast burnt-orange & crimson underworld background */}
      <rect x={-140} y={-180} width={1360} height={2280} fill={`url(#s6bg-${uid})`} />
      <rect x={-140} y={-180} width={1360} height={2280} fill={`url(#s6heat-${uid})`} />

      {/* Jagged basalt underworld ridges extending cleanly to horizon */}
      <polygon
        points={`-140,${horizonY - 220} 120,${horizonY - 460} 340,${horizonY - 300} 610,${horizonY - 490} 890,${horizonY - 340} 1220,${horizonY - 540} 1220,${horizonY + 80} -140,${horizonY + 80}`}
        fill="#7D231C"
        opacity={0.55}
      />

      {/* Lowered torchlit stone underworld floor with perspective floor tiles (horizon y=1430) */}
      <PerspectiveFloorDeck
        y={horizonY}
        topColor="#F59E0B"
        bodyTopColor="#7B251E"
        bodyBottomColor="#49130F"
        accentColor="#DC2626"
        tileLineColor="rgba(253, 186, 116, 0.16)"
        bevelHeight={24}
      />

      {/* Left underworld wall torch inside frame & clearly separated from Anubis's tail */}
      <g transform="translate(86, 1302) scale(0.82)">
        <GoldenBrazier x={0} y={0} frame={frame} phase={1.3} />
      </g>

      {/* Anubis (+20% scale) standing left tossing heart */}
      <AnubisPuppetRig
        frame={frame}
        pose={anubisPose}
        expression="stern"
        facing="right"
        gazeX={4}
        gazeY={-1}
        headTiltDeg={lerp(-2, 4, clamp(progress * 2, 0, 1))}
        x={306}
        y={1145}
        scale={1.27}
      />

      {/* Heart in Anubis hand before toss */}
      {frame < tossStart ? (
        <HeavyHeartProp x={230} y={1082} scale={0.92} rotation={-12} />
      ) : null}

      {/* Ammit Monster (+20% scale) standing right snapping jaws */}
      <AmmitMonsterRig
        frame={frame}
        jawOpen={ammitJaw}
        lungeOffsetX={ammitLungeX}
        squashY={ammitSquashY}
        stretchX={ammitStretchX}
        x={768}
        y={1238}
        scale={1.34}
      />

      {/* Flying heavy heart on clean parabolic arc */}
      {inFlight ? (
        <HeavyHeartProp x={heartX} y={heartY} scale={0.98} rotation={heartRot} />
      ) : null}

      {/* Impact crunch flash at Ammit's front teeth */}
      {snapBurstOpacity > 0.02 ? (
        <g transform="translate(578, 1182) scale(0.76)" opacity={snapBurstOpacity}>
          <polygon
            points="0,-54 16,-16 56,-22 24,8 48,44 8,22 -18,54 -16,12 -54,0 -18,-16"
            fill="#FEF08A"
            {...variableInkStyle(3.5)}
          />
          <circle cx={-48} cy={-38} r={7} fill="#FFFFFF" {...variableInkStyle(2)} />
          <circle cx={-56} cy={26} r={5.5} fill="#FEF08A" {...variableInkStyle(2)} />
        </g>
      ) : null}

      <DriftingDustMotes frame={frame} color="#FDBA74" count={36} />
    </svg>
  );
};

const Scene7UnbribableClose: React.FC<{ frame: number; durationFrames: number }> = ({
  frame,
  durationFrames,
}) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = ANUBIS_SCENE_HORIZONS.unbribable_close;
  const progress = clamp(frame / Math.max(1, durationFrames - 1), 0, 1);

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block" }}>
      <defs>
        <linearGradient id={`s7bg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1B5E68" />
          <stop offset="48%" stopColor="#359BA3" />
          <stop offset="100%" stopColor="#E6BA7A" />
        </linearGradient>
      </defs>

      {/* Bright sunlit turquoise & sandstone courtyard bookending Scene 1 */}
      <rect x={-140} y={-180} width={1360} height={2280} fill={`url(#s7bg-${uid})`} />
      <rect x={-140} y={960} width={1360} height={1140} fill="#E6BE84" />
      <TempleHieroglyphWall color="#FEF3C7" opacity={0.18} />

      {/* Courtyard colonnade grounded onto courtyard floor */}
      {[75, 1005].map((cx, idx) => (
        <g key={`s7col-${idx}`} transform={`translate(${cx}, 0)`}>
          <ShadowEdgeRect x={-55} y={140} width={110} height={1320} fill="#D4A262" baseWidth={4} />
          <ShadowEdgePath d="M -72 195 L 72 195 L 54 135 L -54 135 Z" fill="#29989E" baseWidth={4} />
          <rect x={-55} y={242} width={110} height={24} fill="#F4BE49" />
        </g>
      ))}

      {/* Background left: tiny frantic BribingGodRig panicking right over Anubis's left shoulder */}
      <BribingGodRig frame={frame} x={236} y={1148} scale={1.16} />

      {/* Hero Anubis (+26% scale = 2.04) bold frontal close-up dominating foreground behind parapet */}
      <AnubisPuppetRig
        frame={frame}
        pose="crossed"
        expression="confident"
        facing="front"
        gazeX={0}
        gazeY={0}
        headTiltDeg={lerp(-1.5, 0, clamp(progress * 2, 0, 1))}
        showLowerBody={false}
        x={632}
        y={1422}
        scale={2.04}
        blinkSeed={13}
      />

      {/* Lowered foreground sandstone parapet & perspective courtyard tiles (horizon y=1440) */}
      <PerspectiveFloorDeck
        y={horizonY}
        topColor="#F4BE49"
        bodyTopColor="#C68D4D"
        bodyBottomColor="#94622E"
        accentColor="#29989E"
        bevelHeight={32}
      />

      <DriftingDustMotes frame={frame} color="#FEF08A" count={24} />
    </svg>
  );
};

export interface AnubisSceneRendererProps {
  sceneId: AnubisSceneId;
  durationFrames: number;
}

/**
 * Renders one of the 7 full-bleed 1080x1920 flat-vector Anubis mythology scenes
 * driven deterministically by local sequence `frame` + `computeShotCamera` + selective `CurvedCalloutLabel`.
 */
export const AnubisSceneRenderer: React.FC<AnubisSceneRendererProps> = ({
  sceneId,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const cameraSpec = ANUBIS_SCENE_CAMERAS[sceneId];
  const camera = computeShotCamera(frame, durationFrames, cameraSpec);
  const callout = ANUBIS_SCENE_CALLOUTS[sceneId];

  const renderSceneContent = () => {
    switch (sceneId) {
      case "scales_hook":
        return <Scene1ScalesHook frame={frame} durationFrames={durationFrames} />;
      case "osiris_mummy":
        return <Scene2OsirisMummy frame={frame} durationFrames={durationFrames} />;
      case "hall_wide":
        return <Scene3HallWide frame={frame} durationFrames={durationFrames} />;
      case "scales_detail":
        return <Scene4ScalesDetail frame={frame} durationFrames={durationFrames} />;
      case "paradise_gates":
        return <Scene5ParadiseGates frame={frame} durationFrames={durationFrames} />;
      case "ammit_monster":
        return <Scene6AmmitMonster frame={frame} durationFrames={durationFrames} />;
      case "unbribable_close":
        return <Scene7UnbribableClose frame={frame} durationFrames={durationFrames} />;
    }
  };

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#1B5E68" }}>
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
            "linear-gradient(180deg, rgba(18, 12, 22, 0) 0%, rgba(18, 12, 22, 0.22) 38%, rgba(18, 12, 22, 0.38) 100%)",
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
