import React, { useEffect, useId, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, type CalculateMetadataFunction } from "remotion";
import { z } from "zod";
import { loadStudioFonts } from "../../theme/palettes";
import { AstronautPuppetRig, BlackHoleOrbProp } from "./SpacePuppetRigs";
import { WARM_INK } from "./puppetCraft";

export const blackHoleThumbSchema = z.object({
  aspect: z.enum(["16x9", "9x16"]).default("16x9"),
  variant: z.enum(["frozen_forever", "never_fall_in"]).default("frozen_forever"),
  headline: z.string().optional(),
});

export type BlackHoleThumbProps = z.infer<typeof blackHoleThumbSchema>;

export const BLACK_HOLE_THUMB_16X9_DEFAULT_PROPS: BlackHoleThumbProps = {
  aspect: "16x9",
  variant: "frozen_forever",
};

export const BLACK_HOLE_COVER_9X16_DEFAULT_PROPS: BlackHoleThumbProps = {
  aspect: "9x16",
  variant: "frozen_forever",
};

export const BLACK_HOLE_THUMB_DURATION_SAFE_ZONE = {
  xMin: 1620,
  yMin: 900,
} as const;

export const calculateBlackHoleThumbMetadata: CalculateMetadataFunction<BlackHoleThumbProps> = ({
  props,
}) => {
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
}> = ({ lineWhite, lineGold, x, y, fontSize = 114, rotateDeg = -2.2, stacked = false }) => {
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
 * High-CTR 3-element Thumbnail for the Black Hole Short (16:9 1920x1080 + 9:16 1080x1920).
 * Zero watermarks, zero dark-on-dark mud, bright split cosmic sunburst lighting,
 * shocked hero close-up, frozen traveler focal prop, and <= 3-word comic sticker headline.
 */
export const BlackHoleThumb: React.FC<BlackHoleThumbProps> = ({
  aspect = "16x9",
  variant = "frozen_forever",
  headline,
}) => {
  const uid = useId().replace(/:/g, "");
  const [fontHandle] = useState(() => delayRender("Load BlackHoleThumb studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const isVertical = aspect === "9x16";
  const words = (headline ?? "").trim().split(/\s+/).filter(Boolean);
  const customWhite = words.length > 1 ? words.slice(0, -1).join(" ") : undefined;
  const customGold = words.length >= 1 ? words[words.length - 1] : undefined;

  const lineWhite = customWhite ?? (variant === "never_fall_in" ? "NEVER FALL" : "YOU FREEZE");
  const lineGold = customGold ?? (variant === "never_fall_in" ? "IN?" : "FOREVER?");

  if (isVertical) {
    return (
      <AbsoluteFill style={{ backgroundColor: "#0284C7", overflow: "hidden" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ display: "block" }}>
          <defs>
            <radialGradient id={`vTop-${uid}`} cx="50%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="46%" stopColor="#F97316" />
              <stop offset="100%" stopColor="#BE123C" />
            </radialGradient>
            <radialGradient id={`vBot-${uid}`} cx="38%" cy="68%" r="68%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="55%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </radialGradient>
            <clipPath id={`vSplitTop-${uid}`}>
              <polygon points="0,0 1080,0 1080,820 710,930 390,855 0,985" />
            </clipPath>
            <clipPath id={`vSplitBot-${uid}`}>
              <polygon points="0,985 390,855 710,930 1080,820 1080,1920 0,1920" />
            </clipPath>
          </defs>

          <g clipPath={`url(#vSplitTop-${uid})`}>
            <rect width={1080} height={1920} fill={`url(#vTop-${uid})`} />
            <RadialSunburstRays cx={675} cy={720} color="#FFFBEB" opacity={0.25} />
          </g>
          <g clipPath={`url(#vSplitBot-${uid})`}>
            <rect width={1080} height={1920} fill={`url(#vBot-${uid})`} />
            <RadialSunburstRays cx={340} cy={1380} color="#E0F2FE" opacity={0.2} />
          </g>

          {/* Jagged Lightning Split Crack */}
          <polyline
            points="0,985 390,855 710,930 1080,820"
            fill="none"
            stroke={WARM_INK}
            strokeWidth={20}
            strokeLinejoin="round"
          />
          <polyline
            points="0,985 390,855 710,930 1080,820"
            fill="none"
            stroke="#FEF08A"
            strokeWidth={10}
            strokeLinejoin="round"
          />

          {/* Focal Prop: Blazing Black Hole + Tiny Frozen Red Traveler */}
          <g transform="translate(650, 725)">
            <BlackHoleOrbProp x={0} y={0} scale={1.72} frame={18} showRays={true} />
            <g transform="translate(-170, -45) rotate(14) scale(0.42)">
              <AstronautPuppetRig
                frame={12}
                pose="freefall"
                expression="shocked"
                redshift={0.85}
                showShadow={false}
                showTether={false}
                blinkSeed={7}
              />
            </g>
          </g>

          {/* Dominant Foreground Subject (3.12x chest-up anchored cleanly to bottom edge) */}
          <AstronautPuppetRig
            frame={18}
            pose="shield_visor"
            expression="worried"
            facing="right"
            gazeX={4}
            gazeY={-3}
            headTiltDeg={-4}
            talkOpen={0.28}
            redshift={0.34}
            showLowerBody={false}
            showShadow={false}
            showTether={false}
            x={495}
            y={1840}
            scale={3.12}
            blinkSeed={7}
          />

          {/* Curved Red Comic Arrow aimed directly onto frozen traveler on rim */}
          <ComicCurvedArrow
            d="M 245 555 Q 315 650 442 670"
            tipX={456}
            tipY={672}
            angleDeg={10}
          />

          {/* Stacked 2-Line Heavy Comic Sticker Headline cleanly inside 1080px width */}
          <ComicStickerHeadline
            lineWhite={lineWhite}
            lineGold={lineGold}
            x={540}
            y={340}
            fontSize={114}
            rotateDeg={-2.2}
            stacked={true}
          />
        </svg>
      </AbsoluteFill>
    );
  }

  /* ================= 16:9 HIGH-CTR YOUTUBE THUMBNAIL (1920x1080) ================= */
  return (
    <AbsoluteFill style={{ backgroundColor: "#0284C7", overflow: "hidden" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ display: "block" }}>
        <defs>
          <radialGradient id={`thLeft-${uid}`} cx="28%" cy="56%" r="68%">
            <stop offset="0%" stopColor="#67E8F9" />
            <stop offset="50%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </radialGradient>
          <radialGradient id={`thRight-${uid}`} cx="68%" cy="54%" r="65%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="48%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#BE123C" />
          </radialGradient>
          <clipPath id={`splitL-${uid}`}>
            <polygon points="0,0 1015,0 920,375 995,620 880,1080 0,1080" />
          </clipPath>
          <clipPath id={`splitR-${uid}`}>
            <polygon points="1015,0 1920,0 1920,1080 880,1080 995,620 920,375" />
          </clipPath>
        </defs>

        {/* Split Electric-Cyan vs Solar-Amber/Crimson Sunburst Lighting */}
        <g clipPath={`url(#splitL-${uid})`}>
          <rect width={1920} height={1080} fill={`url(#thLeft-${uid})`} />
          <RadialSunburstRays cx={460} cy={620} color="#E0F2FE" opacity={0.22} />
        </g>
        <g clipPath={`url(#splitR-${uid})`}>
          <rect width={1920} height={1080} fill={`url(#thRight-${uid})`} />
          <RadialSunburstRays cx={1360} cy={595} color="#FFFBEB" opacity={0.24} />
        </g>

        {/* Jagged Golden Lightning Crack Down Center */}
        <polyline
          points="1015,0 920,375 995,620 880,1080"
          fill="none"
          stroke={WARM_INK}
          strokeWidth={22}
          strokeLinejoin="round"
        />
        <polyline
          points="1015,0 920,375 995,620 880,1080"
          fill="none"
          stroke="#FEF08A"
          strokeWidth={11}
          strokeLinejoin="round"
        />

        {/* Element 2: Dominant Worried/Gasping Astronaut Hero Close-Up (2.98x chest-up on left) */}
        <AstronautPuppetRig
          frame={18}
          pose="shield_visor"
          expression="worried"
          facing="right"
          gazeX={4}
          gazeY={-1}
          headTiltDeg={-3}
          talkOpen={0.28}
          redshift={0.34}
          showLowerBody={false}
          showShadow={false}
          showTether={false}
          x={465}
          y={1145}
          scale={2.98}
          blinkSeed={7}
        />

        {/* Element 3: Giant Glowing Black Hole + Tiny Frozen Red Traveler (keeps x>1620, y>900 clear) */}
        <g transform="translate(1375, 590)">
          <BlackHoleOrbProp x={0} y={0} scale={1.92} frame={18} showRays={true} />
          <g transform="translate(-190, -48) rotate(14) scale(0.46)">
            <AstronautPuppetRig
              frame={12}
              pose="freefall"
              expression="shocked"
              redshift={0.85}
              showShadow={false}
              showTether={false}
              blinkSeed={7}
            />
          </g>
        </g>

        {/* Curved Comic Arrow pointing directly onto tiny frozen traveler at the horizon */}
        <ComicCurvedArrow
          d="M 1015 310 Q 1085 450 1152 522"
          tipX={1166}
          tipY={536}
          angleDeg={44}
        />

        {/* 3-Word Heavy Comic Sticker Headline cleanly framed inside 1920px width */}
        <ComicStickerHeadline
          lineWhite={lineWhite}
          lineGold={lineGold}
          x={960}
          y={165}
          fontSize={114}
          rotateDeg={-2.2}
        />
      </svg>
    </AbsoluteFill>
  );
};
