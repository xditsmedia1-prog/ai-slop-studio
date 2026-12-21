import React, { useEffect, useId, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { NOIR_INK_CONTOUR } from "../../explainer25d/puppets/noirMotionV2";
import { NoirPlanetEarth } from "../../explainer25d/puppets/NoirPlanetEarth";
import { computeDynamicLightVector } from "../../explainer25d/puppets/noirShotKit";
import { loadStudioFonts } from "../../theme/palettes";
import {
  MetallicSpiderManCast,
  StasisPodHero,
} from "../doomsdayExplained/DoomsdayExplainedCast";

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

export const SPIDERMAN_1127_THUMB_LINE1 = "TWO";
export const SPIDERMAN_1127_THUMB_LINE2 = "TOBEYS?!";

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
          key={`sm-ray-${i}`}
          points={`${cx},${cy} ${(cx + Math.cos(a0) * r).toFixed(0)},${(cy + Math.sin(a0) * r).toFixed(0)} ${(cx + Math.cos(a1) * r).toFixed(0)},${(cy + Math.sin(a1) * r).toFixed(0)}`}
          fill={color}
        />
      );
    })}
  </g>
);

const ComicCurvedArrow: React.FC<{
  d: string;
  tipX: number;
  tipY: number;
  angleDeg: number;
  fill?: string;
}> = ({ d, tipX, tipY, angleDeg, fill = "#EF4444" }) => (
  <g>
    <path d={d} fill="none" stroke="#FFFFFF" strokeWidth={28} strokeLinecap="round" />
    <path d={d} fill="none" stroke="#111111" strokeWidth={18} strokeLinecap="round" />
    <path d={d} fill="none" stroke={fill} strokeWidth={10} strokeLinecap="round" />
    <g transform={`translate(${tipX}, ${tipY}) rotate(${angleDeg})`}>
      <polygon
        points="0,0 -38,-23 -28,0 -38,23"
        fill="#FFFFFF"
        stroke="#FFFFFF"
        strokeWidth={11}
        strokeLinejoin="round"
      />
      <polygon
        points="0,0 -38,-23 -28,0 -38,23"
        fill={fill}
        stroke="#111111"
        strokeWidth={5.5}
        strokeLinejoin="round"
      />
    </g>
  </g>
);

/**
 * High-CTR 9:16 Reels / Shorts Cover Thumbnail (1080x1920, 1 frame):
 * - 3-element rule:
 *   1. Luminous electric-cyan vs toxic-emerald comic sunburst diagonal split
 *   2. Armored Earth-1127 Metallic Spider-Man vs Classic Red/Blue Vault Stasis Pod
 *      (framed cleanly inside the IG Reels 3:4 center grid crop y = 240..1680)
 *   3. Bold 2-word comic sticker headline ("TWO TOBEYS?!") + curved red arrow
 * - Zero watermark, 100% pure-code deterministic SVG with useId() scoping
 */
export const SpiderMan1127CoverVertical: React.FC = () => {
  const uid = sanitizeId(useId());
  const [fontHandle] = useState(() => delayRender("Load SpiderMan1127CoverVertical studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const lightCyan = computeDynamicLightVector(
    { x: 140, y: 500, tone: "cyan", intensity: 1.2 },
    440,
    840,
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#06090F", overflow: "hidden" }}>
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ display: "block", width: "100%", height: "100%" }}
      >
        <defs>
          <radialGradient id={`smv-top-${uid}`} cx="42%" cy="38%" r="64%">
            <stop offset="0%" stopColor="#38E8FF" />
            <stop offset="46%" stopColor="#0369A1" />
            <stop offset="100%" stopColor="#081428" />
          </radialGradient>
          <radialGradient id={`smv-bot-${uid}`} cx="56%" cy="72%" r="64%">
            <stop offset="0%" stopColor="#2EE59D" />
            <stop offset="48%" stopColor="#065F46" />
            <stop offset="100%" stopColor="#041510" />
          </radialGradient>
          <radialGradient id={`smv-aura-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#A7F3D0" stopOpacity={0.52} />
            <stop offset="100%" stopColor="#065F46" stopOpacity={0} />
          </radialGradient>
          <clipPath id={`smv-split-t-${uid}`}>
            <polygon points="0,0 1080,0 1080,965 710,1065 365,980 0,1095" />
          </clipPath>
          <clipPath id={`smv-split-b-${uid}`}>
            <polygon points="0,1095 365,980 710,1065 1080,965 1080,1920 0,1920" />
          </clipPath>
        </defs>

        {/* Top Half: Luminous Cyan Sunburst + Armored Earth-1127 Spider-Man + Cracked Planet */}
        <g clipPath={`url(#smv-split-t-${uid})`}>
          <rect width={1080} height={1920} fill={`url(#smv-top-${uid})`} />
          <RadialSunburstRays cx={455} cy={805} color="#BAE6FD" opacity={0.22} />
          <g opacity={0.94}>
            <NoirPlanetEarth
              variant="1127"
              cx={805}
              cy={815}
              radius={122}
              frame={18}
              fractureProgress={0.92}
              energyPulse={0.65}
              rotationSpeed={0}
            />
          </g>
          <MetallicSpiderManCast
            frame={18}
            x={420}
            y={985}
            scale={1.3}
            metallic={true}
            pose="block"
            light={lightCyan}
          />
        </g>

        {/* Bottom Half: Luminous Emerald Sunburst + Classic Red/Blue Spider-Man Stasis Pod */}
        <g clipPath={`url(#smv-split-b-${uid})`}>
          <rect width={1080} height={1920} fill={`url(#smv-bot-${uid})`} />
          <RadialSunburstRays cx={565} cy={1360} color="#A7F3D0" opacity={0.22} />
          <ellipse cx={565} cy={1360} rx={340} ry={310} fill={`url(#smv-aura-${uid})`} />
          {/* Heavy dark Gothic arch framing behind pod */}
          <path
            d="M 160 1940 L 160 1185 Q 540 910 920 1185 L 920 1940"
            fill="none"
            stroke="#04241D"
            strokeWidth={36}
            opacity={0.48}
          />
          <StasisPodHero
            frame={18}
            hero="spider_man"
            x={565}
            y={1355}
            scale={1.16}
            accent="#2EE59D"
          />
        </g>

        {/* Heavy diagonal jagged comic fracture seam */}
        <polyline
          points="0,1095 365,980 710,1065 1080,965"
          fill="none"
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={28}
          strokeLinejoin="round"
        />
        <polyline
          points="0,1095 365,980 710,1065 1080,965"
          fill="none"
          stroke="#FDE047"
          strokeWidth={11}
          strokeLinejoin="round"
        />

        {/* Curved comic arrow pointing directly at the trapped Classic Spider-Man */}
        <ComicCurvedArrow
          d="M 175 1300 Q 282 1228 394 1280"
          tipX={414}
          tipY={1289}
          angleDeg={24}
          fill="#EF4444"
        />

        {/* Element 3: 2-word heavy stacked comic sticker headline ("TWO TOBEYS?!") safely inside IG 3:4 grid crop (y >= 260) */}
        <g transform="translate(540 462) rotate(-2.2)">
          {[
            { sw: 38, fw: "#07090F", fg: "#07090F", dy: 10 },
            { sw: 30, fw: "#FFFFFF", fg: "#FFFFFF", dy: 0 },
            { sw: 16, fw: "#0A0D14", fg: "#0A0D14", dy: 0 },
            { sw: 0, fw: "#FFFFFF", fg: "#FDE047", dy: 0 },
          ].map((layer, idx) => (
            <g key={idx}>
              <text
                x={0}
                y={-58 + layer.dy}
                textAnchor="middle"
                fontFamily="ArchivoBlack, Anton, Impact, 'Arial Black', sans-serif"
                fontSize={124}
                fontWeight={900}
                letterSpacing={3}
                fill={layer.fw}
                stroke={layer.sw > 0 ? layer.fw : undefined}
                strokeWidth={layer.sw > 0 ? layer.sw : undefined}
                strokeLinejoin="round"
              >
                {SPIDERMAN_1127_THUMB_LINE1}
              </text>
              <text
                x={0}
                y={82 + layer.dy}
                textAnchor="middle"
                fontFamily="ArchivoBlack, Anton, Impact, 'Arial Black', sans-serif"
                fontSize={140}
                fontWeight={900}
                letterSpacing={3}
                fill={layer.fg}
                stroke={layer.sw > 0 ? layer.fg : undefined}
                strokeWidth={layer.sw > 0 ? layer.sw : undefined}
                strokeLinejoin="round"
              >
                {SPIDERMAN_1127_THUMB_LINE2}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Matching 16:9 Landscape YouTube Thumbnail (1920x1080, 1f) for "SpiderMan1127VerticalShort":
 * - Rich dark-emerald & deep-cyan atmospheric cosmic glow (zero flat sunburst stripes)
 * - Armored Earth-1127 Metallic Spider-Man + fractured Earth-1127 left /
 *   Classic Red/Blue Spider-Man Stasis Pod right, separated by crackling gold seam
 * - Bold tilted "TWO TOBEYS?!" headline top-center, clear bottom-right duration corner, zero watermark
 */
export const SpiderMan1127Thumb16x9: React.FC = () => {
  const uid = sanitizeId(useId());
  const [fontHandle] = useState(() => delayRender("Load SpiderMan1127Thumb16x9 studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const lightCyan = computeDynamicLightVector(
    { x: 180, y: 260, tone: "cyan", intensity: 1.2 },
    480,
    680,
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#050911", overflow: "hidden" }}>
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ display: "block", width: "100%", height: "100%" }}
      >
        <defs>
          <radialGradient id={`smh-l-${uid}`} cx="28%" cy="56%" r="64%">
            <stop offset="0%" stopColor="#0EA5E9" />
            <stop offset="48%" stopColor="#0C4A6E" />
            <stop offset="100%" stopColor="#050B18" />
          </radialGradient>
          <radialGradient id={`smh-r-${uid}`} cx="72%" cy="56%" r="64%">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="48%" stopColor="#064E3B" />
            <stop offset="100%" stopColor="#03110E" />
          </radialGradient>
          <radialGradient id={`smh-aura-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#A7F3D0" stopOpacity={0.46} />
            <stop offset="100%" stopColor="#064E3B" stopOpacity={0} />
          </radialGradient>
          <filter id={`smh-glow-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="12" />
          </filter>
          <clipPath id={`smh-cl-${uid}`}>
            <polygon points="0,0 1020,0 915,430 990,680 870,1080 0,1080" />
          </clipPath>
          <clipPath id={`smh-cr-${uid}`}>
            <polygon points="1020,0 1920,0 1920,1080 870,1080 990,680 915,430" />
          </clipPath>
        </defs>

        {/* Left Side: Armored Earth-1127 Spider-Man + Cracked Earth-1127 */}
        <g clipPath={`url(#smh-cl-${uid})`}>
          <rect width={1920} height={1080} fill={`url(#smh-l-${uid})`} />
          <g opacity={0.9}>
            <NoirPlanetEarth
              variant="1127"
              cx={260}
              cy={515}
              radius={235}
              frame={18}
              fractureProgress={0.92}
              energyPulse={0.62}
              rotationSpeed={0}
            />
          </g>
          <MetallicSpiderManCast
            frame={18}
            x={605}
            y={715}
            scale={1.48}
            metallic={true}
            pose="block"
            light={lightCyan}
          />
        </g>

        {/* Right Side: Gothic Vault Arch + Classic Red/Blue Spider-Man Stasis Pod */}
        <g clipPath={`url(#smh-cr-${uid})`}>
          <rect width={1920} height={1080} fill={`url(#smh-r-${uid})`} />
          <path
            d="M 1080 1120 L 1080 310 Q 1390 40 1700 310 L 1700 1120"
            fill="none"
            stroke="#04241D"
            strokeWidth={44}
            opacity={0.55}
          />
          <ellipse cx={1365} cy={625} rx={360} ry={340} fill={`url(#smh-aura-${uid})`} />
          <StasisPodHero
            frame={18}
            hero="spider_man"
            x={1365}
            y={640}
            scale={1.36}
            accent="#2EE59D"
          />
        </g>

        {/* Jagged golden glowing lightning seam splitting left/right */}
        <g filter={`url(#smh-glow-${uid})`} opacity={0.85}>
          <polyline
            points="1020,0 915,430 990,680 870,1080"
            fill="none"
            stroke="#FDE047"
            strokeWidth={18}
            strokeLinejoin="round"
          />
        </g>
        <polyline
          points="1020,0 915,430 990,680 870,1080"
          fill="none"
          stroke={NOIR_INK_CONTOUR}
          strokeWidth={22}
          strokeLinejoin="round"
        />
        <polyline
          points="1020,0 915,430 990,680 870,1080"
          fill="none"
          stroke="#FDE047"
          strokeWidth={9}
          strokeLinejoin="round"
        />

        {/* Curved red arrow pointing cleanly at classic trapped Spider-Man */}
        <ComicCurvedArrow
          d="M 1045 535 Q 1125 485 1198 525"
          tipX={1216}
          tipY={535}
          angleDeg={26}
          fill="#EF4444"
        />

        {/* Element 3: Bold tilted "TWO TOBEYS?!" headline top-center */}
        <g transform="translate(960 156) rotate(-2.4)">
          {[
            { sw: 36, f: "#05080F", dy: 10 },
            { sw: 18, f: "#0A0D14", dy: 0 },
            { sw: 0, f: "#FFFFFF", dy: 0 },
          ].map((l, idx) => (
            <text
              key={idx}
              x={0}
              y={l.dy}
              textAnchor="middle"
              fontFamily="ArchivoBlack, Anton, Impact, 'Arial Black', sans-serif"
              fontSize={136}
              fontWeight={900}
              letterSpacing={3}
              fill={l.sw > 0 ? l.f : undefined}
              stroke={l.sw > 0 ? l.f : undefined}
              strokeWidth={l.sw > 0 ? l.sw : undefined}
              strokeLinejoin="round"
            >
              <tspan fill={l.sw === 0 ? "#FFFFFF" : undefined}>{SPIDERMAN_1127_THUMB_LINE1} </tspan>
              <tspan fill={l.sw === 0 ? "#FDE047" : undefined}>{SPIDERMAN_1127_THUMB_LINE2}</tspan>
            </text>
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
