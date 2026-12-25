import React from "react";
import { AbsoluteFill } from "remotion";
import {
  AnimatedStepListCard,
  AnimatedTimelineStrip,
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
  RedPenCrossoutGag,
  StickyNoteGag,
} from "../../explainer25d/puppets/RoverGagPrimitives";
import {
  BenWallProp,
  BlackPantherGauntletRig,
  BurgerGodDoomRig,
  BurgerHostRig,
  BurgerMilesRig,
  BurgerOwenRig,
  BurgerPeterRig,
  FamilySilhouetteCluster,
  FoilBurgerProp,
  HealedDoomUnmaskedRig,
  JohnnySunProp,
  MakerRig,
  PhoenixCyclopsRig,
  ReedRichardsRig,
  SheriffStrangeRig,
  ThanosRig,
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
 * Acts5To9.tsx — Blocks 5.1..9.4 (20 blocks, 1920x1080 @ 30fps)
 * - Continuity lock: once Owen removes Doom's crown in Block 8.4, Doom stays crownless!
 * - Block 8.2: Clean PG-13 stylized SVG spine-piece cutout (ZERO gore, ad-safe)
 * - Block 9.3: PURE EMOTIONAL BEAT — unscarred healed Doom (ZERO comedic gags)
 * - Block 9.4: MCU Blueprint timeline + clean right-center WatchNextEndScreen clearance
 * ============================================================================ */

function makeBlockCam(blockId: string, dur: number): CameraChoreographySegment[] {
  const d = Math.max(48, dur);
  switch (blockId) {
    case "5.2":
    case "7.3":
      return [{ preset: "slowDreadCreep", startFrame: 0, durationFrames: d, fromZoom: 1.0, targetX: 0, targetY: -16, targetZoom: 1.09 }];
    case "6.3":
    case "8.2":
      return [{ preset: "dutchShockSnap", startFrame: 0, durationFrames: d, targetX: 0, targetY: -14, targetZoom: 1.05, tiltSign: -1 }];
    case "9.3":
      return [{ preset: "slowDreadCreep", startFrame: 0, durationFrames: d, fromZoom: 1.04, targetX: 0, targetY: -20, targetZoom: 1.16 }];
    case "5.4":
    case "6.4":
    case "7.4":
      return [{ preset: "slowDreadCreep", startFrame: 0, durationFrames: d, fromZoom: 1.0, targetX: 0, targetY: -18, targetZoom: 1.12 }];
    case "8.4":
      return [
        { preset: "dutchShockSnap", startFrame: 0, durationFrames: Math.round(d * 0.35), targetX: 0, targetY: -16, targetZoom: 1.16, tiltSign: -1 },
        { preset: "slowDreadCreep", startFrame: Math.round(d * 0.35), durationFrames: Math.round(d * 0.65), fromZoom: 1.02, targetX: 0, targetY: -28, targetZoom: 1.14 },
      ];
    case "9.4":
      return [{ preset: "wideEstablish", startFrame: 0, durationFrames: d, targetX: -20, targetY: 0, targetZoom: 1.04 }];
    default:
      return [
        { preset: "wideEstablish", startFrame: 0, durationFrames: Math.round(d * 0.38), targetX: -24, targetY: 0, targetZoom: 1.05 },
        { preset: "whipPanToProp", startFrame: Math.round(d * 0.38), durationFrames: Math.round(d * 0.62), targetX: 78, targetY: -28, targetZoom: 1.16 },
      ];
  }
}

export const Acts5To9Renderer: React.FC<{
  block: LongBlockSpec;
  localFrame: number;
  globalFrame: number;
  isEndScreenActive: boolean;
}> = ({ block, localFrame, globalFrame, isEndScreenActive }) => {
  const dur = Math.max(48, block.endFrame - block.startFrame);
  const pal = WORLD_PALETTES_16X9[block.world];
  const camTrack = buildChoreographedCameraTrack(makeBlockCam(block.id, dur), {
    overscanPx: 260,
    stageWidth: LONG_WIDTH,
  });
  const bgBlurPx = evaluateCameraBgBlur(localFrame, camTrack.bgBlurSchedule);
  const motionStreak = evaluateCameraStreak(localFrame, camTrack.motionStreakSchedule);

  const doomActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: block.id === "8.4" ? "worried" : "smug", torsoLeanDeg: 2.5, gesture: "openExplain", transitionFrames: 8 },
    { atFrame: 78, expression: block.id === "8.4" ? "shocked" : "confident", torsoLeanDeg: -2, gesture: block.id === "5.2" ? "thumbsUpClear" : "palmUpShrug", transitionFrames: 8 },
  ], 201);
  const hostActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: block.id === "5.4" ? "deadpan" : "confident", deadpanFreeze: block.id === "5.4", torsoLeanDeg: 0, gesture: block.id === "9.4" ? "thumbsUpClear" : "openExplain", transitionFrames: 6 },
  ], 203);
  const strangeActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "confident", torsoLeanDeg: -2, gesture: "chinRub", transitionFrames: 8 },
    { atFrame: 75, expression: "worried", torsoLeanDeg: 3, gesture: "dramaticStop", transitionFrames: 8 },
  ], 207);
  const owenActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: block.id === "7.2" ? "worried" : "confident", torsoLeanDeg: -2, gesture: "palmUpShrug", transitionFrames: 8 },
    { atFrame: 64, expression: "smug", torsoLeanDeg: 3, gesture: "propGrip", transitionFrames: 8 },
  ], 211);
  const milesActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "smug", torsoLeanDeg: 3, gesture: "propGrip", transitionFrames: 8 },
  ], 223);
  const peterActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "shocked", torsoLeanDeg: -4, sweatDrop: true, gesture: "facepalm", transitionFrames: 6 },
  ], 227);
  const thanosActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "stern", torsoLeanDeg: 3, gesture: "point", transitionFrames: 6 },
  ], 229);
  const pantherActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "confident", torsoLeanDeg: 4, gesture: "dramaticStop", transitionFrames: 6 },
  ], 233);
  const reedActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "confident", torsoLeanDeg: -2, gesture: "openExplain", transitionFrames: 8 },
  ], 239);
  const makerActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "smug", torsoLeanDeg: 2, gesture: "point", transitionFrames: 8 },
  ], 241);

  let content: React.ReactNode = null;

  switch (block.id) {
    case "5.1":
      content = (
        <g>
          {/* Patchwork Battleworld cardstock globe */}
          <circle cx={960} cy={465} r={245} fill="#E7DFCA" stroke={WARM_INK} strokeWidth={7} />
          <path d="M 745 380 L 1170 340 L 1150 560 L 760 540 Z" fill="#C83E37" opacity={0.35} />
          <path d="M 960 220 L 960 710 M 715 465 L 1205 465" stroke={WARM_INK} strokeWidth={5} strokeDasharray="16 10" />
          <AnimatedTimelineStrip
            x={960}
            y={765}
            heading="BATTLEWORLD DOMAINS"
            nodes={[
              { tag: "NORTH", title: "CIVIL WAR", color: "#3B82C4" },
              { tag: "WEST", title: "APOCALYPSE", color: "#7C3AED" },
              { tag: "SOUTH", title: "DEADLANDS", color: "#C83E37" },
            ]}
            itemFrames={[10, 42, 74]}
            frame={localFrame}
            enterFrame={4}
            width={760}
            height={210}
          />
        </g>
      );
      break;

    case "5.2":
      content = (
        <g>
          <BurgerGodDoomRig x={560} y={710} scale={1.12} frame={globalFrame} acting={doomActing} rightGesture="thumbsUpClear" />
          <FamilySilhouetteCluster x={855} y={665} scale={0.92} warm frame={globalFrame} />
          <AnimatedStepListCard
            x={1360}
            y={465}
            title="PETTY HOA EDITS"
            items={[
              { label: "WIFE: SUE", detail: "REED'S MARRIAGE STOLEN", accent: "#C83E37" },
              { label: "KIDS: HIS", detail: "FRANKLIN & VALERIA", accent: "#2563A8" },
              { label: "SCARRED FACE", detail: "STILL HIDDEN UNDER MASK", accent: "#10B981" },
            ]}
            itemFrames={[10, 48, 86]}
            frame={localFrame}
            enterFrame={4}
            width={520}
          />
        </g>
      );
      break;

    case "5.3":
      content = (
        <g>
          <JohnnySunProp x={600} y={355} frame={globalFrame} scale={1.45} />
          <BenWallProp x={1275} y={655} scale={1.26} />
          <StickyNoteGag x={1495} y={335} text="TRASH HERE" tone="butter" rotationDeg={8} frame={localFrame} enterFrame={20} width={285} height={168} />
        </g>
      );
      break;

    case "5.4":
      content = (
        <g>
          <BurgerHostRig x={620} y={715} scale={1.18} frame={globalFrame} acting={hostActing} />
          {/* Galactus dog-bowl gag silhouette */}
          <g transform="translate(1320, 560)">
            <ShadowEdgePath d="M -90 120 L -70 -100 L 70 -100 L 90 120 Z" fill="#6B21A8" baseWidth={4.5} />
            <path d="M -110 -120 L -150 -240 L -50 -140 Z M 110 -120 L 150 -240 L 50 -140 Z" fill="#A855F7" stroke={WARM_INK} strokeWidth={4} />
            <circle cx={0} cy={-120} r={62} fill="#7E22CE" stroke={WARM_INK} strokeWidth={4.5} />
            <rect x={-165} y={132} width={150} height={60} rx={14} fill="#C83E37" stroke={WARM_INK} strokeWidth={4} />
            <text x={-90} y={165} textAnchor="middle" dominantBaseline="middle" fontFamily="'Archivo Black', sans-serif" fontSize={22} fontWeight={900} fill="#FFFDF8">WORLDS</text>
          </g>
          <AwkwardSilenceBeat x={890} y={445} frame={localFrame} triggerFrame={10} scale={1.3} />
        </g>
      );
      break;

    case "6.1":
      content = (
        <g>
          <SheriffStrangeRig x={600} y={710} scale={1.16} frame={globalFrame} acting={strangeActing} />
          <CutawayEvidenceCard
            x={1300}
            y={465}
            badgeText="DOOMSTADT VAULT"
            headline="HIDDEN RELIC"
            variant="dossier"
            width={520}
            frame={localFrame}
            enterFrame={10}
            rows={[
              { label: "ITEM", value: "INFINITY GAUNTLET", highlight: true },
              { label: "BOUND TO", value: "DOOMSTADT ONLY" },
              { label: "KEEPER", value: "SHERIFF STRANGE" },
            ]}
          />
        </g>
      );
      break;

    case "6.2":
      content = (
        <g>
          {[460, 740, 1180, 1460].map((tx, i) => (
            <g key={`th-${i}`} transform={`translate(${tx}, ${Math.min(590, 260 + localFrame * 4)})`}>
              <ShadowEdgeRect x={-48} y={-50} width={96} height={74} rx={18} fill="#94A3B8" baseWidth={4} />
              <polygon points="-48,-36 -86,-72 -58,-18" fill="#F8FAFC" stroke={WARM_INK} strokeWidth={3} />
              <polygon points="48,-36 86,-72 58,-18" fill="#F8FAFC" stroke={WARM_INK} strokeWidth={3} />
            </g>
          ))}
          <BurgerGodDoomRig x={960} y={Math.min(690, 510 + localFrame * 2)} scale={1.2} frame={globalFrame} acting={doomActing} />
        </g>
      );
      break;

    case "6.3":
      content = (
        <g>
          <PhoenixCyclopsRig
            x={580}
            y={660}
            scale={1.12}
            frame={globalFrame}
            flare={localFrame < dur * 0.56}
            acting={resolveActingState(localFrame, [{ atFrame: 0, expression: "confident", torsoLeanDeg: -3, headTiltDeg: -2, gesture: "point", transitionFrames: 6 }], 263)}
            ashProgress={localFrame > dur * 0.62 ? Math.min(1, (localFrame - dur * 0.62) / Math.max(40, dur * 0.34)) : 0}
          />
          <BurgerGodDoomRig x={1280} y={710} scale={1.18} frame={globalFrame} acting={doomActing} rightGesture="palmUpShrug" />
          <DeadpanReactionCallout x={1020} y={320} text="OOPS" stageMode="16x9" frame={localFrame} enterFrame={Math.round(dur * 0.45)} />
        </g>
      );
      break;

    case "6.4":
      content = (
        <g>
          <BurgerGodDoomRig x={620} y={710} scale={1.18} frame={globalFrame} acting={doomActing} />
          <SheriffStrangeRig x={1260} y={710} scale={1.18} frame={globalFrame} acting={strangeActing} ashProgress={Math.min(1, Math.max(0, (localFrame - 20) / Math.max(40, dur - 40)))} />
        </g>
      );
      break;

    case "7.1":
      content = (
        <g>
          <ReedRichardsRig x={560} y={715} scale={1.1} frame={globalFrame} acting={reedActing} />
          <MakerRig x={980} y={715} scale={1.08} frame={globalFrame} acting={makerActing} />
          <BlackPantherGauntletRig x={1440} y={715} scale={1.06} frame={globalFrame} acting={pantherActing} />
          <StickyNoteGag x={770} y={310} text="ZERO TRUST" tone="peach" rotationDeg={-4} frame={localFrame} enterFrame={14} width={290} height={166} />
        </g>
      );
      break;

    case "7.2":
      content = (
        <g>
          <ExplainerSpotlightDimmer frame={localFrame} enterFrame={0} maxOpacity={0.36} focusX={960} focusY={560} stageWidth={1920} stageHeight={1080} />
          <BurgerOwenRig x={640} y={720} scale={1.18} frame={globalFrame} acting={owenActing} starving />
          <RedPenCrossoutGag x={1290} y={455} wrongClaim="SCI-FI REACTOR" stampText="HUNGRY GUY" width={520} height={180} frame={localFrame} enterFrame={10} strikeStartFrame={34} stampStartFrame={48} />
        </g>
      );
      break;

    case "7.3":
      content = (
        <g>
          <BurgerMilesRig x={500} y={720} scale={1.12} frame={globalFrame} acting={milesActing} holdingBurger />
          <BurgerPeterRig x={905} y={725} scale={1.1} frame={globalFrame} acting={peterActing} />
          <CutawayEvidenceCard
            x={1400}
            y={465}
            badgeText="RECEIPT"
            headline="POCKET SNACK"
            variant="receipt"
            width={480}
            frame={localFrame}
            enterFrame={10}
            rows={[
              { label: "ITEM", value: "HAMBURGER" },
              { label: "AGE", value: "21 DAYS", highlight: true },
              { label: "CHEESE", value: "OPTIONAL" },
            ]}
          />
        </g>
      );
      break;

    case "7.4":
      content = (
        <g>
          <BurgerOwenRig x={880} y={715} scale={1.24} frame={globalFrame} acting={owenActing} chewing powerGlow />
          <FoilBurgerProp x={1120} y={625} scale={0.96} frame={globalFrame} biteTaken glowIntensity={0.95} />
          <DeadpanReactionCallout x={1350} y={335} text="WAY BETTER" stageMode="16x9" frame={localFrame} enterFrame={18} />
        </g>
      );
      break;

    case "8.1":
      content = (
        <g>
          <BenWallProp x={580} y={Math.max(460, 660 - localFrame * 1.1)} scale={1.22} />
          <ThanosRig x={1320} y={705} scale={1.14} frame={globalFrame} acting={thanosActing} />
        </g>
      );
      break;

    case "8.2":
      content = (
        <g>
          <BurgerGodDoomRig x={540} y={710} scale={1.14} frame={globalFrame} acting={doomActing} />
          {/* PG-13 stylized cartoon spine-piece pop (ZERO gore, ad-suitable!) */}
          <ThanosRig x={1120} y={710} scale={1.12} frame={globalFrame} acting={thanosActing} spineCutoutPop={Math.min(1, Math.max(0, (localFrame - 18) / 22))} />
          <StickyNoteGag x={1520} y={310} text="PG-13 CUTOUT" tone="butter" rotationDeg={6} frame={localFrame} enterFrame={26} width={280} height={162} />
        </g>
      );
      break;

    case "8.3":
      content = (
        <g>
          <BlackPantherGauntletRig x={580} y={710} scale={1.18} frame={globalFrame} acting={pantherActing} />
          <BurgerGodDoomRig x={1340} y={710} scale={1.18} frame={globalFrame} acting={doomActing} />
          <circle cx={960} cy={520} r={80 + (localFrame % 60) * 4} fill="none" stroke="#FDE047" strokeWidth={12} opacity={0.62} />
          <SelfDrawingAnnotation kind="arrow" frame={localFrame} startFrame={18} drawFrames={20} x1={760} y1={520} x2={1140} y2={520} color="#FDE047" strokeWidth={10} />
        </g>
      );
      break;

    case "8.4":
      // Continuity lock: Doom loses crown once Owen strips omnipotence here (crownDropped={true})!
      content = (
        <g>
          <MakerRig x={390} y={715} scale={1.06} frame={globalFrame} acting={makerActing} sliced />
          <ReedRichardsRig x={820} y={710} scale={1.12} frame={globalFrame} acting={reedActing} />
          <BurgerGodDoomRig x={1180} y={710} scale={1.12} frame={globalFrame} acting={doomActing} crownCracked crownDropped />
          <BurgerOwenRig x={1560} y={720} scale={1.06} frame={globalFrame} acting={owenActing} powerGlow />
        </g>
      );
      break;

    case "9.1":
      content = (
        <g>
          {[
            { cx: 420, cy: 260, r: 66, col: "#52E5A8" },
            { cx: 740, cy: 195, r: 52, col: "#FDE047" },
            { cx: 1180, cy: 215, r: 58, col: "#38BDF8" },
            { cx: 1510, cy: 290, r: 70, col: "#EC4899" },
          ].map((pl, i) => (
            <circle key={`ne-${i}`} cx={pl.cx} cy={pl.cy + Math.sin(globalFrame * 0.05 + i) * 10} r={pl.r} fill={pl.col} stroke={WARM_INK} strokeWidth={5} />
          ))}
          <ReedRichardsRig x={680} y={715} scale={1.14} frame={globalFrame} acting={reedActing} />
          <FamilySilhouetteCluster x={1080} y={665} scale={1.02} warm frame={globalFrame} />
          <BurgerOwenRig x={1440} y={725} scale={1.06} frame={globalFrame} acting={owenActing} powerGlow />
        </g>
      );
      break;

    case "9.2":
      content = (
        <g>
          <BurgerMilesRig x={640} y={715} scale={1.16} frame={globalFrame} acting={milesActing} holdingBurger={false} />
          <CutawayEvidenceCard
            x={1290}
            y={465}
            badgeText="PAID IN FULL"
            headline="EARTH-616 TRANSFER"
            variant="receipt"
            width={500}
            frame={localFrame}
            enterFrame={10}
            rows={[
              { label: "PAYMENT", value: "1 BURGER", highlight: true },
              { label: "MOVED", value: "MILES MORALES" },
              { label: "BONUS", value: "MOM REVIVED" },
            ]}
          />
        </g>
      );
      break;

    case "9.3":
      // PURE EMOTIONAL BEAT — ZERO comedic gags! Scar-free healed Doom + mask resting on table.
      content = (
        <g>
          <HealedDoomUnmaskedRig x={820} y={695} scale={1.26} frame={globalFrame} acting={resolveActingState(localFrame, [{ atFrame: 0, expression: "confident", torsoLeanDeg: 1, gesture: "chinRub", transitionFrames: 8 }], 93)} />
          <g transform="translate(1260, 745)">
            <ShadowEdgeRect x={-180} y={-20} width={360} height={36} rx={8} fill="#7C5A3E" baseWidth={4} />
            {/* Empty silver Doom mask resting on wooden table */}
            <ShadowEdgePath d="M -44 -20 L -38 -96 Q 0 -116 38 -96 L 44 -20 Z" fill="#C4CEDE" baseWidth={4} />
            <rect x={-24} y={-78} width={16} height={12} rx={3} fill="#18222F" />
            <rect x={8} y={-78} width={16} height={12} rx={3} fill="#18222F" />
          </g>
        </g>
      );
      break;

    case "9.4":
    default:
      content = (
        <g>
          {isEndScreenActive ? (
            <g>
              {/* Clean left-weighted end-screen layout leaving right-center clear for YouTube WatchNextEndScreen card */}
              <BurgerHostRig x={430} y={715} scale={1.12} frame={globalFrame} acting={hostActing} rightGesture="thumbsUpClear" />
              <text x={430} y={245} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={54} fontWeight={900} fill="#FFFDF8" stroke={WARM_INK} strokeWidth={10} paintOrder="stroke fill">
                WATCH NEXT
              </text>
              <rect x={1060} y={260} width={680} height={382} rx={24} fill="#1E293B" fillOpacity={0.34} stroke="#38BDF8" strokeWidth={5} strokeDasharray="16 12" />
            </g>
          ) : (
            <g>
              <BurgerHostRig x={480} y={715} scale={1.12} frame={globalFrame} acting={hostActing} rightGesture="thumbsUpClear" />
              <AnimatedTimelineStrip
                x={1240}
                y={435}
                heading="MCU ROADMAP"
                nodes={[
                  { tag: "DEC 2026", title: "DOOMSDAY", color: "#10B981" },
                  { tag: "DEC 2027", title: "SECRET WARS", color: "#38BDF8" },
                ]}
                itemFrames={[12, 54]}
                frame={localFrame}
                enterFrame={4}
                width={660}
                height={240}
              />
              <FoilBurgerProp x={1240} y={715} scale={0.78} frame={globalFrame} glowIntensity={0.8} />
            </g>
          )}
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
              panXTo: 12,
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
