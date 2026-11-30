import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export interface AubergineCardProps {
  title: string;
  kicker?: string;
  hexCode?: string;
  rgbLabel?: string;
  compact?: boolean;
}

/**
 * Custom editorial brand block implementing reference color 1:
 * Deep solid print Aubergine (#5B2A86) with warm Cream bold display typography (#F3EAD8)
 * and crisp technical monospace telemetry strip. Zero dark-purple AI glow gradients.
 */
export const AubergineEditorialCard: React.FC<AubergineCardProps> = ({
  title,
  kicker = "PALETTE STUDY · EDITORIAL",
  hexCode = "#5B2A86",
  rgbLabel = "91 42 134",
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardSpr = spring({ frame, fps, config: { damping: 20, stiffness: 170, mass: 0.7 } });
  const textSpr = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 18, stiffness: 185, mass: 0.65 } });

  return (
    <div
      style={{
        background: "#5B2A86",
        color: "#F3EAD8",
        padding: compact ? "30px 38px" : "52px 64px",
        borderRadius: 20,
        boxShadow: "0 20px 55px rgba(24, 10, 38, 0.35)",
        transform: `scale(${0.92 + 0.08 * cardSpr})`,
        opacity: cardSpr,
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "flex-start",
        minWidth: compact ? 420 : 620,
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          fontFamily: "JetBrainsMono, GeistMono, monospace",
          fontSize: compact ? 15 : 20,
          letterSpacing: "0.14em",
          color: "rgba(243, 234, 216, 0.72)",
          marginBottom: 14,
          textTransform: "uppercase",
        }}
      >
        {kicker}
      </div>

      <div
        style={{
          fontFamily: "Montserrat, Inter, Poppins, sans-serif",
          fontSize: compact ? 64 : 94,
          fontWeight: 800,
          lineHeight: 0.94,
          letterSpacing: "-0.04em",
          color: "#F3EAD8",
          transform: `translateY(${(1 - textSpr) * 26}px)`,
          opacity: interpolate(textSpr, [0, 0.25], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        {title}
      </div>

      <div
        style={{
          marginTop: 22,
          display: "flex",
          gap: 32,
          fontFamily: "JetBrainsMono, GeistMono, monospace",
          fontSize: compact ? 16 : 22,
          letterSpacing: "0.08em",
          color: "rgba(243, 234, 216, 0.88)",
        }}
      >
        <span>HEX &nbsp;{hexCode}</span>
        <span>RGB &nbsp;{rgbLabel}</span>
      </div>
    </div>
  );
};
