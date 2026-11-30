import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { PhraseItem } from "../types";

export interface TalkingHeadFocalProps {
  phrases: PhraseItem[];
  currentTime: number;
  yNorm?: number;
  accentColor?: string;
  onLightSurface?: boolean;
  showRecDot?: boolean;
}

/**
 * Custom talking-head focal caption lockup implementing reference Screenshot 2026-11-04 221150:
 * Structured editorial type hierarchy directly anchored near lower-third without messy neon pills:
 *   - Top kicker words (clean warm white, or deep ink over light editorial cutaways)
 *   - Oversized tight chartreuse/lime hero phrase (#DDFB52, or cobalt/accent on light paper) + pulsing red REC dot
 *   - Flush-right lighter follow-up words tucked under the hero baseline
 */
export const TalkingHeadFocalType: React.FC<TalkingHeadFocalProps> = ({
  phrases,
  currentTime,
  yNorm = 0.72,
  accentColor = "#DDFB52",
  onLightSurface = false,
  showRecDot = true,
}) => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();

  const active = phrases.find((p) => currentTime >= p.start - 0.08 && currentTime <= p.end + 0.16);
  if (!active) return null;

  const words = active.words.map((w) => w.word.trim()).filter(Boolean);
  if (words.length === 0) return null;

  const hIdx = Math.min(words.length - 1, Math.max(0, active.heroIndex));
  const topKicker = words.slice(0, hIdx).join(" ");
  const heroWord = (words[hIdx] || active.heroWord).replace(/[.,!?;:]+$/, "");
  const subTrail = words.slice(hIdx + 1).join(" ");

  const kickerColor = onLightSurface ? "#181818" : "#F9F9F6";
  const effectiveHeroColor = onLightSurface ? "#003EE5" : accentColor;
  const subColor = onLightSurface ? "#4A4A46" : "rgba(255, 255, 255, 0.94)";
  const textShadow = onLightSurface ? "none" : "0 8px 26px rgba(0, 0, 0, 0.8), 0 2px 6px rgba(0, 0, 0, 0.9)";

  const localFrame = Math.max(0, Math.round((currentTime - active.start) * fps));
  const heroSpr = spring({ frame: localFrame, fps, config: { damping: 16, stiffness: 220, mass: 0.55 } });
  const kickerOpacity = interpolate(localFrame, [0, 4], [0, 1], { extrapolateRight: "clamp" });
  const recPulse = 0.65 + 0.35 * Math.sin(frame * 0.25);

  return (
    <div
      style={{
        position: "absolute",
        left: 72,
        right: 72,
        top: Math.round(height * yNorm),
        transform: "translateY(-50%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        pointerEvents: "none",
        zIndex: 45,
      }}
    >
      <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center" }}>
        {topKicker && (
          <div
            style={{
              fontFamily: "Inter, InstrumentSans, sans-serif",
              fontSize: 44,
              fontWeight: 600,
              letterSpacing: "-0.025em",
              color: kickerColor,
              lineHeight: 0.96,
              marginBottom: 4,
              opacity: kickerOpacity,
              textShadow,
            }}
          >
            {topKicker}
          </div>
        )}

        <div
          style={{
            position: "relative",
            display: "inline-flex",
            alignItems: "flex-start",
            gap: 10,
            transform: `scale(${0.9 + 0.1 * heroSpr}) translateY(${(1 - heroSpr) * 14}px)`,
          }}
        >
          <span
            style={{
              fontFamily: "Inter, InstrumentSans, sans-serif",
              fontSize: heroWord.length > 10 ? 78 : 96,
              fontWeight: 800,
              letterSpacing: "-0.045em",
              lineHeight: 0.88,
              color: effectiveHeroColor,
              textShadow,
              whiteSpace: "nowrap",
            }}
          >
            {heroWord}
          </span>
          {showRecDot && (
            <span
              style={{
                width: 18,
                height: 18,
                borderRadius: 999,
                background: "#FF1E38",
                boxShadow: "0 0 12px rgba(255, 30, 56, 0.85)",
                marginTop: 6,
                opacity: recPulse,
                display: "inline-block",
              }}
            />
          )}
        </div>

        {subTrail && (
          <div
            style={{
              alignSelf: "flex-end",
              marginTop: 6,
              fontFamily: "Inter, InstrumentSans, sans-serif",
              fontSize: 40,
              fontWeight: 400,
              letterSpacing: "-0.02em",
              color: subColor,
              lineHeight: 1.0,
              textShadow,
            }}
          >
            {subTrail}
          </div>
        )}
      </div>
    </div>
  );
};
