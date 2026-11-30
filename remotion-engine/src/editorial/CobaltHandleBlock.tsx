import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export interface CobaltHandleProps {
  topLine?: string;
  midLine?: string;
  heroItalic: string;
  bgColor?: string;
  inkColor?: string;
  cobaltColor?: string;
  compact?: boolean;
}

/**
 * Custom editorial lockup implementing reference typography 1:
 * Tight-tracked dark grotesque lead-in + vibrant cobalt block (#003EE5)
 * with architectural caliper handle lines and top-left / bottom-right pin dots.
 */
export const CobaltHandleBlock: React.FC<CobaltHandleProps> = ({
  topLine = "your brand",
  midLine = "deserves",
  heroItalic,
  bgColor = "#FAFAFA",
  inkColor = "#141C24",
  cobaltColor = "#003EE5",
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const textPop = spring({ frame, fps, config: { damping: 18, stiffness: 190, mass: 0.65 } });
  const barWipe = spring({ frame: Math.max(0, frame - 5), fps, config: { damping: 16, stiffness: 160, mass: 0.7 } });
  const pinScale = spring({ frame: Math.max(0, frame - 11), fps, config: { damping: 12, stiffness: 220, mass: 0.5 } });

  const fontSize = compact ? 54 : 78;
  const lineH = 0.94;

  return (
    <div
      style={{
        background: bgColor,
        padding: compact ? "28px 36px" : "44px 52px",
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        fontFamily: "Inter, InstrumentSans, sans-serif",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          fontSize,
          fontWeight: 700,
          lineHeight: lineH,
          letterSpacing: "-0.045em",
          color: inkColor,
          textAlign: "center",
          transform: `translateY(${(1 - textPop) * 26}px)`,
          opacity: interpolate(textPop, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        <div>{topLine}</div>
        <div>{midLine}</div>
      </div>

      {/* Cobalt Selection Block with Top-Left & Bottom-Right Caliper Handles */}
      <div
        style={{
          position: "relative",
          marginTop: 6,
          padding: compact ? "8px 20px 10px" : "10px 28px 14px",
        }}
      >
        {/* Cobalt fill wiping across */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: cobaltColor,
            transformOrigin: "left center",
            transform: `scaleX(${barWipe})`,
          }}
        />

        {/* Top-left handle stem & circle dot */}
        <div
          style={{
            position: "absolute",
            left: -2,
            top: -34,
            width: 3,
            height: 36,
            background: "#0B32B0",
            transformOrigin: "bottom center",
            transform: `scaleY(${pinScale})`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: -13,
            top: -54,
            width: 24,
            height: 24,
            borderRadius: 999,
            background: "#0B32B0",
            transform: `scale(${pinScale})`,
          }}
        />

        {/* Bottom-right handle stem & circle dot */}
        <div
          style={{
            position: "absolute",
            right: -2,
            bottom: -34,
            width: 3,
            height: 36,
            background: cobaltColor,
            transformOrigin: "top center",
            transform: `scaleY(${pinScale})`,
          }}
        />
        <div
          style={{
            position: "absolute",
            right: -13,
            bottom: -54,
            width: 24,
            height: 24,
            borderRadius: 999,
            background: cobaltColor,
            transform: `scale(${pinScale})`,
          }}
        />

        <span
          style={{
            position: "relative",
            zIndex: 2,
            fontSize: fontSize * 1.02,
            fontWeight: 600,
            fontStyle: "italic",
            lineHeight: 0.96,
            letterSpacing: "-0.04em",
            color: "#FFFFFF",
            display: "inline-block",
            opacity: interpolate(barWipe, [0.15, 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          {heroItalic}
        </span>
      </div>
    </div>
  );
};
