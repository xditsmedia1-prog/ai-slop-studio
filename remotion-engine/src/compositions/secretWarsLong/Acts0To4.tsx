import React, { useId } from "react";
import { AbsoluteFill } from "remotion";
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
  PuppetStage16x9,
  WORLD_PALETTES_16X9,
} from "../../explainer25d/puppets/PuppetStage16x9";
import {
  AwkwardSilenceBeat,
  CutawayEvidenceCard,
  DeadpanReactionCallout,
  MiniWhiteboardGag,
  RedPenCrossoutGag,
  StickyNoteGag,
} from "../../explainer25d/puppets/RoverGagPrimitives";
import {
  BeyonderStandeeRig,
  BurgerGodDoomRig,
  BurgerHostRig,
  BurgerMilesRig,
  BurgerOwenRig,
  FamilySilhouetteCluster,
  IlluminatiTableTrio,
  MakerRig,
  ReedRichardsRig,
  SheriffStrangeRig,
} from "../../explainer25d/puppets/SecretWarsLongCastRigs";
import {
  CollidingEarthsIncursionProp,
  EightHourClockProp,
  LifeRaftPodProp,
  MarvelUniverseOrbClusterProp,
  MoleculeBombProp,
} from "../../explainer25d/puppets/SecretWarsPuppetRigs";
import { ParallaxPlane, VirtualCamera25D } from "../../explainer25d/puppets/VirtualCamera25D";
import {
  type CameraChoreographySegment,
  buildChoreographedCameraTrack,
  evaluateCameraBgBlur,
  evaluateCameraStreak,
} from "../../explainer25d/puppets/cameraCraft";
import { computeComedicBeatPush, resolveActingState } from "../../explainer25d/puppets/puppetActing";
import { ShadowEdgePath, ShadowEdgeRect, WARM_INK } from "../../explainer25d/puppets/puppetCraft";
import { LONG_HEIGHT, LONG_HORIZON_Y, LONG_WIDTH, type LongBlockSpec } from "./types";

/* ============================================================================
 * Acts0To4.tsx — Blocks 0.1..4.4 (20 blocks, 1920x1080 @ 30fps)
 * Final Cinematic Pass 2:
 * - True 4-plane parallax: bg (0.55x) + mid (0.85x) + hero (1.0x) + fg (1.32x, blur 3.0px)
 * - Chessboard matte craft canon: ZERO jazz-hands, ZERO bug-eyes, rich setpieces
 * - Block 4.3 (Sue & kids torn away) shattering Life Raft hull viewport (ZERO gags!)
 * - Reuses existing SecretWarsPuppetRigs props wrapped in matte PaperCutoutGroup
 * ============================================================================ */

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

function makeBlockCam(blockId: string, dur: number): CameraChoreographySegment[] {
  const d = Math.max(48, dur);
  switch (blockId) {
    case "0.1":
      return [
        { preset: "wideEstablish", startFrame: 0, durationFrames: Math.round(d * 0.42), targetX: -28, targetY: -8, targetZoom: 1.05 },
        { preset: "whipPanToProp", startFrame: Math.round(d * 0.42), durationFrames: Math.round(d * 0.58), targetX: 92, targetY: -28, targetZoom: 1.15 },
      ];
    case "0.2":
      return [
        { preset: "slowDreadCreep", startFrame: 0, durationFrames: d, fromZoom: 1.0, targetX: -6, targetY: -22, targetZoom: 1.08 },
      ];
    case "1.4":
    case "3.4":
    case "4.4":
      return [{ preset: "slowDreadCreep", startFrame: 0, durationFrames: d, fromZoom: 1.0, targetX: 0, targetY: -16, targetZoom: 1.12 }];
    case "0.4":
    case "2.4":
      return [{ preset: "slowDreadCreep", startFrame: 0, durationFrames: d, fromZoom: 1.0, targetX: 0, targetY: -14, targetZoom: 1.1 }];
    case "4.3":
      return [{ preset: "slowDreadCreep", startFrame: 0, durationFrames: d, fromZoom: 1.0, targetX: 28, targetY: -14, targetZoom: 1.09 }];
    case "2.2":
    case "3.3":
      return [{ preset: "dutchShockSnap", startFrame: 0, durationFrames: d, targetX: 15, targetY: -20, targetZoom: 1.16, tiltSign: -1 }];
    default:
      return [
        { preset: "wideEstablish", startFrame: 0, durationFrames: Math.round(d * 0.36), targetX: -24, targetY: 0, targetZoom: 1.05 },
        { preset: "whipPanToProp", startFrame: Math.round(d * 0.36), durationFrames: Math.round(d * 0.64), targetX: 72, targetY: -24, targetZoom: 1.14 },
      ];
  }
}

/** Act-specific mid-ground diorama architecture (0.85x parallax). */
const Acts0To4MidLayer: React.FC<{ act: number; blockId: string; frame: number; uid: string }> = ({
  act,
  blockId,
  frame,
  uid,
}) => {
  const breachId = `lr-br-${uid}`;
  if (act <= 1) {
    // Warm parchment archival shelves + flanking muted Beyonder monoliths
    return (
      <g opacity={0.86}>
        {[-40, 1730].map((sx, idx) => (
          <g key={`arch-sh-${idx}`} transform={`translate(${sx}, 178)`}>
            <ShadowEdgeRect x={0} y={0} width={220} height={LONG_HORIZON_Y - 178} rx={6} fill="#504335" baseWidth={3.4} />
            {[105, 225, 345, 465].map((sy, r) => (
              <g key={`sr-${r}`}>
                <rect x={14} y={sy} width={192} height={14} rx={2} fill="#3B3126" stroke={WARM_INK} strokeWidth={2} />
                {[22, 54, 88, 128, 162].map((bx, b) => (
                  <rect
                    key={`bk-${b}`}
                    x={bx}
                    y={sy - (44 + ((r * 7 + b * 13) % 28))}
                    width={24 + ((b + r) % 2) * 8}
                    height={44 + ((r * 7 + b * 13) % 28)}
                    rx={3}
                    fill={["#7A5B48", "#5B6E5C", "#6E5A6C", "#8C764D", "#4F6270"][(b + r) % 5]}
                    stroke={WARM_INK}
                    strokeWidth={2}
                  />
                ))}
              </g>
            ))}
          </g>
        ))}
        {/* Subtle distant floating archival monoliths */}
        {[340, 1580].map((mx, i) => (
          <g key={`fm-${i}`} transform={`translate(${mx}, ${(330 + Math.sin(frame * 0.025 + i * 2) * 10).toFixed(1)})`} opacity={0.42}>
            <polygon points="0,-78 26,-44 26,64 0,88 -26,64 -26,-44" fill="#9E8F76" stroke={WARM_INK} strokeWidth={2.4} />
          </g>
        ))}
      </g>
    );
  }

  // Acts 2–4: Fractured twilight multiverse rifts + holographic rings + shattering hull viewport for 4.3
  return (
    <g>
      <defs>
        <radialGradient id={breachId} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#F8F4EA" stopOpacity={0.95} />
          <stop offset="48%" stopColor="#CBDCE8" stopOpacity={0.62} />
          <stop offset="100%" stopColor="#5D7491" stopOpacity={0.08} />
        </radialGradient>
      </defs>
      {/* Distant multiverse sky rift arcs */}
      <path
        d="M -60 220 Q 420 155 860 265 T 1980 190"
        fill="none"
        stroke="#C9A159"
        strokeWidth={2.4}
        strokeDasharray="20 18"
        opacity={0.28}
      />
      {blockId === "4.3" ? (
        /* Block 4.3: Massive shattered Life Raft hull viewport breach pouring stark light behind Sue & kids */
        <g>
          <polygon points="1030,150 1850,80 1850,920 1030,860" fill={`url(#${breachId})`} opacity={0.45} />
          <g transform="translate(1320, 480)">
            {/* Steel bulkhead breach wall & riveted viewport ring */}
            <ShadowEdgeRect x={-268} y={-288} width={536} height={576} rx={58} fill="#364152" baseWidth={5} />
            <rect x={-232} y={-252} width={464} height={504} rx={42} fill={`url(#${breachId})`} stroke={WARM_INK} strokeWidth={4.5} />
            {/* Radial jagged shatter cracks (fill="none" so zero solid black triangles!) */}
            <g fill="none" stroke="#FAF6EC" strokeWidth={3.8} strokeLinecap="round" strokeLinejoin="round" opacity={0.9}>
              <path d="M -226 -140 L -145 -85 L -165 -30 M -145 -85 L -95 -125" />
              <path d="M 226 -195 L 155 -112 L 195 -48 M 155 -112 L 118 -155" />
              <path d="M -226 165 L -150 118 L -115 170" />
              <path d="M 226 140 L 145 90 L 165 162" />
            </g>
            {/* Bulkhead steel rivets */}
            {[-210, -140, -70, 0, 70, 140, 210].map((rx, i) => (
              <React.Fragment key={`hr-${i}`}>
                <circle cx={rx} cy={-270} r={5} fill="#7B8798" stroke={WARM_INK} strokeWidth={1.8} />
                <circle cx={rx} cy={270} r={5} fill="#7B8798" stroke={WARM_INK} strokeWidth={1.8} />
              </React.Fragment>
            ))}
            {/* Floating glass debris shards drifting outward */}
            {[
              [-245, -185, 22, -24],
              [255, -135, 28, 36],
              [-280, 75, 20, 18],
              [268, 120, 24, -42],
              [-190, -295, 18, 54],
              [210, 280, 22, -18],
            ].map(([sx, sy, sz, rot], idx) => (
              <polygon
                key={`shd-${idx}`}
                points={`0,${-sz} ${sz * 0.7},${sz * 0.2} ${-sz * 0.5},${sz * 0.8}`}
                fill="#E8F1F6"
                stroke={WARM_INK}
                strokeWidth={2.2}
                opacity={0.86}
                transform={`translate(${sx}, ${(sy + Math.sin(frame * 0.05 + idx) * 10).toFixed(1)}) rotate(${rot + frame * 0.15})`}
              />
            ))}
          </g>
        </g>
      ) : (
        <g opacity={0.44}>
          <circle cx={960} cy={430} r={340} fill="none" stroke="#8FA8C2" strokeWidth={2.2} strokeDasharray="16 14" />
          <circle cx={960} cy={430} r={425} fill="none" stroke="#C9A159" strokeWidth={1.8} strokeDasharray="10 22" />
        </g>
      )}
    </g>
  );
};

/** Blurred foreground framing silhouettes (1.32x parallax, blurPx: 3.0). */
const Acts0To4Foreground: React.FC<{ act: number }> = ({ act }) => {
  if (act <= 1) {
    // Desk edge & stacked archive binder corners
    return (
      <g opacity={0.82}>
        <path d="M -180 990 L 380 1015 L 430 1180 L -180 1180 Z" fill="#2A2018" />
        <rect x={-130} y={895} width={220} height={115} rx={8} fill="#3C2F23" transform="rotate(-8 -20 950)" />
        <path d="M 1560 1020 L 2100 985 L 2100 1180 L 1520 1180 Z" fill="#2A2018" />
      </g>
    );
  }
  // Crumbling parapet / steel hull corner silhouettes
  return (
    <g opacity={0.78}>
      <path d="M -180 -120 L 130 -120 L 65 240 L 10 560 L -180 680 Z" fill="#1C1B24" />
      <path d="M 2100 -120 L 1800 -120 L 1860 280 L 1940 620 L 2100 720 Z" fill="#1C1B24" />
      <path d="M -180 1005 L 340 1030 L 380 1180 L -180 1180 Z" fill="#181620" />
      <path d="M 1580 1030 L 2100 1000 L 2100 1180 L 1540 1180 Z" fill="#181620" />
    </g>
  );
};

export const Acts0To4Renderer: React.FC<{
  block: LongBlockSpec;
  localFrame: number;
  globalFrame: number;
}> = ({ block, localFrame, globalFrame }) => {
  const uid = sanitizeId(useId());
  const dur = Math.max(48, block.endFrame - block.startFrame);
  const pal = WORLD_PALETTES_16X9[block.world];
  const camTrack = buildChoreographedCameraTrack(makeBlockCam(block.id, dur), {
    overscanPx: 260,
    stageWidth: LONG_WIDTH,
  });
  const bgBlurPx = block.id === "0.2" ? 2.6 : evaluateCameraBgBlur(localFrame, camTrack.bgBlurSchedule);
  const motionStreak = evaluateCameraStreak(localFrame, camTrack.motionStreakSchedule);
  const deadpanPush =
    block.id === "0.2"
      ? computeComedicBeatPush(localFrame, 12, Math.max(30, dur - 20), "awkwardCreep")
      : null;

  // Acting cadence shifts every 2.0–3.0s (60–90f) with varied natural gestures (ZERO jazz-hands!)
  const hostActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "confident", torsoLeanDeg: -2, gesture: "point", transitionFrames: 8 },
    { atFrame: 72, expression: "smug", torsoLeanDeg: 2.5, gesture: "chinRub", transitionFrames: 8 },
    { atFrame: 150, expression: "confident", torsoLeanDeg: -1.5, gesture: "thumbsUpClear", transitionFrames: 8 },
  ], 101);
  const doomActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "smug", torsoLeanDeg: 2.0, gesture: "chinRub", transitionFrames: 8 },
    { atFrame: 75, expression: "stern", torsoLeanDeg: -2.0, gesture: "point", transitionFrames: 8 },
    { atFrame: 155, expression: "confident", torsoLeanDeg: 2.5, gesture: "chinRub", transitionFrames: 8 },
  ], 103);
  const reedActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "confident", torsoLeanDeg: -2, gesture: "chinRub", transitionFrames: 8 },
    { atFrame: 68, expression: block.id === "4.3" ? "worried" : "stern", torsoLeanDeg: block.id === "4.3" ? 4.5 : -1.5, sweatDrop: false, gesture: "point", transitionFrames: 7 },
    { atFrame: 145, expression: block.id === "4.3" ? "shocked" : "worried", torsoLeanDeg: block.id === "4.3" ? 5 : 2, gesture: "chinRub", transitionFrames: 8 },
  ], 107);
  const owenActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "neutral", torsoLeanDeg: -2, gesture: "chinRub", transitionFrames: 8 },
    { atFrame: 72, expression: "worried", torsoLeanDeg: -3.5, sweatDrop: true, gesture: "facepalm", transitionFrames: 8 },
  ], 109);
  const makerActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "smug", torsoLeanDeg: 2.5, gesture: "point", transitionFrames: 8 },
    { atFrame: 78, expression: "stern", torsoLeanDeg: -2, gesture: "chinRub", transitionFrames: 8 },
  ], 113);
  const milesActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "confident", torsoLeanDeg: 2, gesture: "point", transitionFrames: 8 },
    { atFrame: 76, expression: "smug", torsoLeanDeg: -1.5, gesture: "chinRub", transitionFrames: 8 },
  ], 127);

  const subStep = Math.floor(localFrame / 90);
  const countdownSec = Math.max(0, 8 * 3600 - Math.floor(localFrame * 3.2));
  const hh = String(Math.floor(countdownSec / 3600)).padStart(2, "0");
  const mm = String(Math.floor((countdownSec % 3600) / 60)).padStart(2, "0");
  const ss = String(countdownSec % 60).padStart(2, "0");

  // Optional HTML-space CardboardStandee3D overlay for 0.1 retro blister card entrance
  let standeeOverlay: React.ReactNode = null;
  let content: React.ReactNode = null;

  switch (block.id) {
    case "0.1":
      standeeOverlay = (
        <CardboardStandee3D
          frame={localFrame}
          triggerFrame={4}
          durationFrames={20}
          mode="popUpX"
          left={960}
          top={135}
          width={460}
          height={495}
          showFloorShadow
          style={{ zIndex: 28 }}
        >
          <svg viewBox="0 0 460 495" style={{ width: "100%", height: "100%", overflow: "visible" }}>
            <g transform={`translate(230, 248) rotate(${Math.sin(globalFrame * 0.035) * 1.4})`}>
              {/* Vintage die-cut cardboard toy blister card */}
              <PaperCutoutGroup enableRim enableShadow rimWidth={2} rimColor="#F3EDE0" shadowDx={5} shadowDy={9} shadowBlur={5.5}>
                <ShadowEdgePath
                  d="M -178 -196 Q -178 -226 -148 -226 L 148 -226 Q 178 -226 178 -196 L 178 194 Q 178 220 152 220 L -152 220 Q -178 220 -178 194 Z"
                  fill="#D69A42"
                  baseWidth={5}
                />
                {/* Retro angled cardback stripes */}
                <path d="M -170 -96 L 170 -168 L 170 -128 L -170 -56 Z" fill="#A6463D" opacity={0.85} />
                <path d="M -170 -46 L 170 -118 L 170 -92 L -170 -20 Z" fill="#3E6178" opacity={0.82} />
                {/* Die-cut J-peg retail hang hole */}
                <path d="M -44 -198 L 44 -198 A 14 14 0 0 1 44 -170 L 14 -170 A 14 14 0 0 0 -14 -170 L -44 -170 A 14 14 0 0 1 -44 -198 Z" fill="#463E34" stroke={WARM_INK} strokeWidth={3.6} />
                <text x={0} y={-132} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={30} fontWeight={900} fill="#FAF4E6" stroke={WARM_INK} strokeWidth={6} paintOrder="stroke fill">
                  1984 TOY TIE-IN
                </text>
                {/* Clear molded plastic blister chamber */}
                <rect x={-136} y={-92} width={272} height={272} rx={22} fill="#CBD5DB" fillOpacity={0.86} stroke={WARM_INK} strokeWidth={4.2} />
                <rect x={-118} y={-74} width={236} height={236} rx={16} fill="#9FB0BA" fillOpacity={0.45} stroke="#FAF6EE" strokeWidth={2.2} />
                {/* Articulated retro action figure */}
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
                {/* Plastic blister glare highlights */}
                <path d="M -112 -64 L -68 -64 L -112 24 Z" fill="#FAF6EC" opacity={0.48} />
                <path d="M 92 -56 Q 116 -24 106 84" fill="none" stroke="#FAF6EC" strokeWidth={7} strokeLinecap="round" opacity={0.4} />
                <text x={0} y={204} textAnchor="middle" fontFamily="'Archivo', sans-serif" fontSize={18} fontWeight={800} fill={WARM_INK} letterSpacing="0.08em">
                  AGES 4+ · MATTEL
                </text>
              </PaperCutoutGroup>
            </g>
          </svg>
        </CardboardStandee3D>
      );
      content = (
        <g>
          <BurgerHostRig x={545} y={712} scale={1.14} frame={globalFrame} acting={hostActing} rightGesture="point" rightTarget={{ x: 122, y: -12 }} />
          <RedPenCrossoutGag x={1210} y={735} wrongClaim="TOURNAMENT" stampText="NOPE" width={460} height={164} frame={localFrame} enterFrame={18} strikeStartFrame={42} stampStartFrame={54} />
        </g>
      );
      break;

    case "0.2":
      content = (
        <g transform={deadpanPush ? `translate(960, 560) scale(${(1.52 * deadpanPush.scale).toFixed(4)}) translate(-960, -560)` : undefined}>
          <BurgerHostRig x={960} y={730} scale={1.18} frame={globalFrame} acting={resolveActingState(localFrame, [{ atFrame: 0, expression: "deadpan", deadpanFreeze: true, gesture: "openExplain", transitionFrames: 4 }], 12)} />
          <AwkwardSilenceBeat x={1155} y={445} frame={localFrame} triggerFrame={10} scale={1.18} />
        </g>
      );
      break;

    case "0.3":
      content = (
        <g>
          <ExplainerSpotlightDimmer frame={localFrame} enterFrame={0} maxOpacity={0.28} focusX={960} focusY={420} stageWidth={1920} stageHeight={1080} />
          <PaperCutoutGroup enableRim enableShadow rimWidth={2} rimColor="#F3EDE0" shadowDx={4} shadowDy={8} shadowBlur={5}>
            <g transform="translate(960, 420) scale(1.65)">
              <MarvelUniverseOrbClusterProp x={0} y={0} frame={globalFrame} revealProgress={Math.min(1.08, 0.72 + localFrame / Math.max(80, dur))} />
            </g>
          </PaperCutoutGroup>
          <SelfDrawingAnnotation kind="arrow" frame={localFrame} startFrame={24} drawFrames={22} x1={500} y1={240} x2={810} y2={355} curveOffset={-40} color="#B85343" strokeWidth={9} />
          <StickyNoteGag x={1460} y={415} text="MULTIVERSE AT ZERO" tone="peach" rotationDeg={4} frame={localFrame} enterFrame={28} width={305} height={172} />
        </g>
      );
      break;

    case "0.4":
      content = (
        <g>
          <BurgerGodDoomRig x={660} y={705} scale={1.22} frame={globalFrame} acting={doomActing} rightGesture="chinRub" />
          <AnimatedTimelineStrip
            x={1325}
            y={465}
            heading="THE WHOLE STORY"
            nodes={[
              { tag: "ACT 1", title: "25-YR BOMB", color: "#6E5A88" },
              { tag: "ACT 5", title: "GOD DOOM", color: "#4E7A5F" },
              { tag: "ACT 7", title: "BURGER", color: "#C99A4E" },
            ]}
            itemFrames={[10, 48, 86]}
            frame={localFrame}
            enterFrame={4}
            width={620}
            height={236}
          />
        </g>
      );
      break;

    case "1.1":
      content = (
        <g>
          {/* Shifted cleanly left/lower so SCIENCE PROJECT sticky note has generous clearance from rightmost Beyonder! */}
          <BeyonderStandeeRig x={430} y={565} scale={0.92} frame={globalFrame} seed={0} />
          <BeyonderStandeeRig x={845} y={520} scale={1.02} frame={globalFrame} seed={1.6} />
          <BeyonderStandeeRig x={1255} y={565} scale={0.92} frame={globalFrame} seed={3.1} />
          <StickyNoteGag x={1665} y={248} text="SCIENCE PROJECT" tone="lavender" rotationDeg={3} frame={localFrame} enterFrame={20} width={275} height={152} />
        </g>
      );
      break;

    case "1.2":
      content = (
        <g>
          <BurgerOwenRig x={610} y={720} scale={1.18} frame={globalFrame} acting={owenActing} />
          <CutawayEvidenceCard
            x={1295}
            y={465}
            badgeText="NEW AVENGERS #33"
            headline="MULTIVERSAL BOMB"
            variant="dossier"
            width={520}
            frame={localFrame}
            enterFrame={10}
            rows={[
              { label: "SUBJECT", value: "OWEN REECE" },
              { label: "COPY COUNT", value: "EVERY EARTH" },
              { label: "TRIGGER", value: "LINKED", highlight: true },
            ]}
          />
        </g>
      );
      break;

    case "1.3": {
      const tipProg = Math.min(1, Math.max(0, (localFrame - 40) / 140));
      content = (
        <g>
          <PaperCutoutGroup enableRim enableShadow rimWidth={1.8} shadowDx={4} shadowDy={7} shadowBlur={5}>
            <MoleculeBombProp x={320} y={325} scale={0.9} frame={globalFrame} shatter={tipProg * 0.45} />
            <EightHourClockProp x={1610} y={325} radius={86} frame={globalFrame} />
          </PaperCutoutGroup>
          {Array.from({ length: 8 }).map((_, i) => {
            const thresh = i / 8;
            const rot = tipProg > thresh ? Math.min(68, ((tipProg - thresh) / 0.14) * 68) : 0;
            return (
              <g key={`dom-${i}`} transform={`translate(${405 + i * 160}, 765) rotate(${rot.toFixed(1)})`}>
                <ShadowEdgeRect x={-30} y={-225} width={60} height={225} rx={10} fill={i === 7 ? "#B85343" : "#EFE8D6"} baseWidth={4} />
                <text x={0} y={-112} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={22} fontWeight={900} fill={i === 7 ? "#FFFDF8" : WARM_INK}>
                  C4
                </text>
              </g>
            );
          })}
          <AnimatedTimelineStrip x={960} y={290} heading="25-YEAR COUNTDOWN" nodes={[{ tag: "YR 0", title: "WIRED", color: "#3B6275" }, { tag: "YR 25", title: "BOOM", color: "#B85343" }]} itemFrames={[12, 72]} frame={localFrame} enterFrame={4} width={560} height={206} />
          <SelfDrawingAnnotation kind="underline" frame={localFrame} startFrame={56} drawFrames={20} x1={740} y1={246} x2={1180} y2={246} color="#B85343" strokeWidth={7} />
        </g>
      );
      break;
    }

    case "1.4":
      content = (
        <g>
          <BurgerHostRig x={665} y={715} scale={1.16} frame={globalFrame} acting={hostActing} />
          <ShadowEdgePath d="M 1180 0 L 1920 0 L 1920 1080 L 1220 1080 Q 1120 560 1180 0 Z" fill="#2A3A36" baseWidth={5} />
          <BurgerGodDoomRig x={1195} y={715} scale={1.18} frame={globalFrame} acting={doomActing} />
        </g>
      );
      break;

    case "2.1":
      content = (
        <g>
          <BurgerGodDoomRig x={605} y={705} scale={1.18} frame={globalFrame} acting={doomActing} rightGesture="fingerWag" />
          <CutawayEvidenceCard
            x={1295}
            y={455}
            badgeText="SAFE HOUSE"
            headline="LIBRARY OF WORLDS"
            variant="fact"
            width={520}
            frame={localFrame}
            enterFrame={10}
            rows={[
              { label: "LOCATION", value: "OUTSIDE TIME" },
              { label: "VISIBILITY", value: "BLIND SPOT", highlight: true },
              { label: "PARTNER", value: "OWEN REECE" },
            ]}
          />
          <DrawOnMarkerCallout
            frame={localFrame}
            startFrame={28}
            drawDurationFrames={22}
            circle={{ cx: 1295, cy: 468, rx: 245, ry: 42 }}
            seed={21}
            color="#C9A159"
            strokeWidth={6}
          />
          <DeadpanReactionCallout x={935} y={300} text="NO NOTES" stageMode="16x9" frame={localFrame} enterFrame={26} />
        </g>
      );
      break;

    case "2.2":
      content = (
        <g>
          <BurgerGodDoomRig x={565} y={710} scale={1.18} frame={globalFrame} acting={doomActing} rightGesture="point" />
          <AnimatedStepListCard
            x={1285}
            y={455}
            title="RABUM ALAL PLAYBOOK"
            items={[
              { label: "START A CULT", detail: "THE GREAT DESTROYER", accent: "#6E5A88" },
              { label: "BLACK SWANS", detail: "MULTIVERSAL FOLLOWERS", accent: "#353E4D" },
              { label: "POP OWENS EARLY", detail: "WRECK THE TEST", accent: "#B85343" },
            ]}
            itemFrames={[12, 54, 96]}
            frame={localFrame}
            enterFrame={4}
            width={540}
          />
        </g>
      );
      break;

    case "2.3":
      // Scheming God Doom beside INCURSION MATH board so act_02 is NEVER an empty room!
      content = (
        <g>
          <ExplainerSpotlightDimmer frame={localFrame} enterFrame={0} maxOpacity={0.30} focusX={960} focusY={480} stageWidth={1920} stageHeight={1080} />
          <BurgerGodDoomRig x={360} y={715} scale={1.1} frame={globalFrame} acting={doomActing} rightGesture="chinRub" />
          <MiniWhiteboardGag
            x={985}
            y={490}
            title="INCURSION MATH"
            mode="comparison"
            leftItem={{ label: "ALL AT ONCE", value: "0% LEFT", heightRatio: 0.96, color: "#B85343" }}
            rightItem={{ label: "ONE BY ONE", value: "8 HOURS", heightRatio: 0.52, color: "#3A6475" }}
            frame={localFrame}
            enterFrame={6}
            width={610}
            height={375}
          />
          <PaperCutoutGroup enableRim enableShadow rimWidth={1.8} shadowDx={4} shadowDy={7} shadowBlur={4}>
            <EightHourClockProp x={1565} y={325} radius={74} frame={globalFrame} />
          </PaperCutoutGroup>
          <g transform="translate(1565, 515)">
            <ShadowEdgeRect x={-165} y={-68} width={330} height={136} rx={18} fill="#252B3B" baseWidth={5} />
            <text x={0} y={-32} textAnchor="middle" fontFamily="'Archivo', sans-serif" fontSize={19} fontWeight={800} fill="#B8C2CC">
              INCURSION TIMER
            </text>
            <text x={0} y={22} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={52} fontWeight={900} fill="#DF786C">
              {`${hh}:${mm}:${ss}`}
            </text>
          </g>
          <DrawOnMarkerCallout
            frame={localFrame}
            startFrame={28}
            drawDurationFrames={20}
            circle={{ cx: 1135, cy: 525, rx: 105, ry: 96 }}
            seed={23}
            color="#E5C675"
            strokeWidth={6}
          />
        </g>
      );
      break;

    case "2.4":
      content = (
        <g>
          <IlluminatiTableTrio x={885} y={655} scale={1.18} frame={globalFrame} />
          <StickyNoteGag x={1460} y={315} text="DOOM'S MESS" tone="butter" rotationDeg={5} frame={localFrame} enterFrame={18} width={300} height={168} />
        </g>
      );
      break;

    case "3.1":
      content = (
        <g>
          {[480, 960, 1440].map((bx, i) => (
            <g key={`lc-${i}`} transform={`translate(${bx}, 615) rotate(${Math.min(78, Math.max(0, localFrame - 24 - i * 18) * 1.4).toFixed(1)})`}>
              <BeyonderStandeeRig x={0} y={0} scale={0.78} frame={globalFrame} seed={i} />
            </g>
          ))}
          <RedPenCrossoutGag x={960} y={295} wrongClaim="UNSTOPPABLE GODS" stampText="FOLDED" width={540} height={174} frame={localFrame} enterFrame={12} strikeStartFrame={36} stampStartFrame={50} />
        </g>
      );
      break;

    case "3.2":
      content = (
        <g>
          <BurgerGodDoomRig x={540} y={715} scale={1.12} frame={globalFrame} acting={doomActing} />
          <SheriffStrangeRig x={960} y={715} scale={1.1} frame={globalFrame} acting={hostActing} />
          <BurgerOwenRig x={1380} y={725} scale={1.08} frame={globalFrame} acting={owenActing} powerGlow />
          <SelfDrawingAnnotation kind="circle" frame={localFrame} startFrame={24} drawFrames={20} cx={1380} cy={615} rx={170} ry={210} color="#68B894" strokeWidth={8} />
        </g>
      );
      break;

    case "3.3": {
      const blast = Math.min(1, localFrame / 42);
      content = (
        <g>
          {localFrame >= 16 && localFrame <= 18 ? (
            <rect x={-300} y={-200} width={2520} height={1480} fill="#F5EFE0" opacity={0.62} />
          ) : null}
          <circle cx={960} cy={500} r={80 + blast * 580} fill="none" stroke="#68B894" strokeWidth={18} opacity={(1 - blast * 0.65).toFixed(2)} />
          <circle cx={960} cy={500} r={40 + blast * 420} fill="none" stroke="#E5C675" strokeWidth={14} opacity={(1 - blast * 0.7).toFixed(2)} />
          {Array.from({ length: 18 }).map((_, i) => {
            const ang = (i / 18) * Math.PI * 2;
            const px = 960 + Math.cos(ang) * (120 + blast * 540);
            const py = 500 + Math.sin(ang) * (80 + blast * 340);
            return <rect key={`cf-${i}`} x={px} y={py} width={26} height={26} rx={4} fill={i % 2 === 0 ? "#E5C675" : "#68B894"} stroke={WARM_INK} strokeWidth={3} transform={`rotate(${(frameRot(localFrame, i)).toFixed(1)} ${px} ${py})`} />;
          })}
          <BurgerGodDoomRig x={960} y={710} scale={1.18} frame={globalFrame} acting={doomActing} />
        </g>
      );
      break;
    }

    case "3.4":
      content = (
        <g>
          <BurgerGodDoomRig x={620} y={710} scale={1.18} frame={globalFrame} acting={doomActing} rightGesture="point" />
          <MiniWhiteboardGag
            x={1320}
            y={475}
            title="STOLEN COSMIC CAR"
            mode="comparison"
            leftItem={{ label: "POWER SOURCE", value: "OWEN", heightRatio: 0.9, color: "#4E7A5F" }}
            rightItem={{ label: "CREDIT TAKEN", value: "DOOM", heightRatio: 0.98, color: "#B85343" }}
            frame={localFrame}
            enterFrame={6}
            width={580}
            height={360}
          />
        </g>
      );
      break;

    case "4.1":
      content = (
        <g>
          <PaperCutoutGroup enableRim enableShadow rimWidth={2} rimColor="#F3EDE0" shadowDx={5} shadowDy={9} shadowBlur={5}>
            <CollidingEarthsIncursionProp x={960} y={375} scale={1.5} progress={Math.min(0.85, 0.25 + localFrame / Math.max(90, dur))} frame={globalFrame} />
          </PaperCutoutGroup>
          <text x={555} y={248} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={36} fontWeight={900} fill="#FAF4E6" stroke={WARM_INK} strokeWidth={7} paintOrder="stroke fill">616</text>
          <text x={1365} y={248} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={36} fontWeight={900} fill="#E5C675" stroke={WARM_INK} strokeWidth={7} paintOrder="stroke fill">1610</text>
          <MakerRig x={1395} y={735} scale={1.04} frame={globalFrame} acting={makerActing} />
        </g>
      );
      break;

    case "4.2":
      content = (
        <g>
          <PaperCutoutGroup enableRim enableShadow rimWidth={2} shadowDx={4} shadowDy={8} shadowBlur={5}>
            <LifeRaftPodProp x={690} y={665} scale={1.25} openProgress={Math.min(0.8, localFrame / 90)} />
          </PaperCutoutGroup>
          <ReedRichardsRig x={485} y={712} scale={1.12} frame={globalFrame} acting={reedActing} />
          <CutawayEvidenceCard
            x={1320}
            y={465}
            badgeText="EARTH-616"
            headline="LIFE RAFT MANIFEST"
            variant="fact"
            width={520}
            frame={localFrame}
            enterFrame={8}
            rows={[
              { label: "CAPTAIN", value: "REED RICHARDS" },
              { label: "STOWAWAY", value: "PETER PARKER", highlight: true },
              { label: "CARGO", value: "PHOENIX EGG" },
            ]}
          />
        </g>
      );
      break;

    case "4.3":
      // PURE EMOTIONAL BEAT — ZERO comedic gags! Shattering Life Raft viewport sits in mid layer behind family!
      content = (
        <g>
          <ExplainerSpotlightDimmer frame={localFrame} enterFrame={0} maxOpacity={0.32} focusX={1240} focusY={490} stageWidth={1920} stageHeight={1080} />
          {/* Subtle nostalgic torn-paper family flashback flanking upper-left */}
          <TornPaperMemoryCard
            x={420}
            y={285}
            width={230}
            height={165}
            seed={43}
            rotationDeg={-5}
            frame={localFrame}
            enterFrame={10}
            paperColor="#EFE7D5"
            innerBgColor="#728BA0"
            caption="BEFORE"
          >
            <g transform="translate(0, 12)">
              {/* Sue */}
              <circle cx={-34} cy={-8} r={14} fill="#E8BEA0" stroke={WARM_INK} strokeWidth={2.2} />
              <path d="M -48 -10 Q -48 -26 -34 -26 Q -20 -26 -20 -10 Q -34 -18 -48 -10 Z" fill="#E5C156" stroke={WARM_INK} strokeWidth={1.8} />
              <circle cx={-38} cy={-7} r={1.8} fill={WARM_INK} />
              <circle cx={-30} cy={-7} r={1.8} fill={WARM_INK} />
              <rect x={-48} y={8} width={28} height={36} rx={6} fill="#3B70A0" stroke={WARM_INK} strokeWidth={2.2} />
              {/* Reed */}
              <circle cx={0} cy={-16} r={16} fill="#E8BEA0" stroke={WARM_INK} strokeWidth={2.2} />
              <path d="M -16 -18 Q -16 -36 0 -36 Q 16 -36 16 -18 Q 0 -26 -16 -18 Z" fill="#463226" stroke={WARM_INK} strokeWidth={1.8} />
              <circle cx={-5} cy={-15} r={2} fill={WARM_INK} />
              <circle cx={5} cy={-15} r={2} fill={WARM_INK} />
              <rect x={-16} y={2} width={32} height={42} rx={6} fill="#2563A8" stroke={WARM_INK} strokeWidth={2.2} />
              {/* Franklin */}
              <circle cx={34} cy={-4} r={11} fill="#E8BEA0" stroke={WARM_INK} strokeWidth={2.2} />
              <path d="M 23 -6 L 27 -18 L 34 -13 L 41 -18 L 45 -6 Z" fill="#E5C156" stroke={WARM_INK} strokeWidth={1.8} />
              <circle cx={30} cy={-3} r={1.6} fill={WARM_INK} />
              <circle cx={38} cy={-3} r={1.6} fill={WARM_INK} />
              <rect x={24} y={8} width={20} height={34} rx={5} fill="#D99432" stroke={WARM_INK} strokeWidth={2.2} />
            </g>
          </TornPaperMemoryCard>
          <ReedRichardsRig
            x={500}
            y={715}
            scale={1.18}
            frame={globalFrame}
            acting={reedActing}
            stretchReachX={Math.min(480, 180 + localFrame * 2.1)}
            stretchReachY={-48}
            sad
          />
          <g transform={`translate(${(1320 + Math.min(80, localFrame * 0.45)).toFixed(1)}, 485)`}>
            <FamilySilhouetteCluster x={0} y={40} scale={0.98} warm={false} frame={globalFrame} acting={reedActing} reaching />
          </g>
        </g>
      );
      break;

    case "4.4":
    default:
      content = (
        <g>
          <g transform={`translate(${(940 + subStep * 14).toFixed(1)}, 475)`}>
            <ShadowEdgeRect x={-290} y={-155} width={580} height={310} rx={48} fill="#222838" baseWidth={6} />
            <text x={0} y={-100} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={28} fontWeight={900} fill="#E5C675">
              1610 CABAL POD
            </text>
          </g>
          <MakerRig x={710} y={715} scale={1.08} frame={globalFrame} acting={makerActing} />
          <BurgerMilesRig x={1235} y={725} scale={1.04} frame={globalFrame} acting={milesActing} holdingBurger={false} />
          <SelfDrawingAnnotation kind="arrow" frame={localFrame} startFrame={22} drawFrames={20} x1={1460} y1={430} x2={1265} y2={585} curveOffset={26} color="#68B894" strokeWidth={8} />
        </g>
      );
      break;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: pal.skyMid, overflow: "hidden" }}>
      <VirtualCamera25D
        keyframes={camTrack.keyframes}
        frame={localFrame}
        width={LONG_WIDTH}
        height={LONG_HEIGHT}
        overscanPx={camTrack.overscanPx}
        bgBlurPx={bgBlurPx}
        motionStreak={motionStreak}
        backgroundColor={pal.skyMid}
        foregroundLayer={<Acts0To4Foreground act={block.act} />}
        foregroundBlurPx={3.0}
      >
        <ParallaxPlane depth="bg" asSvg={false} zIndex={4}>
          <PuppetStage16x9
            world={block.world}
            horizonY={LONG_HORIZON_Y}
            durationInFrames={dur}
            shotCamera={{
              scaleFrom: 1.0,
              scaleTo: 1.03,
              panXFrom: 0,
              panXTo: -12,
              panYFrom: 0,
              panYTo: 0,
            }}
            watermark={null}
          >
            <g />
          </PuppetStage16x9>
        </ParallaxPlane>
        <ParallaxPlane depth="mid" zIndex={9}>
          <Acts0To4MidLayer act={block.act} blockId={block.id} frame={globalFrame} uid={uid} />
        </ParallaxPlane>
        <ParallaxPlane depth="hero" zIndex={14}>
          {content}
        </ParallaxPlane>
      </VirtualCamera25D>
      {standeeOverlay}
    </AbsoluteFill>
  );
};

function frameRot(localFrame: number, idx: number): number {
  return idx * 24 + localFrame * 3.1;
}
