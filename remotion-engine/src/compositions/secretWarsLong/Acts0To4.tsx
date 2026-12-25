import React from "react";
import { AbsoluteFill } from "remotion";
import {
  AnimatedStepListCard,
  AnimatedTimelineStrip,
  CardboardStandee3D,
  ExplainerSpotlightDimmer,
  SelfDrawingAnnotation,
} from "../../explainer25d/puppets/DescriptionMotionKit";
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
  MultiverseOrbCluster,
  ReedRichardsRig,
  SheriffStrangeRig,
} from "../../explainer25d/puppets/SecretWarsLongCastRigs";
import { ParallaxPlane, VirtualCamera25D } from "../../explainer25d/puppets/VirtualCamera25D";
import {
  type CameraChoreographySegment,
  buildChoreographedCameraTrack,
  evaluateCameraBgBlur,
  evaluateCameraStreak,
} from "../../explainer25d/puppets/cameraCraft";
import { resolveActingState } from "../../explainer25d/puppets/puppetActing";
import { ShadowEdgePath, ShadowEdgeRect, WARM_INK } from "../../explainer25d/puppets/puppetCraft";
import { LONG_HEIGHT, LONG_HORIZON_Y, LONG_WIDTH, type LongBlockSpec } from "./types";

/* ============================================================================
 * Acts0To4.tsx — Blocks 0.1..4.4 (20 blocks, 1920x1080 @ 30fps)
 * - 100% pure-code SVG on PuppetStage16x9 + VirtualCamera25D + v2.3.0 kits
 * - Zero burned-in Shorts captions, zero <Img>, zero Math.random(), zero @keyframes
 * - Block 4.3 (Sue & kids torn away) is a PURE EMOTIONAL BEAT (ZERO comedic gags)
 * ============================================================================ */

function makeBlockCam(blockId: string, dur: number): CameraChoreographySegment[] {
  const d = Math.max(48, dur);
  switch (blockId) {
    case "0.1":
      return [
        { preset: "dutchShockSnap", startFrame: 0, durationFrames: Math.round(d * 0.4), targetX: -40, targetY: -10, targetZoom: 1.12, tiltSign: 1 },
        { preset: "whipPanToProp", startFrame: Math.round(d * 0.4), durationFrames: Math.round(d * 0.6), targetX: 110, targetY: -45, targetZoom: 1.18 },
      ];
    case "0.2":
    case "1.4":
    case "3.4":
    case "4.4":
      return [{ preset: "slowDreadCreep", startFrame: 0, durationFrames: d, fromZoom: 1.0, targetX: 0, targetY: -16, targetZoom: 1.12 }];
    case "0.4":
    case "2.4":
      return [{ preset: "slowDreadCreep", startFrame: 0, durationFrames: d, fromZoom: 1.0, targetX: 0, targetY: -14, targetZoom: 1.1 }];
    case "4.3":
      return [{ preset: "slowDreadCreep", startFrame: 0, durationFrames: d, fromZoom: 1.0, targetX: 0, targetY: -12, targetZoom: 1.08 }];
    case "2.2":
    case "3.3":
      return [{ preset: "dutchShockSnap", startFrame: 0, durationFrames: d, targetX: 15, targetY: -20, targetZoom: 1.18, tiltSign: -1 }];
    default:
      return [
        { preset: "wideEstablish", startFrame: 0, durationFrames: Math.round(d * 0.36), targetX: -25, targetY: 0, targetZoom: 1.05 },
        { preset: "whipPanToProp", startFrame: Math.round(d * 0.36), durationFrames: Math.round(d * 0.64), targetX: 85, targetY: -32, targetZoom: 1.16 },
      ];
  }
}

export const Acts0To4Renderer: React.FC<{
  block: LongBlockSpec;
  localFrame: number;
  globalFrame: number;
}> = ({ block, localFrame, globalFrame }) => {
  const dur = Math.max(48, block.endFrame - block.startFrame);
  const pal = WORLD_PALETTES_16X9[block.world];
  const camTrack = buildChoreographedCameraTrack(makeBlockCam(block.id, dur), {
    overscanPx: 260,
    stageWidth: LONG_WIDTH,
  });
  const bgBlurPx = evaluateCameraBgBlur(localFrame, camTrack.bgBlurSchedule);
  const motionStreak = evaluateCameraStreak(localFrame, camTrack.motionStreakSchedule);

  // Shared repeating motion cadence (< 3.5s visual shifts via continuous acting cues)
  const hostActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "confident", torsoLeanDeg: -2, gesture: "openExplain", transitionFrames: 8 },
    { atFrame: 65, expression: "smug", torsoLeanDeg: 3, gesture: "airQuotes", transitionFrames: 8 },
    { atFrame: 135, expression: "deadpan", deadpanFreeze: block.id === "0.2", gesture: "palmUpShrug", transitionFrames: 6 },
  ], 101);
  const doomActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "smug", torsoLeanDeg: 2.5, gesture: "openExplain", transitionFrames: 8 },
    { atFrame: 72, expression: "confident", torsoLeanDeg: -2.5, gesture: "chinRub", transitionFrames: 8 },
    { atFrame: 145, expression: "smug", torsoLeanDeg: 3.5, gesture: "point", transitionFrames: 8 },
  ], 103);
  const reedActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "confident", torsoLeanDeg: -2, gesture: "openExplain", transitionFrames: 8 },
    { atFrame: 65, expression: block.id === "4.3" ? "shocked" : "worried", torsoLeanDeg: block.id === "4.3" ? 5 : -2, sweatDrop: block.id !== "4.3", gesture: "dramaticStop", transitionFrames: 7 },
  ], 107);
  const owenActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "neutral", torsoLeanDeg: -2, gesture: "palmUpShrug", transitionFrames: 8 },
    { atFrame: 68, expression: "worried", torsoLeanDeg: -4, sweatDrop: true, gesture: "chinRub", transitionFrames: 8 },
  ], 109);
  const makerActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "smug", torsoLeanDeg: 3, gesture: "point", transitionFrames: 8 },
    { atFrame: 75, expression: "confident", torsoLeanDeg: -2, gesture: "openExplain", transitionFrames: 8 },
  ], 113);
  const milesActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "neutral", torsoLeanDeg: 2, gesture: "openExplain", transitionFrames: 8 },
  ], 127);

  // Subtle ambient pulse keeping visual changes well under 3.5s on longer acts
  const subStep = Math.floor(localFrame / 90);
  const countdownSec = Math.max(0, 8 * 3600 - Math.floor(localFrame * 3.2));
  const hh = String(Math.floor(countdownSec / 3600)).padStart(2, "0");
  const mm = String(Math.floor((countdownSec % 3600) / 60)).padStart(2, "0");
  const ss = String(countdownSec % 60).padStart(2, "0");

  let content: React.ReactNode = null;

  switch (block.id) {
    case "0.1":
      content = (
        <g>
          <BurgerHostRig x={540} y={710} scale={1.12} frame={globalFrame} acting={hostActing} leftGesture="airQuotes" rightGesture="airQuotes" />
          <g transform={`translate(1190, 420) rotate(${Math.sin(globalFrame * 0.04) * 2})`}>
            <ShadowEdgeRect x={-180} y={-210} width={360} height={420} rx={24} fill="#F59E0B" baseWidth={5} />
            <rect x={-142} y={-120} width={284} height={270} rx={18} fill="#E2E8F0" stroke={WARM_INK} strokeWidth={4} />
            <text x={0} y={-155} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={32} fontWeight={900} fill={WARM_INK}>
              1984 TOY TIE-IN
            </text>
            {/* Stylized 1984 superhero action figure inside blister pack */}
            <path d="M -30 -56 L -74 -18 L -62 6 L -32 -14 Z M 30 -56 L 74 -18 L 62 6 L 32 -14 Z" fill="#2563A8" stroke={WARM_INK} strokeWidth={4} strokeLinejoin="round" />
            <rect x={-32} y={42} width={26} height={74} rx={8} fill="#2563A8" stroke={WARM_INK} strokeWidth={4} />
            <rect x={6} y={42} width={26} height={74} rx={8} fill="#2563A8" stroke={WARM_INK} strokeWidth={4} />
            <rect x={-34} y={96} width={30} height={24} rx={6} fill="#C83E37" stroke={WARM_INK} strokeWidth={4} />
            <rect x={4} y={96} width={30} height={24} rx={6} fill="#C83E37" stroke={WARM_INK} strokeWidth={4} />
            <rect x={-36} y={-44} width={72} height={92} rx={16} fill="#C83E37" stroke={WARM_INK} strokeWidth={4} />
            <polygon points="0,-24 18,-6 0,14 -18,-6" fill="#FDE047" stroke={WARM_INK} strokeWidth={3} />
            <circle cx={0} cy={-74} r={30} fill="#2563A8" stroke={WARM_INK} strokeWidth={4} />
            <rect x={-18} y={-82} width={14} height={8} rx={3} fill="#FFFFFF" stroke={WARM_INK} strokeWidth={2} />
            <rect x={4} y={-82} width={14} height={8} rx={3} fill="#FFFFFF" stroke={WARM_INK} strokeWidth={2} />
          </g>
          <RedPenCrossoutGag x={1220} y={740} wrongClaim="TOURNAMENT" stampText="NOPE" width={460} height={170} frame={localFrame} enterFrame={18} strikeStartFrame={42} stampStartFrame={54} />
        </g>
      );
      break;

    case "0.2":
      content = (
        <g>
          <BurgerHostRig x={820} y={715} scale={1.24} frame={globalFrame} acting={resolveActingState(localFrame, [{ atFrame: 0, expression: "deadpan", deadpanFreeze: true, gesture: "palmUpShrug", transitionFrames: 4 }], 12)} />
          <AwkwardSilenceBeat x={1060} y={445} frame={localFrame} triggerFrame={10} scale={1.35} />
        </g>
      );
      break;

    case "0.3":
      content = (
        <g>
          <ExplainerSpotlightDimmer frame={localFrame} enterFrame={0} maxOpacity={0.28} focusX={960} focusY={420} stageWidth={1920} stageHeight={1080} />
          <g transform="translate(960, 405) scale(1.25)">
            <MultiverseOrbCluster frame={globalFrame} collapseProgress={Math.min(1, localFrame / Math.max(60, dur))} />
          </g>
          <SelfDrawingAnnotation kind="arrow" frame={localFrame} startFrame={24} drawFrames={22} x1={520} y1={240} x2={830} y2={350} curveOffset={-40} color="#C83E37" strokeWidth={9} />
          <StickyNoteGag x={1440} y={430} text="MULTIVERSE AT ZERO" tone="peach" rotationDeg={5} frame={localFrame} enterFrame={28} width={310} height={180} />
        </g>
      );
      break;

    case "0.4":
      content = (
        <g>
          <BurgerGodDoomRig x={680} y={705} scale={1.22} frame={globalFrame} acting={doomActing} />
          <AnimatedTimelineStrip
            x={1320}
            y={465}
            heading="THE WHOLE STORY"
            nodes={[
              { tag: "ACT 1", title: "25-YR BOMB", color: "#7C3AED" },
              { tag: "ACT 5", title: "GOD DOOM", color: "#10B981" },
              { tag: "ACT 7", title: "BURGER", color: "#F59E0B" },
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
          <BeyonderStandeeRig x={540} y={540} scale={0.96} frame={globalFrame} seed={0} />
          <BeyonderStandeeRig x={960} y={495} scale={1.08} frame={globalFrame} seed={1.6} />
          <BeyonderStandeeRig x={1380} y={540} scale={0.96} frame={globalFrame} seed={3.1} />
          <StickyNoteGag x={1520} y={295} text="SCIENCE PROJECT" tone="lavender" rotationDeg={-4} frame={localFrame} enterFrame={22} width={300} height={170} />
        </g>
      );
      break;

    case "1.2":
      content = (
        <g>
          <BurgerOwenRig x={610} y={720} scale={1.18} frame={globalFrame} acting={owenActing} />
          <CutawayEvidenceCard
            x={1290}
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
          {/* Domino chain tipping via pure SVG rotate */}
          {Array.from({ length: 8 }).map((_, i) => {
            const thresh = i / 8;
            const rot = tipProg > thresh ? Math.min(68, ((tipProg - thresh) / 0.14) * 68) : 0;
            return (
              <g key={`dom-${i}`} transform={`translate(${380 + i * 165}, 765) rotate(${rot.toFixed(1)})`}>
                <ShadowEdgeRect x={-32} y={-230} width={64} height={230} rx={10} fill={i === 7 ? "#C83E37" : "#F4EFE4"} baseWidth={4} />
                <text x={0} y={-115} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={22} fontWeight={900} fill={i === 7 ? "#FFFDF8" : WARM_INK}>
                  C4
                </text>
              </g>
            );
          })}
          <AnimatedTimelineStrip x={960} y={285} heading="25-YEAR COUNTDOWN" nodes={[{ tag: "YR 0", title: "WIRED", color: "#2E6478" }, { tag: "YR 25", title: "BOOM", color: "#C83E37" }]} itemFrames={[12, 72]} frame={localFrame} enterFrame={4} width={560} height={210} />
          <SelfDrawingAnnotation kind="underline" frame={localFrame} startFrame={56} drawFrames={20} x1={740} y1={242} x2={1180} y2={242} color="#C83E37" strokeWidth={7} />
        </g>
      );
      break;
    }

    case "1.4":
      content = (
        <g>
          <BurgerHostRig x={680} y={715} scale={1.16} frame={globalFrame} acting={hostActing} leftGesture="palmUpShrug" rightGesture="palmUpShrug" />
          {/* Heavy curtain with Doom peeking out */}
          <ShadowEdgePath d="M 1180 0 L 1920 0 L 1920 1080 L 1220 1080 Q 1120 560 1180 0 Z" fill="#2A3A36" baseWidth={5} />
          <BurgerGodDoomRig x={1195} y={715} scale={1.18} frame={globalFrame} acting={doomActing} />
        </g>
      );
      break;

    case "2.1":
      content = (
        <g>
          <BurgerGodDoomRig x={620} y={705} scale={1.18} frame={globalFrame} acting={doomActing} rightGesture="fingerWag" />
          <CutawayEvidenceCard
            x={1285}
            y={445}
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
          <DeadpanReactionCallout x={930} y={325} text="NO NOTES" stageMode="16x9" frame={localFrame} enterFrame={26} />
        </g>
      );
      break;

    case "2.2":
      content = (
        <g>
          <BurgerGodDoomRig x={580} y={710} scale={1.18} frame={globalFrame} acting={doomActing} />
          <AnimatedStepListCard
            x={1280}
            y={455}
            title="RABUM ALAL PLAYBOOK"
            items={[
              { label: "START A CULT", detail: "THE GREAT DESTROYER", accent: "#7C3AED" },
              { label: "BLACK SWANS", detail: "MULTIVERSAL FOLLOWERS", accent: "#1E293B" },
              { label: "POP OWENS EARLY", detail: "WRECK THE TEST", accent: "#C83E37" },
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
      content = (
        <g>
          <ExplainerSpotlightDimmer frame={localFrame} enterFrame={0} maxOpacity={0.34} focusX={960} focusY={480} stageWidth={1920} stageHeight={1080} />
          <MiniWhiteboardGag
            x={820}
            y={490}
            title="INCURSION MATH"
            mode="comparison"
            leftItem={{ label: "ALL AT ONCE", value: "0% LEFT", heightRatio: 0.96, color: "#C83E37" }}
            rightItem={{ label: "ONE BY ONE", value: "8 HOURS", heightRatio: 0.52, color: "#2E6478" }}
            frame={localFrame}
            enterFrame={6}
            width={620}
            height={380}
          />
          <g transform="translate(1480, 410)">
            <ShadowEdgeRect x={-190} y={-85} width={380} height={170} rx={20} fill="#1E293B" baseWidth={5} />
            <text x={0} y={-40} textAnchor="middle" fontFamily="'Archivo', sans-serif" fontSize={22} fontWeight={800} fill="#94A3B8">
              INCURSION TIMER
            </text>
            <text x={0} y={24} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={62} fontWeight={900} fill="#FF6B6B">
              {`${hh}:${mm}:${ss}`}
            </text>
          </g>
        </g>
      );
      break;

    case "2.4":
      content = (
        <g>
          <IlluminatiTableTrio x={880} y={655} scale={1.18} frame={globalFrame} />
          <StickyNoteGag x={1440} y={325} text="DOOM'S MESS" tone="butter" rotationDeg={6} frame={localFrame} enterFrame={18} width={310} height={176} />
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
          <SelfDrawingAnnotation kind="circle" frame={localFrame} startFrame={24} drawFrames={20} cx={1380} cy={615} rx={170} ry={210} color="#52E5A8" strokeWidth={8} />
        </g>
      );
      break;

    case "3.3": {
      const blast = Math.min(1, localFrame / 42);
      content = (
        <g>
          {localFrame >= 16 && localFrame <= 18 ? (
            <rect x={-300} y={-200} width={2520} height={1480} fill="#FFFFFF" opacity={0.78} />
          ) : null}
          <circle cx={960} cy={500} r={80 + blast * 580} fill="none" stroke="#52E5A8" strokeWidth={18} opacity={(1 - blast * 0.65).toFixed(2)} />
          <circle cx={960} cy={500} r={40 + blast * 420} fill="none" stroke="#FDE047" strokeWidth={14} opacity={(1 - blast * 0.7).toFixed(2)} />
          {Array.from({ length: 18 }).map((_, i) => {
            const ang = (i / 18) * Math.PI * 2;
            const px = 960 + Math.cos(ang) * (120 + blast * 540);
            const py = 500 + Math.sin(ang) * (80 + blast * 340);
            return <rect key={`cf-${i}`} x={px} y={py} width={26} height={26} rx={4} fill={i % 2 === 0 ? "#FDE047" : "#52E5A8"} stroke={WARM_INK} strokeWidth={3} transform={`rotate(${(frameRot(localFrame, i)).toFixed(1)} ${px} ${py})`} />;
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
            leftItem={{ label: "POWER SOURCE", value: "OWEN", heightRatio: 0.9, color: "#10B981" }}
            rightItem={{ label: "CREDIT TAKEN", value: "DOOM", heightRatio: 0.98, color: "#C83E37" }}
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
          <circle cx={580} cy={380} r={190} fill="#3B82C4" stroke={WARM_INK} strokeWidth={6} />
          <text x={580} y={385} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={52} fontWeight={900} fill="#FFFDF8">616</text>
          <circle cx={1340} cy={380} r={190} fill="#F59E0B" stroke={WARM_INK} strokeWidth={6} />
          <text x={1340} y={385} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={52} fontWeight={900} fill={WARM_INK}>1610</text>
          <MakerRig x={1340} y={745} scale={1.06} frame={globalFrame} acting={makerActing} />
        </g>
      );
      break;

    case "4.2":
      content = (
        <g>
          <ReedRichardsRig x={600} y={710} scale={1.16} frame={globalFrame} acting={reedActing} />
          <CutawayEvidenceCard
            x={1300}
            y={455}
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
      // PURE EMOTIONAL BEAT — ZERO comedic gags!
      content = (
        <g>
          <ExplainerSpotlightDimmer frame={localFrame} enterFrame={0} maxOpacity={0.34} focusX={960} focusY={520} stageWidth={1920} stageHeight={1080} />
          <ReedRichardsRig
            x={500}
            y={715}
            scale={1.18}
            frame={globalFrame}
            acting={reedActing}
            stretchReachX={Math.min(460, 120 + localFrame * 2.4)}
            stretchReachY={-45}
            sad
          />
          {/* Drifting detached pod half containing Sue, Franklin & Valeria */}
          <g transform={`translate(${(1280 + Math.min(110, localFrame * 0.65)).toFixed(1)}, 485)`}>
            <g opacity={0.45}>
              <ShadowEdgeRect x={-190} y={-205} width={380} height={410} rx={36} fill="#E0F2FE" baseWidth={5} />
            </g>
            <FamilySilhouetteCluster x={0} y={40} scale={0.95} warm={false} frame={globalFrame} acting={reedActing} reaching />
          </g>
        </g>
      );
      break;

    case "4.4":
    default:
      content = (
        <g>
          {/* Second dark Earth-1610 Cabal pod with Miles Morales sneaking aboard */}
          <g transform={`translate(${(940 + subStep * 14).toFixed(1)}, 475)`}>
            <ShadowEdgeRect x={-290} y={-155} width={580} height={310} rx={48} fill="#1E293B" baseWidth={6} />
            <text x={0} y={-100} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={28} fontWeight={900} fill="#F59E0B">
              1610 CABAL POD
            </text>
          </g>
          <MakerRig x={720} y={715} scale={1.08} frame={globalFrame} acting={makerActing} />
          <BurgerMilesRig x={1230} y={725} scale={1.02} frame={globalFrame} acting={milesActing} holdingBurger={false} />
          <SelfDrawingAnnotation kind="arrow" frame={localFrame} startFrame={22} drawFrames={20} x1={1460} y1={430} x2={1265} y2={585} curveOffset={26} color="#52E5A8" strokeWidth={8} />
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
        <ParallaxPlane depth="hero" zIndex={14}>
          {content}
        </ParallaxPlane>
      </VirtualCamera25D>
    </AbsoluteFill>
  );
};

function frameRot(localFrame: number, idx: number): number {
  return idx * 24 + localFrame * 3.1;
}
