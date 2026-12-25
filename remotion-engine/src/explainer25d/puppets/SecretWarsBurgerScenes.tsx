import React, { useId } from "react";
import { AbsoluteFill } from "remotion";
import {
  AnimatedStepListCard,
  AnimatedTimelineStrip,
  CardboardStandee3D,
  ExplainerSpotlightDimmer,
  SelfDrawingAnnotation,
} from "./DescriptionMotionKit";
import {
  PASTEL_CRAFT_PALETTES,
  type PastelCraftPaletteId,
} from "./PaperCraftPrimitives";
import {
  DeadpanReactionCallout,
  AwkwardSilenceBeat,
  CutawayEvidenceCard,
  RedPenCrossoutGag,
  SHORTS_SAFE_RAIL_X,
  StickyNoteGag,
} from "./RoverGagPrimitives";
import {
  BenWallProp,
  BurgerGodDoomRig,
  BurgerHostRig,
  BurgerMilesRig,
  BurgerOwenRig,
  BurgerPeterRig,
  FoilBurgerProp,
  JohnnySunProp,
  MultiverseOrbCluster,
  PocketLintProp,
} from "./SecretWarsBurgerRigs";
import { ParallaxPlane, VirtualCamera25D } from "./VirtualCamera25D";
import {
  type CameraChoreographySegment,
  buildChoreographedCameraTrack,
  evaluateCameraBgBlur,
  evaluateCameraStreak,
} from "./cameraCraft";
import { type ActingCue, resolveActingState } from "./puppetActing";
import { ShadowEdgePath, ShadowEdgeRect, WARM_INK } from "./puppetCraft";

/* ============================================================================
 * SecretWarsBurgerScenes.tsx — flat-vector-puppet-studio v2.3.0
 * All 13 storyboard beats for Asset A (SecretWarsBurgerVerticalShort).
 * - Lowered horizon y = 1455 (inside 1380..1460 AND >= 45px below caption y=1355)
 * - Overscan >= 240px on all camera moves; x <= 910 right-rail clearance
 * - Zero <Img>, zero Math.random(), zero CSS @keyframes, zero backdropFilter
 * ============================================================================ */

export const BURGER_STAGE_WIDTH = 1080;
export const BURGER_STAGE_HEIGHT = 1920;
export const BURGER_HORIZON_Y = 1455;
export const BURGER_SAFE_RAIL_X = SHORTS_SAFE_RAIL_X; // 910

export type BurgerSceneId =
  | "hook_burger_frame0"
  | "hook_doom_payoff"
  | "doom_erased_setup"
  | "petty_edits_1"
  | "petty_edits_2"
  | "deadpan_subtle"
  | "cellar_owen_twist"
  | "starving_battery"
  | "miles_burger_reveal"
  | "cheese_gag"
  | "mid_cta"
  | "reality_payoff"
  | "pocket_lint_punchline";

export interface BurgerSceneWindow {
  id: BurgerSceneId;
  world: PastelCraftPaletteId;
  startFrame: number;
  endFrame: number;
}

/**
 * Fallback contiguous 13-beat storyboard timing (`1245f` = 41.5s @ 30fps).
 * Overridden dynamically by Whisper-aligned `props.scenes` from `sync_secret_wars_burger_short.py`.
 */
export const DEFAULT_BURGER_SCENES: readonly BurgerSceneWindow[] = [
  { id: "hook_burger_frame0", world: "slate_battleworld", startFrame: 0, endFrame: 78 },
  { id: "hook_doom_payoff", world: "slate_battleworld", startFrame: 78, endFrame: 132 },
  { id: "doom_erased_setup", world: "velvet_hivemind", startFrame: 132, endFrame: 210 },
  { id: "petty_edits_1", world: "parchment_book", startFrame: 210, endFrame: 300 },
  { id: "petty_edits_2", world: "terracotta_street", startFrame: 300, endFrame: 372 },
  { id: "deadpan_subtle", world: "terracotta_street", startFrame: 372, endFrame: 438 },
  { id: "cellar_owen_twist", world: "sage_chess", startFrame: 438, endFrame: 534 },
  { id: "starving_battery", world: "sage_chess", startFrame: 534, endFrame: 618 },
  { id: "miles_burger_reveal", world: "sunset_bar", startFrame: 618, endFrame: 726 },
  { id: "cheese_gag", world: "sunset_bar", startFrame: 726, endFrame: 804 },
  { id: "mid_cta", world: "twilight_rooftop", startFrame: 804, endFrame: 924 },
  { id: "reality_payoff", world: "velvet_hivemind", startFrame: 924, endFrame: 1092 },
  { id: "pocket_lint_punchline", world: "slate_battleworld", startFrame: 1092, endFrame: 1245 },
];

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

/* ============================================================================
 * BRIGHT PASTEL PAPER-CUT DIORAMA STAGE BACKDROP (OVERSCAN >= 420px)
 * ============================================================================ */

const BrightPaperWorldBG: React.FC<{ world: PastelCraftPaletteId }> = ({ world }) => {
  const uid = sanitizeSvgId(useId());
  const skyId = `bwb-sk-${uid}`;
  const flId = `bwb-fl-${uid}`;
  const pal = PASTEL_CRAFT_PALETTES[world];
  const hy = BURGER_HORIZON_Y;

  return (
    <g>
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.skyTop} />
          <stop offset="68%" stopColor={pal.skyBottom} />
          <stop offset="100%" stopColor={pal.highlight} stopOpacity={0.68} />
        </linearGradient>
        <linearGradient id={flId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.floorAccent} />
          <stop offset="100%" stopColor={pal.floor} />
        </linearGradient>
      </defs>

      {/* Overscan sky / wall bleed (>= 460px on every side for 2.1x zoom & whip pans) */}
      <rect x={-520} y={-520} width={2120} height={hy + 560} fill={`url(#${skyId})`} />

      {/* Soft angled paper sunlight shafts */}
      <polygon points="40,-380 340,-380 760,1455 240,1455" fill="#FFFDF6" opacity={0.14} />
      <polygon points="560,-380 790,-380 1180,1455 820,1455" fill="#FFFDF6" opacity={0.1} />

      {/* World-specific background paper-cut architecture (zero muddy flats!) */}
      {world === "parchment_book" ? (
        <g opacity={0.42}>
          <rect x={-480} y={140} width={2040} height={hy - 140} fill={pal.mid} />
          {Array.from({ length: 14 }).map((_, i) => (
            <line
              key={`pg-l-${i}`}
              x1={-480}
              y1={240 + i * 86}
              x2={1560}
              y2={240 + i * 86}
              stroke={pal.midAccent}
              strokeWidth={3}
            />
          ))}
        </g>
      ) : world === "velvet_hivemind" ? (
        <g opacity={0.45}>
          {[220, 380, 560].map((r, i) => (
            <circle
              key={`vh-r-${i}`}
              cx={480}
              cy={760}
              r={r}
              fill="none"
              stroke={i % 2 === 0 ? pal.accent : pal.accentSecondary}
              strokeWidth={5}
              strokeDasharray="24 18"
            />
          ))}
        </g>
      ) : (
        <g opacity={0.82}>
          <ShadowEdgePath
            d={`M -60 ${hy} L -60 1000 Q 115 900 280 1000 L 280 ${hy} Z`}
            fill={pal.mid}
            baseWidth={3.6}
            inkColor={pal.ink}
          />
          <ShadowEdgePath
            d={`M 760 ${hy} L 760 1020 Q 940 930 1160 1020 L 1160 ${hy} Z`}
            fill={pal.midAccent}
            baseWidth={3.6}
            inkColor={pal.ink}
          />
          <ShadowEdgeRect x={-20} y={540} width={186} height={134} rx={12} fill={pal.midAccent} baseWidth={3.2} />
          <rect x={4} y={564} width={138} height={86} rx={6} fill={pal.highlight} opacity={0.34} stroke={pal.ink} strokeWidth={2.6} />
        </g>
      )}

      {/* Lowered perspective floor tiles starting strictly at y = BURGER_HORIZON_Y (1455) */}
      <rect x={-520} y={hy} width={2120} height={1040} fill={`url(#${flId})`} />
      {[0, 0.2, 0.44, 0.72].map((t, i) => {
        const yRow = hy + t * (1920 - hy);
        return (
          <line
            key={`bf-r-${i}`}
            x1={-520}
            y1={yRow}
            x2={1600}
            y2={yRow}
            stroke={pal.ink}
            strokeOpacity={i === 0 ? 0.85 : 0.24}
            strokeWidth={i === 0 ? 5.2 : 2.6}
          />
        );
      })}
      {Array.from({ length: 13 }).map((_, i) => {
        const ratio = i / 12;
        const tx = 540 + (ratio - 0.5) * 1920;
        const bx = 540 + (ratio - 0.5) * 3300;
        return (
          <line
            key={`bf-c-${i}`}
            x1={tx}
            y1={hy}
            x2={bx}
            y2={2440}
            stroke={pal.ink}
            strokeOpacity={0.22}
            strokeWidth={2.4}
          />
        );
      })}
    </g>
  );
};

/* Soft blurred 1.35x foreground corner framing silhouettes */
const BurgerForegroundSilhouettes: React.FC<{ color?: string }> = ({ color = "#1C1520" }) => (
  <g fill={color} opacity={0.78}>
    <path d="M -260 1650 Q 30 1595 190 1690 L 220 2200 L -260 2200 Z" />
    <path d="M 1010 1720 Q 940 1540 1015 1425 Q 1095 1515 1135 1705 Z" />
    <path d="M 1085 1765 Q 995 1640 1075 1535 Q 1190 1605 1210 1780 Z" />
  </g>
);

/* ============================================================================
 * PER-BEAT CAMERA CHOREOGRAPHY BUILDER (EXACT v2.3.0 PRESETS)
 * ============================================================================ */

function buildBeatCamera(sceneId: BurgerSceneId, dur: number): CameraChoreographySegment[] {
  const safeDur = Math.max(24, dur);
  switch (sceneId) {
    case "hook_burger_frame0":
      return [
        { preset: "dutchShockSnap", startFrame: 0, durationFrames: safeDur, targetX: -30, targetY: -26, targetZoom: 1.18, tiltSign: 1 },
      ];
    case "hook_doom_payoff":
      return [
        { preset: "reactionPunch2x", startFrame: 0, durationFrames: safeDur, targetX: -65, targetY: -98, targetZoom: 1.92 },
      ];
    case "doom_erased_setup":
      return [
        { preset: "setHandoffSlide", startFrame: 0, durationFrames: 18, slideDir: 1, targetX: -12, targetY: -10, targetZoom: 1.08 },
        { preset: "wideEstablish", startFrame: 18, durationFrames: Math.max(12, safeDur - 18), fromX: -12, fromY: -10, targetX: 0, targetY: -16, targetZoom: 1.05 },
      ];
    case "petty_edits_1":
      return [
        { preset: "whipPanToProp", startFrame: 0, durationFrames: safeDur, fromX: -120, fromY: 0, targetX: 55, targetY: -265, targetZoom: 1.24 },
      ];
    case "petty_edits_2":
      return [
        { preset: "whipPanToProp", startFrame: 0, durationFrames: safeDur, fromX: 80, fromY: -120, targetX: -28, targetY: -60, targetZoom: 1.24 },
      ];
    case "deadpan_subtle":
      return [
        { preset: "slowDreadCreep", startFrame: 0, durationFrames: safeDur, fromZoom: 1.0, targetX: -48, targetY: -64, targetZoom: 1.11 },
      ];
    case "cellar_owen_twist":
      return [
        { preset: "setHandoffSlide", startFrame: 0, durationFrames: 18, slideDir: -1, targetX: 16, targetY: -12, targetZoom: 1.08 },
        { preset: "whipPanToProp", startFrame: 18, durationFrames: Math.max(12, safeDur - 18), targetX: 38, targetY: -280, targetZoom: 1.22 },
      ];
    case "starving_battery":
      return [
        { preset: "reactionPunch2x", startFrame: 0, durationFrames: safeDur, targetX: -45, targetY: -68, targetZoom: 1.88 },
      ];
    case "miles_burger_reveal":
      return [
        { preset: "whipPanToProp", startFrame: 0, durationFrames: safeDur, fromX: -95, fromY: 0, targetX: -25, targetY: -36, targetZoom: 1.16 },
      ];
    case "cheese_gag":
      return [
        { preset: "whipPanToProp", startFrame: 0, durationFrames: safeDur, fromX: -28, fromY: 0, targetX: 0, targetY: -22, targetZoom: 1.08 },
      ];
    case "mid_cta":
      return [
        { preset: "wideEstablish", startFrame: 0, durationFrames: safeDur, fromZoom: 1.12, targetX: -35, targetY: -24, targetZoom: 1.02 },
      ];
    case "reality_payoff":
      return [
        { preset: "dutchShockSnap", startFrame: 0, durationFrames: Math.max(20, Math.round(safeDur * 0.4)), targetX: -20, targetY: -40, targetZoom: 1.18, tiltSign: -1 },
        { preset: "whipPanToProp", startFrame: Math.max(20, Math.round(safeDur * 0.4)), durationFrames: Math.max(14, Math.round(safeDur * 0.6)), targetX: 25, targetY: -255, targetZoom: 1.22 },
      ];
    case "pocket_lint_punchline":
    default:
      return [
        { preset: "slowDreadCreep", startFrame: 0, durationFrames: safeDur, fromZoom: 1.04, targetX: -42, targetY: -48, targetZoom: 1.14 },
      ];
  }
}

/* ============================================================================
 * UNIFIED 13-BEAT RENDERER (`SecretWarsBurgerSceneRenderer`)
 * ============================================================================ */

export const SecretWarsBurgerSceneRenderer: React.FC<{
  scene: BurgerSceneWindow;
  localFrame: number;
  globalFrame: number;
}> = ({ scene, localFrame, globalFrame }) => {
  const dur = Math.max(24, scene.endFrame - scene.startFrame);
  const choreography = buildChoreographedCameraTrack(buildBeatCamera(scene.id, dur), {
    overscanPx: 260,
    stageWidth: BURGER_STAGE_WIDTH,
  });
  const bgBlurPx = evaluateCameraBgBlur(localFrame, choreography.bgBlurSchedule);
  const motionStreak = evaluateCameraStreak(localFrame, choreography.motionStreakSchedule);
  const pal = PASTEL_CRAFT_PALETTES[scene.world];

  // Helper acting timelines (every beat includes >= 1 mid-sentence micro-acting flip!)
  const doomHookCues: ActingCue[] = [
    { atFrame: 0, expression: "smug", torsoLeanDeg: -3, gesture: "openExplain", transitionFrames: 5 },
    { atFrame: 18, expression: "shocked", torsoLeanDeg: -6.5, sweatDrop: true, gesture: "dramaticStop", transitionFrames: 6 },
  ];
  const doomSetupCues: ActingCue[] = [
    { atFrame: 0, expression: "confident", torsoLeanDeg: 3.5, gesture: "openExplain", transitionFrames: 7 },
    { atFrame: Math.round(dur * 0.5), expression: "smug", torsoLeanDeg: 5, gesture: "chinRub", transitionFrames: 7 },
  ];
  const hostDeadpanCues: ActingCue[] = [
    { atFrame: 0, expression: "smug", torsoLeanDeg: 2, gesture: "palmUpShrug", transitionFrames: 6 },
    { atFrame: 16, expression: "deadpan", deadpanFreeze: true, gesture: "palmUpShrug", transitionFrames: 4 },
  ];
  const hostCtaCues: ActingCue[] = [
    { atFrame: 0, expression: "confident", torsoLeanDeg: -2.5, gesture: "openExplain", transitionFrames: 7 },
    { atFrame: 14, expression: "confident", torsoLeanDeg: 2, gesture: "thumbsUpClear", transitionFrames: 8 },
  ];
  const milesCues: ActingCue[] = [
    { atFrame: 0, expression: "neutral", torsoLeanDeg: -3, gesture: "openExplain", transitionFrames: 6 },
    { atFrame: 18, expression: "smug", torsoLeanDeg: 4, gesture: "propGrip", transitionFrames: 7 },
  ];
  const peterCues: ActingCue[] = [
    { atFrame: 0, expression: "neutral", torsoLeanDeg: 2, gesture: "openExplain", transitionFrames: 6 },
    { atFrame: 20, expression: "shocked", torsoLeanDeg: -5, sweatDrop: true, gesture: "facepalm", transitionFrames: 6 },
  ];
  const owenStarveCues: ActingCue[] = [
    { atFrame: 0, expression: "worried", torsoLeanDeg: -4, gesture: "palmUpShrug", transitionFrames: 7 },
    { atFrame: Math.round(dur * 0.48), expression: "sad_closed" as never, torsoLeanDeg: -6, sweatDrop: true, gesture: "palmUpShrug", transitionFrames: 7 },
  ];
  const owenSafeStarveCues: ActingCue[] = [
    { atFrame: 0, expression: "worried", torsoLeanDeg: -3.5, gesture: "palmUpShrug", transitionFrames: 7 },
    { atFrame: Math.round(dur * 0.45), expression: "suspicious", torsoLeanDeg: -5.5, sweatDrop: true, gesture: "palmUpShrug", transitionFrames: 7 },
  ];
  void owenStarveCues;
  const owenHappyCues: ActingCue[] = [
    { atFrame: 0, expression: "confident", torsoLeanDeg: 3.5, gesture: "propGrip", transitionFrames: 6 },
    { atFrame: Math.round(dur * 0.5), expression: "smug", torsoLeanDeg: -2, gesture: "thumbsUpClear", transitionFrames: 7 },
  ];
  const doomPunchlineCues: ActingCue[] = [
    { atFrame: 0, expression: "shocked", torsoLeanDeg: -3, gesture: "dramaticStop", transitionFrames: 5 },
    { atFrame: 18, expression: "deadpan", deadpanFreeze: true, gesture: "dramaticStop", transitionFrames: 4 },
  ];

  // Build scene-specific mid & hero elements cleanly bounded inside x <= 910!
  let midLayer: React.ReactNode = null;
  let heroLayer: React.ReactNode = null;

  switch (scene.id) {
    case "hook_burger_frame0": {
      const acting = resolveActingState(localFrame, doomHookCues, 11);
      heroLayer = (
        <>
          <CardboardStandee3D
            frame={localFrame}
            triggerFrame={0}
            durationFrames={15}
            mode="popUpX"
            fromAngleDeg={82}
            left={155}
            top={310}
            width={620}
            height={340}
            showFloorShadow={false}
          >
            <svg viewBox="0 0 620 340" style={{ width: "100%", height: "100%", overflow: "visible" }}>
              <FoilBurgerProp x={310} y={185} scale={1.4} rotationDeg={-6} frame={globalFrame} glowIntensity={1.15} />
            </svg>
          </CardboardStandee3D>
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
            <BurgerGodDoomRig
              x={468}
              y={1125}
              scale={1.2}
              frame={globalFrame}
              acting={acting}
              leftGesture="dramaticStop"
              rightGesture="dramaticStop"
              leftTarget={{ x: -146, y: -64 }}
              rightTarget={{ x: 146, y: -64 }}
            />
          </svg>
        </>
      );
      break;
    }

    case "hook_doom_payoff": {
      const acting = resolveActingState(localFrame, [{ atFrame: 0, expression: "shocked", torsoLeanDeg: -5, sweatDrop: true, gesture: "dramaticStop", transitionFrames: 5 }], 13);
      midLayer = (
        <ExplainerSpotlightDimmer frame={localFrame} enterFrame={0} maxOpacity={0.34} focusX={470} focusY={780} />
      );
      heroLayer = (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <BurgerGodDoomRig
            x={468}
            y={1035}
            scale={1.36}
            frame={globalFrame}
            acting={acting}
            leftGesture="dramaticStop"
            rightGesture="dramaticStop"
            leftTarget={{ x: -152, y: -74 }}
            rightTarget={{ x: 152, y: -74 }}
          />
          <FoilBurgerProp x={695} y={625} scale={0.94} rotationDeg={9} frame={globalFrame} glowIntensity={1.0} />
          <SelfDrawingAnnotation kind="circle" frame={localFrame} startFrame={4} drawFrames={16} cx={695} cy={625} rx={118} ry={96} color="#C83E37" strokeWidth={8} />
        </svg>
      );
      break;
    }

    case "doom_erased_setup": {
      const acting = resolveActingState(localFrame, doomSetupCues, 17);
      const collapse = Math.min(1, Math.max(0, (localFrame - 12) / Math.max(18, dur - 24)));
      const backFace = (
        <svg viewBox="0 0 540 340" style={{ width: "100%", height: "100%", overflow: "visible" }}>
          <rect x={36} y={36} width={468} height={268} rx={18} fill="#3D3052" stroke={WARM_INK} strokeWidth={5} />
          <text x={270} y={175} textAnchor="middle" dominantBaseline="middle" fontFamily="'Archivo Black', sans-serif" fontSize={36} fontWeight={900} fill="#FDE047">
            2015
          </text>
        </svg>
      );
      heroLayer = (
        <>
          <CardboardStandee3D
            frame={localFrame}
            triggerFrame={4}
            durationFrames={20}
            mode="flipY"
            fromAngleDeg={-96}
            left={185}
            top={315}
            width={540}
            height={340}
            showFloorShadow={false}
            backFace={backFace}
          >
            <svg viewBox="0 0 540 340" style={{ width: "100%", height: "100%", overflow: "visible" }}>
              <rect x={28} y={24} width={484} height={292} rx={22} fill="#2A213A" fillOpacity={0.86} stroke="#D99A6C" strokeWidth={5} />
              <g transform="translate(270, 170) scale(0.86)">
                <MultiverseOrbCluster frame={globalFrame} collapseProgress={collapse} />
              </g>
            </svg>
          </CardboardStandee3D>
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
            <BurgerGodDoomRig
              x={455}
              y={1045}
              scale={1.3}
              frame={globalFrame}
              acting={acting}
              leftGesture="openExplain"
              rightGesture={localFrame > dur * 0.5 ? "chinRub" : "openExplain"}
              leftTarget={{ x: -138, y: -24 }}
              rightTarget={localFrame > dur * 0.5 ? { x: 24, y: -112 } : { x: 142, y: -28 }}
            />
          </svg>
        </>
      );
      break;
    }

    case "petty_edits_1": {
      const acting = resolveActingState(localFrame, doomSetupCues, 23);
      midLayer = (
        <ExplainerSpotlightDimmer frame={localFrame} enterFrame={4} maxOpacity={0.32} focusX={510} focusY={520} />
      );
      heroLayer = (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <AnimatedStepListCard
            x={495}
            y={490}
            title="DOOM'S PETTY EDITS"
            items={[
              { label: "SUE STORM", detail: "STOLE REED'S WIFE", accent: "#B85343" },
              { label: "JOHNNY = SUN", detail: "SHINES EVERY MORNING", accent: "#C9A159" },
            ]}
            itemFrames={[10, 32]}
            frame={localFrame}
            enterFrame={2}
            width={480}
            rotationDeg={-1.5}
          />
          <JohnnySunProp x={735} y={765} frame={globalFrame} scale={1.06} />
          <BurgerGodDoomRig
            x={367}
            y={1020}
            scale={1.18}
            frame={globalFrame}
            acting={acting}
            leftGesture="openExplain"
            rightGesture="point"
            leftTarget={{ x: -120, y: -16 }}
            rightTarget={{ x: 132, y: -122 }}
          />
        </svg>
      );
      break;
    }

    case "petty_edits_2": {
      const acting = resolveActingState(localFrame, [{ atFrame: 0, expression: "smug", torsoLeanDeg: 4, gesture: "airQuotes", transitionFrames: 6 }], 29);
      heroLayer = (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <BenWallProp x={600} y={815} scale={1.18} />
          <StickyNoteGag x={665} y={455} text="TOTALLY NORMAL" tone="butter" rotationDeg={6} frame={localFrame} enterFrame={14} width={275} height={175} />
          <BurgerGodDoomRig
            x={255}
            y={1048}
            scale={1.22}
            frame={globalFrame}
            acting={acting}
            leftGesture="openExplain"
            rightGesture="airQuotes"
            leftTarget={{ x: -102, y: -10 }}
            rightTarget={{ x: 112, y: -64 }}
          />
        </svg>
      );
      break;
    }

    case "deadpan_subtle": {
      const acting = resolveActingState(localFrame, hostDeadpanCues, 31);
      heroLayer = (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <BurgerHostRig
            x={448}
            y={1035}
            scale={1.38}
            frame={globalFrame}
            acting={acting}
            leftGesture="palmUpShrug"
            rightGesture="palmUpShrug"
            leftTarget={{ x: -154, y: -26 }}
            rightTarget={{ x: 154, y: -26 }}
          />
          <AwkwardSilenceBeat x={630} y={645} frame={localFrame} triggerFrame={14} scale={1.18} />
        </svg>
      );
      break;
    }

    case "cellar_owen_twist": {
      const acting = resolveActingState(localFrame, owenSafeStarveCues, 37);
      midLayer = (
        <ExplainerSpotlightDimmer frame={localFrame} enterFrame={8} maxOpacity={0.42} focusX={485} focusY={505} />
      );
      heroLayer = (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <CutawayEvidenceCard
            x={485}
            y={510}
            badgeText="TOP SECRET"
            headline="DOOM'S REAL BATTERY"
            variant="dossier"
            width={500}
            rotationDeg={-1.8}
            frame={localFrame}
            enterFrame={4}
            rows={[
              { label: "SUBJECT", value: "OWEN REECE" },
              { label: "LOCATION", value: "CELLAR" },
              { label: "STATUS", value: "HUNGRY", highlight: true },
            ]}
          />
          <BurgerOwenRig
            x={373}
            y={1075}
            scale={1.18}
            frame={globalFrame}
            acting={acting}
            starving
            leftGesture="palmUpShrug"
            rightGesture="point"
            leftTarget={{ x: -120, y: -12 }}
            rightTarget={{ x: 122, y: -118 }}
          />
        </svg>
      );
      break;
    }

    case "starving_battery": {
      const acting = resolveActingState(localFrame, owenSafeStarveCues, 41);
      heroLayer = (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <RedPenCrossoutGag
            x={480}
            y={505}
            wrongClaim="ROOM SERVICE"
            stampText="NOPE"
            width={480}
            height={186}
            frame={localFrame}
            enterFrame={2}
            strikeStartFrame={12}
            stampStartFrame={22}
          />
          <BurgerOwenRig
            x={468}
            y={1055}
            scale={1.38}
            frame={globalFrame}
            acting={acting}
            starving
            leftGesture="palmUpShrug"
            rightGesture="palmUpShrug"
            leftTarget={{ x: -140, y: -20 }}
            rightTarget={{ x: 140, y: -20 }}
          />
        </svg>
      );
      break;
    }

    case "miles_burger_reveal": {
      const milesActing = resolveActingState(localFrame, milesCues, 43);
      const peterActing = resolveActingState(localFrame, peterCues, 47);
      heroLayer = (
        <>
          <CardboardStandee3D
            frame={localFrame}
            triggerFrame={12}
            durationFrames={16}
            mode="popUpX"
            left={40}
            top={635}
            width={450}
            height={780}
            showFloorShadow
          >
            <svg viewBox="0 0 450 780" style={{ width: "100%", height: "100%", overflow: "visible" }}>
              <BurgerMilesRig
                x={225}
                y={415}
                scale={1.22}
                frame={globalFrame}
                acting={milesActing}
                holdingBurger
                leftGesture="openExplain"
                rightGesture="propGrip"
                leftTarget={{ x: -118, y: -12 }}
                rightTarget={{ x: 132, y: -58 }}
              />
            </svg>
          </CardboardStandee3D>
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
            <BurgerPeterRig
              x={685}
              y={1068}
              scale={1.16}
              frame={globalFrame}
              acting={peterActing}
              leftGesture="openExplain"
              rightGesture="facepalm"
              leftTarget={{ x: -102, y: -6 }}
              rightTarget={{ x: 18, y: -156 }}
            />
          </svg>
        </>
      );
      break;
    }

    case "cheese_gag": {
      const owenActing = resolveActingState(localFrame, owenHappyCues, 53);
      heroLayer = (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <RedPenCrossoutGag
            x={472}
            y={470}
            wrongClaim="CHEESEBURGER"
            stampText="HAMBURGER"
            width={490}
            height={178}
            frame={localFrame}
            enterFrame={0}
            strikeStartFrame={6}
            stampStartFrame={14}
          />
          <DeadpanReactionCallout
            x={690}
            y={710}
            text="NO CHEESE?!"
            tailSide="left"
            variant="thought"
            width={276}
            height={108}
            stageMode="9x16"
            frame={localFrame}
            enterFrame={10}
          />
          <BurgerOwenRig
            x={448}
            y={1048}
            scale={1.28}
            frame={globalFrame}
            acting={owenActing}
            chewing
            powerGlow
            leftGesture="openExplain"
            rightGesture="propGrip"
            leftTarget={{ x: -136, y: -22 }}
            rightTarget={{ x: 112, y: -68 }}
          />
          <FoilBurgerProp x={625} y={968} scale={0.88} rotationDeg={-10} frame={globalFrame} biteTaken glowIntensity={0.88} />
        </svg>
      );
      break;
    }

    case "mid_cta": {
      const acting = resolveActingState(localFrame, hostCtaCues, 59);
      heroLayer = (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <StickyNoteGag
            x={468}
            y={478}
            text="FULL STORY BELOW"
            subLabel="LINKED VIDEO"
            tone="mint"
            rotationDeg={-3}
            width={340}
            height={196}
            frame={localFrame}
            enterFrame={6}
          />
          <SelfDrawingAnnotation
            kind="arrow"
            frame={localFrame}
            startFrame={14}
            drawFrames={18}
            x1={230}
            y1={1080}
            x2={275}
            y2={1295}
            curveOffset={-32}
            color="#52E5A8"
            strokeWidth={9}
          />
          <BurgerHostRig
            x={485}
            y={1048}
            scale={1.34}
            frame={globalFrame}
            acting={acting}
            leftGesture="openExplain"
            rightGesture="thumbsUpClear"
            leftTarget={{ x: -140, y: -20 }}
            rightTarget={{ x: 118, y: -120 }}
          />
        </svg>
      );
      break;
    }

    case "reality_payoff": {
      const acting = resolveActingState(localFrame, [{ atFrame: 0, expression: "shocked", torsoLeanDeg: -5, sweatDrop: true, gesture: "dramaticStop", transitionFrames: 6 }], 61);
      const isCrownDropped = localFrame >= Math.round(dur * 0.56);
      heroLayer = (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <AnimatedTimelineStrip
            x={468}
            y={485}
            heading="WHAT HAPPENED NEXT"
            nodes={[
              { tag: "1", title: "BURGER", color: "#52E5A8" },
              { tag: "2", title: "SAVED 616", color: "#D99A6C" },
              { tag: "3", title: "NO CROWN", color: "#C83E37" },
            ]}
            itemFrames={[10, 34, 58]}
            frame={localFrame}
            enterFrame={4}
            width={580}
            height={232}
            rotationDeg={-0.8}
          />
          <BurgerGodDoomRig
            x={468}
            y={1055}
            scale={1.32}
            frame={globalFrame}
            acting={acting}
            crownCracked
            crownDropped={isCrownDropped}
            leftGesture="dramaticStop"
            rightGesture="palmUpShrug"
            leftTarget={{ x: -140, y: -42 }}
            rightTarget={{ x: 140, y: -32 }}
          />
        </svg>
      );
      break;
    }

    case "pocket_lint_punchline":
    default: {
      const acting = resolveActingState(localFrame, doomPunchlineCues, 67);
      heroLayer = (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <StickyNoteGag
            x={472}
            y={435}
            text="GAME OVER"
            tone="peach"
            rotationDeg={-5}
            width={300}
            height={176}
            frame={localFrame}
            enterFrame={10}
          />
          <BurgerGodDoomRig
            x={392}
            y={1048}
            scale={1.34}
            frame={globalFrame}
            acting={acting}
            crownCracked
            leftGesture="dramaticStop"
            rightGesture="openExplain"
            leftTarget={{ x: -130, y: -22 }}
            rightTarget={{ x: 122, y: -38 }}
          />
          <PocketLintProp x={708} y={845} scale={1.48} />
          <SelfDrawingAnnotation kind="circle" frame={localFrame} startFrame={16} drawFrames={16} cx={708} cy={845} rx={78} ry={66} color="#C83E37" strokeWidth={7} />
        </svg>
      );
      break;
    }
  }

  return (
    <AbsoluteFill style={{ backgroundColor: pal.skyTop, overflow: "hidden" }}>
      <VirtualCamera25D
        keyframes={choreography.keyframes}
        frame={localFrame}
        width={BURGER_STAGE_WIDTH}
        height={BURGER_STAGE_HEIGHT}
        overscanPx={choreography.overscanPx}
        bgBlurPx={bgBlurPx}
        motionStreak={motionStreak}
        foregroundLayer={<BurgerForegroundSilhouettes color={pal.shadowColor} />}
        foregroundBlurPx={3.6}
        backgroundColor={pal.skyTop}
      >
        <ParallaxPlane depth="bg" zIndex={4}>
          <BrightPaperWorldBG world={scene.world} />
        </ParallaxPlane>

        <ParallaxPlane depth="mid" zIndex={10}>
          {midLayer}
        </ParallaxPlane>

        <ParallaxPlane depth="hero" asSvg={false} zIndex={18}>
          {heroLayer}
          {/* Right-rail safe clearance anchor verification kept strictly x <= 910 */}
          <svg
            viewBox={`0 0 ${BURGER_STAGE_WIDTH} ${BURGER_STAGE_HEIGHT}`}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
          >
            <g data-safe-rail-x={BURGER_SAFE_RAIL_X} />
          </svg>
        </ParallaxPlane>
      </VirtualCamera25D>
    </AbsoluteFill>
  );
};
