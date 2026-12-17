import React, { useId } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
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
  ScarredDoomCloseUp,
} from "./DoomsdayRigs";
import {
  BattleworldPlanetNoirBackdrop,
  BrainwashedReedRig,
  BurningEscapePodProp,
  DoomsdaySpoilerStamp,
  IRONMAN_NOIR_PALETTE,
  StarkSolutionsHullProp,
  SteveRogersMjolnirHeroRig,
  YoungerTonyCockpitRig,
} from "./IronManNoirRigs";
import {
  ShadowEdgePath,
  ShotCameraSpec,
  WARM_INK,
  clamp,
  computeShotCamera,
  popOvershoot,
} from "./puppetCraft";

export const IRONMAN_SCENE_IDS = [
  "hook_ruin_endgame",
  "spoiler_pod_crash",
  "tony_wakes_cockpit",
  "stark_solutions_clue",
  "rdj_vs_rdj_stakes",
  "cta_debate_steve",
] as const;

export type IronManSceneId = (typeof IRONMAN_SCENE_IDS)[number];

export const IRONMAN_DEFAULT_BEAT_FRAMES: Record<IronManSceneId | "cta", number> = {
  hook_ruin_endgame: 118,
  spoiler_pod_crash: 256,
  tony_wakes_cockpit: 132,
  stark_solutions_clue: 294,
  rdj_vs_rdj_stakes: 182,
  cta_debate_steve: 196,
  cta: 0,
};

/** Lowered horizons in [1380..1460] preserving >= 45px vertical clearance below captions (y=1324). */
export const IRONMAN_SCENE_HORIZONS: Record<IronManSceneId, number> = {
  hook_ruin_endgame: 1454,
  spoiler_pod_crash: 1450,
  tony_wakes_cockpit: 1456,
  stark_solutions_clue: 1452,
  rdj_vs_rdj_stakes: 1454,
  cta_debate_steve: 1450,
};

export interface IronManSubCut {
  id: string;
  startLocal: number;
  endLocal: number;
  camera: ShotCameraSpec;
}

export const IRONMAN_SUBCUTS: Record<IronManSceneId, [IronManSubCut, IronManSubCut]> = {
  hook_ruin_endgame: [
    {
      id: "cut_1a_orbital_push",
      startLocal: 0,
      endLocal: 58,
      camera: { scaleFrom: 1.0, scaleTo: 1.11, panXFrom: -14, panXTo: 12, panYFrom: 12, panYTo: -10, impactFrame: 0, impactStrength: 9, creepAmpX: 4, creepAmpY: 3 },
    },
    {
      id: "cut_1b_streak_dive",
      startLocal: 58,
      endLocal: 118,
      camera: { scaleFrom: 1.08, scaleTo: 1.18, panXFrom: 12, panXTo: -12, panYFrom: -8, panYTo: 12, tiltFromDeg: -0.5, tiltToDeg: 0.5, creepAmpX: 4, creepAmpY: 4 },
    },
  ],
  spoiler_pod_crash: [
    {
      id: "cut_2a_spoiler_setup",
      startLocal: 0,
      endLocal: 108,
      camera: { scaleFrom: 1.0, scaleTo: 1.09, panXFrom: 14, panXTo: -12, panYFrom: 10, panYTo: -8, creepAmpX: 4, creepAmpY: 3 },
    },
    {
      id: "cut_2b_pod_impact_dive",
      startLocal: 108,
      endLocal: 256,
      camera: { scaleFrom: 1.03, scaleTo: 1.17, panXFrom: -16, panXTo: 16, panYFrom: -12, panYTo: 14, tiltFromDeg: -0.7, tiltToDeg: 0.6, impactFrame: 0, impactStrength: 10, creepAmpX: 4, creepAmpY: 4 },
    },
  ],
  tony_wakes_cockpit: [
    {
      id: "cut_3a_cockpit_drowsy",
      startLocal: 0,
      endLocal: 64,
      camera: { scaleFrom: 1.02, scaleTo: 1.10, panXFrom: -10, panXTo: 10, panYFrom: 12, panYTo: -8, creepAmpX: 3, creepAmpY: 3 },
    },
    {
      id: "cut_3b_eyes_snap_open",
      startLocal: 64,
      endLocal: 132,
      camera: { scaleFrom: 1.09, scaleTo: 1.20, panXFrom: 8, panXTo: -8, panYFrom: -6, panYTo: 8, impactFrame: 0, impactStrength: 7, creepAmpX: 3, creepAmpY: 3 },
    },
  ],
  stark_solutions_clue: [
    {
      id: "cut_4a_hull_macro",
      startLocal: 0,
      endLocal: 196,
      camera: { scaleFrom: 1.0, scaleTo: 1.13, panXFrom: -14, panXTo: 14, panYFrom: 10, panYTo: -10, creepAmpX: 4, creepAmpY: 3 },
    },
    {
      id: "cut_4b_mind_wipe_reject",
      startLocal: 196,
      endLocal: 294,
      camera: { scaleFrom: 1.04, scaleTo: 1.15, panXFrom: 14, panXTo: -12, panYFrom: 10, panYTo: -12, impactFrame: 14, impactStrength: 9, creepAmpX: 4, creepAmpY: 4 },
    },
  ],
  rdj_vs_rdj_stakes: [
    {
      id: "cut_5a_reed_kneels",
      startLocal: 0,
      endLocal: 88,
      camera: { scaleFrom: 1.0, scaleTo: 1.10, panXFrom: -14, panXTo: 12, panYFrom: 10, panYTo: -8, creepAmpX: 4, creepAmpY: 3 },
    },
    {
      id: "cut_5b_diagonal_clash",
      startLocal: 88,
      endLocal: 182,
      camera: { scaleFrom: 1.04, scaleTo: 1.16, panXFrom: 12, panXTo: -12, panYFrom: 12, panYTo: -10, impactFrame: 0, impactStrength: 10, creepAmpX: 4, creepAmpY: 4 },
    },
  ],
  cta_debate_steve: [
    {
      id: "cut_6a_verdict_split",
      startLocal: 0,
      endLocal: 118,
      camera: { scaleFrom: 1.0, scaleTo: 1.09, panXFrom: -10, panXTo: 10, panYFrom: 10, panYTo: -8, creepAmpX: 3, creepAmpY: 3 },
    },
    {
      id: "cut_6b_steve_tease",
      startLocal: 118,
      endLocal: 196,
      camera: { scaleFrom: 1.06, scaleTo: 1.18, panXFrom: 10, panXTo: -10, panYFrom: 10, panYTo: -12, impactFrame: 0, impactStrength: 8, creepAmpX: 3, creepAmpY: 3 },
    },
  ],
};

export interface IronManSafeBox {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
}

export const IRONMAN_FACE_SAFE_BOXES: Record<IronManSceneId, IronManSafeBox[]> = {
  hook_ruin_endgame: [],
  spoiler_pod_crash: [],
  tony_wakes_cockpit: [{ xMin: 400, xMax: 680, yMin: 800, yMax: 1120 }],
  stark_solutions_clue: [],
  rdj_vs_rdj_stakes: [
    { xMin: 240, xMax: 375, yMin: 990, yMax: 1140 },
    { xMin: 615, xMax: 775, yMin: 810, yMax: 980 },
  ],
  cta_debate_steve: [{ xMin: 380, xMax: 550, yMin: 790, yMax: 1010 }],
};

export interface IronManCalloutSpec extends CurvedCalloutProps {
  sceneId: IronManSceneId;
}

/**
 * Right-rail-safe (`x <= 910`), non-face, non-caption-overlapping CurvedCalloutLabels.
 */
export const IRONMAN_CALLOUTS: readonly IronManCalloutSpec[] = [
  {
    sceneId: "hook_ruin_endgame",
    label: "RUINED ENDGAME?!",
    sublabel: "NEW STARK ON BATTLEWORLD",
    x: 175,
    y: 495,
    anchorX: 655,
    anchorY: 615,
    curveBend: -34,
    accentColor: "#45D8FF",
    align: "left",
    startFrame: 6,
    durationFrames: 102,
  },
  {
    sceneId: "tony_wakes_cockpit",
    label: "BACK IN BLACK",
    sublabel: "COCKPIT HUD ONLINE",
    x: 175,
    y: 505,
    anchorX: 188,
    anchorY: 1124,
    curveBend: -32,
    accentColor: "#F59E0B",
    align: "left",
    startFrame: 52,
    durationFrames: 72,
  },
  {
    sceneId: "cta_debate_steve",
    label: "PART 3: STEVE ROGERS",
    sublabel: "HOW HE CAUSED DOOMSDAY",
    x: 865,
    y: 620,
    anchorX: 695,
    anchorY: 935,
    curveBend: -36,
    accentColor: "#38BDF8",
    align: "right",
    startFrame: 122,
    durationFrames: 70,
  },
];

const IMPACT_CUES_BY_SCENE: Record<IronManSceneId, ImpactCueSpec[]> = {
  hook_ruin_endgame: [{ triggerFrame: 0, type: "shock", durationFrames: 4, intensity: 1.0 }],
  spoiler_pod_crash: [
    { triggerFrame: 108, type: "glitch", durationFrames: 4, intensity: 1.15 },
    { triggerFrame: 215, type: "shock", durationFrames: 4, intensity: 1.1 },
  ],
  tony_wakes_cockpit: [{ triggerFrame: 64, type: "shock", durationFrames: 3, intensity: 0.85 }],
  stark_solutions_clue: [{ triggerFrame: 196, type: "glitch", durationFrames: 4, intensity: 1.05 }],
  rdj_vs_rdj_stakes: [{ triggerFrame: 88, type: "shock", durationFrames: 4, intensity: 1.2 }],
  cta_debate_steve: [{ triggerFrame: 118, type: "glitch", durationFrames: 3, intensity: 0.9 }],
};

/* ============================================================================
 * SCENE 1: HOOK — DID MARVEL JUST RUIN ENDGAME?
 * ============================================================================ */
const Scene1HookRuinEndgame: React.FC<{
  frame: number;
  parallaxX: number;
}> = ({ frame, parallaxX }) => {
  const streakT = clamp(frame / 118, 0, 1);
  const streakX = interpolate(streakT, [0, 1], [850, 470]);
  const streakY = interpolate(streakT, [0, 1], [460, 780]);
  const stampPop = popOvershoot(frame, 2, 12);

  return (
    <DepthStageLayer
      cameraX={parallaxX}
      frame={frame}
      moteColor="#45D8FF"
      background={<BattleworldPlanetNoirBackdrop frame={frame} horizonY={IRONMAN_SCENE_HORIZONS.hook_ruin_endgame} mode="orbital_curve" />}
      midground={
        <g>
          <g transform={`translate(${streakX.toFixed(1)}, ${streakY.toFixed(1)}) rotate(155) translate(${(-streakX).toFixed(1)}, ${(-streakY).toFixed(1)})`}>
            <ArcReactorPodStreakProp frame={frame} x={streakX} y={streakY} scale={1.32} />
          </g>
          <DoomsdaySpoilerStamp frame={frame} popScale={stampPop} />
        </g>
      }
    />
  );
};

/* ============================================================================
 * SCENE 2: SPOILER ALERT -> BURNING ESCAPE POD CRASHES ONTO BATTLEWORLD
 * ============================================================================ */
const Scene2SpoilerPodCrash: React.FC<{
  frame: number;
  splitFrame: number;
  durationFrames: number;
  parallaxX: number;
}> = ({ frame, splitFrame, durationFrames, parallaxX }) => {
  const isCrash = frame >= splitFrame;
  const horizonY = IRONMAN_SCENE_HORIZONS.spoiler_pod_crash;
  const diveT = isCrash
    ? clamp((frame - splitFrame) / Math.max(1, durationFrames - splitFrame), 0, 1)
    : clamp(frame / Math.max(1, splitFrame), 0, 1);

  const podX = isCrash ? interpolate(diveT, [0, 1], [860, 440]) : interpolate(diveT, [0, 1], [940, 680]);
  const podY = isCrash ? interpolate(diveT, [0, 1], [390, 1085]) : interpolate(diveT, [0, 1], [310, 460]);

  return (
    <DepthStageLayer
      cameraX={parallaxX}
      frame={frame}
      moteColor={isCrash ? "#F97316" : "#45D8FF"}
      background={
        <BattleworldPlanetNoirBackdrop
          frame={frame}
          horizonY={horizonY}
          mode={isCrash ? "jagged_crash" : "orbital_curve"}
        />
      }
      midground={
        <g>
          <RimLightOverlay
            sourceX={podX}
            sourceY={podY}
            color={isCrash ? "#EA580C" : "#38BDF8"}
            intensity={0.9}
            radius={480}
          />
          <BurningEscapePodProp
            frame={frame}
            x={podX}
            y={podY}
            scale={isCrash ? 1.56 : 1.08}
            angleDeg={138}
          />
          {/* Crash shockwave embers on rocky horizon */}
          {isCrash && diveT > 0.7 ? (
            <g opacity={interpolate(diveT, [0.7, 1], [0, 0.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
              <ellipse cx={440} cy={horizonY - 14} rx={210} ry={44} fill="#EA580C" opacity={0.45} />
              <ellipse cx={440} cy={horizonY - 10} rx={120} ry={24} fill="#FDE047" opacity={0.62} />
            </g>
          ) : null}
        </g>
      }
    />
  );
};

/* ============================================================================
 * SCENE 3: YOUNGER TONY STARK WAKES IN SMOKY DUTCH-TILTED COCKPIT
 * ============================================================================ */
const Scene3TonyWakesCockpit: React.FC<{
  frame: number;
  wakesLocalFrame: number;
  parallaxX: number;
}> = ({ frame, wakesLocalFrame, parallaxX }) => {
  const uid = useId().replace(/:/g, "");
  const horizonY = IRONMAN_SCENE_HORIZONS.tony_wakes_cockpit;
  const eyesOpen = clamp((frame - (wakesLocalFrame - 4)) / 10, 0, 1);

  return (
    <DepthStageLayer
      cameraX={parallaxX}
      frame={frame}
      moteColor="#F59E0B"
      background={
        <g>
          <defs>
            <filter id={`cockpitSmokeBlur-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="24" />
            </filter>
          </defs>
          <CinemaMaterialDefs uid={uid} />
          <rect x={-200} y={-220} width={1480} height={2360} fill="#0B0D12" />
          <rect x={-200} y={horizonY - 6} width={1480} height={12} fill="#F59E0B" opacity={0.55} />
          <rect x={-200} y={horizonY} width={1480} height={800} fill="#07080C" />
        </g>
      }
      midground={
        <g>
          <YoungerTonyCockpitRig
            frame={frame}
            x={540}
            y={990}
            scale={1.48}
            tiltDeg={-3.0}
            eyesOpenProgress={eyesOpen}
            gazeX={1}
            gazeY={-1}
            showCockpitFrame={true}
          />
          {/* Soft Gaussian-blurred drifting smoky cockpit plumes */}
          <g filter={`url(#cockpitSmokeBlur-${uid})`}>
            {[
              { bx: 240, by: 740, amp: 45, op: 0.14, rx: 210, ry: 64 },
              { bx: 530, by: 910, amp: 38, op: 0.12, rx: 230, ry: 70 },
              { bx: 780, by: 1060, amp: 48, op: 0.13, rx: 205, ry: 62 },
            ].map((plume, i) => {
              const sx = plume.bx + Math.sin(frame * 0.05 + i * 1.4) * plume.amp;
              const sy = plume.by + Math.cos(frame * 0.04 + i) * 18;
              return (
                <path
                  key={`csmk-${i}`}
                  d={`M ${(sx - plume.rx).toFixed(1)} ${sy.toFixed(1)} Q ${(sx - plume.rx * 0.35).toFixed(1)} ${(sy - plume.ry).toFixed(1)} ${(sx + 10).toFixed(1)} ${(sy - plume.ry * 0.35).toFixed(1)} Q ${(sx + plume.rx * 0.65).toFixed(1)} ${(sy - plume.ry * 0.9).toFixed(1)} ${(sx + plume.rx).toFixed(1)} ${sy.toFixed(1)} Q ${(sx + plume.rx * 0.4).toFixed(1)} ${(sy + plume.ry).toFixed(1)} ${(sx - plume.rx * 0.4).toFixed(1)} ${(sy + plume.ry * 0.7).toFixed(1)} Z`}
                  fill="#94A3B8"
                  opacity={plume.op}
                />
              );
            })}
          </g>
        </g>
      }
    />
  );
};

/* ============================================================================
 * SCENE 4: "STARK SOLUTIONS" HULL CLUE + MIND-WIPE REJECTION
 * ============================================================================ */
const Scene4StarkSolutionsClue: React.FC<{
  frame: number;
  splitFrame: number;
  parallaxX: number;
}> = ({ frame, splitFrame, parallaxX }) => {
  const uid = useId().replace(/:/g, "");
  const isMindWipe = frame >= splitFrame;
  const horizonY = IRONMAN_SCENE_HORIZONS.stark_solutions_clue;
  const waveT = isMindWipe ? clamp((frame - splitFrame) / 55, 0, 1) : 0;
  const comparePop = popOvershoot(frame, 10, 14);
  const pointerDraw = interpolate(frame, [12, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <DepthStageLayer
      cameraX={parallaxX}
      frame={frame}
      moteColor={isMindWipe ? "#35FF6A" : "#FDE68A"}
      background={
        <g>
          <defs>
            <linearGradient id={`s4nBg-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1A1512" />
              <stop offset="55%" stopColor="#2A1D12" />
              <stop offset="100%" stopColor="#09080B" />
            </linearGradient>
            <pattern id={`hexBarrier-${uid}`} width="44" height="38" patternUnits="userSpaceOnUse">
              <polygon
                points="22,2 41,11 41,27 22,36 3,27 3,11"
                fill="rgba(56, 189, 248, 0.14)"
                stroke="#45D8FF"
                strokeWidth="2.2"
              />
            </pattern>
            <filter id={`emeraldArcGlow-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
            <clipPath id={`mindWipeSafeClip-${uid}`}>
              {/* Strictly above y=1200 (clear of y=1324 captions by >= 60px) */}
              <rect x={-200} y={-220} width={1480} height={1380} />
            </clipPath>
          </defs>
          <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#s4nBg-${uid})`} />
          <rect x={-200} y={horizonY - 6} width={1480} height={12} fill={isMindWipe ? "#35FF6A" : "#F59E0B"} opacity={0.78} />
          <rect x={-200} y={horizonY} width={1480} height={800} fill="#08080D" />
        </g>
      }
      midground={
        <g>
          <StarkSolutionsHullProp frame={frame} x={540} y={960} scale={1.14} />

          {/* Clean top comparison banner + single pointer line to upper-right edge of hull stencil frame */}
          {!isMindWipe ? (
            <g>
              <g transform={`translate(470, 445) scale(${comparePop.toFixed(4)})`}>
                <rect x={-350} y={-88} width={700} height={176} rx={18} fill="rgba(10, 12, 18, 0.92)" stroke="#35FF6A" strokeWidth={4} />
                <text x={0} y={-24} textAnchor="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={36} fontWeight={900} fill="#94A3B8" letterSpacing={2}>
                  STARK INDUSTRIES
                </text>
                <line x1={-245} y1={-36} x2={245} y2={-36} stroke="#EF4444" strokeWidth={8} strokeLinecap="round" />
                <text x={0} y={46} textAnchor="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={44} fontWeight={900} fill="#35FF6A" letterSpacing={2.5}>
                  STARK SOLUTIONS
                </text>
              </g>
              {/* Single clean pointer line to upper-right edge of hull stencil frame (never through letters) */}
              <g opacity={pointerDraw}>
                <path
                  d="M 710 533 Q 815 625 846 786"
                  fill="none"
                  stroke="#0B0D14"
                  strokeWidth={12}
                  strokeLinecap="round"
                />
                <path
                  d="M 710 533 Q 815 625 846 786"
                  fill="none"
                  stroke="#35FF6A"
                  strokeWidth={5.5}
                  strokeLinecap="round"
                />
                <g transform="translate(848, 792) rotate(78)">
                  <polygon points="0,0 -22,-13 -16,0 -22,13" fill="#35FF6A" stroke="#0B0D14" strokeWidth={3} strokeLinejoin="round" />
                </g>
              </g>
            </g>
          ) : (
            /* Sleek glowing emerald shockwave arc from upper-left deflecting off curved translucent cyan hex barrier (y < 1200) */
            <g clipPath={`url(#mindWipeSafeClip-${uid})`}>
              {/* Curved translucent cyan hexagonal barrier above the hull */}
              <path
                d="M 215 845 Q 540 595 865 845 L 840 888 Q 540 660 240 888 Z"
                fill={`url(#hexBarrier-${uid})`}
                opacity={0.85}
              />
              <path
                d="M 215 845 Q 540 595 865 845"
                fill="none"
                stroke="#45D8FF"
                strokeWidth={18}
                strokeLinecap="round"
                opacity={0.28}
              />
              <path
                d="M 215 845 Q 540 595 865 845"
                fill="none"
                stroke="#45D8FF"
                strokeWidth={6}
                strokeLinecap="round"
                opacity={0.92}
              />
              <path
                d="M 245 832 Q 540 614 835 832"
                fill="none"
                stroke="#E0F7FF"
                strokeWidth={2.4}
                strokeLinecap="round"
                opacity={0.85}
              />

              {/* Incoming glowing emerald energy shockwave arcs sweeping from upper-left (-40, 220) to barrier flank (368, 725) */}
              <g filter={`url(#emeraldArcGlow-${uid})`} opacity={0.82 - waveT * 0.25}>
                <path
                  d={`M ${(60 + waveT * 130).toFixed(1)} ${(550 + waveT * 165).toFixed(1)} Q ${(220 + waveT * 90).toFixed(1)} ${(450 + waveT * 145).toFixed(1)} ${(350 + waveT * 45).toFixed(1)} ${(330 + waveT * 175).toFixed(1)}`}
                  fill="none"
                  stroke="#35FF6A"
                  strokeWidth={22}
                  strokeLinecap="round"
                />
              </g>
              {[0, 1, 2].map((arcIdx) => {
                const lag = clamp(waveT - arcIdx * 0.14, 0, 1);
                const xStart = 35 + lag * 175;
                const yStart = 535 + lag * 175;
                const xCtrl = 215 + lag * 105;
                const yCtrl = 435 + lag * 155;
                const xEnd = 345 + lag * 55;
                const yEnd = 325 + lag * 175;
                return (
                  <path
                    key={`emarc-${arcIdx}`}
                    d={`M ${xStart.toFixed(1)} ${yStart.toFixed(1)} Q ${xCtrl.toFixed(1)} ${yCtrl.toFixed(1)} ${xEnd.toFixed(1)} ${yEnd.toFixed(1)}`}
                    fill="none"
                    stroke={arcIdx === 0 ? "#BBF7D0" : "#35FF6A"}
                    strokeWidth={8 - arcIdx * 2}
                    strokeLinecap="round"
                    opacity={Math.max(0.15, 0.92 - arcIdx * 0.22 - waveT * 0.25)}
                  />
                );
              })}

              {/* Deflected shockwave ricochet arcs & cyan/emerald barrier impact flash (above y=860) */}
              {waveT > 0.22 ? (
                <g opacity={clamp((waveT - 0.22) * 2.2, 0, 1) * (1 - waveT * 0.35)}>
                  <circle cx={368} cy={725} r={34 + waveT * 28} fill="#45D8FF" opacity={0.28} />
                  <circle cx={368} cy={725} r={14} fill="#E0F7FF" opacity={0.88} />
                  <path
                    d={`M 368 725 Q ${(285 - waveT * 75).toFixed(1)} ${(615 - waveT * 65).toFixed(1)} ${(195 - waveT * 80).toFixed(1)} ${(575 - waveT * 50).toFixed(1)}`}
                    fill="none"
                    stroke="#35FF6A"
                    strokeWidth={6}
                    strokeLinecap="round"
                  />
                  <path
                    d={`M 368 725 Q ${(465 + waveT * 65).toFixed(1)} ${(585 - waveT * 65).toFixed(1)} ${(595 + waveT * 85).toFixed(1)} ${(560 - waveT * 45).toFixed(1)}`}
                    fill="none"
                    stroke="#45D8FF"
                    strokeWidth={5.5}
                    strokeLinecap="round"
                  />
                </g>
              ) : null}

              <g transform="translate(520, 445)">
                <rect x={-300} y={-46} width={600} height={92} rx={14} fill="rgba(8, 14, 22, 0.92)" stroke="#45D8FF" strokeWidth={4} />
                <text x={0} y={13} textAnchor="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={34} fontWeight={900} fill="#E0F7FF" letterSpacing={2}>
                  MIND WIPE: NEVER HIT
                </text>
              </g>
            </g>
          )}
        </g>
      }
    />
  );
};

/* ============================================================================
 * SCENE 5: BRAINWASHED REED -> DIAGONAL SPLIT RDJ VS RDJ CLIMAX
 * ============================================================================ */
const Scene5RdjVsRdjStakes: React.FC<{
  frame: number;
  splitFrame: number;
  parallaxX: number;
}> = ({ frame, splitFrame, parallaxX }) => {
  const uid = useId().replace(/:/g, "");
  const isDiagonalClash = frame >= splitFrame;
  const horizonY = IRONMAN_SCENE_HORIZONS.rdj_vs_rdj_stakes;
  const sparkPulse = 0.76 + 0.24 * Math.sin(frame * 0.42);

  if (!isDiagonalClash) {
    return (
      <DepthStageLayer
        cameraX={parallaxX}
        frame={frame}
        moteColor="#35FF6A"
        background={
          <g>
            <rect x={-200} y={-220} width={1480} height={2360} fill="#080B18" />
            <ellipse cx={540} cy={880} rx={580} ry={460} fill="#1E1B4B" opacity={0.45} />
            <rect x={-200} y={horizonY - 6} width={1480} height={12} fill="#6366F1" opacity={0.75} />
            <rect x={-200} y={horizonY} width={1480} height={800} fill="#070811" />
          </g>
        }
        midground={
          <g>
            <DoctorDoomMovieRig
              frame={frame}
              x={685}
              y={1095}
              scale={1.24}
              variant="god_emperor"
              maskState="intact"
              pose="enthroned"
              blinkSeed={17}
            />
            <BrainwashedReedRig frame={frame} x={295} y={1215} scale={1.08} />
          </g>
        }
      />
    );
  }

  /* Razor-sharp Diagonal Split-Screen Climax: Scarred Doom vs. Soot-Streaked Younger Tony Stark */
  return (
    <AbsoluteFill style={{ backgroundColor: "#07080F", overflow: "hidden" }}>
      <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
        <defs>
          <clipPath id={`rdjTopL-${uid}`}>
            <polygon points="-200,-220 1280,-220 1280,440 -200,1140" />
          </clipPath>
          <clipPath id={`rdjBotR-${uid}`}>
            <polygon points="-200,1140 1280,440 1280,2140 -200,2140" />
          </clipPath>
        </defs>

        {/* Top-left: Scarred Glowing-Emerald-Eyed Doom */}
        <g clipPath={`url(#rdjTopL-${uid})`}>
          <rect x={-200} y={-220} width={1480} height={2360} fill="#140A0D" />
          <ellipse cx={380} cy={610} rx={520} ry={480} fill="#064E3B" opacity={0.44} />
          <ScarredDoomCloseUp
            frame={frame}
            x={385}
            y={645}
            scale={1.62}
            rotationDeg={-2.5}
            gazeX={3}
            gazeY={2}
            expression="stern"
            amberRimStrength={1.0}
            eyeFlare={1.38}
          />
        </g>

        {/* Bottom-right: Soot-Streaked Younger Tony Stark in Glowing Visor (caption band sits cleanly over collar/harness) */}
        <g clipPath={`url(#rdjBotR-${uid})`}>
          <rect x={-200} y={-220} width={1480} height={2360} fill="#091322" />
          <ellipse cx={690} cy={1140} rx={520} ry={480} fill="#0369A1" opacity={0.42} />
          <YoungerTonyCockpitRig
            frame={frame}
            x={700}
            y={1115}
            scale={1.52}
            tiltDeg={2.5}
            eyesOpenProgress={1}
            gazeX={-3}
            gazeY={-2}
            visorGlint={true}
            showCockpitFrame={false}
          />
        </g>

        {/* Diagonal Clash Blade + Arcing Golden/Emerald Sparks */}
        <line x1={-200} y1={1140} x2={1280} y2={440} stroke={WARM_INK} strokeWidth={24} />
        <line x1={-200} y1={1140} x2={1280} y2={440} stroke="#FDE047" strokeWidth={10} opacity={sparkPulse} />
        <line x1={-200} y1={1140} x2={1280} y2={440} stroke="#FFFFFF" strokeWidth={3.5} />

        {[
          [240, 932, 290, 874],
          [420, 847, 375, 924],
          [560, 781, 625, 714],
          [740, 695, 695, 768],
          [890, 624, 955, 562],
        ].map(([x1, y1, x2, y2], idx) => (
          <line
            key={`clsp-${idx}`}
            x1={x1}
            y1={y1}
            x2={x2 + Math.sin(frame * 0.4 + idx) * 14}
            y2={y2 + Math.cos(frame * 0.4 + idx) * 14}
            stroke={idx % 2 === 0 ? "#35FF6A" : "#38BDF8"}
            strokeWidth={5}
            strokeLinecap="round"
            opacity={sparkPulse}
          />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 6: SPLIT VERDICT CTA -> MOODY STEVE ROGERS TEASE
 * ============================================================================ */
const Scene6CtaDebateSteve: React.FC<{
  frame: number;
  splitFrame: number;
  parallaxX: number;
}> = ({ frame, splitFrame, parallaxX }) => {
  const uid = useId().replace(/:/g, "");
  const isSteveTease = frame >= splitFrame;
  const horizonY = IRONMAN_SCENE_HORIZONS.cta_debate_steve;
  const splitPop = popOvershoot(frame, 4, 12);

  return (
    <DepthStageLayer
      cameraX={parallaxX}
      frame={frame}
      moteColor={isSteveTease ? "#38BDF8" : "#F59E0B"}
      background={
        <g>
          <defs>
            <linearGradient id={`s6Bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#071714" />
              <stop offset="50%" stopColor="#0D111A" />
              <stop offset="100%" stopColor="#261309" />
            </linearGradient>
          </defs>
          <rect x={-200} y={-220} width={1480} height={2360} fill={`url(#s6Bg-${uid})`} />
          <rect x={-200} y={horizonY - 6} width={1480} height={12} fill={isSteveTease ? "#38BDF8" : "#35FF6A"} opacity={0.78} />
          <rect x={-200} y={horizonY} width={1480} height={800} fill="#07080D" />
        </g>
      }
      midground={
        !isSteveTease ? (
          <g>
            {/* Split Verdict Visual: GENIUS TWIST (Emerald) vs CHEAP NOSTALGIA (Amber) */}
            <g transform={`translate(540, 790) scale(${splitPop.toFixed(4)})`}>
              {/* Left Emerald Panel */}
              <ShadowEdgePath d="M -420 -180 L -16 -180 L -38 180 L -420 180 Z" fill="#064E3B" baseWidth={5} />
              <text x={-220} y={-14} textAnchor="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={44} fontWeight={900} fill="#35FF6A">
                GENIUS
              </text>
              <text x={-220} y={48} textAnchor="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={44} fontWeight={900} fill="#FFFFFF">
                TWIST
              </text>

              {/* Right Amber Panel */}
              <ShadowEdgePath d="M 16 -180 L 420 -180 L 420 180 L -4 180 Z" fill="#78350F" baseWidth={5} />
              <text x={214} y={-14} textAnchor="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={44} fontWeight={900} fill="#FBBF24">
                CHEAP
              </text>
              <text x={214} y={48} textAnchor="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={38} fontWeight={900} fill="#FFFFFF">
                NOSTALGIA
              </text>

              {/* VS center medallion */}
              <circle cx={-12} cy={0} r={44} fill="#0B0D14" stroke="#F8FAFC" strokeWidth={5} />
              <text x={-12} y={14} textAnchor="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={34} fontWeight={900} fill="#FDE047">
                OR
              </text>
            </g>
          </g>
        ) : (
          /* Dramatic 1.38x waist-up 3/4 hero shot of Steve Rogers gripping cracked arcing Mjolnir over Battleworld embers */
          <g>
            {/* Drifting Battleworld embers */}
            {Array.from({ length: 14 }).map((_, idx) => {
              const ex = 110 + ((idx * 173 + 60) % 860) + Math.sin(frame * 0.08 + idx) * 24;
              const ey = 1230 - ((frame * (2.6 + (idx % 3) * 0.9) + idx * 78) % 680);
              const er = 2.6 + (idx % 3) * 1.4;
              const isBlue = idx % 4 === 0;
              return (
                <g key={`bwemb-${idx}`} opacity={0.45 + 0.4 * Math.sin(frame * 0.16 + idx)}>
                  <circle cx={ex} cy={ey} r={er * 2.4} fill={isBlue ? "#38BDF8" : "#F97316"} opacity={0.28} />
                  <circle cx={ex} cy={ey} r={er} fill={isBlue ? "#BAE6FD" : "#FDBA74"} />
                </g>
              );
            })}
            <RimLightOverlay
              sourceX={675}
              sourceY={980}
              targetX={465}
              targetY={1205}
              targetScale={1.38}
              facingSide="right"
              color="#38BDF8"
              intensity={0.95}
              radius={520}
            />
            <SteveRogersMjolnirHeroRig
              frame={frame}
              x={465}
              y={1205}
              scale={1.38}
            />
          </g>
        )
      }
    />
  );
};

export interface IronManSceneRendererProps {
  sceneId: IronManSceneId;
  durationFrames: number;
  sceneStartFrame?: number;
  captions?: readonly TimedCaptionLike[];
  doomsdayEndLocalFrame?: number;
  wakesUpLocalFrame?: number;
  rdjSplitLocalFrame?: number;
  steveTeaseLocalFrame?: number;
}

const findCaptionWordLocal = (
  captions: readonly TimedCaptionLike[],
  sceneStartFrame: number,
  durationFrames: number,
  wordUpper: string
): number | undefined => {
  const end = sceneStartFrame + durationFrames;
  for (const c of captions) {
    if (c.endFrame <= sceneStartFrame || c.startFrame >= end) continue;
    const idx = c.words.findIndex((w) => w.replace(/[^A-Z0-9]/gi, "").toUpperCase() === wordUpper);
    if (idx >= 0) {
      const span = Math.max(1, c.endFrame - c.startFrame);
      return Math.round(c.startFrame + (span * idx) / Math.max(1, c.words.length) - sceneStartFrame);
    }
  }
  return undefined;
};

export const IronManSceneRenderer: React.FC<IronManSceneRendererProps> = ({
  sceneId,
  durationFrames,
  sceneStartFrame = 0,
  captions = [],
  doomsdayEndLocalFrame,
  wakesUpLocalFrame,
  rdjSplitLocalFrame,
  steveTeaseLocalFrame,
}) => {
  const frame = useCurrentFrame();
  const segments = IRONMAN_SUBCUTS[sceneId];
  const defaultTotal = Math.max(2, IRONMAN_DEFAULT_BEAT_FRAMES[sceneId]);
  const defaultSplit = segments[1].startLocal;

  let scaledSplit = clamp(Math.round((defaultSplit / defaultTotal) * durationFrames), 24, Math.max(25, durationFrames - 24));
  let wakesLocal = Math.round((56 / defaultTotal) * durationFrames);

  if (sceneId === "spoiler_pod_crash") {
    const inFinal = findCaptionWordLocal(captions, sceneStartFrame, durationFrames, "FINAL");
    if (doomsdayEndLocalFrame !== undefined) {
      scaledSplit = clamp(doomsdayEndLocalFrame, 45, Math.max(46, durationFrames - 45));
    } else if (inFinal !== undefined) {
      scaledSplit = clamp(inFinal - 6, 45, Math.max(46, durationFrames - 45));
    }
  } else if (sceneId === "tony_wakes_cockpit") {
    const wakes = findCaptionWordLocal(captions, sceneStartFrame, durationFrames, "WAKES");
    wakesLocal = wakesUpLocalFrame !== undefined ? wakesUpLocalFrame : (wakes ?? wakesLocal);
    scaledSplit = clamp(wakesLocal, 30, Math.max(31, durationFrames - 30));
  } else if (sceneId === "stark_solutions_clue") {
    const variant = findCaptionWordLocal(captions, sceneStartFrame, durationFrames, "SURVIVING");
    if (variant !== undefined) {
      scaledSplit = clamp(variant - 4, 80, Math.max(81, durationFrames - 45));
    }
  } else if (sceneId === "rdj_vs_rdj_stakes") {
    const robert = findCaptionWordLocal(captions, sceneStartFrame, durationFrames, "ROBERT");
    if (rdjSplitLocalFrame !== undefined) {
      scaledSplit = clamp(rdjSplitLocalFrame, 45, Math.max(46, durationFrames - 45));
    } else if (robert !== undefined) {
      scaledSplit = clamp(robert, 45, Math.max(46, durationFrames - 45));
    }
  } else if (sceneId === "cta_debate_steve") {
    const nextWord = findCaptionWordLocal(captions, sceneStartFrame, durationFrames, "STEVE");
    if (steveTeaseLocalFrame !== undefined) {
      scaledSplit = clamp(steveTeaseLocalFrame, 45, Math.max(46, durationFrames - 45));
    } else if (nextWord !== undefined) {
      scaledSplit = clamp(nextWord - 10, 45, Math.max(46, durationFrames - 45));
    } else {
      scaledSplit = clamp(durationFrames - 64, 45, Math.max(46, durationFrames - 45));
    }
  }

  const isCutB = frame >= scaledSplit;
  const activeSeg = isCutB ? segments[1] : segments[0];
  const activeFrame = isCutB ? Math.max(0, frame - scaledSplit) : Math.max(0, frame);
  const activeDur = isCutB ? Math.max(2, durationFrames - scaledSplit) : Math.max(2, scaledSplit);

  const cam = computeShotCamera(activeFrame, activeDur, activeSeg.camera);
  const rawCues = IMPACT_CUES_BY_SCENE[sceneId] ?? [];
  const impactCues: ImpactCueSpec[] = rawCues.map((c, idx) => ({
    ...c,
    triggerFrame:
      idx === 0 && (sceneId === "spoiler_pod_crash" || sceneId === "tony_wakes_cockpit" || sceneId === "stark_solutions_clue" || sceneId === "rdj_vs_rdj_stakes" || sceneId === "cta_debate_steve")
        ? scaledSplit
        : Math.round((c.triggerFrame / defaultTotal) * durationFrames),
  }));
  const speech = computeSpeechEnvelope(sceneStartFrame + frame, captions, 30);
  const sceneCallouts = IRONMAN_CALLOUTS.filter((c) => c.sceneId === sceneId);
  void speech;

  return (
    <AbsoluteFill style={{ backgroundColor: "#070910", overflow: "hidden" }}>
      <ImpactFX frame={frame} cues={impactCues} flashColor="#E0F7FF">
        <div style={{ width: "100%", height: "100%", transformOrigin: "50% 50%", transform: cam.transform }}>
          {sceneId === "hook_ruin_endgame" && <Scene1HookRuinEndgame frame={frame} parallaxX={cam.x} />}
          {sceneId === "spoiler_pod_crash" && (
            <Scene2SpoilerPodCrash
              frame={frame}
              splitFrame={scaledSplit}
              durationFrames={durationFrames}
              parallaxX={cam.x}
            />
          )}
          {sceneId === "tony_wakes_cockpit" && (
            <Scene3TonyWakesCockpit frame={frame} wakesLocalFrame={wakesLocal} parallaxX={cam.x} />
          )}
          {sceneId === "stark_solutions_clue" && (
            <Scene4StarkSolutionsClue frame={frame} splitFrame={scaledSplit} parallaxX={cam.x} />
          )}
          {sceneId === "rdj_vs_rdj_stakes" && (
            <Scene5RdjVsRdjStakes frame={frame} splitFrame={scaledSplit} parallaxX={cam.x} />
          )}
          {sceneId === "cta_debate_steve" && (
            <Scene6CtaDebateSteve frame={frame} splitFrame={scaledSplit} parallaxX={cam.x} />
          )}
        </div>
      </ImpactFX>

      {/* Bottom dark caption scrim */}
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
        if (sceneId === "stark_solutions_clue") {
          sf = 14;
          df = Math.max(24, scaledSplit - 20);
        } else if (sceneId === "cta_debate_steve") {
          sf = scaledSplit + 4;
          df = Math.max(24, durationFrames - (scaledSplit + 6));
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
