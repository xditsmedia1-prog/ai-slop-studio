import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export interface PeriwinkleTapeProps {
  lines: Array<{
    text: string;
    highlightWord?: string;
  }>;
  bgColor?: string;
  inkColor?: string;
  tapeColor?: string;
  compact?: boolean;
}

/**
 * Custom editorial lockup implementing reference typography 2:
 * Condensed heavy grotesque stacked tightly on clean off-white canvas,
 * with skewed (-1.8deg) periwinkle-lavender highlighter tape wiping behind emphasized words.
 */
export const PeriwinkleTapeBlock: React.FC<PeriwinkleTapeProps> = ({
  lines,
  bgColor = "#EFEFEF",
  inkColor = "#080808",
  tapeColor = "#9D92FF",
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fontSize = compact ? 52 : 76;

  return (
    <div
      style={{
        background: bgColor,
        padding: compact ? "28px 34px" : "48px 56px",
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        fontFamily: "Anton, ArchivoBlack, Inter, sans-serif",
        boxSizing: "border-box",
      }}
    >
      {lines.map((line, lineIdx) => {
        const lineSpr = spring({
          frame: Math.max(0, frame - lineIdx * 5),
          fps,
          config: { damping: 17, stiffness: 200, mass: 0.6 },
        });
        const tapeSpr = spring({
          frame: Math.max(0, frame - lineIdx * 5 - 4),
          fps,
          config: { damping: 16, stiffness: 170, mass: 0.6 },
        });

        const parts = line.highlightWord && line.text.includes(line.highlightWord)
          ? line.text.split(line.highlightWord)
          : [line.text];

        const tilt = lineIdx % 2 === 0 ? -1.8 : -1.2;

        return (
          <div
            key={lineIdx}
            style={{
              fontSize,
              lineHeight: 1.0,
              letterSpacing: "-0.02em",
              color: inkColor,
              whiteSpace: "nowrap",
              transform: `translateY(${(1 - lineSpr) * 24}px)`,
              opacity: interpolate(lineSpr, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
              marginBottom: compact ? 2 : 4,
            }}
          >
            {parts.length === 2 && line.highlightWord ? (
              <>
                <span>{parts[0]}</span>
                <span style={{ position: "relative", display: "inline-block", padding: "0 10px" }}>
                  <span
                    aria-hidden
                    style={{
                      position: "absolute",
                      left: -2,
                      right: -2,
                      top: "6%",
                      bottom: "6%",
                      background: tapeColor,
                      transformOrigin: "left center",
                      transform: `rotate(${tilt}deg) scaleX(${tapeSpr})`,
                      zIndex: 0,
                    }}
                  />
                  <span style={{ position: "relative", zIndex: 1 }}>{line.highlightWord}</span>
                </span>
                <span>{parts[1]}</span>
              </>
            ) : (
              line.text
            )}
          </div>
        );
      })}
    </div>
  );
};
