import React, { useEffect, useId, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { loadStudioFonts } from "../../theme/palettes";
import {
  CurvedCrackedSpiderMask,
  MechanicalWristRig,
  Pod01ObsidianChamber,
} from "./TobeyPart2Rigs";

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

export const TOBEY_PART2_THUMB_LINE1 = "NOT";
export const TOBEY_PART2_THUMB_LINE2 = "TOBEY?!";

const ComicCurvedArrow: React.FC<{
  d: string;
  tipX: number;
  tipY: number;
  angleDeg: number;
  fill?: string;
}> = ({ d, tipX, tipY, angleDeg, fill = "#EF4444" }) => (
  <g>
    <path d={d} fill="none" stroke="#FFFFFF" strokeWidth={28} strokeLinecap="round" />
    <path d={d} fill="none" stroke="#0B0B10" strokeWidth={18} strokeLinecap="round" />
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
        stroke="#0B0B10"
        strokeWidth={5.5}
        strokeLinejoin="round"
      />
    </g>
  </g>
);

const AMBIENT_EMBERS_VERTICAL: readonly [number, number, number, string, number][] = [
  [124, 590, 4.2, "#38E8FF", 0.55],
  [892, 640, 3.8, "#FF3355", 0.5],
  [186, 1080, 4.6, "#2EE59D", 0.45],
  [884, 1140, 4.0, "#2EE59D", 0.52],
  [244, 1460, 3.5, "#34D399", 0.48],
  [812, 1520, 4.4, "#FDE047", 0.36],
  [736, 468, 3.2, "#38E8FF", 0.42],
  [310, 720, 3.6, "#FF3355", 0.38],
];

const AMBIENT_EMBERS_LANDSCAPE: readonly [number, number, number, string, number][] = [
  [180, 290, 4.2, "#38E8FF", 0.5],
  [810, 360, 3.8, "#FF3355", 0.46],
  [970, 520, 4.6, "#2EE59D", 0.48],
  [1120, 280, 3.6, "#2EE59D", 0.42],
  [1620, 410, 4.0, "#34D399", 0.45],
  [310, 880, 3.5, "#38E8FF", 0.36],
  [1040, 850, 4.0, "#2EE59D", 0.42],
];

/**
 * High-CTR 9:16 Cover Thumbnail (1080x1920, 1 frame):
 * - Deep atmospheric obsidian-cyan vs emerald-vault chiaroscuro mist (ZERO flat rays!)
 * - Entire headline ("NOT TOBEY?!") + hero wrist target circle + Pod #01 faces
 *   framed strictly inside y = 285..1635 (universal 4:5 feed / 3:4 grid safe crop)
 * - Zero branding watermark, 100% pure-code SVG with useId() scoping
 */
export const TobeyPart2CoverVertical: React.FC = () => {
  const uid = sanitizeId(useId());
  const [fontHandle] = useState(() => delayRender("Load TobeyPart2CoverVertical studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#04070D", overflow: "hidden" }}>
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ display: "block", width: "100%", height: "100%" }}
      >
        <defs>
          <linearGradient id={`tpv-bg-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#050A14" />
            <stop offset="34%" stopColor="#091D33" />
            <stop offset="56%" stopColor="#1A0B14" />
            <stop offset="82%" stopColor="#04261E" />
            <stop offset="100%" stopColor="#03080A" />
          </linearGradient>
          <radialGradient id={`tpv-cyan-${uid}`} cx="38%" cy="46%" r="48%">
            <stop offset="0%" stopColor="#38E8FF" stopOpacity={0.34} />
            <stop offset="56%" stopColor="#0369A1" stopOpacity={0.14} />
            <stop offset="100%" stopColor="#050A14" stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`tpv-crimson-${uid}`} cx="50%" cy="49%" r="36%">
            <stop offset="0%" stopColor="#FF2244" stopOpacity={0.26} />
            <stop offset="100%" stopColor="#050A14" stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`tpv-emerald-${uid}`} cx="50%" cy="72%" r="48%">
            <stop offset="0%" stopColor="#34D399" stopOpacity={0.54} />
            <stop offset="46%" stopColor="#059669" stopOpacity={0.28} />
            <stop offset="76%" stopColor="#065F46" stopOpacity={0.14} />
            <stop offset="100%" stopColor="#03080A" stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`tpv-pod-halo-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#6EE7B7" stopOpacity={0.42} />
            <stop offset="48%" stopColor="#10B981" stopOpacity={0.22} />
            <stop offset="100%" stopColor="#064E3B" stopOpacity={0} />
          </radialGradient>
        </defs>

        {/* Rich multi-stop deep-noir atmospheric smoke lighting */}
        <rect width={1080} height={1920} fill={`url(#tpv-bg-${uid})`} />
        <rect width={1080} height={1920} fill={`url(#tpv-cyan-${uid})`} />
        <rect width={1080} height={1920} fill={`url(#tpv-crimson-${uid})`} />
        <rect width={1080} height={1920} fill={`url(#tpv-emerald-${uid})`} />

        {/* Atmospheric mist wisps separating wrist zone from vault pod zone */}
        <path
          d="M -40 1120 Q 260 1010 560 1095 T 1140 1045 L 1140 1290 L -40 1290 Z"
          fill="#06221C"
          opacity={0.42}
        />
        <path
          d="M -40 760 Q 320 675 680 740 T 1140 695 L 1140 860 L -40 860 Z"
          fill="#0C243B"
          opacity={0.36}
        />

        {/* Deep shadowed Spider-Man mask cameo behind wrist for instant 320px recognition */}
        <g opacity={0.46}>
          <CurvedCrackedSpiderMask
            frame={18}
            x={565}
            y={785}
            scale={0.78}
            crackIntensity={0.92}
            emeraldSplit={0.85}
            rotationDeg={-4}
          />
        </g>

        {/* Soft obsidian veil separating background cameo from hero wrist + pod */}
        <rect width={1080} height={1920} fill="#04070D" opacity={0.2} />

        {/* Richer emerald vault mist halo right behind Pod #01 for 320px grid pop */}
        <ellipse cx={540} cy={1365} rx={420} ry={290} fill={`url(#tpv-pod-halo-${uid})`} />

        {/* Looming obsidian Pod #01 (+10% scale, base plate <= y=1602 inside IG 4:5 crop) */}
        <Pod01ObsidianChamber
          frame={18}
          x={540}
          y={1376}
          scale={0.616}
          fogOpacity={0.86}
          pulse={1.12}
        />

        {/* Hero mechanical armored wrist + crimson target reticle inside y = 740..1120 */}
        <MechanicalWristRig
          frame={18}
          x={522}
          y={935}
          scale={0.96}
          rotationDeg={-12}
          ejectProgress={0.88}
          showTarget={true}
          targetPulse={1.05}
        />

        {/* Crisp white-inked crimson curved arrow pointing straight at bolted canister */}
        <ComicCurvedArrow
          d="M 192 738 Q 294 714 402 828"
          tipX={418}
          tipY={846}
          angleDeg={48}
          fill="#EF4444"
        />

        {/* Ambient deterministic ember specks */}
        {AMBIENT_EMBERS_VERTICAL.map(([ex, ey, er, ec, eo], idx) => (
          <circle key={idx} cx={ex} cy={ey} r={er} fill={ec} opacity={eo} />
        ))}

        {/* Bold stacked comic sticker headline ("NOT TOBEY?!") safely inside IG 4:5 (y >= 330..575) */}
        <g transform="translate(540 480) rotate(-1.8)">
          {[
            { sw: 36, fw: "#06080E", fg: "#06080E", dy: 10 },
            { sw: 28, fw: "#FFFFFF", fg: "#FFFFFF", dy: 0 },
            { sw: 14, fw: "#0A0C12", fg: "#0A0C12", dy: 0 },
            { sw: 0, fw: "#FFFFFF", fg: "#FDE047", dy: 0 },
          ].map((layer, idx) => (
            <g key={idx}>
              <text
                x={0}
                y={-42 + layer.dy}
                textAnchor="middle"
                fontFamily="ArchivoBlack, Anton, Impact, 'Arial Black', sans-serif"
                fontSize={114}
                fontWeight={900}
                letterSpacing={3}
                fill={layer.fw}
                stroke={layer.sw > 0 ? layer.fw : undefined}
                strokeWidth={layer.sw > 0 ? layer.sw : undefined}
                strokeLinejoin="round"
              >
                {TOBEY_PART2_THUMB_LINE1}
              </text>
              <text
                x={0}
                y={68 + layer.dy}
                textAnchor="middle"
                fontFamily="ArchivoBlack, Anton, Impact, 'Arial Black', sans-serif"
                fontSize={126}
                fontWeight={900}
                letterSpacing={2}
                fill={layer.fg}
                stroke={layer.sw > 0 ? layer.fg : undefined}
                strokeWidth={layer.sw > 0 ? layer.sw : undefined}
                strokeLinejoin="round"
              >
                {TOBEY_PART2_THUMB_LINE2}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Matching 16:9 Landscape YouTube Thumbnail (1920x1080, 1 frame):
 * - Deep atmospheric cyan-steel vs emerald-obsidian chiaroscuro glow
 * - Mechanical wrist + red target circle dominating left-center (x=520, y=620)
 * - Pod #01 looming right-center (x=1365, y=595) keeping bottom-right corner
 *   (x >= 1620, y >= 900) completely clean for YouTube duration badge
 * - Zero branding watermark, 100% pure-code SVG with useId() scoping
 */
export const TobeyPart2Thumb16x9: React.FC = () => {
  const uid = sanitizeId(useId());
  const [fontHandle] = useState(() => delayRender("Load TobeyPart2Thumb16x9 studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#04070D", overflow: "hidden" }}>
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ display: "block", width: "100%", height: "100%" }}
      >
        <defs>
          <linearGradient id={`tph-bg-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#050B16" />
            <stop offset="46%" stopColor="#120C1A" />
            <stop offset="76%" stopColor="#04261E" />
            <stop offset="100%" stopColor="#03080A" />
          </linearGradient>
          <radialGradient id={`tph-cyan-${uid}`} cx="28%" cy="58%" r="48%">
            <stop offset="0%" stopColor="#38E8FF" stopOpacity={0.38} />
            <stop offset="56%" stopColor="#0C4A6E" stopOpacity={0.16} />
            <stop offset="100%" stopColor="#050B16" stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`tph-emerald-${uid}`} cx="72%" cy="56%" r="44%">
            <stop offset="0%" stopColor="#2EE59D" stopOpacity={0.42} />
            <stop offset="56%" stopColor="#065F46" stopOpacity={0.18} />
            <stop offset="100%" stopColor="#03080A" stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`tph-crimson-${uid}`} cx="44%" cy="52%" r="32%">
            <stop offset="0%" stopColor="#FF2244" stopOpacity={0.22} />
            <stop offset="100%" stopColor="#050B16" stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`tph-rift-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#2EE59D" stopOpacity={0.18} />
            <stop offset="48%" stopColor="#38E8FF" stopOpacity={0.09} />
            <stop offset="100%" stopColor="#050B16" stopOpacity={0} />
          </radialGradient>
        </defs>

        <rect width={1920} height={1080} fill={`url(#tph-bg-${uid})`} />
        <rect width={1920} height={1080} fill={`url(#tph-cyan-${uid})`} />
        <rect width={1920} height={1080} fill={`url(#tph-emerald-${uid})`} />
        <rect width={1920} height={1080} fill={`url(#tph-crimson-${uid})`} />

        {/* Deep shadowed Spider-Man mask cameo behind left wrist for instant recognition */}
        <g opacity={0.42}>
          <CurvedCrackedSpiderMask
            frame={18}
            x={465}
            y={475}
            scale={0.78}
            crackIntensity={0.94}
            emeraldSplit={0.85}
            rotationDeg={-5}
          />
        </g>

        {/* Right-center Pod #01 chamber — stays left of x=1620 so duration corner is clear */}
        <Pod01ObsidianChamber
          frame={18}
          x={1365}
          y={595}
          scale={0.82}
          fogOpacity={0.86}
          pulse={1.08}
        />

        {/* Soft feathered cyan-vs-emerald atmospheric rift veil (zero hard edges) */}
        <ellipse cx={965} cy={615} rx={210} ry={520} fill={`url(#tph-rift-${uid})`} />

        {/* Left-center hero mechanical wrist + target reticle (+8% scale) */}
        <MechanicalWristRig
          frame={18}
          x={520}
          y={620}
          scale={1.134}
          rotationDeg={-13}
          ejectProgress={0.88}
          showTarget={true}
          targetPulse={1.08}
        />

        {/* Crisp white-inked crimson arrow pointing right at bolted titanium web canister */}
        <ComicCurvedArrow
          d="M 196 404 Q 294 382 384 486"
          tipX={400}
          tipY={505}
          angleDeg={49}
          fill="#EF4444"
        />

        {/* Ambient deterministic ember specks */}
        {AMBIENT_EMBERS_LANDSCAPE.map(([ex, ey, er, ec, eo], idx) => (
          <circle key={idx} cx={ex} cy={ey} r={er} fill={ec} opacity={eo} />
        ))}

        {/* Bold tilted headline top-center ("NOT TOBEY?!") */}
        <g transform="translate(960 152) rotate(-2.0)">
          {[
            { sw: 36, f: "#05080F", dy: 10 },
            { sw: 18, f: "#0A0C12", dy: 0 },
            { sw: 0, f: "#FFFFFF", dy: 0 },
          ].map((l, idx) => (
            <text
              key={idx}
              x={0}
              y={l.dy}
              textAnchor="middle"
              fontFamily="ArchivoBlack, Anton, Impact, 'Arial Black', sans-serif"
              fontSize={138}
              fontWeight={900}
              letterSpacing={3}
              fill={l.sw > 0 ? l.f : undefined}
              stroke={l.sw > 0 ? l.f : undefined}
              strokeWidth={l.sw > 0 ? l.sw : undefined}
              strokeLinejoin="round"
            >
              <tspan fill={l.sw === 0 ? "#FFFFFF" : undefined}>{TOBEY_PART2_THUMB_LINE1} </tspan>
              <tspan fill={l.sw === 0 ? "#FDE047" : undefined}>{TOBEY_PART2_THUMB_LINE2}</tspan>
            </text>
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
