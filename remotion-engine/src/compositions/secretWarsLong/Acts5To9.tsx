import React, { useId } from "react";
import { AbsoluteFill } from "remotion";
import { AmbientWorldFX } from "../../explainer25d/puppets/AmbientWorldFX";
import { RoverThorCorpsRig } from "../../explainer25d/puppets/BattleworldPuppetRigs";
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
  DoomIronFaceplateProp,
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
import { PatchworkEarthGlobeProp } from "../../explainer25d/puppets/SecretWarsPuppetRigs";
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
 * Acts5To9.tsx — Blocks 5.1..9.4 (20 blocks, 1920x1080 @ 30fps)
 * Final Cinematic Pass 2:
 * - True 4-plane parallax: bg (0.55x) + mid (0.85x) + hero (1.0x) + fg (1.32x, blur 3.0px)
 * - Continuity lock: once Owen removes Doom's crown in Block 8.4, Doom stays crownless!
 * - Block 8.2: Clean PG-13 stylized SVG spine-piece cutout (ZERO gore, ad-safe)
 * - Block 8.4: ~90px+ air gap between Reed's right hand & crownless Doom's left hand!
 * - Block 9.3: Grounded 4-leg Latverian table + unmistakable iron faceplate + arched window!
 * - Block 9.4: MCU Blueprint timeline + clean right-center WatchNextEndScreen clearance
 * ============================================================================ */

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

function makeBlockCam(blockId: string, dur: number): CameraChoreographySegment[] {
  const d = Math.max(48, dur);
  switch (blockId) {
    case "5.2":
      return [{ preset: "slowDreadCreep", startFrame: 0, durationFrames: d, fromZoom: 1.0, targetX: 0, targetY: -16, targetZoom: 1.09 }];
    case "5.4":
      return [{ preset: "slowDreadCreep", startFrame: 0, durationFrames: d, fromZoom: 1.0, targetX: -6, targetY: -18, targetZoom: 1.08 }];
    case "7.2":
      return [{ preset: "slowDreadCreep", startFrame: 0, durationFrames: d, fromZoom: 1.0, targetX: -12, targetY: -18, targetZoom: 1.08 }];
    case "7.3":
      return [{ preset: "slowDreadCreep", startFrame: 0, durationFrames: d, fromZoom: 1.0, targetX: 0, targetY: -16, targetZoom: 1.09 }];
    case "6.3":
    case "8.2":
      return [{ preset: "dutchShockSnap", startFrame: 0, durationFrames: d, targetX: 0, targetY: -14, targetZoom: 1.06, tiltSign: -1 }];
    case "9.3":
      return [{ preset: "slowDreadCreep", startFrame: 0, durationFrames: d, fromZoom: 1.02, targetX: 0, targetY: -18, targetZoom: 1.12 }];
    case "6.4":
    case "7.4":
      return [{ preset: "slowDreadCreep", startFrame: 0, durationFrames: d, fromZoom: 1.0, targetX: 0, targetY: -18, targetZoom: 1.12 }];
    case "8.4":
      return [
        { preset: "dutchShockSnap", startFrame: 0, durationFrames: Math.round(d * 0.35), targetX: 0, targetY: -16, targetZoom: 1.12, tiltSign: -1 },
        { preset: "slowDreadCreep", startFrame: Math.round(d * 0.35), durationFrames: Math.round(d * 0.65), fromZoom: 1.02, targetX: 0, targetY: -24, targetZoom: 1.1 },
      ];
    case "9.4":
      return [{ preset: "wideEstablish", startFrame: 0, durationFrames: d, targetX: -20, targetY: 0, targetZoom: 1.04 }];
    default:
      return [
        { preset: "wideEstablish", startFrame: 0, durationFrames: Math.round(d * 0.38), targetX: -24, targetY: 0, targetZoom: 1.05 },
        { preset: "whipPanToProp", startFrame: Math.round(d * 0.38), durationFrames: Math.round(d * 0.62), targetX: 68, targetY: -24, targetZoom: 1.14 },
      ];
  }
}

/** Act-specific mid-ground diorama architecture (0.85x parallax). */
const Acts5To9MidLayer: React.FC<{ act: number; blockId: string; frame: number; uid: string }> = ({
  act,
  blockId,
  frame,
  uid,
}) => {
  const lanternId = `ct-lt-${uid}`;
  if (act === 5 || act === 6) {
    // Subtle secondary castle masonry & lowered stained-glass side lancets
    return (
      <g opacity={0.62}>
        {[565, 1355].map((lx, i) => (
          <path
            key={`lanc-${i}`}
            d={`M ${lx - 38} ${LONG_HORIZON_Y - 12} L ${lx - 38} 345 Q ${lx} 255 ${lx + 38} 345 L ${lx + 38} ${LONG_HORIZON_Y - 12} Z`}
            fill="#3B4942"
            stroke="#CFA656"
            strokeWidth={3}
          />
        ))}
      </g>
    );
  }
  if (act === 7) {
    // Warm moody cellar stonework, riveted copper pipes & glowing amber lantern pool
    return (
      <g>
        <defs>
          <radialGradient id={lanternId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E5BA68" stopOpacity={0.44} />
            <stop offset="60%" stopColor="#C4863A" stopOpacity={0.14} />
            <stop offset="100%" stopColor="#C4863A" stopOpacity={0} />
          </radialGradient>
        </defs>
        {/* Subtle stone course lines on cellar rear wall */}
        {[240, 355, 470, 585, 690].map((sy, i) => (
          <line key={`cs-${i}`} x1={-80} y1={sy} x2={2000} y2={sy} stroke="#1D2A2B" strokeWidth={2.4} opacity={0.34} />
        ))}
        {/* Horizontal copper steam pipes + flanged joints */}
        <rect x={-120} y={195} width={2160} height={24} fill="#8A5738" stroke={WARM_INK} strokeWidth={3} />
        <line x1={-120} y1={202} x2={2040} y2={202} stroke="#C78A5B" strokeWidth={4} opacity={0.62} />
        {[260, 690, 1230, 1660].map((px, i) => (
          <rect key={`pf-${i}`} x={px - 10} y={187} width={20} height={40} rx={4} fill="#5C3B26" stroke={WARM_INK} strokeWidth={2.8} />
        ))}
        {/* Hanging brass cellar lantern & warm ambient pool */}
        <g transform={`translate(960, ${(220 + Math.sin(frame * 0.04) * 3).toFixed(1)})`}>
          <line x1={0} y1={-40} x2={0} y2={58} stroke={WARM_INK} strokeWidth={4} />
          <circle cx={0} cy={88} r={220} fill={`url(#${lanternId})`} />
          <rect x={-22} y={56} width={44} height={56} rx={8} fill="#DFB062" stroke={WARM_INK} strokeWidth={3.4} />
          <ellipse cx={0} cy={84} rx={9} ry={14} fill="#FFF2C2" />
        </g>
      </g>
    );
  }
  if (act === 8) {
    // Low smoky volcanic lava fissure glow band
    return (
      <g opacity={0.58}>
        <path
          d={`M -60 ${LONG_HORIZON_Y - 12} L 260 ${LONG_HORIZON_Y - 68} L 540 ${LONG_HORIZON_Y - 26} L 890 ${LONG_HORIZON_Y - 82} L 1220 ${LONG_HORIZON_Y - 34} L 1560 ${LONG_HORIZON_Y - 76} L 1980 ${LONG_HORIZON_Y - 18}`}
          fill="none"
          stroke="#DFAC68"
          strokeWidth={4}
          strokeLinecap="round"
          opacity={0.44 + Math.sin(frame * 0.08) * 0.14}
        />
      </g>
    );
  }
  // Act 9: Latverian arched balcony window, warm sunrise shafts & flanking oak bookshelves/scrolls
  if (blockId === "9.4") return null;
  return (
    <g>
      {/* Warm apricot diagonal sunbeams pouring across Latverian chamber */}
      <polygon points="740,145 1180,145 1480,1080 560,1080" fill="#F0DFC2" opacity={0.14} />
      {/* Interior chamber wall framing arched balcony window */}
      <path
        d={`M -160 -120 L 2080 -120 L 2080 ${LONG_HORIZON_Y + 4} L 1215 ${LONG_HORIZON_Y + 4} L 1215 395 A 255 255 0 0 0 705 395 L 705 ${LONG_HORIZON_Y + 4} L -160 ${LONG_HORIZON_Y + 4} Z`}
        fill="#4E4239"
        opacity={0.62}
      />
      {/* Carved stone arched balcony window trim (apex y=140, cleanly below y=115 watermark!) */}
      <path
        d={`M 705 ${LONG_HORIZON_Y} L 705 395 A 255 255 0 0 1 1215 395 L 1215 ${LONG_HORIZON_Y}`}
        fill="none"
        stroke="#C7BBA4"
        strokeWidth={24}
      />
      <path
        d={`M 705 ${LONG_HORIZON_Y} L 705 395 A 255 255 0 0 1 1215 395 L 1215 ${LONG_HORIZON_Y}`}
        fill="none"
        stroke={WARM_INK}
        strokeWidth={4}
      />
      {/* Flanking tall oak bookshelves & rolled scrolls */}
      {[125, 1525].map((bx, idx) => (
        <g key={`lsh-${idx}`} transform={`translate(${bx}, 210)`}>
          <ShadowEdgeRect x={0} y={0} width={268} height={LONG_HORIZON_Y - 210} rx={8} fill="#4A3528" baseWidth={4} />
          {[112, 232, 352, 468].map((sy, r) => (
            <g key={`lr-${r}`}>
              <rect x={16} y={sy} width={236} height={14} rx={2} fill="#36241B" stroke={WARM_INK} strokeWidth={2} />
              {[24, 62, 102, 148, 194].map((kx, b) =>
                r === 1 && b === 2 ? (
                  /* Rolled parchment scrolls */
                  <g key={`sc-${b}`} transform={`translate(${kx + 18}, ${sy - 20})`}>
                    <rect x={-16} y={-8} width={36} height={16} rx={7} fill="#E6DAC0" stroke={WARM_INK} strokeWidth={2.2} />
                    <rect x={-12} y={-24} width={36} height={16} rx={7} fill="#D9CBB0" stroke={WARM_INK} strokeWidth={2.2} />
                  </g>
                ) : (
                  <rect
                    key={`lb-${b}`}
                    x={kx}
                    y={sy - (48 + ((r * 11 + b * 9) % 26))}
                    width={28 + ((b + r) % 2) * 8}
                    height={48 + ((r * 11 + b * 9) % 26)}
                    rx={3}
                    fill={["#6E4842", "#4B6650", "#5C546B", "#9A7D4D", "#465E6E"][(b + r) % 5]}
                    stroke={WARM_INK}
                    strokeWidth={2.2}
                  />
                )
              )}
            </g>
          ))}
        </g>
      ))}
    </g>
  );
};

/** Blurred foreground framing silhouettes (1.32x parallax, blurPx: 3.0). */
const Acts5To9Foreground: React.FC<{ act: number }> = ({ act }) => {
  if (act === 5 || act === 6) {
    // Blurred outer stone castle pillar edges
    return (
      <g opacity={0.8}>
        <rect x={-160} y={-120} width={225} height={1320} fill="#2A2B26" />
        <rect x={1855} y={-120} width={225} height={1320} fill="#2A2B26" />
      </g>
    );
  }
  if (act === 7) {
    // Cellar timber beam & corner copper pipe
    return (
      <g opacity={0.82}>
        <rect x={-160} y={-90} width={2240} height={130} fill="#211A15" />
        <rect x={-160} y={975} width={440} height={220} rx={12} fill="#1E1814" />
        <rect x={1660} y={975} width={440} height={220} rx={12} fill="#1E1814" />
      </g>
    );
  }
  if (act === 8) {
    // Jagged volcanic rock silhouettes framing lower corners
    return (
      <g opacity={0.86}>
        <path d="M -180 1180 L -180 790 L 35 880 L 160 1010 L 360 1180 Z" fill="#1F1518" />
        <path d="M 2100 1180 L 2100 760 L 1880 865 L 1750 995 L 1560 1180 Z" fill="#1F1518" />
      </g>
    );
  }
  // Act 9: Carved Latverian balcony railing edge & soft olive foliage branch silhouettes
  return (
    <g opacity={0.82}>
      <rect x={-160} y={1000} width={2240} height={180} fill="#2A221C" />
      {[120, 310, 1610, 1800].map((bx, i) => (
        <rect key={`br-${i}`} x={bx} y={880} width={34} height={130} rx={6} fill="#362C24" />
      ))}
      <g fill="#2C3D2E">
        <ellipse cx={65} cy={125} rx={115} ry={46} transform="rotate(24 65 125)" />
        <ellipse cx={165} cy={82} rx={88} ry={34} transform="rotate(-12 165 82)" />
        <ellipse cx={1855} cy={135} rx={118} ry={48} transform="rotate(-22 1855 135)" />
        <ellipse cx={1750} cy={86} rx={85} ry={34} transform="rotate(14 1750 86)" />
      </g>
    </g>
  );
};

export const Acts5To9Renderer: React.FC<{
  block: LongBlockSpec;
  localFrame: number;
  globalFrame: number;
  isEndScreenActive: boolean;
}> = ({ block, localFrame, globalFrame, isEndScreenActive }) => {
  const uid = sanitizeId(useId());
  const dur = Math.max(48, block.endFrame - block.startFrame);
  const pal = WORLD_PALETTES_16X9[block.world];
  const camTrack = buildChoreographedCameraTrack(makeBlockCam(block.id, dur), {
    overscanPx: 260,
    stageWidth: LONG_WIDTH,
  });
  const bgBlurPx =
    block.id === "5.4" || block.id === "7.2"
      ? 2.6
      : evaluateCameraBgBlur(localFrame, camTrack.bgBlurSchedule);
  const motionStreak = evaluateCameraStreak(localFrame, camTrack.motionStreakSchedule);
  const deadpanPush =
    block.id === "5.4" || block.id === "7.2"
      ? computeComedicBeatPush(localFrame, 12, Math.max(30, dur - 20), "awkwardCreep")
      : null;

  // Acting cadence shifts every 2.0–3.0s (60–90f) with varied natural gestures (ZERO jazz-hands!)
  const doomActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: block.id === "8.4" ? "worried" : "smug", torsoLeanDeg: 2, gesture: "chinRub", transitionFrames: 8 },
    { atFrame: 75, expression: block.id === "8.4" ? "shocked" : "stern", torsoLeanDeg: -2, gesture: block.id === "5.2" ? "thumbsUpClear" : "point", transitionFrames: 8 },
    { atFrame: 155, expression: block.id === "8.4" ? "worried" : "confident", torsoLeanDeg: 2, gesture: "openExplain", transitionFrames: 8 },
  ], 201);
  const hostActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: block.id === "5.4" ? "deadpan" : "confident", deadpanFreeze: block.id === "5.4", torsoLeanDeg: 0, gesture: block.id === "9.4" ? "thumbsUpClear" : "chinRub", transitionFrames: 6 },
    { atFrame: 82, expression: block.id === "5.4" ? "deadpan" : "smug", deadpanFreeze: block.id === "5.4", torsoLeanDeg: 0, gesture: block.id === "9.4" ? "thumbsUpClear" : "point", transitionFrames: 6 },
  ], 203);
  const strangeActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "stern", torsoLeanDeg: -2, gesture: "chinRub", transitionFrames: 8 },
    { atFrame: 78, expression: "worried", torsoLeanDeg: 2.5, gesture: "point", transitionFrames: 8 },
  ], 207);
  const owenActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: block.id === "7.2" ? "worried" : "confident", torsoLeanDeg: -2, gesture: "chinRub", transitionFrames: 8 },
    { atFrame: 72, expression: "smug", torsoLeanDeg: 2.5, gesture: "propGrip", transitionFrames: 8 },
  ], 211);
  const milesActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "smug", torsoLeanDeg: 2.5, gesture: "propGrip", transitionFrames: 8 },
  ], 223);
  const peterActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "shocked", torsoLeanDeg: -3.5, sweatDrop: true, gesture: "facepalm", transitionFrames: 6 },
  ], 227);
  const thanosActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "stern", torsoLeanDeg: 2.5, gesture: "point", transitionFrames: 6 },
    { atFrame: 80, expression: "smug", torsoLeanDeg: -1.5, gesture: "point", transitionFrames: 8 },
  ], 229);
  const pantherActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "confident", torsoLeanDeg: 3.5, gesture: "propGrip", transitionFrames: 6 },
  ], 233);
  const reedActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "confident", torsoLeanDeg: -2, gesture: "point", transitionFrames: 8 },
    { atFrame: 80, expression: "stern", torsoLeanDeg: 1.5, gesture: "chinRub", transitionFrames: 8 },
  ], 239);
  const makerActing = resolveActingState(localFrame, [
    { atFrame: 0, expression: "smug", torsoLeanDeg: 2, gesture: "point", transitionFrames: 8 },
  ], 241);

  let standeeOverlay: React.ReactNode = null;
  let content: React.ReactNode = null;

  switch (block.id) {
    case "5.1":
      content = (
        <g>
          {/* Reused PatchworkEarthGlobeProp wrapped in matte PaperCutoutGroup + flanking memory cards */}
          <PaperCutoutGroup enableRim enableShadow rimWidth={2.2} rimColor="#F3EDE0" shadowDx={5} shadowDy={10} shadowBlur={6}>
            <PatchworkEarthGlobeProp x={960} y={445} radius={205} frame={globalFrame} />
          </PaperCutoutGroup>
          <TornPaperMemoryCard x={390} y={395} width={250} height={175} seed={51} rotationDeg={-6} frame={localFrame} enterFrame={10} innerBgColor="#465A69" caption="CIVIL WAR">
            <rect x={-90} y={-20} width={180} height={60} fill="#B85343" opacity={0.65} />
          </TornPaperMemoryCard>
          <TornPaperMemoryCard x={1530} y={395} width={250} height={175} seed={52} rotationDeg={5} frame={localFrame} enterFrame={18} innerBgColor="#4E3832" caption="DEADLANDS">
            <polygon points="-95,40 -25,-30 25,10 95,-40 95,55 -95,55" fill="#75443A" />
          </TornPaperMemoryCard>
          <AnimatedTimelineStrip
            x={960}
            y={795}
            heading="BATTLEWORLD DOMAINS"
            nodes={[
              { tag: "NORTH", title: "CIVIL WAR", color: "#3B628A" },
              { tag: "WEST", title: "APOCALYPSE", color: "#6E5A88" },
              { tag: "SOUTH", title: "DEADLANDS", color: "#B85343" },
            ]}
            itemFrames={[10, 42, 74]}
            frame={localFrame}
            enterFrame={4}
            width={760}
            height={200}
          />
        </g>
      );
      break;

    case "5.2":
      standeeOverlay = (
        <CardboardStandee3D frame={localFrame} triggerFrame={6} durationFrames={18} mode="popUpX" left={1085} top={275} width={560} height={380} showFloorShadow style={{ zIndex: 28 }}>
          <svg viewBox="0 0 560 380" style={{ width: "100%", height: "100%", overflow: "visible" }}>
            <AnimatedStepListCard
              x={280}
              y={190}
              title="PETTY HOA EDITS"
              items={[
                { label: "WIFE: SUE", detail: "REED'S MARRIAGE STOLEN", accent: "#B85343" },
                { label: "KIDS: HIS", detail: "FRANKLIN & VALERIA", accent: "#3B628A" },
                { label: "SCARRED FACE", detail: "STILL HIDDEN UNDER MASK", accent: "#4E7A5F" },
              ]}
              itemFrames={[10, 48, 86]}
              frame={localFrame}
              enterFrame={4}
              width={520}
            />
          </svg>
        </CardboardStandee3D>
      );
      content = (
        <g>
          <BurgerGodDoomRig x={545} y={710} scale={1.12} frame={globalFrame} acting={doomActing} rightGesture="thumbsUpClear" />
          <FamilySilhouetteCluster x={855} y={665} scale={0.92} warm frame={globalFrame} />
        </g>
      );
      break;

    case "5.3":
      content = (
        <g>
          <JohnnySunProp x={600} y={355} frame={globalFrame} scale={1.42} />
          {/* Cast floor shadow under Ben Grimm Wall */}
          <ellipse cx={1275} cy={834} rx={242} ry={24} fill="#1C1612" opacity={0.34} />
          <BenWallProp x={1275} y={635} scale={1.26} />
          {/* Angular cracked cardstock masonry boulders firmly anchoring the wall base */}
          <g transform="translate(1275, 822)">
            <polygon points="-238,14 -212,-28 -164,-18 -144,18" fill="#7D6C5A" stroke={WARM_INK} strokeWidth={3.6} strokeLinejoin="round" />
            <polygon points="-212,-28 -164,-18 -182,4" fill="#9E8B76" opacity={0.55} />
            <polygon points="-132,16 -96,-14 -42,-4 -24,20" fill="#6D5E4E" stroke={WARM_INK} strokeWidth={3.6} strokeLinejoin="round" />
            <polygon points="108,18 134,-20 184,-10 210,16" fill="#7D6C5A" stroke={WARM_INK} strokeWidth={3.6} strokeLinejoin="round" />
            <polygon points="182,16 206,-28 244,-14 252,18" fill="#6D5E4E" stroke={WARM_INK} strokeWidth={3.6} strokeLinejoin="round" />
            <polygon points="206,-28 244,-14 218,2" fill="#9E8B76" opacity={0.5} />
          </g>
          <StickyNoteGag x={1515} y={315} text="TRASH HERE" tone="butter" rotationDeg={7} frame={localFrame} enterFrame={20} width={280} height={162} />
        </g>
      );
      break;

    case "5.4":
      content = (
        <g transform={deadpanPush ? `translate(640, 560) scale(${deadpanPush.scale.toFixed(4)}) translate(-640, -560)` : undefined}>
          <BurgerHostRig x={595} y={715} scale={1.18} frame={globalFrame} acting={hostActing} />
          {/* Full horned cosmic Galactus silhouette on chain leash beside "WORLDS" dog bowl */}
          <g transform="translate(1335, 565)">
            <PaperCutoutGroup enableRim enableShadow rimWidth={2.0} rimColor="#F3EDE0" shadowDx={5} shadowDy={9} shadowBlur={5.5}>
              <ellipse cx={0} cy={196} rx={170} ry={22} fill="#18121E" opacity={0.34} />
              {/* Chain leash anchored to matte iron hitch post */}
              <rect x={-236} y={78} width={18} height={122} rx={5} fill="#50585C" stroke={WARM_INK} strokeWidth={3.6} />
              <path d="M -226 108 Q -156 146 -84 52" fill="none" stroke="#9AA4AB" strokeWidth={8} strokeDasharray="12 8" strokeLinecap="round" />
              {/* Armored Galactus boots & legs */}
              <ShadowEdgePath d="M -78 96 L -18 96 L -24 192 L -84 192 Z" fill="#46326E" baseWidth={4} />
              <ShadowEdgePath d="M 18 96 L 78 96 L 84 192 L 24 192 Z" fill="#46326E" baseWidth={4} />
              {/* Broad horned cosmic armored torso */}
              <ShadowEdgePath d="M -112 -96 L 112 -96 L 86 104 L -86 104 Z" fill="#5A3987" baseWidth={4.6} />
              <path d="M -76 -84 L -26 24 L 0 88 L 26 24 L 76 -84 Z" fill="#3C5482" stroke={WARM_INK} strokeWidth={3.2} />
              <ShadowEdgeRect x={-86} y={76} width={172} height={24} rx={6} fill="#344973" baseWidth={3.4} />
              {/* Broad purple shoulder armor */}
              <ShadowEdgePath d="M -138 -78 L -88 -124 L -70 -54 L -122 -34 Z" fill="#7C56A8" baseWidth={4} />
              <ShadowEdgePath d="M 138 -78 L 88 -124 L 70 -54 L 122 -34 Z" fill="#7C56A8" baseWidth={4} />
              {/* Iconic towering horned Galactus helmet */}
              <ShadowEdgePath d="M -68 -134 L -138 -254 L -94 -226 L -48 -154 L 48 -154 L 94 -226 L 138 -254 L 68 -134 Z" fill="#7C56A8" baseWidth={4.2} />
              <ShadowEdgePath d="M -54 -198 L 54 -198 L 48 -108 Q 0 -92 -48 -108 Z" fill="#4E3175" baseWidth={4.2} />
              <rect x={-12} y={-232} width={24} height={58} rx={4} fill="#7C56A8" stroke={WARM_INK} strokeWidth={3} />
              {/* Glowing cosmic eyes */}
              <polygon points="-36,-156 -10,-150 -14,-138 -34,-142" fill="#E6EEF5" />
              <polygon points="36,-156 10,-150 14,-138 34,-142" fill="#E6EEF5" />
              {/* "WORLDS" dog bowl */}
              <ShadowEdgePath d="M -205 198 L -185 138 L -55 138 L -35 198 Z" fill="#B85343" baseWidth={4.2} />
              <text x={-120} y={170} textAnchor="middle" dominantBaseline="middle" fontFamily="'Archivo Black', sans-serif" fontSize={22} fontWeight={900} fill="#FFFDF8">WORLDS</text>
            </PaperCutoutGroup>
          </g>
          <AwkwardSilenceBeat x={885} y={445} frame={localFrame} triggerFrame={10} scale={1.26} />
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
      standeeOverlay = (
        <CardboardStandee3D frame={localFrame} triggerFrame={4} durationFrames={20} mode="popUpX" left={700} top={180} width={520} height={620} showFloorShadow={false} style={{ zIndex: 28 }}>
          <svg viewBox="0 0 520 620" style={{ width: "100%", height: "100%", overflow: "visible" }}>
            <BurgerGodDoomRig x={260} y={325} scale={1.08} frame={globalFrame} acting={doomActing} />
          </svg>
        </CardboardStandee3D>
      );
      content = (
        <g>
          {/* Gold lightning bolts striking behind descending Thor Corps */}
          <path d="M 480 120 L 445 275 L 495 290 L 455 465 M 1440 125 L 1475 280 L 1425 295 L 1465 470" fill="none" stroke="#E5C675" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={0.78} />
          <PaperCutoutGroup enableRim enableShadow rimWidth={1.8} shadowDx={4} shadowDy={7} shadowBlur={4.5}>
            <RoverThorCorpsRig frame={globalFrame} x={450} y={Math.min(600, 310 + localFrame * 3.5)} scale={0.96} pose="hammer_strike" />
            <RoverThorCorpsRig frame={globalFrame} x={1470} y={Math.min(600, 310 + localFrame * 3.5)} scale={0.96} pose="banish_blast" flipX />
          </PaperCutoutGroup>
        </g>
      );
      break;

    case "6.3":
      content = (
        <g>
          <PhoenixCyclopsRig
            x={575}
            y={665}
            scale={1.12}
            frame={globalFrame}
            flare={localFrame < dur * 0.56}
            acting={resolveActingState(localFrame, [{ atFrame: 0, expression: "confident", torsoLeanDeg: -3, headTiltDeg: -2, gesture: "point", transitionFrames: 6 }], 263)}
            ashProgress={localFrame > dur * 0.62 ? Math.min(1, (localFrame - dur * 0.62) / Math.max(40, dur * 0.34)) : 0}
          />
          <BurgerGodDoomRig x={1285} y={710} scale={1.18} frame={globalFrame} acting={doomActing} rightGesture="chinRub" />
          <DeadpanReactionCallout x={1015} y={325} text="OOPS" stageMode="16x9" frame={localFrame} enterFrame={Math.round(dur * 0.45)} />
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
          <StickyNoteGag x={770} y={310} text="ZERO TRUST" tone="peach" rotationDeg={-4} frame={localFrame} enterFrame={14} width={290} height={162} />
        </g>
      );
      break;

    case "7.2":
      content = (
        <g transform={deadpanPush ? `translate(640, 560) scale(${deadpanPush.scale.toFixed(4)}) translate(-640, -560)` : undefined}>
          <ExplainerSpotlightDimmer frame={localFrame} enterFrame={0} maxOpacity={0.34} focusX={700} focusY={560} stageWidth={1920} stageHeight={1080} />
          <BurgerOwenRig x={620} y={720} scale={1.18} frame={globalFrame} acting={owenActing} starving />
          <DrawOnMarkerCallout
            frame={localFrame}
            startFrame={20}
            drawDurationFrames={22}
            circle={{ cx: 620, cy: 610, rx: 145, ry: 175 }}
            seed={72}
            color="#E5C675"
            strokeWidth={6}
          />
          <RedPenCrossoutGag x={1295} y={455} wrongClaim="SCI-FI REACTOR" stampText="HUNGRY GUY" width={520} height={176} frame={localFrame} enterFrame={10} strikeStartFrame={34} stampStartFrame={48} />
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
          <FoilBurgerProp x={1120} y={625} scale={0.96} frame={globalFrame} biteTaken glowIntensity={0.9} />
          <DeadpanReactionCallout x={1355} y={335} text="WAY BETTER" stageMode="16x9" frame={localFrame} enterFrame={18} />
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
          <BurgerGodDoomRig x={540} y={710} scale={1.16} frame={globalFrame} acting={doomActing} rightGesture="point" />
          <ThanosRig x={1145} y={710} scale={1.12} frame={globalFrame} acting={thanosActing} spineCutoutPop={Math.min(1, Math.max(0, (localFrame - 18) / 22))} />
          <StickyNoteGag x={1560} y={295} text="PG-13 CUTOUT" tone="butter" rotationDeg={5} frame={localFrame} enterFrame={26} width={275} height={156} />
        </g>
      );
      break;

    case "8.3":
      content = (
        <g>
          <BlackPantherGauntletRig x={580} y={710} scale={1.18} frame={globalFrame} acting={pantherActing} />
          <BurgerGodDoomRig x={1340} y={710} scale={1.18} frame={globalFrame} acting={doomActing} />
          <circle cx={960} cy={520} r={80 + (localFrame % 60) * 4} fill="none" stroke="#E5C675" strokeWidth={12} opacity={0.58} />
          <SelfDrawingAnnotation kind="arrow" frame={localFrame} startFrame={18} drawFrames={20} x1={760} y1={520} x2={1140} y2={520} color="#E5C675" strokeWidth={10} />
        </g>
      );
      break;

    case "8.4":
      // Continuity lock: Doom loses crown here (crownDropped={true}). Wide ~90px+ gap between Reed & Doom!
      content = (
        <g>
          <MakerRig x={320} y={715} scale={1.04} frame={globalFrame} acting={makerActing} sliced />
          <ReedRichardsRig x={700} y={710} scale={1.1} frame={globalFrame} acting={reedActing} leftGesture="openExplain" rightGesture="openExplain" />
          <BurgerGodDoomRig x={1235} y={710} scale={1.1} frame={globalFrame} acting={doomActing} crownCracked crownDropped />
          <BurgerOwenRig x={1610} y={720} scale={1.04} frame={globalFrame} acting={owenActing} powerGlow />
        </g>
      );
      break;

    case "9.1":
      content = (
        <g>
          {[
            { cx: 420, cy: 265, r: 62, col: "#68B894" },
            { cx: 740, cy: 215, r: 50, col: "#E5C675" },
            { cx: 1180, cy: 225, r: 54, col: "#7C9BB5" },
            { cx: 1510, cy: 285, r: 64, col: "#C26487" },
          ].map((pl, i) => (
            <circle key={`ne-${i}`} cx={pl.cx} cy={pl.cy + Math.sin(globalFrame * 0.05 + i) * 9} r={pl.r} fill={pl.col} stroke={WARM_INK} strokeWidth={4.5} />
          ))}
          <ReedRichardsRig x={665} y={715} scale={1.14} frame={globalFrame} acting={reedActing} />
          <FamilySilhouetteCluster x={1080} y={665} scale={1.02} warm frame={globalFrame} />
          <BurgerOwenRig x={1460} y={725} scale={1.06} frame={globalFrame} acting={owenActing} powerGlow />
        </g>
      );
      break;

    case "9.2":
      content = (
        <g>
          <BurgerMilesRig x={640} y={715} scale={1.16} frame={globalFrame} acting={milesActing} holdingBurger={false} />
          <CutawayEvidenceCard
            x={1295}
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
      // PURE EMOTIONAL BEAT — Grounded 4-leg matte-wood Latverian table + detailed unmistakable iron Doom faceplate!
      content = (
        <g>
          <TornPaperMemoryCard
            x={1355}
            y={295}
            width={220}
            height={165}
            seed={93}
            rotationDeg={4}
            frame={localFrame}
            enterFrame={12}
            paperColor="#EFE7D5"
            innerBgColor="#465A4E"
            caption="REED'S GIFT"
          >
            <text x={0} y={6} textAnchor="middle" dominantBaseline="middle" fontFamily="'Archivo Black', sans-serif" fontSize={22} fontWeight={900} fill="#F2ECDC">
              FORGIVEN
            </text>
          </TornPaperMemoryCard>
          <HealedDoomUnmaskedRig x={745} y={695} scale={1.24} frame={globalFrame} acting={resolveActingState(localFrame, [{ atFrame: 0, expression: "confident", torsoLeanDeg: 1, gesture: "chinRub", transitionFrames: 8 }], 93)} />
          {/* Grounded matte-wood Latverian table WITH 4 REAL LEGS + floor cast shadow */}
          <g transform="translate(1285, 765)">
            <ellipse cx={0} cy={176} rx={228} ry={22} fill="#1E1510" opacity={0.38} />
            {/* Rear table legs */}
            <ShadowEdgeRect x={-162} y={24} width={28} height={140} rx={4} fill="#3B2518" baseWidth={3.6} />
            <ShadowEdgeRect x={134} y={24} width={28} height={140} rx={4} fill="#3B2518" baseWidth={3.6} />
            {/* Front table legs */}
            <ShadowEdgeRect x={-194} y={32} width={34} height={154} rx={5} fill="#523421" baseWidth={4.2} />
            <ShadowEdgeRect x={160} y={32} width={34} height={154} rx={5} fill="#523421" baseWidth={4.2} />
            {/* Carved front apron & cross-stretcher */}
            <ShadowEdgeRect x={-164} y={132} width={328} height={14} rx={4} fill="#3B2518" baseWidth={3.0} />
            <ShadowEdgeRect x={-200} y={8} width={400} height={36} rx={6} fill="#5D3B26" baseWidth={4.2} />
            {/* Perspective matte-wood tabletop */}
            <ShadowEdgePath d="M -226 -10 L 226 -10 L 194 -44 L -194 -44 Z" fill="#7D5438" baseWidth={4.2} />
            {/* Muted burgundy velvet cloth runner resting on tabletop */}
            <polygon points="-78,-44 78,-44 92,-10 -92,-10" fill="#6E353A" stroke={WARM_INK} strokeWidth={2.6} />
            <rect x={-92} y={-10} width={184} height={32} rx={3} fill="#5B2B30" stroke={WARM_INK} strokeWidth={2.6} />
            <line x1={-84} y1={16} x2={84} y2={16} stroke="#CFA656" strokeWidth={2.8} />
            {/* Detailed unmistakable paper-cut Doctor Doom iron faceplate resting cleanly on velvet runner */}
            <DoomIronFaceplateProp x={0} y={-30} scale={1.12} rotationDeg={-5} />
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
              <BurgerHostRig x={430} y={715} scale={1.12} frame={globalFrame} acting={hostActing} rightGesture="thumbsUpClear" />
              <text x={430} y={245} textAnchor="middle" fontFamily="'Archivo Black', sans-serif" fontSize={54} fontWeight={900} fill="#F5EFE0" stroke={WARM_INK} strokeWidth={10} paintOrder="stroke fill">
                WATCH NEXT
              </text>
              <rect x={1060} y={260} width={680} height={382} rx={24} fill="#1E293B" fillOpacity={0.34} stroke="#7C9BB5" strokeWidth={5} strokeDasharray="16 12" />
            </g>
          ) : (
            <g>
              <BurgerHostRig x={480} y={715} scale={1.12} frame={globalFrame} acting={hostActing} rightGesture="thumbsUpClear" />
              <AnimatedTimelineStrip
                x={1240}
                y={435}
                heading="MCU ROADMAP"
                nodes={[
                  { tag: "DEC 2026", title: "DOOMSDAY", color: "#4E7A5F" },
                  { tag: "DEC 2027", title: "SECRET WARS", color: "#507896" },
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
        foregroundLayer={<Acts5To9Foreground act={block.act} />}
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
              panXTo: 12,
              panYFrom: 0,
              panYTo: 0,
            }}
            watermark={null}
          >
            <g />
          </PuppetStage16x9>
        </ParallaxPlane>
        <ParallaxPlane depth="mid" zIndex={9}>
          <Acts5To9MidLayer act={block.act} blockId={block.id} frame={globalFrame} uid={uid} />
          {block.act === 8 ? (
            <AmbientWorldFX
              layers={["ember_drift", "ash_fall", "smoke_plumes"]}
              width={LONG_WIDTH}
              height={LONG_HEIGHT}
              frame={globalFrame}
              color="#DFAC68"
              secondaryColor="#C9B8A4"
              opacity={0.72}
              planeMultiplier={0.75}
            />
          ) : null}
        </ParallaxPlane>
        <ParallaxPlane depth="hero" zIndex={14}>
          {content}
        </ParallaxPlane>
      </VirtualCamera25D>
      {standeeOverlay}
    </AbsoluteFill>
  );
};
