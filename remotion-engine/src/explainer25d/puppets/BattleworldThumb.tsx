import React, { useEffect, useId, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, type CalculateMetadataFunction } from "remotion";
import { z } from "zod";
import { loadStudioFonts } from "../../theme/palettes";
import { BattleworldSurvivorRig } from "./BattleworldPuppetRigs";
import { GodEmperorDoomRig, PatchworkEarthGlobeProp } from "./SecretWarsPuppetRigs";
import { WARM_INK } from "./puppetCraft";

export const battleworldThumbSchema = z.object({
  aspect: z.enum(["16x9", "9x16"]).default("16x9"),
  variant: z.enum(["no_escape", "god_doom"]).default("no_escape"),
  headline: z.string().optional(),
});

export type BattleworldThumbProps = z.infer<typeof battleworldThumbSchema>;

export const BATTLEWORLD_THUMB_16X9_DEFAULT_PROPS: BattleworldThumbProps = {
  aspect: "16x9",
  variant: "no_escape",
};

export const BATTLEWORLD_COVER_9X16_DEFAULT_PROPS: BattleworldThumbProps = {
  aspect: "9x16",
  variant: "no_escape",
};

export const BATTLEWORLD_THUMB_DURATION_SAFE_ZONE = {
  xMin: 1620,
  yMin: 900,
} as const;

export const calculateBattleworldThumbMetadata: CalculateMetadataFunction<
  BattleworldThumbProps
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
          fontSize={Math.round(fontSize * 1.1)}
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
 * High-CTR 3-element Thumbnail for the Battleworld Short (16:9 1920x1080 + 9:16 1080x1920).
 * Zero watermarks, bright crimson-vs-emerald cosmic split lighting, shocked Rover hero close-up,
 * towering God Emperor Doom + cracking Patchwork Earth focal prop, and <= 3-word comic headline.
 */
export const BattleworldThumb: React.FC<BattleworldThumbProps> = ({
  aspect = "16x9",
  variant = "no_escape",
  headline,
}) => {
  const uid = useId().replace(/:/g, "");
  const [fontHandle] = useState(() => delayRender("Load BattleworldThumb studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const isVertical = aspect === "9x16";
  const words = (headline ?? "").trim().split(/\s+/).filter(Boolean);
  const customWhite = words.length > 1 ? words.slice(0, -1).join(" ") : undefined;
  const customGold = words.length >= 1 ? words[words.length - 1] : undefined;

  const lineWhite = customWhite ?? (variant === "god_doom" ? "NO" : "SURVIVE");
  const lineGold = customGold ?? (variant === "god_doom" ? "ESCAPE?" : "DOOM?");

  if (isVertical) {
    return (
      <AbsoluteFill style={{ backgroundColor: "#065F46", overflow: "hidden" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ display: "block" }}>
          <defs>
            <radialGradient id={`vTop-${uid}`} cx="50%" cy="38%" r="65%">
              <stop offset="0%" stopColor="#A7F3D0" />
              <stop offset="46%" stopColor="#059669" />
              <stop offset="100%" stopColor="#064E3B" />
            </radialGradient>
            <radialGradient id={`vBot-${uid}`} cx="44%" cy="68%" r="68%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="52%" stopColor="#EA580C" />
              <stop offset="100%" stopColor="#991B1B" />
            </radialGradient>
            <clipPath id={`vSplitTop-${uid}`}>
              <polygon points="0,0 1080,0 1080,985 705,1095 365,1010 0,1135" />
            </clipPath>
            <clipPath id={`vSplitBot-${uid}`}>
              <polygon points="0,1135 365,1010 705,1095 1080,985 1080,1920 0,1920" />
            </clipPath>
          </defs>

          <g clipPath={`url(#vSplitTop-${uid})`}>
            <rect width={1080} height={1920} fill={`url(#vTop-${uid})`} />
            <RadialSunburstRays cx={520} cy={760} color="#ECFDF5" opacity={0.22} />

            {/* God Emperor Doom emerging cleanly from upper emerald domain */}
            <GodEmperorDoomRig
              variant="god_emperor_ivory"
              pose="ward"
              propRight="orb"
              expression="confident"
              facing="right"
              frame={18}
              scale={2.02}
              x={315}
              y={1135}
              showLowerBody={false}
              showShadow={false}
              blinkSeed={11}
            />

            {/* Shattered Patchwork Earth Prop with Cosmic Halo */}
            <g transform="translate(780, 795)">
              <circle cx={0} cy={0} r={196} fill="rgba(254, 240, 138, 0.24)" />
              <PatchworkEarthGlobeProp x={0} y={0} radius={168} frame={18} />
            </g>
          </g>

          <g clipPath={`url(#vSplitBot-${uid})`}>
            <rect width={1080} height={1920} fill={`url(#vBot-${uid})`} />
            <RadialSunburstRays cx={520} cy={1480} color="#FEF9C3" opacity={0.22} />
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

          {/* Dominant Foreground Subject: Stressed Rover Survivor Anchored at Bottom Edge */}
          <BattleworldSurvivorRig
            frame={18}
            pose="shield_eyes"
            expression="worried"
            facing="front"
            gazeX={2}
            gazeY={-2}
            pupilScale={0.55}
            squint={0.18}
            talkOpen={0}
            sweatDrop={true}
            showLowerBody={false}
            showShadow={false}
            x={540}
            y={1920}
            scale={2.88}
            blinkSeed={19}
          />

          {/* Curved Red Comic Arrow aimed cleanly onto Patchwork Planet above orb */}
          <ComicCurvedArrow
            d="M 555 505 Q 675 515 752 595"
            tipX={762}
            tipY={606}
            angleDeg={44}
          />

          {/* Stacked 2-Line Heavy Comic Sticker Headline cleanly inside 1080px */}
          <ComicStickerHeadline
            lineWhite={lineWhite}
            lineGold={lineGold}
            x={540}
            y={325}
            fontSize={120}
            rotateDeg={-2.0}
            stacked={true}
          />
        </svg>
      </AbsoluteFill>
    );
  }

  /* ================= 16:9 HIGH-CTR YOUTUBE THUMBNAIL (1920x1080) ================= */
  return (
    <AbsoluteFill style={{ backgroundColor: "#065F46", overflow: "hidden" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ display: "block" }}>
        <defs>
          <radialGradient id={`thLeft-${uid}`} cx="28%" cy="58%" r="66%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="48%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#991B1B" />
          </radialGradient>
          <radialGradient id={`thRight-${uid}`} cx="68%" cy="52%" r="65%">
            <stop offset="0%" stopColor="#A7F3D0" />
            <stop offset="46%" stopColor="#059669" />
            <stop offset="100%" stopColor="#064E3B" />
          </radialGradient>
          <clipPath id={`splitL-${uid}`}>
            <polygon points="0,0 1005,0 915,380 990,625 875,1080 0,1080" />
          </clipPath>
          <clipPath id={`splitR-${uid}`}>
            <polygon points="1005,0 1920,0 1920,1080 875,1080 990,625 915,380" />
          </clipPath>
        </defs>

        {/* Split Crimson-Amber Hazard Glow vs Emerald God-Emperor Sunburst */}
        <g clipPath={`url(#splitL-${uid})`}>
          <rect width={1920} height={1080} fill={`url(#thLeft-${uid})`} />
          <RadialSunburstRays cx={455} cy={615} color="#FEF9C3" opacity={0.22} />
        </g>
        <g clipPath={`url(#splitR-${uid})`}>
          <rect width={1920} height={1080} fill={`url(#thRight-${uid})`} />
          <RadialSunburstRays cx={1360} cy={550} color="#ECFDF5" opacity={0.23} />
        </g>

        {/* Jagged Golden Lightning Crack Down Center */}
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

        {/* Element 2: Dominant Stressed/Panicking Rover Survivor Hero Close-Up (anchored cleanly off bottom edge) */}
        <BattleworldSurvivorRig
          frame={18}
          pose="shield_eyes"
          expression="worried"
          facing="right"
          gazeX={4}
          gazeY={-1}
          headTiltDeg={-3}
          pupilScale={0.55}
          squint={0.18}
          talkOpen={0}
          sweatDrop={true}
          showLowerBody={false}
          showShadow={false}
          x={465}
          y={1125}
          scale={2.82}
          blinkSeed={19}
        />

        {/* Element 3: Towering God Emperor Doom + Cracking Patchwork Earth (keeps x>1620, y>900 clear) */}
        <GodEmperorDoomRig
          variant="god_emperor_ivory"
          pose="ward"
          propRight="orb"
          expression="confident"
          facing="left"
          frame={18}
          scale={2.78}
          x={1295}
          y={1210}
          showLowerBody={false}
          showShadow={false}
          blinkSeed={11}
        />

        <g transform="translate(1640, 415)">
          <circle cx={0} cy={0} r={206} fill="rgba(254, 240, 138, 0.24)" />
          <PatchworkEarthGlobeProp x={0} y={0} radius={176} frame={18} />
        </g>

        {/* Curved Comic Arrow pointing directly onto Cracking Patchwork Planet */}
        <ComicCurvedArrow
          d="M 1030 290 Q 1245 245 1475 332"
          tipX={1492}
          tipY={339}
          angleDeg={20}
        />

        {/* 2-Word Heavy Comic Sticker Headline cleanly framed across top-left/center */}
        <ComicStickerHeadline
          lineWhite={lineWhite}
          lineGold={lineGold}
          x={950}
          y={162}
          fontSize={124}
          rotateDeg={-2.0}
        />
      </svg>
    </AbsoluteFill>
  );
};
