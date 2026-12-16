import React, { useEffect, useId, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, type CalculateMetadataFunction } from "remotion";
import { z } from "zod";
import { loadStudioFonts } from "../../theme/palettes";
import {
  CitizenHeroRig,
  GlobalNetworkGlobeProp,
  ServerRackProp,
} from "./InternetShutdownRigs";
import { ShadowEdgeRect, WARM_INK } from "./puppetCraft";

export const internetShutdownThumbSchema = z.object({
  aspect: z.enum(["16x9", "9x16"]).default("16x9"),
  variant: z.enum(["blackout", "crash"]).default("blackout"),
  headline: z.string().optional(),
});

export type InternetShutdownThumbProps = z.infer<typeof internetShutdownThumbSchema>;

export const INTERNET_SHUTDOWN_THUMB_16X9_DEFAULT_PROPS: InternetShutdownThumbProps = {
  aspect: "16x9",
  variant: "blackout",
};

export const INTERNET_SHUTDOWN_COVER_9X16_DEFAULT_PROPS: InternetShutdownThumbProps = {
  aspect: "9x16",
  variant: "blackout",
};

export const INTERNET_SHUTDOWN_THUMB_DURATION_SAFE_ZONE = {
  xMin: 1620,
  yMin: 900,
} as const;

export const calculateInternetShutdownThumbMetadata: CalculateMetadataFunction<
  InternetShutdownThumbProps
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
          key={`isray-${i}`}
          points={`${cx},${cy} ${(cx + Math.cos(a0) * r).toFixed(0)},${(cy + Math.sin(a0) * r).toFixed(0)} ${(cx + Math.cos(a1) * r).toFixed(0)},${(cy + Math.sin(a1) * r).toFixed(0)}`}
          fill={color}
        />
      );
    })}
  </g>
);

/**
 * High-CTR 3-element Thumbnail for InternetShutdownVerticalShort (16:9 1920x1080 + 9:16 1080x1920).
 * Zero watermarks, cyan-vs-crimson alert sunburst, worried citizen holding dead phone,
 * cracking fiber network globe + server rack + NO SIGNAL badge, and <= 3-word comic headline.
 */
export const InternetShutdownThumb: React.FC<InternetShutdownThumbProps> = ({
  aspect = "16x9",
  variant = "blackout",
  headline,
}) => {
  const uid = useId().replace(/:/g, "");
  const [fontHandle] = useState(() => delayRender("Load InternetShutdownThumb studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const isVertical = aspect === "9x16";
  const words = (headline ?? "").trim().split(/\s+/).filter(Boolean);
  const customWhite = words.length > 1 ? words.slice(0, -1).join(" ") : undefined;
  const customGold = words.length >= 1 ? words[words.length - 1] : undefined;

  const lineWhite = customWhite ?? (variant === "crash" ? "WEB CRASHED" : "42 HOURS");
  const lineGold = customGold ?? (variant === "crash" ? "TWICE!" : "OFFLINE!");

  if (isVertical) {
    return (
      <AbsoluteFill style={{ backgroundColor: "#0F172A", overflow: "hidden" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ display: "block" }}>
          <defs>
            <radialGradient id={`isvTop-${uid}`} cx="52%" cy="40%" r="64%">
              <stop offset="0%" stopColor="#FCA5A5" />
              <stop offset="46%" stopColor="#DC2626" />
              <stop offset="100%" stopColor="#1E1B4B" />
            </radialGradient>
            <radialGradient id={`isvBot-${uid}`} cx="44%" cy="68%" r="68%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="52%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#0F172A" />
            </radialGradient>
            <clipPath id={`isvSplitT-${uid}`}>
              <polygon points="0,0 1080,0 1080,990 715,1095 365,1010 0,1130" />
            </clipPath>
            <clipPath id={`isvSplitB-${uid}`}>
              <polygon points="0,1130 365,1010 715,1095 1080,990 1080,1920 0,1920" />
            </clipPath>
          </defs>

          <g clipPath={`url(#isvSplitT-${uid})`}>
            <rect width={1080} height={1920} fill={`url(#isvTop-${uid})`} />
            <RadialSunburstRays cx={560} cy={740} color="#FEF2F2" opacity={0.2} />
            <ServerRackProp x={265} y={965} scale={0.95} frame={18} alertMode={true} />
            <GlobalNetworkGlobeProp x={715} y={760} radius={182} frame={18} offlineRatio={1.0} />
            <g transform="translate(365, 560)">
              <ShadowEdgeRect x={-125} y={-36} width={250} height={72} rx={18} fill="#7F1D1D" baseWidth={4.5} />
              <text x={0} y={12} textAnchor="middle" fontFamily="ArchivoBlack, Impact, sans-serif" fontSize={32} fontWeight={900} fill="#FFFFFF">
                NO SIGNAL
              </text>
            </g>
          </g>

          <g clipPath={`url(#isvSplitB-${uid})`}>
            <rect width={1080} height={1920} fill={`url(#isvBot-${uid})`} />
            <RadialSunburstRays cx={520} cy={1480} color="#E0F2FE" opacity={0.22} />
          </g>

          <polyline points="0,1130 365,1010 715,1095 1080,990" fill="none" stroke={WARM_INK} strokeWidth={22} strokeLinejoin="round" />
          <polyline points="0,1130 365,1010 715,1095 1080,990" fill="none" stroke="#FEF08A" strokeWidth={11} strokeLinejoin="round" />

          <CitizenHeroRig
            frame={18}
            role="citizen"
            pose="hold_dead_phone"
            expression="worried"
            facing="front"
            gazeX={2}
            gazeY={-3}
            pupilScale={0.56}
            squint={0.14}
            talkOpen={0}
            showLowerBody={false}
            showShadow={false}
            x={540}
            y={1920}
            scale={2.86}
            blinkSeed={23}
          />

          <ComicCurvedArrow d="M 540 500 Q 655 510 715 568" tipX={725} tipY={580} angleDeg={45} />

          <ComicStickerHeadline lineWhite={lineWhite} lineGold={lineGold} x={540} y={320} fontSize={114} rotateDeg={-2.0} stacked={true} />
        </svg>
      </AbsoluteFill>
    );
  }

  /* ================= 16:9 HIGH-CTR YOUTUBE THUMBNAIL (1920x1080) ================= */
  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A", overflow: "hidden" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ display: "block" }}>
        <defs>
          <radialGradient id={`ishLeft-${uid}`} cx="28%" cy="58%" r="66%">
            <stop offset="0%" stopColor="#67E8F9" />
            <stop offset="48%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#0F172A" />
          </radialGradient>
          <radialGradient id={`ishRight-${uid}`} cx="68%" cy="54%" r="65%">
            <stop offset="0%" stopColor="#FCA5A5" />
            <stop offset="46%" stopColor="#DC2626" />
            <stop offset="100%" stopColor="#311022" />
          </radialGradient>
          <clipPath id={`ishsplitL-${uid}`}>
            <polygon points="0,0 1005,0 915,380 990,625 875,1080 0,1080" />
          </clipPath>
          <clipPath id={`ishsplitR-${uid}`}>
            <polygon points="1005,0 1920,0 1920,1080 875,1080 990,625 915,380" />
          </clipPath>
        </defs>

        <g clipPath={`url(#ishsplitL-${uid})`}>
          <rect width={1920} height={1080} fill={`url(#ishLeft-${uid})`} />
          <RadialSunburstRays cx={455} cy={615} color="#E0F2FE" opacity={0.22} />
        </g>

        <g clipPath={`url(#ishsplitR-${uid})`}>
          <rect width={1920} height={1080} fill={`url(#ishRight-${uid})`} />
          <RadialSunburstRays cx={1395} cy={530} color="#FEF2F2" opacity={0.2} />
        </g>

        <polyline points="1005,0 915,380 990,625 875,1080" fill="none" stroke={WARM_INK} strokeWidth={22} strokeLinejoin="round" />
        <polyline points="1005,0 915,380 990,625 875,1080" fill="none" stroke="#FEF08A" strokeWidth={11} strokeLinejoin="round" />

        <CitizenHeroRig
          frame={18}
          role="citizen"
          pose="hold_dead_phone"
          expression="worried"
          facing="right"
          gazeX={4}
          gazeY={-2}
          headTiltDeg={-3}
          pupilScale={0.56}
          squint={0.14}
          talkOpen={0}
          showLowerBody={false}
          showShadow={false}
          x={465}
          y={1135}
          scale={2.80}
          blinkSeed={23}
        />

        {/* Element 3: Cracking Global Network + Overloaded Server Rack (keeps x>1620, y>900 100% clear) */}
        <ServerRackProp x={1155} y={845} scale={0.96} frame={18} alertMode={true} />
        <GlobalNetworkGlobeProp x={1510} y={565} radius={205} frame={18} offlineRatio={1.0} />
        <g transform="translate(1150, 425)">
          <ShadowEdgeRect x={-125} y={-36} width={250} height={72} rx={18} fill="#7F1D1D" baseWidth={4.5} />
          <text x={0} y={12} textAnchor="middle" fontFamily="ArchivoBlack, Impact, sans-serif" fontSize={32} fontWeight={900} fill="#FFFFFF">
            NO SIGNAL
          </text>
        </g>

        <ComicCurvedArrow d="M 1110 275 Q 1270 240 1395 362" tipX={1408} tipY={376} angleDeg={40} />

        <ComicStickerHeadline lineWhite={lineWhite} lineGold={lineGold} x={960} y={160} fontSize={114} rotateDeg={-2.0} />
      </svg>
    </AbsoluteFill>
  );
};
