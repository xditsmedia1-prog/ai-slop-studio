import React, { useId } from "react";
import { AbsoluteFill } from "remotion";
import { z } from "zod";
import {
  ArcaneSpellCircleProp,
  BlackPantherRig,
  CheeseburgerProp,
  GodEmperorDoomRig,
} from "./SecretWarsPuppetRigs";
import { WARM_INK } from "./puppetCraft";

export const secretWarsPart2ThumbSchema = z.object({
  variant: z.enum(["gauntlet_clash", "cheeseburger_twist"]).default("gauntlet_clash"),
  headline: z.string().optional(),
});

export type SecretWarsPart2ThumbProps = z.infer<typeof secretWarsPart2ThumbSchema>;

export const SECRET_WARS_PART2_THUMB_DEFAULT_PROPS: SecretWarsPart2ThumbProps = {
  variant: "gauntlet_clash",
};

/**
 * YouTube duration pill bottom-right clearance box (1920x1080 canvas).
 * Never place primary callouts or text inside x > 1620, y > 900.
 */
export const THUMB_DURATION_BADGE_SAFE_ZONE = {
  xMin: 1620,
  yMin: 900,
} as const;

const ComicStickerHeadline: React.FC<{
  lineWhite: string;
  lineGold: string;
}> = ({ lineWhite, lineGold }) => (
  <g transform="translate(960, 178) rotate(-2.5)">
    {/* Multi-pass SVG comic sticker contour (White outer glow -> Heavy #111111 ink + hard offset drop -> Bright Fill) */}
    <text
      x={0}
      y={8}
      textAnchor="middle"
      fontFamily="Impact, 'Arial Black', Inter, sans-serif"
      fontSize={142}
      fontWeight={900}
      letterSpacing={4}
      fill="#111111"
      stroke="#111111"
      strokeWidth={34}
      strokeLinejoin="round"
    >
      <tspan>{lineWhite} </tspan>
      <tspan>{lineGold}</tspan>
    </text>
    <text
      x={0}
      y={0}
      textAnchor="middle"
      fontFamily="Impact, 'Arial Black', Inter, sans-serif"
      fontSize={142}
      fontWeight={900}
      letterSpacing={4}
      fill="#FFFFFF"
      stroke="#FFFFFF"
      strokeWidth={30}
      strokeLinejoin="round"
    >
      <tspan>{lineWhite} </tspan>
      <tspan>{lineGold}</tspan>
    </text>
    <text
      x={0}
      y={0}
      textAnchor="middle"
      fontFamily="Impact, 'Arial Black', Inter, sans-serif"
      fontSize={142}
      fontWeight={900}
      letterSpacing={4}
      fill="#111111"
      stroke="#111111"
      strokeWidth={16}
      strokeLinejoin="round"
    >
      <tspan>{lineWhite} </tspan>
      <tspan>{lineGold}</tspan>
    </text>
    <text
      x={0}
      y={0}
      textAnchor="middle"
      fontFamily="Impact, 'Arial Black', Inter, sans-serif"
      fontSize={142}
      fontWeight={900}
      letterSpacing={4}
    >
      <tspan fill="#FFFFFF">{lineWhite} </tspan>
      <tspan fill="#FFD23F">{lineGold}</tspan>
    </text>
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
    {/* White outer sticker stroke */}
    <path d={d} fill="none" stroke="#FFFFFF" strokeWidth={24} strokeLinecap="round" />
    {/* Black comic ink border */}
    <path d={d} fill="none" stroke="#111111" strokeWidth={16} strokeLinecap="round" />
    {/* Vibrant fill stroke */}
    <path d={d} fill="none" stroke={fill} strokeWidth={8.5} strokeLinecap="round" />

    {/* Stylized arrowhead */}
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
      const r = 1800;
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

export const SecretWarsPart2Thumb: React.FC<SecretWarsPart2ThumbProps> = ({
  variant = "gauntlet_clash",
  headline,
}) => {
  const uid = useId().replace(/:/g, "");
  const isBurger = variant === "cheeseburger_twist";

  const words = (headline ?? "").trim().split(/\s+/).filter(Boolean);
  const customWhite = words.length > 1 ? words.slice(0, -1).join(" ") : undefined;
  const customGold = words.length >= 1 ? words[words.length - 1] : undefined;

  return (
    <AbsoluteFill style={{ backgroundColor: "#FF6B00", overflow: "hidden" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ display: "block" }}>
        <defs>
          <radialGradient id={`thLeft-${uid}`} cx="32%" cy="55%" r="65%">
            <stop offset="0%" stopColor="#FFD23F" />
            <stop offset="55%" stopColor="#FF7A00" />
            <stop offset="100%" stopColor="#C83E0B" />
          </radialGradient>
          <radialGradient id={`thRight-${uid}`} cx="74%" cy="52%" r="65%">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="55%" stopColor="#0F766E" />
            <stop offset="100%" stopColor="#0B3B38" />
          </radialGradient>
          <radialGradient id={`thBurger-${uid}`} cx="62%" cy="56%" r="68%">
            <stop offset="0%" stopColor="#FFF7B2" />
            <stop offset="35%" stopColor="#FACC15" />
            <stop offset="72%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#9A2A0C" />
          </radialGradient>
          <clipPath id={`splitL-${uid}`}>
            <polygon points="0,0 1030,0 925,355 1005,600 890,1080 0,1080" />
          </clipPath>
          <clipPath id={`splitR-${uid}`}>
            <polygon points="1030,0 1920,0 1920,1080 890,1080 1005,600 925,355" />
          </clipPath>
        </defs>

        {!isBurger ? (
          /* ================= VARIANT 1: GAUNTLET CLASH ("GOD DOOM FELL?") ================= */
          <g>
            {/* High-Contrast Split Orange-Gold Left vs Emerald-Teal Right Lighting */}
            <g clipPath={`url(#splitL-${uid})`}>
              <rect width={1920} height={1080} fill={`url(#thLeft-${uid})`} />
              <RadialSunburstRays cx={690} cy={690} color="#FFFBEB" opacity={0.22} />
            </g>
            <g clipPath={`url(#splitR-${uid})`}>
              <rect width={1920} height={1080} fill={`url(#thRight-${uid})`} />
              <RadialSunburstRays cx={1420} cy={620} color="#A7F3D0" opacity={0.18} />
            </g>

            {/* Jagged Lightning Split Crack Down Center */}
            <polyline
              points="1030,0 925,355 1005,600 890,1080"
              fill="none"
              stroke={WARM_INK}
              strokeWidth={20}
              strokeLinejoin="round"
            />
            <polyline
              points="1030,0 925,355 1005,600 890,1080"
              fill="none"
              stroke="#FEF08A"
              strokeWidth={10}
              strokeLinejoin="round"
            />

            {/* Blazing Impact Halo Behind Gauntlet & Ward */}
            <ArcaneSpellCircleProp x={965} y={530} radius={165} color="#FFD23F" frame={18} />

            {/* Left Foreground (3.45x chest-up hero framing): Black Panther + Oversized Infinity Gauntlet */}
            <BlackPantherRig
              x={245}
              y={1235}
              scale={3.45}
              facing="right"
              expression="stern"
              pose="gauntlet_clash"
              withGauntlet
              showLowerBody={false}
              showShadow={false}
              frame={18}
            />

            {/* Right Foreground (3.55x chest-up hero framing): Fierce Forward-Thrusting God Emperor Doom */}
            <GodEmperorDoomRig
              x={1475}
              y={1265}
              scale={3.55}
              facing="left"
              variant="god_emperor_ivory"
              pose="ward"
              expression="stern"
              showLowerBody={false}
              showShadow={false}
              gazeX={-0.95}
              frame={18}
            />

            {/* Bold Top-Center Comic Display Typography + Short Arrow onto Oversized Gauntlet */}
            <ComicStickerHeadline
              lineWhite={customWhite ?? "GOD DOOM"}
              lineGold={customGold ?? "FELL?"}
            />
            <ComicCurvedArrow
              d="M 555 275 Q 725 320 812 408"
              tipX={826}
              tipY={436}
              angleDeg={54}
              fill="#FF2E43"
            />
          </g>
        ) : (
          /* ================= VARIANT 2: CHEESEBURGER TWIST ("THIS BEAT DOOM") ================= */
          <g>
            {/* Fiery Orange-Gold Sunburst Backdrop */}
            <rect width={1920} height={1080} fill={`url(#thBurger-${uid})`} />
            <RadialSunburstRays cx={1365} cy={585} color="#FFFBEB" opacity={0.28} count={20} />

            {/* Giant Halo & Sparkles Strictly Clear of Bottom-Right Timestamp Safe Zone (x>1620, y>900) */}
            <circle cx={1365} cy={585} r={320} fill="rgba(255, 251, 235, 0.36)" />
            {[
              [1055, 420],
              [1575, 425],
              [1095, 765],
              [1545, 755],
            ].map(([sx, sy], idx) => (
              <polygon
                key={`spark-${idx}`}
                points={`${sx},${sy - 26} ${sx + 9},${sy - 9} ${sx + 26},${sy} ${sx + 9},${sy + 9} ${sx},${sy + 26} ${sx - 9},${sy + 9} ${sx - 26},${sy} ${sx - 9},${sy - 9}`}
                fill="#FFFFFF"
                stroke="#111111"
                strokeWidth={3.5}
              />
            ))}

            {/* Left Foreground (3.58x chest-up shocked Doom reacting in disbelief, zero shrug!) */}
            <GodEmperorDoomRig
              x={510}
              y={1270}
              scale={3.58}
              facing="right"
              variant="god_emperor_ivory"
              pose="shock_recoil"
              expression="shocked"
              showLowerBody={false}
              showShadow={false}
              gazeX={0.95}
              frame={24}
            />

            {/* Right Foreground (5.95x, +35% bigger & 75px higher): Glowing Golden Cheeseburger Centerpiece */}
            <CheeseburgerProp x={1365} y={585} scale={5.95} rotation={-8} glow={1} />

            {/* Bold Top-Center Comic Display Typography + Short Arrow Into Larger Burger */}
            <ComicStickerHeadline
              lineWhite={customWhite ?? "THIS BEAT"}
              lineGold={customGold ?? "DOOM"}
            />
            <ComicCurvedArrow
              d="M 945 305 Q 1085 330 1168 410"
              tipX={1188}
              tipY={438}
              angleDeg={48}
              fill="#FF2E43"
            />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
