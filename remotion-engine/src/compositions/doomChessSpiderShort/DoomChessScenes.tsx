import React, { useId } from "react";
import {
  AE_CAMERA_EASINGS,
  type CameraKeyframe,
  worldPointToCameraOffset,
} from "../../explainer25d/puppets/cameraCraft";
import {
  DrawOnMarkerCallout,
  PASTEL_CRAFT_PALETTES,
  TornPaperMemoryCard,
} from "../../explainer25d/puppets/PaperCraftPrimitives";
import {
  ParallaxPlane,
  VirtualCamera25D,
} from "../../explainer25d/puppets/VirtualCamera25D";
import {
  WARM_INK,
  clamp,
  lerp,
  popOvershoot,
} from "../../explainer25d/puppets/puppetCraft";
import {
  CaptainAmericaPaperPuppet,
  CinemaAudienceRow,
  DetailedPastelGlobe,
  DoctorDoomPaperPuppet,
  DoctorStrangePaperPuppet,
  HeroChessPiece,
  MemoryScrapArt,
  OpenChessGuideBook,
  SpiderManPaperPuppet,
  SymbioteTaperedTendril,
  TiltedChessboard,
  TinyCornerSpider,
  VenomPaperRig,
  getChessTileCenter,
  getSpiderManHandWorldCoords,
} from "./DoomChessPuppets";
import type { DoomChessSceneId } from "./timelineData";

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

/* ============================================================================
 * SHARED PAPER SKY BACKDROP (GENEROUS >= 480px OVERSCAN BLEED)
 * ============================================================================ */

const PaperSkyBackdrop: React.FC<{
  top: string;
  bottom: string;
  accent?: string;
  showStars?: boolean;
}> = ({ top, bottom, accent, showStars = false }) => {
  const uid = sanitizeSvgId(useId());
  const gradId = `sky-${uid}`;
  const glowId = `glow-${uid}`;
  const stars = [
    [90, 210, 3.2],
    [260, 140, 2.4],
    [430, 290, 2.8],
    [620, 175, 3.5],
    [820, 260, 2.2],
    [960, 190, 3.0],
    [180, 420, 2.0],
    [760, 410, 2.6],
    [540, 95, 2.2],
    [320, 510, 2.1],
    [880, 490, 2.5],
    [40, 560, 2.2],
  ];

  return (
    <g>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={top} />
          <stop offset="100%" stopColor={bottom} />
        </linearGradient>
        {accent ? (
          <radialGradient id={glowId} cx="50%" cy="48%" r="52%">
            <stop offset="0%" stopColor={accent} stopOpacity={0.22} />
            <stop offset="55%" stopColor={accent} stopOpacity={0.08} />
            <stop offset="100%" stopColor={accent} stopOpacity={0} />
          </radialGradient>
        ) : null}
      </defs>
      {/* Generous overscan bleed so deep pans/zooms never reveal blank frame edges */}
      <rect x={-480} y={-480} width={2040} height={2880} fill={`url(#${gradId})`} />
      {accent ? (
        <rect x={-480} y={-480} width={2040} height={2880} fill={`url(#${glowId})`} />
      ) : null}
      {showStars
        ? stars.map(([sx, sy, sr], idx) => (
            <circle
              key={`st-${idx}`}
              cx={sx}
              cy={sy}
              r={sr}
              fill="#F5EEE0"
              opacity={0.45 + (idx % 3) * 0.14}
            />
          ))
        : null}
    </g>
  );
};

/* Deterministic soft atmospheric floating paper dust motes (no Math.random, no % strobe) */
const FloatingPaperMotes: React.FC<{ frame: number; color?: string; count?: number }> = ({
  frame,
  color = "#F3EDE0",
  count = 10,
}) => {
  const motes: React.ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const baseX = 80 + ((i * 197) % 920);
    const baseY = 180 + ((i * 263) % 1280);
    const x = baseX + Math.sin(frame * 0.018 + i * 1.3) * 26;
    const y = baseY - ((frame * 0.25 + i * 71) % 240) + 120;
    const r = 3 + (i % 3) * 1.8;
    const op = 0.16 + 0.1 * Math.sin(frame * 0.03 + i * 2.1);
    motes.push(<circle key={`mote-${i}`} cx={x.toFixed(1)} cy={y.toFixed(1)} r={r} fill={color} opacity={op.toFixed(2)} />);
  }
  return <g pointerEvents="none">{motes}</g>;
};

/* Stepped 6fps deterministic organic paper-boil helper (Math.floor(frame / 5), zero modulo flicker!) */
const PaperBoilGroup: React.FC<{
  frame: number;
  seed?: number;
  ampDeg?: number;
  ampPx?: number;
  children: React.ReactNode;
}> = ({ frame, seed = 1, ampDeg = 0.65, ampPx = 1.1, children }) => {
  const step = Math.floor(frame / 5);
  const dx = Math.sin(step * 2.13 + seed * 1.7) * ampPx;
  const dy = Math.cos(step * 1.87 + seed * 2.3) * ampPx;
  const rot = Math.sin(step * 1.49 + seed * 3.1) * ampDeg;
  return (
    <g
      transform={`translate(${dx.toFixed(2)} ${dy.toFixed(2)}) rotate(${rot.toFixed(2)})`}
    >
      {children}
    </g>
  );
};

/* Helper: crisp die-cut sticker label (zero black pills, zero corner badges) */
const PaperStickerTag: React.FC<{
  x: number;
  y: number;
  text: string;
  frame: number;
  enterFrame: number;
  bgColor?: string;
  textColor?: string;
  rotateDeg?: number;
  fontSize?: number;
}> = ({
  x,
  y,
  text,
  frame,
  enterFrame,
  bgColor = "#F3EDE0",
  textColor = WARM_INK,
  rotateDeg = -4,
  fontSize = 26,
}) => {
  if (frame < enterFrame) return null;
  const s = popOvershoot(frame, enterFrame, 12);
  const op = clamp((frame - enterFrame) / 5, 0, 1);
  const w = Math.max(118, text.length * fontSize * 0.72 + 44);
  const h = fontSize + 28;
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${rotateDeg}) scale(${s.toFixed(3)})`}
      opacity={op}
    >
      <rect x={-w / 2 + 4} y={-h / 2 + 6} width={w} height={h} rx={12} fill="#1D161A" opacity={0.34} />
      <rect
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={h}
        rx={12}
        fill={bgColor}
        stroke={WARM_INK}
        strokeWidth={4}
      />
      <text
        x={0}
        y={fontSize * 0.34}
        textAnchor="middle"
        fontFamily="ArchivoBlack, Anton, Montserrat, sans-serif"
        fontSize={fontSize}
        fontWeight={900}
        letterSpacing="0.05em"
        fill={textColor}
      >
        {text}
      </text>
    </g>
  );
};

/* ============================================================================
 * SCENE 1: poster_zoom (0..354) — sage_chess diorama -> macro tiny spider
 * ============================================================================ */

const POSTER_ZOOM_KFS: readonly CameraKeyframe[] = [
  // f0..33 (0.0-1.1s): tight low-angle hook w/ -2.5° Dutch tilt settling smoothly to 0° (clears SABLE EXPLAINS!)
  { frame: 0, ...worldPointToCameraOffset(540, 815), zoom: 1.3, rotate: -2.5 },
  { frame: 33, ...worldPointToCameraOffset(540, 800), zoom: 1.22, rotate: 0.0, easing: "aeSmoothGlide" },
  // f33..72: diagonal sweep (spider clear above "ON")
  { frame: 72, ...worldPointToCameraOffset(485, 895), zoom: 1.32, rotate: -0.6, easing: "aeSmoothGlide" },
  // f72..108 (2.4-3.6s): crisp snap zoom toward lower-left as spider scuttles out of shadow!
  { frame: 108, ...worldPointToCameraOffset(295, 1110), zoom: 1.72, rotate: -0.8, easing: "aeSnapZoom" },
  // f108..205: smooth pull & editorial glide ("Everyone stared at the chess pieces...")
  { frame: 142, ...worldPointToCameraOffset(520, 845), zoom: 1.48, rotate: 0.4, easing: "aeSmoothGlide" },
  { frame: 205, ...worldPointToCameraOffset(485, 845), zoom: 1.66, rotate: 0.5, easing: "aeSmoothGlide" },
  // f205..354: match-dive onto corner spider black square (rook pushed cleanly above SABLE EXPLAINS!)
  { frame: 248, ...worldPointToCameraOffset(232, 1138), zoom: 3.04, rotate: -1.0, easing: "aeMatchDive" },
  { frame: 354, ...worldPointToCameraOffset(230, 1134), zoom: 3.14, rotate: -0.5, easing: "aeMicroSettle" },
];

const PosterZoomScene: React.FC<{ globalFrame: number }> = ({ globalFrame }) => {
  const pal = PASTEL_CRAFT_PALETTES.sage_chess;
  const pulse = 0.5 + 0.5 * Math.sin(globalFrame * 0.14);
  const cornerSpiderPos = getChessTileCenter(540, 980, 0.92, 4, 0);

  // Opening hook kinematics:
  // 1) Towering Doom rises smoothly (+110px -> 0) from behind horizon across f0..28
  const doomRiseT = AE_CAMERA_EASINGS.aeSmoothGlide(clamp(globalFrame / 28, 0, 1));
  const doomOffsetY = lerp(110, 0, doomRiseT);

  // 2) Title ribbon stamps down via popOvershoot(globalFrame, 4, 14) (peeking cleanly at f0!)
  const titleScale = globalFrame < 4 ? 0.78 : popOvershoot(globalFrame, 4, 14);
  const titleOp = clamp(0.6 + globalFrame / 10, 0, 1) * clamp(1 - (globalFrame - 140) / 40, 0, 1);

  // 3) Staggered 3f hero chess piece drop cascade (Thor f=8 -> Loki f=11 -> Cap f=14 -> Strange f=17)
  const getDrop = (startF: number) => {
    const t = clamp((globalFrame - startF) / 11, 0, 1);
    const eased = AE_CAMERA_EASINGS.aeSnapZoom(t);
    const offsetY = (1 - eased) * -170;
    const dustT = clamp((globalFrame - (startF + 5)) / 14, 0, 1);
    const showDust = globalFrame >= startF + 5 && dustT < 1;
    return { offsetY, dustT, showDust, visible: globalFrame >= startF - 2 };
  };
  const thorDrop = getDrop(8);
  const lokiDrop = getDrop(11);
  const capDrop = getDrop(14);
  const strangeDrop = getDrop(17);

  // 4) Warm diagonal paper spotlight sweep during f33..78
  const sweepT = clamp((globalFrame - 30) / 48, 0, 1);
  const sweepX = lerp(980, -220, sweepT);

  // 5) Tiny corner spider scuttles 2 steps out of the diagonal shadow onto black square (f72..106)
  const scuttleT = AE_CAMERA_EASINGS.aeSmoothGlide(clamp((globalFrame - 72) / 34, 0, 1));
  const spiderStartX = cornerSpiderPos.x - 36;
  const spiderStartY = cornerSpiderPos.y + 20;
  const spiderX = globalFrame < 72 ? spiderStartX : lerp(spiderStartX, cornerSpiderPos.x, scuttleT);
  const spiderY = globalFrame < 72 ? spiderStartY : lerp(spiderStartY, cornerSpiderPos.y, scuttleT);
  const spiderStepTilt =
    globalFrame >= 72 && globalFrame <= 106 ? Math.sin(globalFrame * 0.65) * 9 : -12;

  const renderDustPuff = (cx: number, cy: number, dustT: number) => (
    <g opacity={((1 - dustT) * 0.65).toFixed(2)} pointerEvents="none">
      <ellipse cx={cx - 18 - dustT * 28} cy={cy + 6} rx={12 + dustT * 18} ry={6 + dustT * 8} fill="#F3EDE0" />
      <ellipse cx={cx + 18 + dustT * 28} cy={cy + 6} rx={12 + dustT * 18} ry={6 + dustT * 8} fill="#E7DFCA" />
    </g>
  );

  return (
    <VirtualCamera25D
      keyframes={POSTER_ZOOM_KFS}
      frame={globalFrame}
      backgroundColor={pal.skyTop}
    >
      <ParallaxPlane depth="bg" blurPx={1.5}>
        <PaperSkyBackdrop top={pal.skyTop} bottom={pal.skyBottom} accent={pal.accentSecondary} />
        <path
          d="M -180 1420 L -180 280 Q 120 120 420 280 L 420 1420 Z"
          fill="#425140"
          opacity={0.48}
        />
        <path
          d="M 640 1420 L 640 240 Q 960 90 1280 240 L 1280 1420 Z"
          fill="#3B4939"
          opacity={0.5}
        />
        <rect x={-480} y={1180} width={2040} height={1100} fill="#3A291F" />
        <line x1={-480} y1={1180} x2={1560} y2={1180} stroke="#5B4232" strokeWidth={8} />
      </ParallaxPlane>

      <ParallaxPlane depth="mid">
        {/* Towering Doom rises dramatically from behind the horizon across f0..28 */}
        <g transform={`translate(0 ${doomOffsetY.toFixed(1)})`}>
          <DoctorDoomPaperPuppet
            x={540}
            y={535}
            scale={1.92}
            frame={globalFrame}
            pose="scheming_reach"
            expression="scheming"
            bustOnly
          />
        </g>
      </ParallaxPlane>

      <ParallaxPlane depth="hero">
        <TiltedChessboard
          x={540}
          y={980}
          scale={0.92}
          highlightCornerSquare={globalFrame >= 210}
          pulse={pulse}
        />

        {/* Sweeping warm diagonal paper spotlight across the gleaming tiles (f33..78) */}
        {globalFrame >= 28 && globalFrame <= 82 ? (
          <polygon
            points={`${sweepX.toFixed(0)},660 ${(sweepX + 190).toFixed(0)},660 ${(sweepX - 110).toFixed(0)},1240 ${(sweepX - 300).toFixed(0)},1240`}
            fill="#F7E8C2"
            opacity={0.18 * Math.sin(sweepT * Math.PI)}
            pointerEvents="none"
          />
        ) : null}

        {/* Back pieces + staggered 3f cascade drop with cream paper dust puffs */}
        <HeroChessPiece kind="rook" x={285} y={805} scale={0.76} tone="ebony" frame={globalFrame} />
        {thorDrop.visible ? (
          <g>
            <HeroChessPiece kind="thor" x={392} y={886 + thorDrop.offsetY} scale={0.86} tone="cream" frame={globalFrame} />
            {thorDrop.showDust ? renderDustPuff(392, 886, thorDrop.dustT) : null}
          </g>
        ) : null}
        {lokiDrop.visible ? (
          <g>
            <HeroChessPiece kind="loki" x={510} y={856 + lokiDrop.offsetY} scale={0.84} tone="ebony" frame={globalFrame} />
            {lokiDrop.showDust ? renderDustPuff(510, 856, lokiDrop.dustT) : null}
          </g>
        ) : null}
        {capDrop.visible ? (
          <g>
            <HeroChessPiece kind="cap" x={630} y={890 + capDrop.offsetY} scale={0.88} tone="cream" frame={globalFrame} />
            {capDrop.showDust ? renderDustPuff(630, 890, capDrop.dustT) : null}
          </g>
        ) : null}
        {strangeDrop.visible ? (
          <g>
            <HeroChessPiece kind="strange" x={765} y={842 + strangeDrop.offsetY} scale={0.82} tone="ebony" frame={globalFrame} />
            {strangeDrop.showDust ? renderDustPuff(765, 842, strangeDrop.dustT) : null}
          </g>
        ) : null}
        <HeroChessPiece kind="pawn" x={450} y={1025} scale={0.74} tone="ebony" frame={globalFrame} />
        <HeroChessPiece kind="pawn" x={685} y={1035} scale={0.76} tone="cream" frame={globalFrame} />

        {/* Embossed AVENGERS DOOMSDAY paper-cut title ribbon shifted down cleanly below SABLE EXPLAINS */}
        <g
          transform={`translate(540 352) scale(${(titleScale * 0.9).toFixed(3)})`}
          opacity={titleOp}
        >
          <rect x={-260} y={-50} width={520} height={100} rx={12} fill="#2A3A2E" stroke="#83BA99" strokeWidth={4} />
          <text
            x={0}
            y={-8}
            textAnchor="middle"
            fontFamily="InstrumentSans, Montserrat, sans-serif"
            fontSize={22}
            fontWeight={800}
            letterSpacing="0.24em"
            fill="#C7DACB"
          >
            AVENGERS
          </text>
          <text
            x={0}
            y={34}
            textAnchor="middle"
            fontFamily="ArchivoBlack, Anton, Montserrat, sans-serif"
            fontSize={44}
            fontWeight={900}
            letterSpacing="0.06em"
            fill="#E5B94C"
            stroke={WARM_INK}
            strokeWidth={2}
          >
            DOOMSDAY
          </text>
        </g>

        {/* Sweeping dramatic diagonal shadow of Doom's King toward the bottom-left black square */}
        <polygon
          points={`440,770 610,770 ${lerp(390, 295, doomRiseT).toFixed(0)},1180 ${lerp(240, 120, doomRiseT).toFixed(0)},1150`}
          fill="#151814"
          opacity={0.34}
        />

        {/* Tiny corner spider scuttles 2 steps out of shadow onto bottom-left BLACK square */}
        <TinyCornerSpider
          x={spiderX}
          y={spiderY}
          scale={0.7}
          frame={globalFrame}
          rotateDeg={spiderStepTilt}
        />

        {/* Mustard hand-drawn marker circle + curved arrow w/ stepped 6fps paper boil */}
        <PaperBoilGroup frame={globalFrame} seed={4} ampDeg={0.35} ampPx={0.9}>
          <DrawOnMarkerCallout
            frame={globalFrame}
            startFrame={226}
            drawDurationFrames={28}
            color="#E5B94C"
            strokeWidth={7.5}
            circle={{ cx: cornerSpiderPos.x, cy: cornerSpiderPos.y, rx: 56, ry: 42, wobble: 0.06 }}
            arrow={{
              fromX: cornerSpiderPos.x + 148,
              fromY: cornerSpiderPos.y - 96,
              toX: cornerSpiderPos.x + 54,
              toY: cornerSpiderPos.y - 24,
              curveOffset: -36,
              headSize: 20,
            }}
            seed={4}
          />
        </PaperBoilGroup>
      </ParallaxPlane>

      <ParallaxPlane depth="fg" blurPx={3.2}>
        {/* Slightly blurred foreground chess piece silhouette grazing lower-right during opening push */}
        <g opacity={clamp(1 - (globalFrame - 150) / 40, 0, 0.72)} transform="translate(940 1255) scale(1.9)">
          <path
            d="M -38 20 L -24 -120 L -42 -136 L -42 -162 L -16 -162 L -16 -144 L -4 -144 L -4 -162 L 16 -162 L 16 -144 L 28 -144 L 28 -162 L 42 -162 L 42 -136 L 24 -120 L 38 20 Z"
            fill="#1D221E"
          />
        </g>
        <FloatingPaperMotes frame={globalFrame} color="#E9DFC5" count={10} />
      </ParallaxPlane>
    </VirtualCamera25D>
  );
};

/* ============================================================================
 * SCENE 2: offboard_spidey (354..432) — hero pieces left, Spidey off-board right
 * ============================================================================ */

const OFFBOARD_KFS: readonly CameraKeyframe[] = [
  { frame: 0, ...worldPointToCameraOffset(465, 895), zoom: 1.32, rotate: -0.9 },
  { frame: 48, ...worldPointToCameraOffset(515, 845), zoom: 1.04, rotate: 0.2, easing: "aeSmoothGlide" },
  { frame: 78, ...worldPointToCameraOffset(520, 840), zoom: 1.0, rotate: 0.0, easing: "aeMicroSettle" },
];

const OffboardSpideyScene: React.FC<{ localFrame: number; globalFrame: number }> = ({
  localFrame,
  globalFrame,
}) => {
  const pal = PASTEL_CRAFT_PALETTES.sage_chess;
  // Scaled up ~1.16x more (board ~0.96, Spidey ~1.62) filling 9:16 richly!
  const boardX = 330;
  const boardY = 980;
  const boardScale = 0.96;
  const emptyBlackTile = getChessTileCenter(boardX, boardY, boardScale, 4, 4);
  const scratchAntic = globalFrame >= 354 && globalFrame < 362 ? -4 * Math.sin(((globalFrame - 354) / 8) * Math.PI) : 0;

  return (
    <VirtualCamera25D
      keyframes={OFFBOARD_KFS}
      frame={localFrame}
      backgroundColor={pal.skyTop}
    >
      <ParallaxPlane depth="bg" blurPx={1.8}>
        <PaperSkyBackdrop top="#35433C" bottom="#63614F" accent="#C8936C" />
        <g opacity={0.48}>
          <DoctorDoomPaperPuppet
            x={475}
            y={465}
            scale={2.48}
            frame={globalFrame}
            pose="scheming_reach"
            expression="scheming"
            bustOnly
            enableCutout={false}
          />
        </g>
        <rect x={-480} y={1180} width={2040} height={1120} fill="#4F382B" />
        <line x1={-480} y1={1180} x2={1560} y2={1180} stroke="#7A5A45" strokeWidth={8} />
        <path
          d="M -200 1320 L 1280 1320 M -200 1460 L 1280 1460 M -200 1620 L 1280 1620"
          stroke="#3B2920"
          strokeWidth={4}
          opacity={0.45}
        />
      </ParallaxPlane>

      <ParallaxPlane depth="mid">
        <TiltedChessboard
          x={boardX}
          y={boardY}
          scale={boardScale}
          highlightCornerSquare
          highlightTile={{ row: 4, col: 4 }}
          pulse={0.75}
        />
        <HeroChessPiece kind="thor" x={168} y={875} scale={0.96} tone="cream" frame={globalFrame} />
        <HeroChessPiece kind="cap" x={315} y={905} scale={1.0} tone="ebony" frame={globalFrame} />
        <HeroChessPiece kind="strange" x={468} y={865} scale={0.96} tone="cream" frame={globalFrame} />
        <HeroChessPiece kind="loki" x={250} y={1040} scale={0.92} tone="ebony" frame={globalFrame} />
      </ParallaxPlane>

      <ParallaxPlane depth="hero">
        <g transform={`translate(0 ${scratchAntic.toFixed(1)})`}>
          <SpiderManPaperPuppet
            x={760}
            y={855}
            scale={1.62}
            frame={globalFrame}
            variant="classic"
            pose="scratch_head"
            expression="curious"
            expressionChangeFrame={globalFrame >= 362 ? 362 : undefined}
            facing="left"
          />
        </g>

        <PaperBoilGroup frame={globalFrame} seed={19} ampDeg={0.4} ampPx={0.9}>
          <DrawOnMarkerCallout
            frame={localFrame}
            startFrame={18}
            drawDurationFrames={22}
            color="#E5B94C"
            strokeWidth={8}
            circle={{ cx: emptyBlackTile.x, cy: emptyBlackTile.y, rx: 56, ry: 30, wobble: 0.05 }}
            arrow={{
              fromX: 655,
              fromY: 1126,
              toX: emptyBlackTile.x + 58,
              toY: emptyBlackTile.y + 6,
              curveOffset: -26,
              headSize: 22,
            }}
            seed={19}
          />
        </PaperBoilGroup>

        <PaperStickerTag
          x={565}
          y={580}
          text="?"
          frame={localFrame}
          enterFrame={22}
          bgColor="#E5B94C"
          textColor={WARM_INK}
          rotateDeg={9}
          fontSize={52}
        />
      </ParallaxPlane>

      <ParallaxPlane depth="fg" blurPx={2.6}>
        {/* Larger dark wooden table edge + corner pawn silhouette eliminating empty brown void */}
        <polygon points="-240,1480 420,1480 340,1980 -240,1980" fill="#2A1D16" opacity={0.86} />
        <g transform="translate(105 1510) scale(2.35)" opacity={0.76}>
          <circle cx={0} cy={-64} r={22} fill="#1E1815" />
          <path d="M -30 34 L -12 -46 L 12 -46 L 30 34 Z" fill="#1E1815" />
        </g>
        <FloatingPaperMotes frame={globalFrame} color="#F3EDE0" count={8} />
      </ParallaxPlane>
    </VirtualCamera25D>
  );
};

/* ============================================================================
 * SCENE 3: nwh_wipe (432..672) — twilight_rooftop memory wipe
 * ============================================================================ */

const NWH_WIPE_KFS: readonly CameraKeyframe[] = [
  { frame: 0, x: 0, y: -15, zoom: 1.0, rotate: 0 },
  { frame: 135, x: -24, y: -35, zoom: 1.12, rotate: -0.5, easing: "aeSmoothGlide" },
  { frame: 240, x: -34, y: -25, zoom: 1.2, rotate: -0.8, easing: "aeMicroSettle" },
];

const NwhWipeScene: React.FC<{ localFrame: number; globalFrame: number }> = ({
  localFrame,
  globalFrame,
}) => {
  const pal = PASTEL_CRAFT_PALETTES.twilight_rooftop;
  const isSad = globalFrame >= 637;
  const eraseProg = clamp((globalFrame - 550) / 96, 0, 1);
  const cardDriftY = eraseProg * -110;
  const cardOpacity = clamp(1 - (eraseProg - 0.52) / 0.48, 0, 1);

  return (
    <VirtualCamera25D
      keyframes={NWH_WIPE_KFS}
      frame={localFrame}
      backgroundColor={pal.skyTop}
    >
      <ParallaxPlane depth="bg" blurPx={1.6}>
        <PaperSkyBackdrop top={pal.skyTop} bottom={pal.skyBottom} accent="#9E89C2" showStars />
        {/* Soft pastel full moon */}
        <circle cx={810} cy={350} r={88} fill="#EFE6CC" opacity={0.92} />
        <circle cx={782} cy={334} r={18} fill="#D9CFAF" opacity={0.45} />
        {/* Distant twilight skyline silhouettes */}
        {[
          [-160, 740, 210, 820],
          [30, 620, 180, 940],
          [200, 780, 160, 780],
          [350, 560, 200, 1000],
          [560, 690, 190, 870],
          [740, 540, 220, 1020],
          [940, 680, 240, 880],
        ].map(([bx, by, bw, bh], i) => (
          <g key={`bldg-${i}`}>
            <rect x={bx} y={by} width={bw} height={bh} fill={i % 2 === 0 ? "#2E354D" : "#383F5B"} />
            <circle cx={bx + bw * 0.35} cy={by + 70} r={6} fill="#E5C675" opacity={0.55} />
            <circle cx={bx + bw * 0.65} cy={by + 115} r={6} fill="#E5C675" opacity={0.4} />
            <circle cx={bx + bw * 0.4} cy={by + 175} r={6} fill="#E5C675" opacity={0.48} />
          </g>
        ))}
      </ParallaxPlane>

      <ParallaxPlane depth="mid">
        {/* Rooftop ledge & railing lifted to y=1115 eliminating dead bottom margin */}
        <rect x={-480} y={1145} width={2040} height={1135} fill="#363244" />
        <rect x={-480} y={1120} width={2040} height={38} fill="#4D455C" stroke={WARM_INK} strokeWidth={4} />
        <line x1={-480} y1={1055} x2={1560} y2={1055} stroke="#2A2535" strokeWidth={8} />
        {[-120, 120, 360, 600, 840, 1080].map((px) => (
          <line key={`rail-${px}`} x1={px} y1={1055} x2={px} y2={1125} stroke="#2A2535" strokeWidth={6} />
        ))}

        {/* Enlarged MJ & Ned Polaroid (360x278) w/ drifting dissolve dust */}
        <g opacity={cardOpacity} transform={`translate(0 ${cardDriftY.toFixed(1)})`}>
          <PaperBoilGroup frame={globalFrame} seed={12} ampDeg={0.6} ampPx={1.1}>
            <TornPaperMemoryCard
              x={510}
              y={518}
              width={360}
              height={278}
              seed={12}
              rotationDeg={-4}
              frame={globalFrame}
              enterFrame={455}
              caption="MJ & NED"
            >
              <MemoryScrapArt kind="mj_ned" width={328} height={236} desaturate={eraseProg} />
            </TornPaperMemoryCard>
          </PaperBoilGroup>
          {/* Peeling golden/ivory paper-dust dissolve particles off top-right torn corner */}
          {eraseProg > 0.05 ? (
            <g>
              {[0, 1, 2, 3, 4, 5, 6].map((idx) => {
                const drift = eraseProg * (60 + idx * 24);
                const px = 638 + idx * 18 + Math.sin(globalFrame * 0.08 + idx) * 14;
                const py = 368 - drift + (idx % 3) * 16;
                const sz = 7 + (idx % 3) * 4;
                return (
                  <rect
                    key={`dust-${idx}`}
                    x={px.toFixed(1)}
                    y={py.toFixed(1)}
                    width={sz}
                    height={sz}
                    rx={2}
                    transform={`rotate(${(idx * 27 + eraseProg * 45).toFixed(0)} ${px.toFixed(1)} ${py.toFixed(1)})`}
                    fill={idx % 2 === 0 ? "#F2E2B6" : "#E5B94C"}
                    opacity={clamp(1 - eraseProg * 0.85, 0, 0.88)}
                  />
                );
              })}
            </g>
          ) : null}
        </g>

        {/* Sweeping layered golden rune arcs fanning across the mid-sky (replacing tiny dashed oval!) */}
        {globalFrame >= 490 ? (
          <g opacity={clamp((globalFrame - 490) / 28, 0, 0.84)} fill="none" strokeLinecap="round">
            <path
              d="M 80 710 Q 520 520 960 680"
              stroke="#E5B94C"
              strokeWidth={4.5}
              strokeDasharray="18 12"
            />
            <path
              d="M 140 650 Q 540 430 920 620"
              stroke="#F7E09B"
              strokeWidth={3.2}
              strokeDasharray="10 14"
              opacity={0.78}
            />
            <path
              d="M 190 595 Q 525 360 880 560"
              stroke="#D9B35F"
              strokeWidth={2.6}
              opacity={0.55}
            />
          </g>
        ) : null}
      </ParallaxPlane>

      <ParallaxPlane depth="hero">
        <SpiderManPaperPuppet
          x={285}
          y={875}
          scale={1.52}
          frame={globalFrame}
          variant="classic"
          pose={isSad ? "slumped_sad" : "pleading_reach"}
          expression={isSad ? "sad_closed" : "worried"}
          expressionChangeFrame={637}
          facing="right"
        />
        <DoctorStrangePaperPuppet
          x={730}
          y={865}
          scale={1.46}
          frame={globalFrame}
          pose="empathetic_cast"
          expression="worried"
          facing="left"
          showSpellRings
        />
      </ParallaxPlane>

      <ParallaxPlane depth="fg" blurPx={2.6}>
        {/* Silhouetted foreground rooftop ledge/railing for true 2.5D separation */}
        <g opacity={0.76}>
          <rect x={-160} y={1360} width={1400} height={24} fill="#1E1828" />
          {[0, 220, 440, 660, 880, 1100].map((rx) => (
            <rect key={`fgr-${rx}`} x={rx} y={1280} width={14} height={92} fill="#1E1828" />
          ))}
          <rect x={-160} y={1274} width={1400} height={16} fill="#1E1828" />
        </g>
        <FloatingPaperMotes frame={globalFrame} color="#E5C675" count={10} />
      </ParallaxPlane>
    </VirtualCamera25D>
  );
};

/* ============================================================================
 * SCENE 4: cinema_to_bar (672..780) — screen-dive match-zoom into sunset_bar
 * ============================================================================ */

const CINEMA_KFS: readonly CameraKeyframe[] = [
  { frame: 0, x: 0, y: 0, zoom: 1.0, rotate: 0 },
  { frame: 24, x: 0, y: -35, zoom: 1.08, rotate: 0, easing: "aeSmoothGlide" },
  // Exact 100% viewport fill of 760x460 screen on localFrame=51 -> clean 1f hard handoff at localFrame=52!
  {
    frame: 52,
    ...worldPointToCameraOffset(540, 690),
    zoom: 4.22,
    rotate: 0,
    easing: "aeMatchDive",
  },
];

const BAR_KFS: readonly CameraKeyframe[] = [
  { frame: 0, x: 0, y: -20, zoom: 1.08, rotate: 0 },
  { frame: 56, x: -30, y: 40, zoom: 1.24, rotate: 0.4, easing: "aeMicroSettle" },
];

const SunsetBarWorld: React.FC<{ globalFrame: number; eyesOpen: number; showLabel: boolean }> = ({
  globalFrame,
  eyesOpen,
  showLabel,
}) => {
  const pal = PASTEL_CRAFT_PALETTES.sunset_bar;
  return (
    <g>
      <PaperSkyBackdrop top={pal.skyTop} bottom={pal.skyBottom} accent="#F5DF9A" />
      {/* Low pastel sunset sun */}
      <circle cx={560} cy={690} r={145} fill="#F2C88B" opacity={0.78} />
      <circle cx={560} cy={690} r={96} fill="#F8E2B0" opacity={0.92} />
      {/* Calm sunset ocean */}
      <rect x={-480} y={760} width={2040} height={320} fill="#5E858C" />
      <rect x={440} y={774} width={240} height={12} rx={6} fill="#F2C88B" opacity={0.45} />
      <rect x={470} y={802} width={180} height={10} rx={5} fill="#F2C88B" opacity={0.34} />
      {/* Walnut bar counter with tactile horizontal woodgrain planks */}
      <rect x={-480} y={1020} width={2040} height={54} fill="#8C6247" stroke={WARM_INK} strokeWidth={5} />
      <rect x={-480} y={1030} width={2040} height={10} fill="#A77A5C" opacity={0.42} />
      <rect x={-480} y={1074} width={2040} height={960} fill="#5C4034" />
      <g fill="none" strokeLinecap="round">
        {[1140, 1228, 1320, 1418, 1522, 1630, 1742].map((py, i) => (
          <g key={`plank-${py}`}>
            <line x1={-480} y1={py} x2={1560} y2={py} stroke="#3D2920" strokeWidth={4} opacity={0.58} />
            <line x1={-480} y1={py + 4} x2={1560} y2={py + 4} stroke="#7A5745" strokeWidth={2} opacity={0.34} />
            <path
              d={`M ${-80 + (i % 3) * 180} ${py - 34} Q ${160 + (i % 3) * 180} ${py - 44} ${410 + (i % 3) * 180} ${py - 30}`}
              stroke="#463026"
              strokeWidth={2.4}
              opacity={0.42}
            />
            <path
              d={`M ${560 - (i % 2) * 140} ${py - 56} Q ${760 - (i % 2) * 140} ${py - 48} ${980 - (i % 2) * 140} ${py - 58}`}
              stroke="#7A5745"
              strokeWidth={2.0}
              opacity={0.25}
            />
            <line
              x1={260 + (i % 4) * 210}
              y1={py - 88}
              x2={260 + (i % 4) * 210}
              y2={py}
              stroke="#3B271F"
              strokeWidth={3}
              opacity={0.38}
            />
          </g>
        ))}
      </g>

      {/* Cute tropical cocktail glass with umbrella & lime slice */}
      <g transform="translate(290 950)">
        <ellipse cx={0} cy={92} rx={48} ry={12} fill="#3B251B" opacity={0.42} />
        <path
          d="M -42 -118 L 42 -118 L 32 82 L -32 82 Z"
          fill="#E5F0EE"
          fillOpacity={0.55}
          stroke={WARM_INK}
          strokeWidth={4}
        />
        <path d="M -36 -28 L 36 -28 L 30 76 L -30 76 Z" fill="#C97C5E" opacity={0.86} />
        {/* Lime wheel */}
        <circle cx={38} cy={-114} r={22} fill="#83BA7E" stroke={WARM_INK} strokeWidth={3.5} />
        <circle cx={38} cy={-114} r={14} fill="#B3DA9A" />
        {/* Paper cocktail umbrella */}
        <line x1={-12} y1={-40} x2={-38} y2={-168} stroke="#CFA656" strokeWidth={4} />
        <path d="M -86 -148 L -38 -182 L 8 -142 Z" fill="#C86D63" stroke={WARM_INK} strokeWidth={3} />
      </g>

      {/* Glossy wiggling Venom symbiote bar drop! */}
      <VenomPaperRig
        mode="bar_drop"
        x={615}
        y={1016}
        scale={1.55}
        frame={globalFrame}
        eyesOpen={eyesOpen}
        popFrame={731}
      />

      {showLabel ? (
        <g>
          <DrawOnMarkerCallout
            frame={globalFrame}
            startFrame={734}
            drawDurationFrames={18}
            color="#E5B94C"
            strokeWidth={7}
            arrow={{ fromX: 745, fromY: 842, toX: 655, toY: 944, curveOffset: 30, headSize: 20 }}
            seed={22}
          />
          <PaperStickerTag
            x={720}
            y={796}
            text="STILL IN 616"
            frame={globalFrame}
            enterFrame={734}
            bgColor="#F3EDE0"
            textColor={WARM_INK}
            rotateDeg={3}
            fontSize={24}
          />
        </g>
      ) : null}
    </g>
  );
};

const CinemaToBarScene: React.FC<{ localFrame: number; globalFrame: number }> = ({
  localFrame,
  globalFrame,
}) => {
  const uid = sanitizeSvgId(useId());
  const screenClipId = `cin-scr-${uid}`;
  // Clean 1-frame hard handoff at localFrame === 52 (ZERO overlapping crossfade / zero double exposure!)
  const showFullBar = localFrame >= 52;
  const eyesOpen = globalFrame >= 731 ? AE_CAMERA_EASINGS.aeSnapZoom(clamp((globalFrame - 731) / 10, 0, 1)) : 0.14;

  if (!showFullBar) {
    return (
      <VirtualCamera25D
        keyframes={CINEMA_KFS}
        frame={localFrame}
        backgroundColor="#221520"
      >
        <ParallaxPlane depth="bg" blurPx={1.0}>
          <PaperSkyBackdrop top="#241621" bottom="#382230" accent="#8B5E68" />
          <rect x={-260} y={-200} width={380} height={1900} fill="#4D222B" />
          <rect x={960} y={-200} width={380} height={1900} fill="#4D222B" />
        </ParallaxPlane>

        <ParallaxPlane depth="hero">
          <defs>
            <clipPath id={screenClipId}>
              <rect x={160} y={460} width={760} height={460} rx={12} />
            </clipPath>
          </defs>
          <rect
            x={144}
            y={444}
            width={792}
            height={492}
            rx={18}
            fill="#3B2C32"
            stroke="#CFA656"
            strokeWidth={6}
          />
          <g clipPath={`url(#${screenClipId})`}>
            <g transform="translate(540 690) scale(0.72) translate(-540 -940)">
              <SunsetBarWorld globalFrame={globalFrame} eyesOpen={0.2} showLabel={false} />
            </g>
          </g>
        </ParallaxPlane>

        <ParallaxPlane depth="fg" blurPx={1.4}>
          <CinemaAudienceRow y={1290} />
        </ParallaxPlane>
      </VirtualCamera25D>
    );
  }

  return (
    <VirtualCamera25D
      keyframes={BAR_KFS}
      frame={Math.max(0, localFrame - 52)}
      backgroundColor={PASTEL_CRAFT_PALETTES.sunset_bar.skyTop}
    >
      <ParallaxPlane depth="hero">
        <SunsetBarWorld globalFrame={globalFrame} eyesOpen={eyesOpen} showLabel />
      </ParallaxPlane>
      <ParallaxPlane depth="fg" blurPx={1.6}>
        {/* Matte pastel palm fronds & warm hanging paper-lantern silhouette framing upper corners */}
        <g opacity={0.86}>
          <path d="M -90 420 Q 110 260 290 295 Q 140 315 -60 465 Z" fill="#3B4D42" />
          <path d="M -80 340 Q 95 160 250 180 Q 120 218 -50 385 Z" fill="#496050" />
          <path d="M -70 500 Q 115 390 245 435 Q 110 432 -40 535 Z" fill="#2F3F36" />
          <line x1={910} y1={-40} x2={910} y2={240} stroke="#2B1C1E" strokeWidth={5} />
          <ellipse cx={910} cy={305} rx={68} ry={76} fill="#E3A566" opacity={0.82} stroke="#2B1C1E" strokeWidth={4} />
          <ellipse cx={910} cy={305} rx={36} ry={44} fill="#FBE6B2" opacity={0.62} />
          <rect x={872} y={228} width={76} height={18} rx={4} fill="#3B2420" />
          <rect x={876} y={372} width={68} height={16} rx={4} fill="#3B2420" />
          <line x1={910} y1={388} x2={910} y2={440} stroke="#3B2420" strokeWidth={5} />
        </g>
        <FloatingPaperMotes frame={globalFrame} color="#FBEBD3" count={9} />
      </ParallaxPlane>
    </VirtualCamera25D>
  );
};

/* ============================================================================
 * SCENE 5: battleworld_wipe (780..987) — weathered slate-teal Battleworld
 * ============================================================================ */

const BATTLEWORLD_KFS: readonly CameraKeyframe[] = [
  { frame: 0, x: 0, y: 15, zoom: 1.0, rotate: 0 },
  { frame: 120, x: 18, y: -32, zoom: 1.15, rotate: 0.6, easing: "aeSmoothGlide" },
  { frame: 207, x: 24, y: -48, zoom: 1.22, rotate: 0.8, easing: "aeMicroSettle" },
];

const BattleworldWipeScene: React.FC<{ localFrame: number; globalFrame: number }> = ({
  localFrame,
  globalFrame,
}) => {
  const pal = PASTEL_CRAFT_PALETTES.slate_battleworld;
  const fade = clamp((localFrame - 75) / 96, 0, 1);

  return (
    <VirtualCamera25D
      keyframes={BATTLEWORLD_KFS}
      frame={localFrame}
      backgroundColor={pal.skyTop}
    >
      <ParallaxPlane depth="bg" blurPx={1.2}>
        <PaperSkyBackdrop top={pal.skyTop} bottom={pal.skyBottom} accent={pal.accent} />
        {/* Doom lowered +95px (y=560, scale=2.05) so hood apex sits safely BELOW y=220 (clear of SABLE EXPLAINS!) */}
        <DoctorDoomPaperPuppet
          x={540}
          y={560}
          scale={2.05}
          frame={globalFrame}
          pose="scheming_reach"
          expression="scheming"
          bustOnly
        />
      </ParallaxPlane>

      <ParallaxPlane depth="mid">
        {/* Detailed miniature swirling paper-cut Earth/universe globes */}
        <DetailedPastelGlobe
          cx={195}
          cy={455}
          radius={88}
          oceanColor="#5C8799"
          landColor="#83BA99"
          ringColor="#CFE0CF"
          seed={7}
        />
        <DetailedPastelGlobe
          cx={865}
          cy={440}
          radius={82}
          oceanColor="#6D7A85"
          landColor="#D7A96D"
          ringColor="#E5CFA3"
          seed={8}
        />

        {/* Slate-teal Battleworld buildings scaled slightly higher w/ glowing mint windows */}
        {[
          [-80, 650, 290, 930],
          [200, 585, 250, 995],
          [440, 690, 230, 890],
          [660, 575, 290, 1005],
          [920, 645, 250, 935],
        ].map(([bx, by, bw, bh], i) => (
          <g key={`bw-bldg-${i}`}>
            <rect x={bx} y={by} width={bw} height={bh} fill={i % 2 === 0 ? "#4F5A58" : "#5D6966"} stroke={WARM_INK} strokeWidth={4} />
            <rect x={bx + 42} y={by + 58} width={44} height={58} rx={4} fill="#9FD3B2" opacity={0.78} />
            <rect x={bx + 124} y={by + 58} width={44} height={58} rx={4} fill="#9FD3B2" opacity={0.56} />
            <rect x={bx + 42} y={by + 168} width={44} height={58} rx={4} fill="#9FD3B2" opacity={0.58} />
            <rect x={bx + 124} y={by + 168} width={44} height={58} rx={4} fill="#9FD3B2" opacity={0.82} />
          </g>
        ))}
        <rect x={-480} y={1145} width={2040} height={1155} fill="#3A4040" />
        <line x1={-480} y1={1145} x2={1560} y2={1145} stroke="#5B6664" strokeWidth={8} />
      </ParallaxPlane>

      <ParallaxPlane depth="hero">
        <g transform="translate(825 1138)">
          <rect x={-6} y={-280} width={12} height={280} fill="#2A2F2E" />
          <path d="M -28 -280 L 28 -280 L 20 -322 L -20 -322 Z" fill="#E5C675" stroke={WARM_INK} strokeWidth={3.5} />
          <circle cx={0} cy={-300} r={54} fill="#E5C675" opacity={0.18} />
        </g>

        {/* Enlarged 250x195 torn memory cards filling vertical eye zone cleanly */}
        {[
          { x: 240, y: 925 - fade * 150, rot: -7, seed: 31, kind: "friends_house" as const, enter: 18 },
          { x: 525, y: 825 - fade * 185, rot: 4, seed: 32, kind: "beach_trip" as const, enter: 32 },
          { x: 755, y: 960 - fade * 135, rot: -3, seed: 33, kind: "family" as const, enter: 46 },
        ].map((card) => (
          <g key={card.kind} opacity={clamp(1 - Math.max(0, fade - 0.6) / 0.4, 0, 1)}>
            <TornPaperMemoryCard
              x={card.x}
              y={card.y}
              width={250}
              height={195}
              seed={card.seed}
              rotationDeg={card.rot}
              frame={localFrame}
              enterFrame={card.enter}
            >
              <MemoryScrapArt kind={card.kind} width={220} height={156} desaturate={fade} />
            </TornPaperMemoryCard>
          </g>
        ))}
      </ParallaxPlane>

      <ParallaxPlane depth="fg">
        <FloatingPaperMotes frame={globalFrame} color="#C7E0D0" count={10} />
      </ParallaxPlane>
    </VirtualCamera25D>
  );
};

/* ============================================================================
 * SCENE 6: cap_fakeout (987..1156) — mystery shadow -> Cap + red X fakeout
 * ============================================================================ */

const CAP_FAKEOUT_KFS: readonly CameraKeyframe[] = [
  { frame: 0, x: 0, y: 0, zoom: 1.0, rotate: 0 },
  { frame: 108, x: 8, y: -32, zoom: 1.08, rotate: -0.4, easing: "aeSmoothGlide" },
  { frame: 126, ...worldPointToCameraOffset(510, 815), zoom: 1.32, rotate: 1.0, easing: "aeSnapZoom" },
  { frame: 169, ...worldPointToCameraOffset(505, 815), zoom: 1.36, rotate: 0.4, easing: "aeMicroSettle" },
];

const CapFakeoutScene: React.FC<{ localFrame: number; globalFrame: number }> = ({
  localFrame,
  globalFrame,
}) => {
  const pal = PASTEL_CRAFT_PALETTES.terracotta_street;
  const revealed = globalFrame >= 1102;
  const xProg = clamp((globalFrame - 1122) / 14, 0, 1);

  const renderWindow = (wx: number, wy: number, lit: boolean) => (
    <g key={`win-${wx}-${wy}`}>
      {/* Stone lintel & sill */}
      <rect x={wx - 10} y={wy - 10} width={88} height={12} rx={3} fill="#D9CCB4" stroke={WARM_INK} strokeWidth={2.5} />
      <rect x={wx - 8} y={wy + 88} width={84} height={10} rx={3} fill="#D9CCB4" stroke={WARM_INK} strokeWidth={2.5} />
      {/* Cream-framed recessed window */}
      <rect x={wx} y={wy} width={68} height={88} rx={4} fill="#F2E9D6" stroke={WARM_INK} strokeWidth={3} />
      <rect x={wx + 8} y={wy + 8} width={52} height={72} rx={2} fill={lit ? "#EED28C" : "#5E7580"} />
      {/* Subtle window pane mullions & diagonal reflection */}
      <line x1={wx + 34} y1={wy + 8} x2={wx + 34} y2={wy + 80} stroke="#F2E9D6" strokeWidth={4} />
      <line x1={wx + 8} y1={wy + 44} x2={wx + 60} y2={wy + 44} stroke="#F2E9D6" strokeWidth={4} />
      {lit ? <rect x={wx + 12} y={wy + 12} width={16} height={24} fill="#FFF5CE" opacity={0.45} /> : null}
    </g>
  );

  return (
    <VirtualCamera25D
      keyframes={CAP_FAKEOUT_KFS}
      frame={localFrame}
      backgroundColor={pal.skyTop}
    >
      <ParallaxPlane depth="bg" blurPx={1.2}>
        <PaperSkyBackdrop top={pal.skyTop} bottom={pal.skyBottom} accent={pal.accentSecondary} />
      </ParallaxPlane>

      <ParallaxPlane depth="mid">
        {/* Terracotta clay street buildings — rooflines kept well below SABLE EXPLAINS (y=148)! */}
        <rect x={-260} y={470} width={520} height={790} fill={pal.mid} stroke={WARM_INK} strokeWidth={5} />
        <rect x={-265} y={454} width={530} height={20} rx={4} fill="#D7B89A" stroke={WARM_INK} strokeWidth={3.5} />

        <rect x={260} y={395} width={520} height={865} fill="#C6876E" stroke={WARM_INK} strokeWidth={5} />
        <rect x={252} y={379} width={536} height={22} rx={4} fill="#E0C3A4" stroke={WARM_INK} strokeWidth={4} />

        <rect x={780} y={495} width={520} height={765} fill={pal.midAccent} stroke={WARM_INK} strokeWidth={5} />
        <rect x={775} y={479} width={530} height={20} rx={4} fill="#C7A688" stroke={WARM_INK} strokeWidth={3.5} />

        {/* Cream-framed warm lit & shaded windows across all 3 buildings */}
        {renderWindow(135, 560, false)}
        {renderWindow(135, 735, true)}
        {renderWindow(342, 435, true)}
        {renderWindow(486, 435, false)}
        {renderWindow(630, 435, true)}
        {renderWindow(845, 585, true)}
        {renderWindow(845, 755, false)}

        {/* Recessed arched ground doorway & transom on center building */}
        <g transform="translate(520 1090)">
          <path
            d="M -78 18 L -78 -172 Q -78 -254 0 -254 Q 78 -254 78 -172 L 78 18 Z"
            fill="#E0C3A4"
            stroke={WARM_INK}
            strokeWidth={4}
          />
          <path
            d="M -60 18 L -60 -168 Q -60 -232 0 -232 Q 60 -232 60 -168 L 60 18 Z"
            fill="#69483B"
            stroke={WARM_INK}
            strokeWidth={3}
          />
          <path
            d="M -52 -168 Q -52 -218 0 -218 Q 52 -218 52 -168 Z"
            fill="#EED28C"
            opacity={0.78}
            stroke={WARM_INK}
            strokeWidth={2.5}
          />
          <line x1={0} y1={-166} x2={0} y2={18} stroke={WARM_INK} strokeWidth={3.5} />
          <circle cx={-12} cy={-62} r={4.5} fill="#CFA656" />
          <circle cx={12} cy={-62} r={4.5} fill="#CFA656" />
        </g>

        {/* Dusty sage awning lifted cleanly above Cap */}
        <path
          d="M 210 568 L 820 568 L 860 644 L 170 644 Z"
          fill="#6B8B7B"
          stroke={WARM_INK}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        <path
          d="M 260 568 L 235 644 M 360 568 L 348 644 M 460 568 L 456 644 M 560 568 L 566 644 M 660 568 L 678 644 M 760 568 L 790 644"
          stroke="#537062"
          strokeWidth={4}
        />

        {/* Sandstone sidewalk */}
        <rect x={-480} y={1088} width={2040} height={1192} fill={pal.floor} />
        <rect x={-480} y={1088} width={2040} height={42} fill={pal.floorAccent} />
      </ParallaxPlane>

      <ParallaxPlane depth="hero">
        {!revealed ? (
          <g>
            {/* Distinct heroic mystery silhouette (broad shoulders, neck, separated bent arms + fists, trim waist, planted boots!) */}
            <g transform="translate(500 842) scale(1.12)">
              <ellipse cx={0} cy={222} rx={88} ry={16} fill="#261B16" opacity={0.44} />
              <g fill="#2F2526" stroke="#F5EEE0" strokeWidth={3.2} strokeLinejoin="round">
                {/* Planted left & right legs + boots */}
                <path d="M -32 94 L -40 162 L -46 210 L -64 218 L -24 218 L -20 162 L -10 100 Z" />
                <path d="M 32 94 L 40 162 L 46 210 L 64 218 L 24 218 L 20 162 L 10 100 Z" />
                {/* Distinct left & right bent arms with separated fists clear of waist */}
                <path d="M -52 -2 L -84 48 L -72 104 L -50 96 L -58 52 L -36 16 Z" />
                <path d="M 52 -2 L 84 48 L 72 104 L 50 96 L 58 52 L 36 16 Z" />
                {/* Broad heroic V-tapered torso & trim waist */}
                <path d="M -56 -12 Q 0 -28 56 -12 L 44 48 L 32 98 L -32 98 L -44 48 Z" />
                {/* Visible neck bridge */}
                <rect x={-14} y={-36} width={28} height={24} rx={8} />
                {/* Sculpted heroic head */}
                <ellipse cx={0} cy={-74} rx={42} ry={47} />
              </g>
              {/* Subtle glowing mystery eyes */}
              <polygon points="-22,-78 -6,-74 -8,-67 -21,-70" fill="#E5B94C" />
              <polygon points="22,-78 6,-74 8,-67 21,-70" fill="#E5B94C" />
            </g>
            <PaperStickerTag
              x={500}
              y={565}
              text="?"
              frame={localFrame}
              enterFrame={14}
              bgColor="#DFAC68"
              textColor={WARM_INK}
              rotateDeg={-5}
              fontSize={62}
            />
          </g>
        ) : (
          <g>
            {/* Enlarged Cap (~1.26x) grounded flush on sidewalk; boots + red X clear NO NOT CAPTAIN AMERICA! */}
            <CaptainAmericaPaperPuppet
              x={490}
              y={745}
              scale={1.26}
              frame={globalFrame}
              pose="cheerful_hug"
              expression="happy_squint"
              expressionChangeFrame={1102}
            />

            {/* Brick-red hand-drawn marker X strictly across shield & torso (BELOW chin, ABOVE boots/captions!) */}
            {xProg > 0.01 ? (
              <g fill="none" strokeLinecap="round">
                <path
                  d="M 372 775 L 660 950"
                  stroke="#B84A42"
                  strokeWidth={22}
                  strokeDasharray={340}
                  strokeDashoffset={340 * (1 - clamp(xProg * 2, 0, 1))}
                />
                <path
                  d="M 660 775 L 372 950"
                  stroke="#B84A42"
                  strokeWidth={22}
                  strokeDasharray={340}
                  strokeDashoffset={340 * (1 - clamp(xProg * 2 - 1, 0, 1))}
                />
              </g>
            ) : null}

            <PaperStickerTag
              x={275}
              y={615}
              text="NOPE"
              frame={globalFrame}
              enterFrame={1126}
              bgColor="#B84A42"
              textColor="#FAF6EE"
              rotateDeg={-11}
              fontSize={36}
            />
          </g>
        )}
      </ParallaxPlane>

      <ParallaxPlane depth="fg">
        <FloatingPaperMotes frame={globalFrame} color="#F9F2E4" count={8} />
      </ParallaxPlane>
    </VirtualCamera25D>
  );
};

/* ============================================================================
 * SCENE 7: hivemind_venom (1156..1387) — 4 pastel mini-planets -> Venom slam
 * ============================================================================ */

const HIVEMIND_KFS: readonly CameraKeyframe[] = [
  { frame: 0, x: 0, y: 0, zoom: 1.0, rotate: 0 },
  { frame: 184, x: 0, y: -18, zoom: 1.14, rotate: -0.6, easing: "aeSmoothGlide" },
  { frame: 190, ...worldPointToCameraOffset(540, 725), zoom: 1.06, rotate: -0.4, easing: "aeSmoothGlide" },
  { frame: 204, ...worldPointToCameraOffset(540, 700), zoom: 1.18, rotate: 0.3, easing: "aeSnapZoom" },
  { frame: 231, ...worldPointToCameraOffset(540, 700), zoom: 1.22, rotate: 0.0, easing: "aeMicroSettle" },
];

const HivemindVenomScene: React.FC<{ localFrame: number; globalFrame: number }> = ({
  localFrame,
  globalFrame,
}) => {
  const pal = PASTEL_CRAFT_PALETTES.velvet_hivemind;
  const isVenomSlam = globalFrame >= 1344;
  const eyesOpen = globalFrame >= 1351 ? 1.14 : isVenomSlam ? 0.62 : 0.08;
  const sway = Math.sin(globalFrame * 0.055) * 20;

  // Tighter orbital framing around commanding 1.28x Venom bust
  const globes = [
    { cx: 165, cy: 360, r: 66, ocean: "#5C8799", land: "#8FAE84", ring: "#E5CFA3", seed: 1 },
    { cx: 915, cy: 355, r: 64, ocean: "#7DA3B0", land: "#D8BE94", ring: "#EAD4B0", seed: 2 },
    { cx: 168, cy: 1052, r: 62, ocean: "#6F8C78", land: "#C7A680", ring: "#D4E0CA", seed: 3 },
    { cx: 912, cy: 1042, r: 64, ocean: "#B58468", land: "#7D9B84", ring: "#E6C7B2", seed: 4 },
  ];

  const bustY = isVenomSlam ? 633 : 810;

  return (
    <VirtualCamera25D
      keyframes={HIVEMIND_KFS}
      frame={localFrame}
      backgroundColor={pal.skyTop}
    >
      <ParallaxPlane depth="bg" blurPx={1.5}>
        <PaperSkyBackdrop top={pal.skyTop} bottom={pal.skyBottom} accent={pal.accentSecondary} showStars />
        <ellipse cx={540} cy={690} rx={440} ry={310} fill="none" stroke="#9E89C2" strokeWidth={3} opacity={0.28} />
        <ellipse cx={540} cy={690} rx={610} ry={430} fill="none" stroke="#D99A6C" strokeWidth={2.5} opacity={0.18} />
      </ParallaxPlane>

      <ParallaxPlane depth="mid">
        {/* Thicker undulating organic S-curved symbiote tendrils cradling ALL 4 globes! */}
        {globes.map((g, i) => (
          <SymbioteTaperedTendril
            key={`ten-${i}`}
            startX={g.cx < 540 ? 370 : 710}
            startY={bustY + (i < 2 ? -24 : 112)}
            endX={g.cx}
            endY={g.cy + Math.sin(globalFrame * 0.045 + i) * 9}
            baseWidth={44}
            sway={i % 2 === 0 ? sway : -sway}
          />
        ))}

        {globes.map((g, i) => (
          <DetailedPastelGlobe
            key={`gl-${i}`}
            cx={g.cx + Math.cos(globalFrame * 0.032 + i) * 8}
            cy={g.cy + Math.sin(globalFrame * 0.045 + i) * 9}
            radius={g.r}
            oceanColor={g.ocean}
            landColor={g.land}
            ringColor={g.ring}
            seed={g.seed}
          />
        ))}
      </ParallaxPlane>

      <ParallaxPlane depth="hero">
        {/* Commanding ~1.30x scaled Venom bust dominating the frame with huge glowing eyes! */}
        <g opacity={isVenomSlam ? 1 : 0.9}>
          <VenomPaperRig
            mode="hivemind_bust"
            x={540}
            y={bustY}
            scale={isVenomSlam ? 1.32 : 0.98}
            frame={globalFrame}
            eyesOpen={eyesOpen}
            popFrame={1351}
          />
        </g>
      </ParallaxPlane>

      <ParallaxPlane depth="fg" blurPx={1.8}>
        {/* Drifting cosmic paper dust & faint glowing symbiote filaments */}
        <g fill="none" stroke="#8570AA" strokeWidth={3} opacity={0.28}>
          <path d="M -60 1200 Q 120 1120 260 1260" />
          <path d="M 1140 1180 Q 950 1090 830 1270" />
        </g>
        <FloatingPaperMotes frame={globalFrame} color="#EADFF2" count={14} />
      </ParallaxPlane>
    </VirtualCamera25D>
  );
};

/* ============================================================================
 * SCENE 8: black_suit_bond (1387..1603) — classic -> Black Suit + semi-circle arc
 * ============================================================================ */

const BOND_KFS: readonly CameraKeyframe[] = [
  { frame: 0, x: 0, y: 0, zoom: 1.0, rotate: 0 },
  { frame: 114, x: -16, y: -30, zoom: 1.12, rotate: -0.4, easing: "aeSmoothGlide" },
  { frame: 119, x: -14, y: -22, zoom: 1.06, rotate: -0.3, easing: "aeSmoothGlide" }, // 5f anticipation dip!
  { frame: 132, x: -10, y: -25, zoom: 1.24, rotate: 0.6, easing: "aeSnapZoom" },
  { frame: 216, x: 0, y: -15, zoom: 1.08, rotate: 0.0, easing: "aeMicroSettle" },
];

const BlackSuitBondScene: React.FC<{ localFrame: number; globalFrame: number }> = ({
  localFrame,
  globalFrame,
}) => {
  const isBonded = globalFrame >= 1507;
  const swirlProg = clamp((globalFrame - 1390) / 116, 0, 1);
  const bondGlow = isBonded ? clamp(1 - (globalFrame - 1507) / 14, 0, 1) : 0;

  return (
    <VirtualCamera25D
      keyframes={BOND_KFS}
      frame={localFrame}
      backgroundColor={isBonded ? "#2F2642" : "#27324E"}
    >
      <ParallaxPlane depth="bg" blurPx={1.3}>
        <PaperSkyBackdrop
          top={isBonded ? "#302447" : "#27324E"}
          bottom={isBonded ? "#5A4478" : "#465172"}
          accent={isBonded ? "#E5B94C" : "#9E89C2"}
          showStars
        />
        <rect x={-480} y={1180} width={2040} height={1100} fill="#31293E" />
      </ParallaxPlane>

      <ParallaxPlane depth="mid">
        {/* Thick climbing symbiote tendrils w/ glossy indigo-violet #747AA6 inner highlight */}
        {!isBonded ? (
          <g fill="none" strokeLinecap="round">
            <path d={`M 145 1245 Q 230 ${1120 - swirlProg * 215} ${(395 + swirlProg * 42).toFixed(1)} ${(1015 - swirlProg * 145).toFixed(1)}`} stroke="#1E162B" strokeWidth={28} />
            <path d={`M 145 1245 Q 230 ${1120 - swirlProg * 215} ${(395 + swirlProg * 42).toFixed(1)} ${(1015 - swirlProg * 145).toFixed(1)}`} stroke="#747AA6" strokeWidth={6} opacity={0.78} />
            <path d={`M 810 1245 Q 700 ${1100 - swirlProg * 205} ${(570 - swirlProg * 35).toFixed(1)} ${(1015 - swirlProg * 155).toFixed(1)}`} stroke="#1E162B" strokeWidth={28} />
            <path d={`M 810 1245 Q 700 ${1100 - swirlProg * 205} ${(570 - swirlProg * 35).toFixed(1)} ${(1015 - swirlProg * 155).toFixed(1)}`} stroke="#747AA6" strokeWidth={6} opacity={0.78} />
          </g>
        ) : (
          <g fill="none" strokeLinecap="round" opacity={0.62}>
            <path d="M 165 565 Q 340 315 510 305 Q 690 315 885 555" stroke="#E5B94C" strokeWidth={4} strokeDasharray="10 8" />
            <path d="M 210 595 Q 515 445 840 585" stroke="#9E89C2" strokeWidth={3} opacity={0.75} />
          </g>
        )}

        {/* Enlarged 236x182 fanned semi-circle memory cards — ZERO corner overlap between HOME & 616! */}
        <PaperBoilGroup frame={globalFrame} seed={41} ampDeg={0.45} ampPx={1.0}>
          <TornPaperMemoryCard x={165} y={595} width={230} height={178} seed={41} rotationDeg={-12} frame={globalFrame} enterFrame={1514} paperColor="#FAF1D6" caption="MJ, NED">
            <MemoryScrapArt kind="mj_ned" width={200} height={138} />
          </TornPaperMemoryCard>
        </PaperBoilGroup>
        <PaperBoilGroup frame={globalFrame} seed={42} ampDeg={0.45} ampPx={1.0}>
          <TornPaperMemoryCard x={346} y={365} width={230} height={178} seed={42} rotationDeg={-5} frame={globalFrame} enterFrame={1524} paperColor="#FAF1D6" caption="HOME">
            <MemoryScrapArt kind="friends_house" width={200} height={138} />
          </TornPaperMemoryCard>
        </PaperBoilGroup>
        <PaperBoilGroup frame={globalFrame} seed={43} ampDeg={0.45} ampPx={1.0}>
          <TornPaperMemoryCard x={662} y={368} width={228} height={176} seed={43} rotationDeg={5} frame={globalFrame} enterFrame={1534} paperColor="#FAF1D6" caption="616">
            <MemoryScrapArt kind="spidey_swing" width={198} height={136} />
          </TornPaperMemoryCard>
        </PaperBoilGroup>
        <PaperBoilGroup frame={globalFrame} seed={44} ampDeg={0.45} ampPx={1.0}>
          <TornPaperMemoryCard x={875} y={585} width={228} height={176} seed={44} rotationDeg={12} frame={globalFrame} enterFrame={1544} paperColor="#FAF1D6" caption="SPELL">
            <MemoryScrapArt kind="strange_spell" width={198} height={136} />
          </TornPaperMemoryCard>
        </PaperBoilGroup>
      </ParallaxPlane>

      <ParallaxPlane depth="hero">
        {/* Scaled-up ~1.62x Black-Suit Spider-Man filling y=480..1235 cleanly above caption y=1320! */}
        <SpiderManPaperPuppet
          x={495}
          y={875}
          scale={1.62}
          frame={globalFrame}
          variant={isBonded ? "black_suit" : "classic"}
          pose={isBonded ? "hand_on_heart" : "pleading_reach"}
          expression={isBonded ? "proud_smile" : "shocked_o"}
          expressionChangeFrame={isBonded ? 1507 : undefined}
          facing="right"
        />

        {bondGlow > 0.01 ? (
          <circle
            cx={495}
            cy={845}
            r={130 + (1 - bondGlow) * 300}
            fill="none"
            stroke="#FAF1D6"
            strokeWidth={18 * bondGlow}
            opacity={bondGlow * 0.78}
          />
        ) : null}
      </ParallaxPlane>

      <ParallaxPlane depth="fg" blurPx={2.6}>
        {/* Soft-focus dark foreground rooftop edge silhouettes */}
        <g fill="#191426" opacity={0.74}>
          <polygon points="-140,1480 120,1260 220,1480" />
          <polygon points="880,1480 960,1240 1220,1480" />
        </g>
        <FloatingPaperMotes frame={globalFrame} color={isBonded ? "#E5B94C" : "#9E89C2"} count={12} />
      </ParallaxPlane>
    </VirtualCamera25D>
  );
};

/* ============================================================================
 * SCENE 9: black_square_book (1603..1848) — black square -> open CHESS GUIDE
 * ============================================================================ */

const SQUARE_KFS: readonly CameraKeyframe[] = [
  { frame: 0, ...worldPointToCameraOffset(240, 1080), zoom: 1.55, rotate: -1.0 },
  { frame: 89, ...worldPointToCameraOffset(350, 1020), zoom: 1.98, rotate: 0.4, easing: "aeSmoothGlide" },
];

const BOOK_KFS: readonly CameraKeyframe[] = [
  { frame: 0, x: 0, y: -50, zoom: 1.18, rotate: -0.6 },
  { frame: 156, x: 0, y: -15, zoom: 1.0, rotate: 0.0, easing: "aeSmoothGlide" },
];

const BlackSquareBookScene: React.FC<{ localFrame: number; globalFrame: number }> = ({
  localFrame,
  globalFrame,
}) => {
  const showBook = globalFrame >= 1692;

  if (!showBook) {
    const stepT = AE_CAMERA_EASINGS.aeSmoothGlide(clamp((globalFrame - 1630) / 48, 0, 1));
    const spiderX = lerp(204, 345, stepT);
    const spiderY = lerp(1134, 1045, stepT);
    return (
      <VirtualCamera25D
        keyframes={SQUARE_KFS}
        frame={localFrame}
        backgroundColor={PASTEL_CRAFT_PALETTES.sage_chess.skyTop}
      >
        <ParallaxPlane depth="bg" blurPx={1.2}>
          <PaperSkyBackdrop top="#364438" bottom="#55644E" accent="#83BA99" />
          <rect x={-480} y={1180} width={2040} height={1100} fill="#3A291F" />
        </ParallaxPlane>
        <ParallaxPlane depth="hero">
          <TiltedChessboard x={540} y={980} scale={1.02} highlightCornerSquare pulse={0.9} />
          <TinyCornerSpider
            x={spiderX}
            y={spiderY}
            scale={0.98}
            frame={globalFrame}
            rotateDeg={lerp(-10, 26, stepT)}
          />
          <PaperBoilGroup frame={globalFrame} seed={51} ampDeg={0.35} ampPx={0.8}>
            <DrawOnMarkerCallout
              frame={globalFrame}
              startFrame={1634}
              drawDurationFrames={22}
              color="#83BA99"
              strokeWidth={8.5}
              arrow={{ fromX: 165, fromY: 1120, toX: 295, toY: 1068, curveOffset: -34, headSize: 22 }}
              seed={51}
            />
          </PaperBoilGroup>
        </ParallaxPlane>
      </VirtualCamera25D>
    );
  }

  const bookFrame = globalFrame - 1692;
  const rappelT = AE_CAMERA_EASINGS.aeSnapZoom(clamp((globalFrame - 1764) / 56, 0, 1));
  const spiderDropY = lerp(395, 845, rappelT);

  return (
    <VirtualCamera25D
      keyframes={BOOK_KFS}
      frame={bookFrame}
      backgroundColor={PASTEL_CRAFT_PALETTES.parchment_book.skyTop}
    >
      <ParallaxPlane depth="bg" blurPx={1.0}>
        <PaperSkyBackdrop top="#4C3828" bottom="#38281B" accent="#C9A159" />
      </ParallaxPlane>

      <ParallaxPlane depth="hero">
        {/* Scaled ~1.26x open CHESS GUIDE book with handcrafted -3° tilt */}
        <g transform="translate(540 790) rotate(-3) translate(-540 -790)">
          <OpenChessGuideBook x={540} y={790} scale={1.26} />

          {/* Thickened hand-drawn crimson tactical arrows locked dead-center on dark target squares */}
          <PaperBoilGroup frame={globalFrame} seed={61} ampDeg={0.3} ampPx={0.8}>
            <DrawOnMarkerCallout
              frame={globalFrame}
              startFrame={1698}
              drawDurationFrames={28}
              color="#B85343"
              strokeWidth={10}
              arrow={{ fromX: 239, fromY: 585, toX: 325, toY: 542, curveOffset: -32, headSize: 24 }}
              seed={61}
            />
            <DrawOnMarkerCallout
              frame={globalFrame}
              startFrame={1716}
              drawDurationFrames={28}
              color="#B85343"
              strokeWidth={10}
              arrow={{ fromX: 761, fromY: 910, toX: 846, toY: 867, curveOffset: -34, headSize: 24 }}
              seed={62}
            />
          </PaperBoilGroup>
        </g>

        {/* Descending ivory silk thread cleanly anchored below SABLE EXPLAINS (top binding y=326) */}
        {globalFrame >= 1760 ? (
          <TinyCornerSpider
            x={540}
            y={spiderDropY}
            scale={1.08}
            frame={globalFrame}
            silkDropLen={Math.max(24, spiderDropY - 326)}
          />
        ) : null}
      </ParallaxPlane>

      <ParallaxPlane depth="fg" blurPx={2.0}>
        {/* Bigger wooden desk edge props: fallen cream pawn bottom-left & vintage brass compass bottom-right */}
        <g transform="translate(115 1230) rotate(68) scale(1.42)" opacity={0.86}>
          <path d="M -26 44 L -12 -18 L 12 -18 L 26 44 Z" fill="#EAE2CE" stroke={WARM_INK} strokeWidth={4} />
          <circle cx={0} cy={-36} r={22} fill="#EAE2CE" stroke={WARM_INK} strokeWidth={4} />
        </g>
        <g transform="translate(940 1235) scale(1.16)" opacity={0.88}>
          <circle cx={0} cy={0} r={54} fill="#CFA656" stroke={WARM_INK} strokeWidth={4.5} />
          <circle cx={0} cy={0} r={42} fill="#F2E8D0" stroke={WARM_INK} strokeWidth={2.5} />
          <polygon points="0,-34 8,0 0,8 -8,0" fill="#B85343" />
          <polygon points="0,34 8,0 0,-8 -8,0" fill="#3A342E" />
        </g>
        <FloatingPaperMotes frame={globalFrame} color="#F7F2E7" count={8} />
      </ParallaxPlane>
    </VirtualCamera25D>
  );
};

/* ============================================================================
 * SCENE 10: topple_king (1848..1956) — FLAGSHIP CLIMAX
 * ============================================================================ */

const TOPPLE_KFS: readonly CameraKeyframe[] = [
  { frame: 0, ...worldPointToCameraOffset(500, 815), zoom: 1.24, rotate: -0.9 },
  { frame: 56, ...worldPointToCameraOffset(515, 815), zoom: 1.12, rotate: 0.4, easing: "aeSmoothGlide" },
  { frame: 61, ...worldPointToCameraOffset(520, 825), zoom: 1.04, rotate: 0.2, easing: "aeSmoothGlide" }, // 5f anticipation dip before yank!
  { frame: 108, ...worldPointToCameraOffset(515, 815), zoom: 1.08, rotate: 0.0, easing: "aeMicroSettle" },
];

const ToppleKingScene: React.FC<{ localFrame: number; globalFrame: number }> = ({
  localFrame,
  globalFrame,
}) => {
  const pal = PASTEL_CRAFT_PALETTES.sage_chess;
  const pullT = AE_CAMERA_EASINGS.aeSnapZoom(clamp((globalFrame - 1902) / 28, 0, 1));
  const kingRot = lerp(-3, -34, pullT);
  const impactActive = globalFrame >= 1909;

  // Subtle damped wooden board thud shake on frame 1909
  const dtShake = globalFrame - 1909;
  const shakeX = dtShake >= 0 && dtShake < 16 ? Math.sin(dtShake * 2.7) * 10 * Math.exp(-dtShake * 0.24) : 0;
  const shakeY = dtShake >= 0 && dtShake < 16 ? Math.cos(dtShake * 3.1) * 7 * Math.exp(-dtShake * 0.24) : 0;

  // Bold scaled-up flagship finale (board 1.06, king 1.88, spidey 1.54) keeping TOPPLES THE KING clean below!
  const boardY = 925;
  const kingBaseX = 728;
  const kingBaseY = 950;
  const kingScale = 1.88;
  const rad = (kingRot * Math.PI) / 180;
  const localShoulderX = -34 * kingScale;
  const localShoulderY = -82 * kingScale;
  const localCrownX = -10 * kingScale;
  const localCrownY = -210 * kingScale;
  const kingShoulderLeft = {
    x: kingBaseX + localShoulderX * Math.cos(rad) - localShoulderY * Math.sin(rad),
    y: kingBaseY + localShoulderX * Math.sin(rad) + localShoulderY * Math.cos(rad),
  };
  const kingCrownTip = {
    x: kingBaseX + localCrownX * Math.cos(rad) - localCrownY * Math.sin(rad),
    y: kingBaseY + localCrownX * Math.sin(rad) + localCrownY * Math.cos(rad),
  };

  const spideyX = 218;
  const spideyY = 815;
  const spideyScale = 1.54;
  const hands = getSpiderManHandWorldCoords(
    spideyX,
    spideyY,
    spideyScale,
    "web_pull_lean",
    "right",
    globalFrame,
    11
  );

  return (
    <VirtualCamera25D
      keyframes={TOPPLE_KFS}
      frame={localFrame}
      backgroundColor={pal.skyTop}
    >
      <ParallaxPlane depth="bg" blurPx={1.4}>
        <PaperSkyBackdrop top={pal.skyTop} bottom={pal.skyBottom} accent="#E5B94C" />
        <g opacity={0.44}>
          <DoctorDoomPaperPuppet
            x={545}
            y={420}
            scale={2.38}
            frame={globalFrame}
            pose="scheming_reach"
            expression={globalFrame >= 1906 ? "shocked_o" : "scheming"}
            expressionChangeFrame={1909}
            bustOnly
            enableCutout={false}
          />
        </g>
        <rect x={-480} y={1080} width={2040} height={1200} fill="#3A291F" />
      </ParallaxPlane>

      <ParallaxPlane depth="hero">
        <g transform={`translate(${shakeX.toFixed(1)} ${shakeY.toFixed(1)})`}>
          <TiltedChessboard x={540} y={boardY} scale={1.06} highlightCornerSquare pulse={0.75} />

          {/* Massive Doom King chess piece w/ cracked crown shard on f >= 1909 */}
          <HeroChessPiece
            kind="king_doom"
            x={kingBaseX}
            y={kingBaseY}
            scale={kingScale}
            tone="ebony"
            rotateDeg={kingRot}
            frame={globalFrame}
            shocked={globalFrame >= 1906}
            shockFrame={1909}
            crownCracked={impactActive}
          />

          {/* High-contrast taut ivory web strands + bold comic impact burst rays */}
          <g stroke={WARM_INK} strokeWidth={10.5} strokeLinecap="round" opacity={0.62}>
            <line x1={hands.right.x} y1={hands.right.y} x2={kingCrownTip.x} y2={kingCrownTip.y} />
            <line x1={hands.left.x} y1={hands.left.y} x2={kingShoulderLeft.x} y2={kingShoulderLeft.y} />
          </g>
          <g stroke="#FAF6EE" strokeWidth={5.2} strokeLinecap="round">
            <line x1={hands.right.x} y1={hands.right.y} x2={kingCrownTip.x} y2={kingCrownTip.y} />
            <line x1={hands.left.x} y1={hands.left.y} x2={kingShoulderLeft.x} y2={kingShoulderLeft.y} />
          </g>
          {impactActive ? (
            <g strokeLinecap="round" opacity={0.94}>
              {[
                [-20, -24, -68, -68],
                [18, -32, 62, -78],
                [38, -8, 96, -24],
                [-46, 2, -92, -16],
                [26, 26, 76, 48],
              ].map(([x1, y1, x2, y2], idx) => (
                <line
                  key={`burst-${idx}`}
                  x1={kingCrownTip.x + x1}
                  y1={kingCrownTip.y + y1}
                  x2={kingCrownTip.x + x2}
                  y2={kingCrownTip.y + y2}
                  stroke={idx % 2 === 0 ? "#F2C96B" : "#FAF6EE"}
                  strokeWidth={idx % 2 === 0 ? 7 : 5}
                />
              ))}
            </g>
          ) : null}

          {/* Aggressive Black-Suit Spider-Man web_pull_lean lunge */}
          <SpiderManPaperPuppet
            x={spideyX}
            y={spideyY}
            scale={spideyScale}
            frame={globalFrame}
            variant="black_suit"
            pose="web_pull_lean"
            expression="proud_smile"
            facing="right"
            seed={11}
          />
        </g>
      </ParallaxPlane>

      <ParallaxPlane depth="fg" blurPx={2.2}>
        {/* Wooden board rim silhouette + flying gold/wood debris chips on f >= 1909 */}
        {impactActive ? (
          <g>
            {[0, 1, 2, 3, 4].map((i) => {
              const t = clamp((globalFrame - 1909) / 26, 0, 1);
              const dx = 610 + (i - 2) * 58 + (i % 2 === 0 ? -1 : 1) * t * 90;
              const dy = 560 - t * (120 + i * 24) + t * t * 140;
              return (
                <polygon
                  key={`chip-${i}`}
                  points="-8,6 0,-10 10,4"
                  transform={`translate(${dx.toFixed(1)} ${dy.toFixed(1)}) rotate(${(i * 44 + t * 140).toFixed(0)})`}
                  fill={i % 2 === 0 ? "#E5C068" : "#694B38"}
                  opacity={clamp(1 - t * 0.75, 0, 0.9)}
                />
              );
            })}
          </g>
        ) : null}
        <FloatingPaperMotes frame={globalFrame} color="#F7F1E1" count={10} />
      </ParallaxPlane>
    </VirtualCamera25D>
  );
};

/* ============================================================================
 * DISPATCHER
 * ============================================================================ */

export const DoomChessSceneRenderer: React.FC<{
  sceneId: DoomChessSceneId;
  localFrame: number;
  globalFrame: number;
}> = ({ sceneId, localFrame, globalFrame }) => {
  switch (sceneId) {
    case "poster_zoom":
      return <PosterZoomScene globalFrame={globalFrame} />;
    case "offboard_spidey":
      return <OffboardSpideyScene localFrame={localFrame} globalFrame={globalFrame} />;
    case "nwh_wipe":
      return <NwhWipeScene localFrame={localFrame} globalFrame={globalFrame} />;
    case "cinema_to_bar":
      return <CinemaToBarScene localFrame={localFrame} globalFrame={globalFrame} />;
    case "battleworld_wipe":
      return <BattleworldWipeScene localFrame={localFrame} globalFrame={globalFrame} />;
    case "cap_fakeout":
      return <CapFakeoutScene localFrame={localFrame} globalFrame={globalFrame} />;
    case "hivemind_venom":
      return <HivemindVenomScene localFrame={localFrame} globalFrame={globalFrame} />;
    case "black_suit_bond":
      return <BlackSuitBondScene localFrame={localFrame} globalFrame={globalFrame} />;
    case "black_square_book":
      return <BlackSquareBookScene localFrame={localFrame} globalFrame={globalFrame} />;
    case "topple_king":
      return <ToppleKingScene localFrame={localFrame} globalFrame={globalFrame} />;
  }
};
