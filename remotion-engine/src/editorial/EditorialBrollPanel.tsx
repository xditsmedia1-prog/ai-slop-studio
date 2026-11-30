import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { EditorialPalette } from "../theme/palettes";

/**
 * Anti-Slop Finance & Explainer Card implementing Huashu t3_finance_chart + y2_vox print card craft:
 * Grid draws first -> Data curve traces cleanly -> Final callout tag pops onto the milestone.
 * Always obeys the active matte editorial palette (no purple neon dark-mode slop cards).
 */
export const EditorialBrollPanel: React.FC<{
  headline: string;
  subtext: string;
  badgeText?: string;
  palette: EditorialPalette;
  kind?: "chart" | "vox_note";
  compact?: boolean;
}> = ({ headline, subtext, badgeText = "RETENTION CURVE", palette, kind = "chart", compact = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardSpr = spring({ frame, fps, config: { damping: 18, stiffness: 175, mass: 0.7 } });
  const curveDraw = interpolate(frame, [6, 30], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dotPop = spring({ frame: Math.max(0, frame - 26), fps, config: { damping: 12, stiffness: 230, mass: 0.5 } });

  return (
    <div
      style={{
        background: palette.surface,
        color: palette.ink,
        border: `2px solid ${palette.isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)"}`,
        borderRadius: kind === "vox_note" ? 6 : 20,
        padding: compact ? "24px 28px" : "36px 42px",
        boxShadow: "0 18px 46px rgba(0,0,0,0.16)",
        width: compact ? 680 : 880,
        transform: `translateY(${(1 - cardSpr) * 28}px) scale(${0.96 + 0.04 * cardSpr}) rotate(${kind === "vox_note" ? -1.1 : 0}deg)`,
        opacity: cardSpr,
        boxSizing: "border-box",
      }}
    >
      {/* Top Archival Label Bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <span
          style={{
            fontFamily: "JetBrainsMono, GeistMono, monospace",
            fontSize: compact ? 15 : 18,
            fontWeight: 600,
            letterSpacing: "0.08em",
            background: palette.ink,
            color: palette.surface,
            padding: "6px 14px",
            textTransform: "uppercase",
          }}
        >
          {badgeText}
        </span>
        <span
          style={{
            fontFamily: "JetBrainsMono, monospace",
            fontSize: compact ? 15 : 18,
            color: palette.sub,
          }}
        >
          FIG. 02 · EVIDENCE
        </span>
      </div>

      {/* Big Metric / Takeaway */}
      <div
        style={{
          fontFamily: "Inter, Montserrat, sans-serif",
          fontSize: compact ? 50 : 68,
          fontWeight: 800,
          letterSpacing: "-0.04em",
          lineHeight: 0.98,
          color: palette.accent,
          marginBottom: 8,
        }}
      >
        {headline}
      </div>

      <div
        style={{
          fontFamily: "InstrumentSans, Inter, sans-serif",
          fontSize: compact ? 22 : 28,
          color: palette.ink,
          lineHeight: 1.32,
          marginBottom: kind === "chart" ? 18 : 6,
          maxWidth: "92%",
        }}
      >
        {subtext}
      </div>

      {/* Ruled Lines (Vox) or SVG Axis & Curve (Finance Chart) */}
      {kind === "chart" ? (
        <svg width="100%" height={compact ? "140" : "180"} viewBox="0 0 760 180" fill="none">
          {[30, 80, 130].map((y) => (
            <line key={y} x1="10" y1={y} x2="740" y2={y} stroke={palette.sub} strokeOpacity="0.22" strokeDasharray="6 6" />
          ))}
          <line x1="10" y1="160" x2="740" y2="160" stroke={palette.ink} strokeWidth="2.5" />
          <path
            d="M24 146 C 140 144, 210 132, 320 98 C 430 64, 520 74, 710 22"
            stroke={palette.accent}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="820"
            strokeDashoffset={820 * curveDraw}
          />
          <circle cx="710" cy="22" r={11 * dotPop} fill={palette.accent} stroke={palette.surface} strokeWidth="4" />
        </svg>
      ) : (
        <div style={{ borderTop: `2px solid ${palette.accent}`, paddingTop: 10, fontFamily: "Caveat, cursive", fontSize: 28, color: palette.accent }}>
          Verified directly from spoken transcript & timing track.
        </div>
      )}
    </div>
  );
};
