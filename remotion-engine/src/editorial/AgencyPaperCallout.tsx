import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export interface AgencyPaperCalloutProps {
  topCapsLine1?: string;
  topCapsLine2?: string;
  selectionLine: string;
  bottomLinePrefix?: string;
  circledFocus: string;
  bubbleText?: string;
  marginNote?: string;
  paperColor?: string;
  inkColor?: string;
  redInkColor?: string;
  blueSelectionColor?: string;
  compact?: boolean;
}

/**
 * Custom editorial collage lockup implementing reference typography 3:
 * Warm matte paper canvas, bold geometric caps, floating white speech pill with
 * red curved ink arrow, sky-blue selection highlight with pin-handle bars,
 * double red underline, sketchy multi-loop SVG red oval, and Caveat margin ink note.
 */
export const AgencyPaperCallout: React.FC<AgencyPaperCalloutProps> = ({
  topCapsLine1 = "BEFORE",
  topCapsLine2 = "YOU HIRE",
  selectionLine,
  bottomLinePrefix = "— FIX THESE",
  circledFocus,
  bubbleText = "DON'T SKIP THIS.",
  marginNote = "DO THIS FIRST.",
  paperColor = "#ECEBE6",
  inkColor = "#121212",
  redInkColor = "#D92D20",
  blueSelectionColor = "rgba(0, 119, 255, 0.23)",
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterSpr = spring({ frame, fps, config: { damping: 18, stiffness: 185, mass: 0.7 } });
  const pillSpr = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 13, stiffness: 210, mass: 0.55 } });
  const arrowDraw = interpolate(frame, [8, 20], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const selectSpr = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 16, stiffness: 170, mass: 0.6 } });
  const circleDraw = interpolate(frame, [16, 34], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const noteSpr = spring({ frame: Math.max(0, frame - 24), fps, config: { damping: 14, stiffness: 190, mass: 0.6 } });

  const headSize = compact ? 52 : 76;
  const selSize = compact ? 38 : 54;

  return (
    <div
      style={{
        position: "relative",
        background: paperColor,
        padding: compact ? "34px 38px 54px" : "56px 56px 86px",
        borderRadius: 24,
        boxShadow: "0 20px 50px rgba(18, 18, 18, 0.14)",
        fontFamily: "Inter, ArchivoBlack, Montserrat, sans-serif",
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "flex-start",
        maxWidth: compact ? 760 : 940,
        boxSizing: "border-box",
      }}
    >
      {/* Floating Speech Pill Callout + Red Ink Arrow */}
      <div
        style={{
          position: "absolute",
          right: compact ? 28 : 48,
          top: compact ? 32 : 52,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: `scale(${0.75 + 0.25 * pillSpr}) translateY(${(1 - pillSpr) * -10}px)`,
          opacity: pillSpr,
        }}
      >
        <div
          style={{
            background: "#FFFFFF",
            color: inkColor,
            padding: compact ? "10px 18px" : "14px 24px",
            borderRadius: 999,
            fontSize: compact ? 16 : 22,
            fontWeight: 700,
            letterSpacing: "0.02em",
            boxShadow: "0 10px 28px rgba(0,0,0,0.08)",
            border: "1px solid rgba(0,0,0,0.06)",
            whiteSpace: "nowrap",
          }}
        >
          {bubbleText}
        </div>
        <svg
          width="74"
          height="66"
          viewBox="0 0 74 66"
          fill="none"
          style={{ marginTop: 4, marginLeft: -22 }}
        >
          <path
            d="M54 4 C54 28, 34 44, 12 46 M24 34 L10 46 L26 56"
            stroke={redInkColor}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="130"
            strokeDashoffset={130 * arrowDraw}
          />
        </svg>
      </div>

      {/* Main Bold Display Headline */}
      <div
        style={{
          fontSize: headSize,
          fontWeight: 800,
          lineHeight: 0.96,
          letterSpacing: "-0.03em",
          color: inkColor,
          textTransform: "uppercase",
          transform: `translateY(${(1 - enterSpr) * 20}px)`,
          opacity: enterSpr,
        }}
      >
        <div>{topCapsLine1}</div>
        <div>{topCapsLine2}</div>
      </div>

      {/* Sky Blue Selection Box with Blue Vertical Caliper Handles & Circular Pins */}
      <div
        style={{
          position: "relative",
          marginTop: 14,
          marginBottom: 14,
          padding: compact ? "8px 16px" : "12px 24px",
          background: blueSelectionColor,
          transformOrigin: "left center",
          transform: `scaleX(${selectSpr})`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: -8,
            bottom: 0,
            width: 4,
            background: "#0066E6",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: -8,
              top: -10,
              width: 20,
              height: 20,
              borderRadius: 999,
              background: "#0066E6",
            }}
          />
        </div>
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            bottom: -10,
            width: 4,
            background: "#0066E6",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: -8,
              bottom: -12,
              width: 20,
              height: 20,
              borderRadius: 999,
              background: "#0066E6",
            }}
          />
        </div>

        <span
          style={{
            fontSize: selSize,
            fontWeight: 800,
            letterSpacing: "-0.025em",
            color: "#3A5A8C",
            textTransform: "uppercase",
            whiteSpace: "nowrap",
          }}
        >
          {selectionLine}
        </span>

        {/* Red double marker underline underneath selection box */}
        <svg
          width="240"
          height="14"
          viewBox="0 0 240 14"
          fill="none"
          style={{ position: "absolute", left: 10, bottom: -16 }}
        >
          <path
            d="M4 6 Q120 2 232 5 M8 11 Q110 8 220 10"
            stroke={redInkColor}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeDasharray="480"
            strokeDashoffset={480 * circleDraw}
          />
        </svg>
      </div>

      {/* Lower Display Line + Sketchy Multi-Loop Red Marker Circle */}
      <div
        style={{
          fontSize: headSize,
          fontWeight: 800,
          lineHeight: 0.98,
          letterSpacing: "-0.03em",
          color: inkColor,
          textTransform: "uppercase",
          marginTop: 6,
        }}
      >
        <div>{bottomLinePrefix}</div>
        <div style={{ position: "relative", display: "inline-block", marginTop: 4, padding: "4px 14px" }}>
          <span>{circledFocus}</span>
          <svg
            viewBox="0 0 420 130"
            preserveAspectRatio="none"
            style={{
              position: "absolute",
              inset: "-16px -22px",
              width: "calc(100% + 44px)",
              height: "calc(100% + 32px)",
              pointerEvents: "none",
            }}
          >
            <path
              d="M28 70 C24 22, 145 10, 238 14 C346 18, 408 38, 404 72 C400 106, 290 120, 184 116 C64 112, 16 90, 24 54 C30 24, 175 18, 286 24 C380 30, 412 62, 376 92 C328 122, 130 122, 48 92"
              fill="none"
              stroke={redInkColor}
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeDasharray="1950"
              strokeDashoffset={1950 * circleDraw}
            />
          </svg>
        </div>
      </div>

      {/* Handwritten Ink Margin Note + Curved Pointer */}
      <div
        style={{
          position: "absolute",
          right: compact ? 26 : 44,
          bottom: compact ? 14 : 24,
          display: "flex",
          alignItems: "center",
          gap: 10,
          opacity: noteSpr,
          transform: `translateY(${(1 - noteSpr) * 14}px) rotate(-3deg)`,
        }}
      >
        <svg width="52" height="44" viewBox="0 0 52 44" fill="none">
          <path
            d="M44 38 C28 32, 18 20, 14 6 M4 16 L14 4 L26 15"
            stroke={redInkColor}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span
          style={{
            fontFamily: "Caveat, cursive",
            fontSize: compact ? 28 : 38,
            fontWeight: 700,
            color: redInkColor,
            letterSpacing: "0.02em",
          }}
        >
          {marginNote}
        </span>
      </div>
    </div>
  );
};
