import React, { useId } from "react";
import { AbsoluteFill } from "remotion";
import {
  DrawOnMarkerCallout,
  PASTEL_CRAFT_PALETTES,
  PaperGrainOverlay,
} from "../../explainer25d/puppets/PaperCraftPrimitives";
import { WARM_INK } from "../../explainer25d/puppets/puppetCraft";
import {
  DoctorDoomPaperPuppet,
  SpiderManPaperPuppet,
  TiltedChessboard,
  TinyCornerSpider,
  getChessTileCenter,
} from "./DoomChessPuppets";

export const DOOM_CHESS_COVER_HEADLINE = "DOOM MISSED THIS!";
export const DOOM_CHESS_COVER_HEADLINE_Y_9X16 = 515;
export const DOOM_CHESS_COVER_SAFE_BOUNDS_9X16 = {
  minX: 90,
  maxX: 990,
  minY: 430,
  maxY: 1580,
} as const;

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

/**
 * Dual-Aspect High-CTR v2.1 Matte Pastel Cardstock Covers (100% pure-code SVG, ZERO watermarks):
 * - `DoomChessSpiderCoverVertical` (1080x1920): chunky 2-line stacked headline spanning ~84% width
 *   inside `y = 430..655`, oversized hero puppets + crimson-gold circled spider filling `y = 670..1580`.
 * - `DoomChessSpiderThumb16x9` (1920x1080): sidebar-dominant 138px stacked type + oversized heroes,
 *   clean bottom-right `x > 1620, y > 900` duration badge corner.
 */
export const DoomChessSpiderCoverVertical: React.FC = () => {
  const uid = sanitizeSvgId(useId());
  const bgGradId = `dcs-cv-bg-${uid}`;
  const splitGradId = `dcs-cv-sp-${uid}`;
  const sageGlowId = `dcs-cv-sg-${uid}`;
  const velGlowId = `dcs-cv-vg-${uid}`;
  const sage = PASTEL_CRAFT_PALETTES.sage_chess;
  const velvet = PASTEL_CRAFT_PALETTES.velvet_hivemind;

  const boardX = 540;
  const boardY = 1215;
  const boardScale = 0.92;
  const spiderPos = getChessTileCenter(boardX, boardY, boardScale, 4, 0);

  return (
    <AbsoluteFill style={{ backgroundColor: sage.skyTop, overflow: "hidden" }}>
      <svg
        viewBox="0 0 1080 1920"
        style={{ width: "100%", height: "100%", display: "block" }}
      >
        <defs>
          <linearGradient id={bgGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={sage.skyTop} />
            <stop offset="60%" stopColor={sage.skyBottom} />
            <stop offset="100%" stopColor="#2C241E" />
          </linearGradient>
          <linearGradient id={splitGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={velvet.skyTop} />
            <stop offset="100%" stopColor={velvet.skyBottom} />
          </linearGradient>
          <radialGradient id={sageGlowId} cx="54%" cy="52%" r="48%">
            <stop offset="0%" stopColor="#83BA99" stopOpacity={0.24} />
            <stop offset="100%" stopColor="#83BA99" stopOpacity={0} />
          </radialGradient>
          <radialGradient id={velGlowId} cx="28%" cy="66%" r="38%">
            <stop offset="0%" stopColor="#9E89C2" stopOpacity={0.24} />
            <stop offset="100%" stopColor="#9E89C2" stopOpacity={0} />
          </radialGradient>
        </defs>

        {/* Diagonal pastel sage_chess + velvet_hivemind split backdrop */}
        <rect x={0} y={0} width={1080} height={1920} fill={`url(#${bgGradId})`} />
        <polygon points="0,0 560,0 310,1920 0,1920" fill={`url(#${splitGradId})`} opacity={0.88} />
        <line x1={560} y1={0} x2={310} y2={1920} stroke="#E5B94C" strokeWidth={6} opacity={0.55} />

        {/* Soft radial paper lighting washes */}
        <rect x={0} y={0} width={1080} height={1920} fill={`url(#${sageGlowId})`} />
        <rect x={0} y={0} width={1080} height={1920} fill={`url(#${velGlowId})`} />

        {/* Towering enlarged Doom anchored FLUSH behind the chessboard's back edge */}
        <DoctorDoomPaperPuppet
          x={475}
          y={915}
          scale={2.15}
          frame={18}
          pose="scheming_reach"
          expression="scheming"
          bustOnly
        />

        {/* Enlarged Black-Suit Spider-Man rising heroically right beside the board (clear of corner spider!) */}
        <SpiderManPaperPuppet
          x={790}
          y={1025}
          scale={1.48}
          frame={24}
          variant="black_suit"
          pose="hands_on_hips"
          expression="proud_smile"
          facing="left"
          showLegs={false}
        />

        {/* Larger tilted wooden sage_chess board (bottom-left corner square (4,0) is BLACK!) */}
        <TiltedChessboard x={boardX} y={boardY} scale={boardScale} highlightCornerSquare pulse={0.95} />

        {/* Prominent corner spider stepping off the bottom-left BLACK square — 100% unobstructed */}
        <TinyCornerSpider x={spiderPos.x} y={spiderPos.y} scale={1.28} frame={14} rotateDeg={-10} />

        {/* Bold crimson-gold double marker ring + arrow highlighting ONLY the spider */}
        <DrawOnMarkerCallout
          frame={100}
          startFrame={0}
          drawDurationFrames={10}
          color="#D14F45"
          strokeWidth={13}
          circle={{ cx: spiderPos.x, cy: spiderPos.y, rx: 92, ry: 70, wobble: 0.05 }}
          seed={14}
        />
        <DrawOnMarkerCallout
          frame={100}
          startFrame={0}
          drawDurationFrames={10}
          color="#F2C96B"
          strokeWidth={8.5}
          circle={{ cx: spiderPos.x, cy: spiderPos.y, rx: 86, ry: 65, wobble: 0.06 }}
          arrow={{
            fromX: 500,
            fromY: 1515,
            toX: spiderPos.x + 92,
            toY: spiderPos.y + 42,
            curveOffset: 36,
            headSize: 32,
          }}
          seed={15}
        />

        {/* Chunky 2-line stacked sticker headline (~84% width) inside y = 430..655 */}
        <g transform={`translate(540 ${DOOM_CHESS_COVER_HEADLINE_Y_9X16})`}>
          <text
            x={0}
            y={0}
            textAnchor="middle"
            fontFamily="ArchivoBlack, Anton, Montserrat, sans-serif"
            fontSize={114}
            fontWeight={900}
            letterSpacing="0.015em"
            fill="#FAF6EE"
            stroke={WARM_INK}
            strokeWidth={22}
            paintOrder="stroke fill"
          >
            DOOM <tspan fill="#F2C96B">MISSED</tspan>
          </text>
          <text
            x={0}
            y={114}
            textAnchor="middle"
            fontFamily="ArchivoBlack, Anton, Montserrat, sans-serif"
            fontSize={128}
            fontWeight={900}
            letterSpacing="0.03em"
            fill="#FAF6EE"
            stroke={WARM_INK}
            strokeWidth={24}
            paintOrder="stroke fill"
          >
            THIS!
          </text>
          <path
            d="M -230 138 Q 0 128 230 138"
            fill="none"
            stroke="#C86D63"
            strokeWidth={9}
            strokeLinecap="round"
          />
        </g>

        <PaperGrainOverlay
          width={1080}
          height={1920}
          grainOpacity={0.18}
          fiberOpacity={0.12}
          baseFrequency="0.032 0.042"
          vignetteOpacity={0.34}
          vignetteColor="#18131A"
          mode="svg"
        />
      </svg>
    </AbsoluteFill>
  );
};

export const DoomChessSpiderThumb16x9: React.FC = () => {
  const uid = sanitizeSvgId(useId());
  const bgGradId = `dcs-th-bg-${uid}`;
  const splitGradId = `dcs-th-sp-${uid}`;
  const sageGlowId = `dcs-th-sg-${uid}`;
  const velGlowId = `dcs-th-vg-${uid}`;
  const sage = PASTEL_CRAFT_PALETTES.sage_chess;
  const velvet = PASTEL_CRAFT_PALETTES.velvet_hivemind;

  const boardX = 1245;
  const boardY = 805;
  const boardScale = 0.88;
  const spiderPos = getChessTileCenter(boardX, boardY, boardScale, 4, 0);

  return (
    <AbsoluteFill style={{ backgroundColor: sage.skyTop, overflow: "hidden" }}>
      <svg
        viewBox="0 0 1920 1080"
        style={{ width: "100%", height: "100%", display: "block" }}
      >
        <defs>
          <linearGradient id={bgGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={sage.skyTop} />
            <stop offset="65%" stopColor={sage.skyBottom} />
            <stop offset="100%" stopColor="#28211C" />
          </linearGradient>
          <linearGradient id={splitGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={velvet.skyTop} />
            <stop offset="100%" stopColor={velvet.skyBottom} />
          </linearGradient>
          <radialGradient id={sageGlowId} cx="68%" cy="48%" r="44%">
            <stop offset="0%" stopColor="#83BA99" stopOpacity={0.24} />
            <stop offset="100%" stopColor="#83BA99" stopOpacity={0} />
          </radialGradient>
          <radialGradient id={velGlowId} cx="32%" cy="60%" r="38%">
            <stop offset="0%" stopColor="#9E89C2" stopOpacity={0.24} />
            <stop offset="100%" stopColor="#9E89C2" stopOpacity={0} />
          </radialGradient>
        </defs>

        {/* Pastel sage_chess + velvet_hivemind split backdrop */}
        <rect x={0} y={0} width={1920} height={1080} fill={`url(#${bgGradId})`} />
        <polygon points="0,0 820,0 590,1080 0,1080" fill={`url(#${splitGradId})`} opacity={0.88} />
        <line x1={820} y1={0} x2={590} y2={1080} stroke="#E5B94C" strokeWidth={7} opacity={0.5} />

        {/* Soft radial paper glows */}
        <rect x={0} y={0} width={1920} height={1080} fill={`url(#${sageGlowId})`} />
        <rect x={0} y={0} width={1920} height={1080} fill={`url(#${velGlowId})`} />

        {/* Oversized Doom anchored FLUSH behind chessboard's back edge */}
        <DoctorDoomPaperPuppet
          x={1245}
          y={485}
          scale={2.4}
          frame={18}
          pose="scheming_reach"
          expression="scheming"
          bustOnly
        />

        {/* Tilted chessboard center-right (leaves bottom-right x>1620, y>900 clean!) */}
        <TiltedChessboard x={boardX} y={boardY} scale={boardScale} highlightCornerSquare pulse={1.0} />

        {/* Oversized Black-Suit Spider-Man foreground left-center — full head, torso & boots safely INSIDE frame! */}
        <SpiderManPaperPuppet
          x={635}
          y={620}
          scale={1.82}
          frame={24}
          variant="black_suit"
          pose="hands_on_hips"
          expression="proud_smile"
          facing="right"
        />

        {/* Prominent corner spider on bottom-left BLACK square + bold crimson-gold highlight & arrow */}
        <TinyCornerSpider x={spiderPos.x} y={spiderPos.y} scale={1.36} frame={12} rotateDeg={-8} />
        <DrawOnMarkerCallout
          frame={100}
          startFrame={0}
          drawDurationFrames={10}
          color="#D14F45"
          strokeWidth={14}
          circle={{ cx: spiderPos.x, cy: spiderPos.y, rx: 100, ry: 74, wobble: 0.05 }}
          seed={17}
        />
        <DrawOnMarkerCallout
          frame={100}
          startFrame={0}
          drawDurationFrames={10}
          color="#F2C96B"
          strokeWidth={10}
          circle={{ cx: spiderPos.x, cy: spiderPos.y, rx: 94, ry: 68, wobble: 0.06 }}
          arrow={{
            fromX: 785,
            fromY: 420,
            toX: spiderPos.x - 12,
            toY: spiderPos.y - 80,
            curveOffset: -46,
            headSize: 34,
          }}
          seed={18}
        />

        {/* Sidebar-dominant 138px stacked 3-word headline upper-left */}
        <g transform="translate(86 190)">
          <text
            x={0}
            y={0}
            textAnchor="start"
            fontFamily="ArchivoBlack, Anton, Montserrat, sans-serif"
            fontSize={138}
            fontWeight={900}
            letterSpacing="0.015em"
            fill="#FAF6EE"
            stroke={WARM_INK}
            strokeWidth={24}
            paintOrder="stroke fill"
          >
            DOOM
          </text>
          <text
            x={0}
            y={142}
            textAnchor="start"
            fontFamily="ArchivoBlack, Anton, Montserrat, sans-serif"
            fontSize={138}
            fontWeight={900}
            letterSpacing="0.015em"
            fill="#F2C96B"
            stroke={WARM_INK}
            strokeWidth={24}
            paintOrder="stroke fill"
          >
            MISSED
          </text>
          <text
            x={0}
            y={284}
            textAnchor="start"
            fontFamily="ArchivoBlack, Anton, Montserrat, sans-serif"
            fontSize={138}
            fontWeight={900}
            letterSpacing="0.015em"
            fill="#FAF6EE"
            stroke={WARM_INK}
            strokeWidth={24}
            paintOrder="stroke fill"
          >
            THIS!
          </text>
        </g>

        <PaperGrainOverlay
          width={1920}
          height={1080}
          grainOpacity={0.18}
          fiberOpacity={0.12}
          baseFrequency="0.032 0.042"
          vignetteOpacity={0.34}
          vignetteColor="#18131A"
          mode="svg"
        />
      </svg>
    </AbsoluteFill>
  );
};
