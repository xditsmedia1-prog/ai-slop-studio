import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { EditorialPalette } from "../theme/palettes";
import type { HookSlamSpec } from "../types";

export interface HookSlamOverlayProps {
  hookSlam: HookSlamSpec;
  palette: EditorialPalette;
}

/**
 * Frame-0 (0..75f) high-impact hook overlay for 9:16 Daily Reels.
 * Immediately visible at frame 0 (never fades in from blank) and strictly confined
 * inside Reels/Shorts safe margins (top >= 200px, bottom <= 1440px, right >= 150px clear).
 */
export const HookSlamOverlay: React.FC<HookSlamOverlayProps> = ({ hookSlam, palette }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const slam = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 260, mass: 0.55 },
  });
  const scale = interpolate(slam, [0, 1], [1.08, 1]);
  const exitOpacity = interpolate(frame, [65, 75], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const accent = hookSlam.accent || palette.accent || "#DDFB52";

  return (
    <div
      style={{
        position: "absolute",
        top: 210,
        left: 72,
        right: 150,
        zIndex: 48,
        pointerEvents: "none",
        opacity: exitOpacity,
        transform: `scale(${scale.toFixed(4)})`,
        transformOrigin: "left top",
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          background: palette.isDark ? "rgba(18, 20, 23, 0.88)" : palette.ink,
          color: "#FFFFFF",
          padding: "8px 16px",
          borderRadius: 6,
          borderLeft: `6px solid ${accent}`,
          marginBottom: 14,
          boxShadow: "0 10px 26px rgba(0, 0, 0, 0.32)",
        }}
      >
        <span
          style={{
            fontFamily: "JetBrainsMono, GeistMono, monospace",
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: accent,
          }}
        >
          {hookSlam.kicker}
        </span>
      </div>

      <div
        style={{
          background: palette.isDark ? "rgba(12, 14, 18, 0.84)" : "rgba(18, 18, 18, 0.86)",
          borderRadius: 12,
          padding: "20px 26px",
          borderTop: `4px solid ${accent}`,
          boxShadow: "0 18px 40px rgba(0, 0, 0, 0.38)",
        }}
      >
        <div
          style={{
            fontFamily: "Inter, Montserrat, sans-serif",
            fontSize: 64,
            fontWeight: 800,
            letterSpacing: "0.02em",
            wordSpacing: "0.08em",
            lineHeight: 0.94,
            color: "#F9F9F6",
            textTransform: "uppercase",
          }}
        >
          {hookSlam.headline}
        </div>
      </div>
    </div>
  );
};
