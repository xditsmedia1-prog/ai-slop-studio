import React, { useEffect, useId, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, type CalculateMetadataFunction } from "remotion";
import { z } from "zod";
import { loadStudioFonts } from "../../theme/palettes";
import {
  BandedJupiterProp,
  CrateredColdMoonProp,
  RustMarsProp,
  StargazerHeroRig,
} from "./DecemberSkyRigs";
import { WARM_INK } from "./puppetCraft";

export const decemberSkyThumbSchema = z.object({
  aspect: z.enum(["16x9", "9x16"]).default("16x9"),
  variant: z.enum(["look_up", "supermoon"]).default("look_up"),
  headline: z.string().optional(),
});

export type DecemberSkyThumbProps = z.infer<typeof decemberSkyThumbSchema>;

export const DECEMBER_SKY_THUMB_16X9_DEFAULT_PROPS: DecemberSkyThumbProps = {
  aspect: "16x9",
  variant: "look_up",
};

export const DECEMBER_SKY_COVER_9X16_DEFAULT_PROPS: DecemberSkyThumbProps = {
  aspect: "9x16",
  variant: "look_up",
};

export const DECEMBER_SKY_THUMB_DURATION_SAFE_ZONE = {
  xMin: 1620,
  yMin: 900,
} as const;

export const calculateDecemberSkyThumbMetadata: CalculateMetadataFunction<
  DecemberSkyThumbProps
> = ({ props }) => {
  const isVertical = props.aspect === "9x16";
  return {
    fps: 30,
    durationInFrames: 1,
    width: isVertical ? 1080 : 1920,
    height: isVertical ? 1920 : 1080,
    props,
  };
};

const ComicStickerHeadline: React.FC<{
  lineWhite: string;
  lineGold: string;
  x: number;
  y: number;
  fontSize?: number;
  rotateDeg?: number;
  stacked?: boolean;
}> = ({ lineWhite, lineGold, x, y, fontSize = 116, rotateDeg = -2.0, stacked = false }) => {
  const renderLine = (strokeWidth: number, fillWhite: string, fillGold: string, dy = 0) =>
    stacked ? (
      <>
        <text
          x={0}
          y={-fontSize * 0.48 + dy}
          textAnchor="middle"
          fontFamily="ArchivoBlack, Anton, Impact, 'Arial Black', sans-serif"
          fontSize={fontSize}
          fontWeight={900}
          letterSpacing={2}
          fill={fillWhite}
          stroke={strokeWidth > 0 ? fillWhite : undefined}
          strokeWidth={strokeWidth > 0 ? strokeWidth : undefined}
          strokeLinejoin="round"
        >
          {lineWhite}
        </text>
        <text
          x={0}
          y={fontSize * 0.56 + dy}
          textAnchor="middle"
          fontFamily="ArchivoBlack, Anton, Impact, 'Arial Black', sans-serif"
          fontSize={Math.round(fontSize * 1.08)}
          fontWeight={900}
          letterSpacing={2}
          fill={fillGold}
          stroke={strokeWidth > 0 ? fillGold : undefined}
          strokeWidth={strokeWidth > 0 ? strokeWidth : undefined}
          strokeLinejoin="round"
        >
          {lineGold}
        </text>
      </>
    ) : (
      <text
        x={0}
        y={dy}
        textAnchor="middle"
        fontFamily="ArchivoBlack, Anton, Impact, 'Arial Black', sans-serif"
        fontSize={fontSize}
        fontWeight={900}
        letterSpacing={2}
        fill={strokeWidth > 0 ? fillWhite : undefined}
        stroke={strokeWidth > 0 ? fillWhite : undefined}
        strokeWidth={strokeWidth > 0 ? strokeWidth : undefined}
        strokeLinejoin="round"
      >
        <tspan fill={strokeWidth === 0 ? fillWhite : undefined}>{lineWhite} </tspan>
        <tspan fill={strokeWidth === 0 ? fillGold : undefined}>{lineGold}</tspan>
      </text>
    );

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotateDeg})`}>
      {renderLine(34, "#111111", "#111111", 8)}
      {renderLine(28, "#FFFFFF", "#FFFFFF", 0)}
      {renderLine(15, "#111111", "#111111", 0)}
      {renderLine(0, "#FFFFFF", "#FFD23F", 0)}
    </g>
  );
};

const ComicCurvedArrow: React.FC<{
  d: string;
  tipX: number;
  tipY: number;
  angleDeg: number;
  fill?: string;
}> = ({ d, tipX, tipY, angleDeg, fill = "#EF4444" }) => (
  <g>
    <path d={d} fill="none" stroke="#FFFFFF" strokeWidth={24} strokeLinecap="round" />
    <path d={d} fill="none" stroke="#111111" strokeWidth={16} strokeLinecap="round" />
    <path d={d} fill="none" stroke={fill} strokeWidth={8.5} strokeLinecap="round" />
    <g transform={`translate(${tipX}, ${tipY}) rotate(${angleDeg})`}>
      <polygon
        points="0,0 -34,-20 -26,0 -34,20"
        fill="#FFFFFF"
        stroke="#FFFFFF"
        strokeWidth={10}
        strokeLinejoin="round"
      />
      <polygon
        points="0,0 -34,-20 -26,0 -34,20"
        fill={fill}
        stroke="#111111"
        strokeWidth={5}
        strokeLinejoin="round"
      />
    </g>
  </g>
);

const RadialSunburstRays: React.FC<{
  cx: number;
  cy: number;
  color: string;
  opacity?: number;
  count?: number;
}> = ({ cx, cy, color, opacity = 0.24, count = 18 }) => (
  <g opacity={opacity}>
    {Array.from({ length: count }).map((_, i) => {
      const a0 = (i / count) * Math.PI * 2;
      const a1 = a0 + Math.PI / count;
      const r = 2200;
      return (
        <polygon
          key={`ray-${i}`}
          points={`${cx},${cy} ${(cx + Math.cos(a0) * r).toFixed(0)},${(cy + Math.sin(a0) * r).toFixed(0)} ${(cx + Math.cos(a1) * r).toFixed(0)},${(cy + Math.sin(a1) * r).toFixed(0)}`}
          fill={color}
        />
      );
    })}
  </g>
);

/**
 * High-CTR 3-element Thumbnail for DecemberSkyVerticalShort (16:9 1920x1080 + 9:16 1080x1920).
 * Zero watermarks, bright cyan-vs-gold cosmic sunburst lighting, urgent winter Stargazer close-up,
 * glowing Supermoon + Jupiter & Mars lineup + green Geminid streak, and <= 3-word comic headline.
 */
export const DecemberSkyThumb: React.FC<DecemberSkyThumbProps> = ({
  aspect = "16x9",
  variant = "look_up",
  headline,
}) => {
  const uid = useId().replace(/:/g, "");
  const [fontHandle] = useState(() => delayRender("Load DecemberSkyThumb studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const isVertical = aspect === "9x16";
  const words = (headline ?? "").trim().split(/\s+/).filter(Boolean);
  const customWhite = words.length > 1 ? words.slice(0, -1).join(" ") : undefined;
  const customGold = words.length >= 1 ? words[words.length - 1] : undefined;

  const lineWhite = customWhite ?? (variant === "supermoon" ? "BLINDING" : "LOOK UP");
  const lineGold = customGold ?? (variant === "supermoon" ? "DEC 23!" : "TONIGHT!");

  if (isVertical) {
    return (
      <AbsoluteFill style={{ backgroundColor: "#1E3A8A", overflow: "hidden" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ display: "block" }}>
          <defs>
            <radialGradient id={`dsvTop-${uid}`} cx="50%" cy="38%" r="65%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="48%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#312E81" />
            </radialGradient>
            <radialGradient id={`dsvBot-${uid}`} cx="44%" cy="68%" r="68%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="52%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#0F172A" />
            </radialGradient>
            <clipPath id={`dsvSplitTop-${uid}`}>
              <polygon points="0,0 1080,0 1080,985 705,1095 365,1010 0,1135" />
            </clipPath>
            <clipPath id={`dsvSplitBot-${uid}`}>
              <polygon points="0,1135 365,1010 705,1095 1080,985 1080,1920 0,1920" />
            </clipPath>
          </defs>

          <g clipPath={`url(#dsvSplitTop-${uid})`}>
            <rect width={1080} height={1920} fill={`url(#dsvTop-${uid})`} />
            <RadialSunburstRays cx={560} cy={760} color="#FFFBEB" opacity={0.22} />

            {/* Celestial Lineup: Supermoon + Jupiter + Mars + Green Geminid Streak */}
            <line x1={120} y1={485} x2={445} y2={585} stroke="#34D399" strokeWidth={16} strokeLinecap="round" />
            <line x1={210} y1={514} x2={445} y2={585} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
            <BandedJupiterProp x={245} y={810} radius={110} frame={18} />
            <RustMarsProp x={455} y={710} radius={58} />
            <CrateredColdMoonProp x={765} y={765} radius={172} frame={18} bloomStrength={1.35} />
          </g>

          <g clipPath={`url(#dsvSplitBot-${uid})`}>
            <rect width={1080} height={1920} fill={`url(#dsvBot-${uid})`} />
            <RadialSunburstRays cx={520} cy={1480} color="#E0F2FE" opacity={0.22} />
          </g>

          {/* Jagged Lightning Split Crack */}
          <polyline
            points="0,1135 365,1010 705,1095 1080,985"
            fill="none"
            stroke={WARM_INK}
            strokeWidth={22}
            strokeLinejoin="round"
          />
          <polyline
            points="0,1135 365,1010 705,1095 1080,985"
            fill="none"
            stroke="#FEF08A"
            strokeWidth={11}
            strokeLinejoin="round"
          />

          {/* Dominant Urgent Stargazer Anchored at Bottom Edge */}
          <StargazerHeroRig
            frame={18}
            pose="shield_awe"
            expression="worried"
            facing="front"
            gazeX={2}
            gazeY={-3}
            pupilScale={0.56}
            squint={0.14}
            talkOpen={0}
            frostBreath={true}
            showLowerBody={false}
            showShadow={false}
            x={540}
            y={1920}
            scale={2.86}
            blinkSeed={23}
          />

          {/* Curved Red Comic Arrow aimed cleanly onto Supermoon */}
          <ComicCurvedArrow
            d="M 550 495 Q 675 510 742 582"
            tipX={752}
            tipY={594}
            angleDeg={48}
          />

          <ComicStickerHeadline
            lineWhite={lineWhite}
            lineGold={lineGold}
            x={540}
            y={320}
            fontSize={114}
            rotateDeg={-2.0}
            stacked={true}
          />
        </svg>
      </AbsoluteFill>
    );
  }

  /* ================= 16:9 HIGH-CTR YOUTUBE THUMBNAIL (1920x1080) ================= */
  return (
    <AbsoluteFill style={{ backgroundColor: "#1E3A8A", overflow: "hidden" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ display: "block" }}>
        <defs>
          <radialGradient id={`dsthLeft-${uid}`} cx="28%" cy="58%" r="66%">
            <stop offset="0%" stopColor="#67E8F9" />
            <stop offset="48%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#0F172A" />
          </radialGradient>
          <radialGradient id={`dsthRight-${uid}`} cx="68%" cy="54%" r="65%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="46%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#312E81" />
          </radialGradient>
          <clipPath id={`dssplitL-${uid}`}>
            <polygon points="0,0 1005,0 915,380 990,625 875,1080 0,1080" />
          </clipPath>
          <clipPath id={`dssplitR-${uid}`}>
            <polygon points="1005,0 1920,0 1920,1080 875,1080 990,625 915,380" />
          </clipPath>
        </defs>

        <g clipPath={`url(#dssplitL-${uid})`}>
          <rect width={1920} height={1080} fill={`url(#dsthLeft-${uid})`} />
          <RadialSunburstRays cx={455} cy={615} color="#E0F2FE" opacity={0.22} />
          {/* Shooting Green Fireball Clear of Head in Open Sky */}
          <line x1={75} y1={245} x2={270} y2={335} stroke="#34D399" strokeWidth={16} strokeLinecap="round" />
          <line x1={140} y1={275} x2={270} y2={335} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
        </g>

        <g clipPath={`url(#dssplitR-${uid})`}>
          <rect width={1920} height={1080} fill={`url(#dsthRight-${uid})`} />
          <RadialSunburstRays cx={1395} cy={530} color="#FFFBEB" opacity={0.24} />
        </g>

        {/* Jagged Lightning Crack Split */}
        <polyline
          points="1005,0 915,380 990,625 875,1080"
          fill="none"
          stroke={WARM_INK}
          strokeWidth={22}
          strokeLinejoin="round"
        />
        <polyline
          points="1005,0 915,380 990,625 875,1080"
          fill="none"
          stroke="#FEF08A"
          strokeWidth={11}
          strokeLinejoin="round"
        />

        {/* Element 2: Dominant Stargazer Hero Close-Up Anchored at Bottom Edge */}
        <StargazerHeroRig
          frame={18}
          pose="shield_awe"
          expression="worried"
          facing="right"
          gazeX={4}
          gazeY={-2}
          headTiltDeg={-3}
          pupilScale={0.56}
          squint={0.14}
          talkOpen={0}
          frostBreath={true}
          showLowerBody={false}
          showShadow={false}
          x={465}
          y={1135}
          scale={2.80}
          blinkSeed={23}
        />

        {/* Element 3: Giant Supermoon + Banded Jupiter & Red Mars (separated cleanly, x>1620 y>900 clear) */}
        <CrateredColdMoonProp x={1480} y={565} radius={195} frame={18} bloomStrength={1.38} />
        <BandedJupiterProp x={1165} y={740} radius={114} frame={18} />
        <RustMarsProp x={1150} y={445} radius={58} />

        {/* Curved Red Comic Arrow aimed cleanly at Supermoon upper rim */}
        <ComicCurvedArrow
          d="M 1085 280 Q 1245 245 1370 362"
          tipX={1382}
          tipY={375}
          angleDeg={40}
        />

        {/* 3-Word Heavy Comic Sticker Headline cleanly framed across top */}
        <ComicStickerHeadline
          lineWhite={lineWhite}
          lineGold={lineGold}
          x={960}
          y={160}
          fontSize={114}
          rotateDeg={-2.0}
        />
      </svg>
    </AbsoluteFill>
  );
};
