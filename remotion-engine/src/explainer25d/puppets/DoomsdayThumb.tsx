import React, { useEffect, useId, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, type CalculateMetadataFunction } from "remotion";
import { z } from "zod";
import { loadStudioFonts } from "../../theme/palettes";
import {
  GodLokiMovieRig,
  ScarredDoomCloseUp,
  ThorMovieRig,
  WorldHeartOrbProp,
} from "./DoomsdayRigs";
import { WARM_INK } from "./puppetCraft";

export const doomsdayThumbSchema = z.object({
  aspect: z.enum(["16x9", "9x16"]).default("16x9"),
  variant: z.enum(["scarred_stark", "world_heart"]).default("scarred_stark"),
  headline: z.string().optional(),
});

export type DoomsdayThumbProps = z.infer<typeof doomsdayThumbSchema>;

export const DOOMSDAY_THUMB_16X9_DEFAULT_PROPS: DoomsdayThumbProps = {
  aspect: "16x9",
  variant: "scarred_stark",
};

export const DOOMSDAY_COVER_9X16_DEFAULT_PROPS: DoomsdayThumbProps = {
  aspect: "9x16",
  variant: "scarred_stark",
};

export const DOOMSDAY_THUMB_DURATION_SAFE_ZONE = {
  xMin: 1620,
  yMin: 900,
} as const;

export const calculateDoomsdayThumbMetadata: CalculateMetadataFunction<
  DoomsdayThumbProps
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
      {renderLine(0, "#FFFFFF", "#35FF6A", 0)}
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
      <polygon points="0,0 -34,-20 -26,0 -34,20" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={10} strokeLinejoin="round" />
      <polygon points="0,0 -34,-20 -26,0 -34,20" fill={fill} stroke="#111111" strokeWidth={5} strokeLinejoin="round" />
    </g>
  </g>
);

const RadialSunburstRays: React.FC<{
  cx: number;
  cy: number;
  color: string;
  opacity?: number;
  count?: number;
}> = ({ cx, cy, color, opacity = 0.22, count = 18 }) => (
  <g opacity={opacity}>
    {Array.from({ length: count }).map((_, i) => {
      const a0 = (i / count) * Math.PI * 2;
      const a1 = a0 + Math.PI / count;
      const r = 2200;
      return (
        <polygon
          key={`dray-${i}`}
          points={`${cx},${cy} ${(cx + Math.cos(a0) * r).toFixed(0)},${(cy + Math.sin(a0) * r).toFixed(0)} ${(cx + Math.cos(a1) * r).toFixed(0)},${(cy + Math.sin(a1) * r).toFixed(0)}`}
          fill={color}
        />
      );
    })}
  </g>
);

/**
 * High-CTR 3-element Thumbnail for DoomsdaySecretsVerticalShort:
 * - DoomsdaySecretsThumb (16:9 1920x1080, 1f)
 * - DoomsdaySecretsCoverVertical (9:16 1080x1920, 1f)
 * Zero watermarks, split high-contrast comic sunburst, scarred Stark-Doom vs.
 * Odinforce Thor / petrified Loki, curved comic arrow, <= 3-word comic headline,
 * and uncluttered x > 1620, y > 900 duration safe corner.
 */
export const DoomsdayThumb: React.FC<DoomsdayThumbProps> = ({
  aspect = "16x9",
  variant = "scarred_stark",
  headline,
}) => {
  const uid = useId().replace(/:/g, "");
  const [fontHandle] = useState(() => delayRender("Load DoomsdayThumb studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const isVertical = aspect === "9x16";
  const words = (headline ?? "").trim().split(/\s+/).filter(Boolean);
  const customWhite = words.length > 1 ? words.slice(0, -1).join(" ") : undefined;
  const customGold = words.length >= 1 ? words[words.length - 1] : undefined;

  const lineWhite = customWhite ?? (variant === "world_heart" ? "WORLD HEART" : "STARK'S");
  const lineGold = customGold ?? (variant === "world_heart" ? "STOLEN!" : "FACE?!");

  if (isVertical) {
    return (
      <AbsoluteFill style={{ backgroundColor: "#07080F", overflow: "hidden" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ display: "block" }}>
          <defs>
            <radialGradient id={`dmvTop-${uid}`} cx="50%" cy="42%" r="64%">
              <stop offset="0%" stopColor="#A78BFA" />
              <stop offset="48%" stopColor="#4C1D95" />
              <stop offset="100%" stopColor="#0D081E" />
            </radialGradient>
            <radialGradient id={`dmvBot-${uid}`} cx="48%" cy="68%" r="68%">
              <stop offset="0%" stopColor="#F97316" />
              <stop offset="48%" stopColor="#9A3412" />
              <stop offset="100%" stopColor="#14090C" />
            </radialGradient>
            <clipPath id={`dmvSplitT-${uid}`}>
              <polygon points="0,0 1080,0 1080,940 710,1045 365,960 0,1080" />
            </clipPath>
            <clipPath id={`dmvSplitB-${uid}`}>
              <polygon points="0,1080 365,960 710,1045 1080,940 1080,1920 0,1920" />
            </clipPath>
          </defs>

          <g clipPath={`url(#dmvSplitT-${uid})`}>
            <rect width={1080} height={1920} fill={`url(#dmvTop-${uid})`} />
            <RadialSunburstRays cx={540} cy={700} color="#DDD6FE" opacity={0.2} />
            <GodLokiMovieRig
              frame={18}
              x={315}
              y={940}
              scale={1.32}
              state="petrified_bark"
              pose="macro_bust"
              showLowerBody={false}
              showShadow={false}
            />
            <WorldHeartOrbProp frame={18} x={745} y={710} scale={1.75} />
          </g>

          <g clipPath={`url(#dmvSplitB-${uid})`}>
            <rect width={1080} height={1920} fill={`url(#dmvBot-${uid})`} />
            <RadialSunburstRays cx={540} cy={1460} color="#FED7AA" opacity={0.22} />
          </g>

          <polyline points="0,1080 365,960 710,1045 1080,940" fill="none" stroke={WARM_INK} strokeWidth={22} strokeLinejoin="round" />
          <polyline points="0,1080 365,960 710,1045 1080,940" fill="none" stroke="#35FF6A" strokeWidth={10} strokeLinejoin="round" />

          <ScarredDoomCloseUp
            frame={18}
            x={540}
            y={1440}
            scale={2.2}
            gazeX={2}
            gazeY={-1}
            expression="stern"
            amberRimStrength={1.0}
          />

          <ComicCurvedArrow d="M 195 1135 Q 345 1110 442 1178" tipX={456} tipY={1188} angleDeg={32} fill="#EF4444" />

          <ComicStickerHeadline lineWhite={lineWhite} lineGold={lineGold} x={540} y={325} fontSize={122} rotateDeg={-2.0} stacked={true} />
        </svg>
      </AbsoluteFill>
    );
  }

  /* ================= 16:9 HIGH-CTR YOUTUBE THUMBNAIL (1920x1080) ================= */
  return (
    <AbsoluteFill style={{ backgroundColor: "#07080F", overflow: "hidden" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ display: "block" }}>
        <defs>
          <radialGradient id={`dmhLeft-${uid}`} cx="30%" cy="58%" r="65%">
            <stop offset="0%" stopColor="#FB923C" />
            <stop offset="48%" stopColor="#9A3412" />
            <stop offset="100%" stopColor="#14090D" />
          </radialGradient>
          <radialGradient id={`dmhRight-${uid}`} cx="68%" cy="54%" r="66%">
            <stop offset="0%" stopColor="#A78BFA" />
            <stop offset="46%" stopColor="#4C1D95" />
            <stop offset="100%" stopColor="#090718" />
          </radialGradient>
          <clipPath id={`dmhSplitL-${uid}`}>
            <polygon points="0,0 1010,0 920,385 995,630 880,1080 0,1080" />
          </clipPath>
          <clipPath id={`dmhSplitR-${uid}`}>
            <polygon points="1010,0 1920,0 1920,1080 880,1080 995,630 920,385" />
          </clipPath>
        </defs>

        <g clipPath={`url(#dmhSplitL-${uid})`}>
          <rect width={1920} height={1080} fill={`url(#dmhLeft-${uid})`} />
          <RadialSunburstRays cx={465} cy={615} color="#FED7AA" opacity={0.22} />
        </g>

        <g clipPath={`url(#dmhSplitR-${uid})`}>
          <rect width={1920} height={1080} fill={`url(#dmhRight-${uid})`} />
          <RadialSunburstRays cx={1420} cy={530} color="#DDD6FE" opacity={0.22} />
        </g>

        <polyline points="1010,0 920,385 995,630 880,1080" fill="none" stroke={WARM_INK} strokeWidth={22} strokeLinejoin="round" />
        <polyline points="1010,0 920,385 995,630 880,1080" fill="none" stroke="#35FF6A" strokeWidth={10} strokeLinejoin="round" />

        {/* Element 1: Huge foreground Scarred Stark-Doom Close-Up */}
        <ScarredDoomCloseUp
          frame={18}
          x={475}
          y={750}
          scale={2.45}
          gazeX={3}
          gazeY={-1}
          expression="stern"
          amberRimStrength={1.0}
        />

        {/* Element 2: Petrified Loki + glowing World Heart (keeps x>1620, y>900 100% uncluttered) */}
        <GodLokiMovieRig
          frame={18}
          x={1470}
          y={855}
          scale={1.42}
          state="petrified_bark"
          pose="macro_bust"
          showLowerBody={false}
          showShadow={false}
        />
        <ThorMovieRig
          frame={18}
          x={1165}
          y={860}
          scale={1.32}
          angle="front"
          odinforceMode={true}
          pose="freeze_shock"
          expression="shocked"
          pupilScale={0.44}
          showLowerBody={false}
          showShadow={false}
        />
        <WorldHeartOrbProp frame={18} x={1470} y={765} scale={1.25} />

        {/* Curved Comic Arrow pointing cleanly to Doom's forehead scar */}
        <ComicCurvedArrow d="M 155 445 Q 285 375 385 452" tipX={398} tipY={464} angleDeg={38} fill="#EF4444" />

        {/* Element 3: <= 3-word heavy tilted comic headline */}
        <ComicStickerHeadline lineWhite={lineWhite} lineGold={lineGold} x={960} y={160} fontSize={118} rotateDeg={-2.0} />
      </svg>
    </AbsoluteFill>
  );
};
