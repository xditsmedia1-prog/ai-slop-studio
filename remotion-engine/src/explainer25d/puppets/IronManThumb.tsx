import React, { useEffect, useId, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, type CalculateMetadataFunction } from "remotion";
import { z } from "zod";
import { loadStudioFonts } from "../../theme/palettes";
import { ScarredDoomCloseUp } from "./DoomsdayRigs";
import { StarkSolutionsHullProp, YoungerTonyCockpitRig } from "./IronManNoirRigs";
import { WARM_INK } from "./puppetCraft";

export const ironManThumbSchema = z.object({
  aspect: z.enum(["16x9", "9x16"]).default("16x9"),
  variant: z.enum(["stark_lives", "rdj_vs_rdj"]).default("stark_lives"),
  headline: z.string().optional(),
});

export type IronManThumbProps = z.infer<typeof ironManThumbSchema>;

export const IRONMAN_THUMB_16X9_DEFAULT_PROPS: IronManThumbProps = {
  aspect: "16x9",
  variant: "stark_lives",
};

export const IRONMAN_COVER_9X16_DEFAULT_PROPS: IronManThumbProps = {
  aspect: "9x16",
  variant: "stark_lives",
};

export const IRONMAN_THUMB_DURATION_SAFE_ZONE = {
  xMin: 1620,
  yMin: 900,
} as const;

export const calculateIronManThumbMetadata: CalculateMetadataFunction<
  IronManThumbProps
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

const ComicNoirStickerHeadline: React.FC<{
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
      {renderLine(0, "#FFFFFF", "#45D8FF", 0)}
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
}> = ({ cx, cy, color, opacity = 0.2, count = 18 }) => (
  <g opacity={opacity}>
    {Array.from({ length: count }).map((_, i) => {
      const a0 = (i / count) * Math.PI * 2;
      const a1 = a0 + Math.PI / count;
      const r = 2200;
      return (
        <polygon
          key={`imray-${i}`}
          points={`${cx},${cy} ${(cx + Math.cos(a0) * r).toFixed(0)},${(cy + Math.sin(a0) * r).toFixed(0)} ${(cx + Math.cos(a1) * r).toFixed(0)},${(cy + Math.sin(a1) * r).toFixed(0)}`}
          fill={color}
        />
      );
    })}
  </g>
);

/**
 * High-CTR Comic-Noir Thumbnail for IronManStarkSolutionsVerticalShort:
 * - IronManStarkSolutionsThumb (16:9 1920x1080, 1f)
 * - IronManStarkSolutionsCoverVertical (9:16 1080x1920, 1f)
 * Zero watermarks, zero Img tags, clean x > 1620, y > 900 duration safe corner.
 */
export const IronManThumb: React.FC<IronManThumbProps> = ({
  aspect = "16x9",
  variant = "stark_lives",
  headline,
}) => {
  const uid = useId().replace(/:/g, "");
  const [fontHandle] = useState(() => delayRender("Load IronManThumb studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const isVertical = aspect === "9x16";
  const words = (headline ?? "").trim().split(/\s+/).filter(Boolean);
  const customWhite = words.length > 1 ? words.slice(0, -1).join(" ") : undefined;
  const customGold = words.length >= 1 ? words[words.length - 1] : undefined;

  const lineWhite = customWhite ?? (variant === "rdj_vs_rdj" ? "RDJ VS" : "STARK");
  const lineGold = customGold ?? (variant === "rdj_vs_rdj" ? "RDJ?!" : "LIVES?!");

  if (isVertical) {
    return (
      <AbsoluteFill style={{ backgroundColor: "#070910", overflow: "hidden" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ display: "block" }}>
          <defs>
            <radialGradient id={`imvTop-${uid}`} cx="48%" cy="42%" r="66%">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="48%" stopColor="#064E3B" />
              <stop offset="100%" stopColor="#09070C" />
            </radialGradient>
            <radialGradient id={`imvBot-${uid}`} cx="50%" cy="68%" r="68%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="48%" stopColor="#0C4A6E" />
              <stop offset="100%" stopColor="#070910" />
            </radialGradient>
            <clipPath id={`imvSplitT-${uid}`}>
              <polygon points="0,0 1080,0 1080,960 0,1140" />
            </clipPath>
            <clipPath id={`imvSplitB-${uid}`}>
              <polygon points="0,1140 1080,960 1080,1920 0,1920" />
            </clipPath>
          </defs>

          <g clipPath={`url(#imvSplitT-${uid})`}>
            <rect width={1080} height={1920} fill={`url(#imvTop-${uid})`} />
            <RadialSunburstRays cx={540} cy={680} color="#A7F3D0" opacity={0.18} />
            <ScarredDoomCloseUp
              frame={18}
              x={380}
              y={740}
              scale={1.82}
              gazeX={3}
              gazeY={2}
              expression="stern"
              amberRimStrength={1.0}
              eyeFlare={1.35}
            />
          </g>

          <g clipPath={`url(#imvSplitB-${uid})`}>
            <rect width={1080} height={1920} fill={`url(#imvBot-${uid})`} />
            <RadialSunburstRays cx={540} cy={1460} color="#BAE6FD" opacity={0.2} />
            <g transform="translate(275, 1635) rotate(-14) scale(0.68)">
              <StarkSolutionsHullProp frame={18} x={0} y={0} scale={1} />
            </g>
            <YoungerTonyCockpitRig
              frame={18}
              x={790}
              y={1395}
              scale={1.56}
              tiltDeg={-3}
              eyesOpenProgress={1}
              gazeX={-2}
              gazeY={-2}
              visorGlint={true}
              showCockpitFrame={false}
            />
          </g>

          <line x1={0} y1={1140} x2={1080} y2={960} stroke={WARM_INK} strokeWidth={24} />
          <line x1={0} y1={1140} x2={1080} y2={960} stroke="#FDE047" strokeWidth={11} />

          <ComicCurvedArrow d="M 145 1210 Q 195 1355 245 1495" tipX={252} tipY={1515} angleDeg={68} fill="#EF4444" />

          <ComicNoirStickerHeadline lineWhite={lineWhite} lineGold={lineGold} x={540} y={295} fontSize={122} rotateDeg={-2.0} stacked={true} />
        </svg>
      </AbsoluteFill>
    );
  }

  /* ================= 16:9 HIGH-CTR YOUTUBE THUMBNAIL (1920x1080) ================= */
  return (
    <AbsoluteFill style={{ backgroundColor: "#070910", overflow: "hidden" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ display: "block" }}>
        <defs>
          <radialGradient id={`imhLeft-${uid}`} cx="30%" cy="56%" r="65%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="48%" stopColor="#0C4A6E" />
            <stop offset="100%" stopColor="#070A12" />
          </radialGradient>
          <radialGradient id={`imhRight-${uid}`} cx="68%" cy="54%" r="66%">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="46%" stopColor="#064E3B" />
            <stop offset="100%" stopColor="#0A070D" />
          </radialGradient>
          <clipPath id={`imhSplitL-${uid}`}>
            <polygon points="0,0 1020,0 890,1080 0,1080" />
          </clipPath>
          <clipPath id={`imhSplitR-${uid}`}>
            <polygon points="1020,0 1920,0 1920,1080 890,1080" />
          </clipPath>
        </defs>

        <g clipPath={`url(#imhSplitL-${uid})`}>
          <rect width={1920} height={1080} fill={`url(#imhLeft-${uid})`} />
          <RadialSunburstRays cx={460} cy={610} color="#BAE6FD" opacity={0.22} />
          <YoungerTonyCockpitRig
            frame={18}
            x={475}
            y={715}
            scale={2.42}
            tiltDeg={-3}
            eyesOpenProgress={1}
            gazeX={3}
            gazeY={-1}
            visorGlint={true}
            showCockpitFrame={false}
          />
        </g>

        <g clipPath={`url(#imhSplitR-${uid})`}>
          <rect width={1920} height={1080} fill={`url(#imhRight-${uid})`} />
          <RadialSunburstRays cx={1420} cy={540} color="#A7F3D0" opacity={0.2} />
          <ScarredDoomCloseUp
            frame={18}
            x={1425}
            y={650}
            scale={2.15}
            gazeX={-3}
            gazeY={-1}
            expression="stern"
            amberRimStrength={1.0}
            eyeFlare={1.35}
          />
          <g transform="translate(1240, 770) rotate(-6) scale(0.76)">
            <rect x={-236} y={-58} width={472} height={116} rx={12} fill="#CBD4D9" stroke={WARM_INK} strokeWidth={8} />
            <text x={0} y={-6} textAnchor="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={38} fontWeight={900} fill="#141418" letterSpacing={4}>
              STARK
            </text>
            <text x={0} y={36} textAnchor="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={34} fontWeight={900} fill="#991B1B" letterSpacing={3}>
              SOLUTIONS
            </text>
          </g>
        </g>

        <line x1={1020} y1={0} x2={890} y2={1080} stroke={WARM_INK} strokeWidth={24} />
        <line x1={1020} y1={0} x2={890} y2={1080} stroke="#FDE047" strokeWidth={11} />

        <ComicCurvedArrow d="M 960 390 Q 1085 480 1165 650" tipX={1175} tipY={672} angleDeg={64} fill="#EF4444" />

        <ComicNoirStickerHeadline lineWhite={lineWhite} lineGold={lineGold} x={960} y={160} fontSize={120} rotateDeg={-2.0} />
      </svg>
    </AbsoluteFill>
  );
};
