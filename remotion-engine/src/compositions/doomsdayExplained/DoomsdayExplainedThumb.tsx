import React, { useId } from "react";
import { AbsoluteFill } from "remotion";
import { NOIR_INK_CONTOUR } from "../../explainer25d/puppets/noirMotionV2";
import {
  DoctorDoomCast,
  StarkSolutionsTonyCast,
} from "./DoomsdayExplainedCast";

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

export const DOOMSDAY_EXPLAINED_THUMB_SAFE_ZONE = {
  xMin: 1620,
  yMin: 900,
} as const;

export const DOOMSDAY_EXPLAINED_THUMB_STAMP_TEXT = "WHO IS DOOM?";

/**
 * High-CTR 1920x1080 1-frame coded YouTube Thumbnail for "Avengers: Doomsday Explained":
 * - 3-element rule:
 *   1. Luminous emerald vs cyan diagonal split backdrop (zero dark-on-dark mud)
 *   2. Scarred Doom vs Stark Solutions Tony facing off at ~75% frame height
 *   3. Single <=3-word comic stamp ("WHO IS DOOM?")
 * - Completely clear bottom-right duration corner (x > 1620, y > 900)
 * - Zero watermark, 100% pure-code deterministic SVG with no external assets
 */
export const DoomsdayExplainedThumb: React.FC = () => {
  const uid = sanitizeId(useId());

  return (
    <AbsoluteFill style={{ backgroundColor: "#06090F", overflow: "hidden" }}>
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ display: "block", width: "100%", height: "100%" }}
      >
        <defs>
          <radialGradient id={`det-em-${uid}`} cx="28%" cy="54%" r="64%">
            <stop offset="0%" stopColor="#2EE59D" />
            <stop offset="48%" stopColor="#065F46" />
            <stop offset="100%" stopColor="#061410" />
          </radialGradient>
          <radialGradient id={`det-cy-${uid}`} cx="72%" cy="52%" r="62%">
            <stop offset="0%" stopColor="#38E8FF" />
            <stop offset="48%" stopColor="#0369A1" />
            <stop offset="100%" stopColor="#061120" />
          </radialGradient>
          <clipPath id={`det-left-${uid}`}>
            <polygon points="0,0 1030,0 870,1080 0,1080" />
          </clipPath>
          <clipPath id={`det-right-${uid}`}>
            <polygon points="1030,0 1920,0 1920,1080 870,1080" />
          </clipPath>
        </defs>

        {/* Left Half: Luminous Emerald Backdrop + Scarred Doctor Doom (~75% frame height) */}
        <g clipPath={`url(#det-left-${uid})`}>
          <rect width={1920} height={1080} fill={`url(#det-em-${uid})`} />
          {Array.from({ length: 14 }).map((_, i) => {
            const a0 = (i / 14) * Math.PI * 2;
            const a1 = a0 + Math.PI / 14;
            return (
              <polygon
                key={`el-${i}`}
                points={`480,560 ${(480 + Math.cos(a0) * 1800).toFixed(0)},${(560 + Math.sin(a0) * 1800).toFixed(0)} ${(480 + Math.cos(a1) * 1800).toFixed(0)},${(560 + Math.sin(a1) * 1800).toFixed(0)}`}
                fill="#A7F3D0"
                opacity={0.14}
              />
            );
          })}
          <DoctorDoomCast
            frame={18}
            x={475}
            y={792}
            scale={1.86}
            mode="scarred"
            pose="unmasked_whisper"
            gazeX={3}
            gazeY={-1}
            eyeFlare={1.5}
          />
        </g>

        {/* Right Half: Luminous Cyan Backdrop + Stark Solutions Tony (~75% frame height, clear bottom-right) */}
        <g clipPath={`url(#det-right-${uid})`}>
          <rect width={1920} height={1080} fill={`url(#det-cy-${uid})`} />
          {Array.from({ length: 14 }).map((_, i) => {
            const a0 = (i / 14) * Math.PI * 2;
            const a1 = a0 + Math.PI / 14;
            return (
              <polygon
                key={`cy-${i}`}
                points={`1400,560 ${(1400 + Math.cos(a0) * 1800).toFixed(0)},${(560 + Math.sin(a0) * 1800).toFixed(0)} ${(1400 + Math.cos(a1) * 1800).toFixed(0)},${(560 + Math.sin(a1) * 1800).toFixed(0)}`}
                fill="#BAE6FD"
                opacity={0.16}
              />
            );
          })}
          <StarkSolutionsTonyCast
            frame={18}
            x={1345}
            y={778}
            scale={1.84}
            eyesOpen={1}
            visorGlint={true}
            tiltDeg={-2}
          />
        </g>

        {/* Heavy diagonal comic gutter + glowing golden seam */}
        <line x1={1030} y1={0} x2={870} y2={1080} stroke={NOIR_INK_CONTOUR} strokeWidth={28} />
        <line x1={1030} y1={0} x2={870} y2={1080} stroke="#FDE047" strokeWidth={11} />

        {/* Element 3: Single <=3-word bold comic stamp ("WHO IS DOOM?") cleanly above hairlines */}
        <g transform="translate(960 116) rotate(-1.8)">
          <text
            x={0}
            y={8}
            textAnchor="middle"
            fontFamily="Impact, 'Arial Black', sans-serif"
            fontSize={114}
            fontWeight={900}
            letterSpacing={4}
            fill="#07090F"
            stroke="#07090F"
            strokeWidth={32}
            strokeLinejoin="round"
          >
            {DOOMSDAY_EXPLAINED_THUMB_STAMP_TEXT}
          </text>
          <text
            x={0}
            y={0}
            textAnchor="middle"
            fontFamily="Impact, 'Arial Black', sans-serif"
            fontSize={114}
            fontWeight={900}
            letterSpacing={4}
            fill="#FFFFFF"
            stroke="#FFFFFF"
            strokeWidth={24}
            strokeLinejoin="round"
          >
            {DOOMSDAY_EXPLAINED_THUMB_STAMP_TEXT}
          </text>
          <text
            x={0}
            y={0}
            textAnchor="middle"
            fontFamily="Impact, 'Arial Black', sans-serif"
            fontSize={114}
            fontWeight={900}
            letterSpacing={4}
            fill="#0B0E14"
            stroke="#0B0E14"
            strokeWidth={13}
            strokeLinejoin="round"
          >
            {DOOMSDAY_EXPLAINED_THUMB_STAMP_TEXT}
          </text>
          <text
            x={0}
            y={0}
            textAnchor="middle"
            fontFamily="Impact, 'Arial Black', sans-serif"
            fontSize={114}
            fontWeight={900}
            letterSpacing={4}
          >
            <tspan fill="#FFFFFF">WHO IS </tspan>
            <tspan fill="#FDE047">DOOM?</tspan>
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
