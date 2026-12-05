import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type ForensicAccent = "emerald" | "crimson";

export interface ForensicCalloutProps {
  /** Headline shown inside the dark obsidian pill (automatically uppercased). */
  label: string;
  /** Optional concise micro-eyebrow or metric shown above the headline. */
  sublabel?: string;
  /** Target screen X coordinate in pixels (default 960). */
  targetX: number;
  /** Target screen Y coordinate in pixels (default 540). */
  targetY: number;
  /** Preferred side of the target anchor; defaults to auto-placing toward open negative space. */
  side?: "left" | "right" | "auto";
  /** Accent bar polarity: 3px emerald (#10B981) or crimson (#D92D20). */
  accent?: ForensicAccent;
  /** Local frame relative to shot/beat start (defaults to global Remotion frame). */
  localFrame?: number;
  /** Total visible beat duration in seconds; triggers clean fade-out over the tail 0.28s. */
  durationSec?: number;
}

const FORENSIC_ACCENT_COLORS: Record<ForensicAccent, { hex: string; glow: string }> = {
  emerald: { hex: "#10B981", glow: "rgba(16, 185, 129, 0.36)" },
  crimson: { hex: "#D92D20", glow: "rgba(217, 45, 32, 0.42)" },
};

/**
 * Mobile-readable Remotion HTML/SVG callout HUD:
 * 30px bold uppercase sans-serif label inside an obsidian glass pill with a 3px accent bar
 * and animated SVG leader line locking cleanly to a 3D projected anchor.
 */
export const ForensicCallout: React.FC<ForensicCalloutProps> = ({
  label,
  sublabel,
  targetX,
  targetY,
  side = "auto",
  accent = "crimson",
  localFrame,
  durationSec,
}) => {
  const globalFrame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const frame = Math.max(0, localFrame ?? globalFrame);
  const localSec = frame / Math.max(1, fps);

  const cleanLabel = (label || "").trim().toUpperCase();
  if (!cleanLabel) return null;

  const accentPalette = FORENSIC_ACCENT_COLORS[accent];

  const enterSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 210, mass: 0.72 },
  });
  const lineProgress = interpolate(frame, [2, 13], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pillAlpha = interpolate(frame, [4, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  let exitAlpha = 1;
  if (typeof durationSec === "number" && durationSec > 0.35) {
    exitAlpha = interpolate(localSec, [durationSec - 0.3, durationSec], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }

  const masterOpacity = pillAlpha * exitAlpha;
  if (masterOpacity <= 0.01 && lineProgress <= 0.01) return null;

  const clampedTx = Math.max(80, Math.min(width - 80, targetX));
  const clampedTy = Math.max(80, Math.min(height - 80, targetY));

  const placeLeft = side === "auto" ? clampedTx > width * 0.5 : side === "left";

  // Generous sizing for 30px mobile-legible uppercase type
  const estPillW = Math.min(width * 0.44, Math.max(270, cleanLabel.length * 21 + 64));
  const pillH = sublabel ? 84 : 62;
  const gapX = Math.round(width * 0.085);

  const rawPillX = placeLeft ? clampedTx - gapX - estPillW : clampedTx + gapX;
  const pillX = Math.max(56, Math.min(width - estPillW - 56, rawPillX));
  const pillY = Math.max(64, Math.min(height - pillH - 64, clampedTy - pillH * 0.5 - 88));

  const startX = placeLeft ? pillX + estPillW : pillX;
  const startY = pillY + pillH * 0.5;
  const elbowX = placeLeft ? startX + (clampedTx - startX) * 0.58 : startX + (clampedTx - startX) * 0.58;
  const leaderPath = `M ${startX} ${startY} L ${elbowX} ${startY} L ${clampedTx} ${clampedTy}`;
  const pathLength = 900;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        overflow: "hidden",
        opacity: exitAlpha,
      }}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: "absolute", inset: 0 }}
      >
        <path
          d={leaderPath}
          fill="none"
          stroke={accentPalette.glow}
          strokeWidth={6}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={pathLength}
          strokeDashoffset={(1 - lineProgress) * pathLength}
        />
        <path
          d={leaderPath}
          fill="none"
          stroke={accentPalette.hex}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={pathLength}
          strokeDashoffset={(1 - lineProgress) * pathLength}
        />
        <circle
          cx={clampedTx}
          cy={clampedTy}
          r={12 * enterSpring}
          fill="none"
          stroke={accentPalette.hex}
          strokeWidth={2}
          opacity={0.75}
        />
        <circle cx={clampedTx} cy={clampedTy} r={4.5 * enterSpring} fill="#F5F2EB" />
      </svg>

      <div
        style={{
          position: "absolute",
          left: pillX,
          top: pillY,
          minWidth: estPillW,
          padding: sublabel ? "11px 22px 12px 20px" : "13px 22px 13px 20px",
          backgroundColor: "rgba(9, 10, 13, 0.84)",
          borderRadius: 6,
          border: "1px solid rgba(255, 255, 255, 0.14)",
          borderLeft: `3px solid ${accentPalette.hex}`,
          boxShadow: "0 12px 32px rgba(0, 0, 0, 0.45)",
          backdropFilter: "blur(8px)",
          opacity: pillAlpha,
          transform: `translateY(${(1 - enterSpring) * 14}px) scale(${0.95 + enterSpring * 0.05})`,
          transformOrigin: placeLeft ? "right center" : "left center",
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        {sublabel && (
          <div
            style={{
              fontFamily: "JetBrainsMono, InstrumentSans, Inter, sans-serif",
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: accentPalette.hex,
              lineHeight: 1.15,
            }}
          >
            {sublabel}
          </div>
        )}
        <div
          style={{
            fontFamily: "InstrumentSans, Inter, sans-serif",
            fontSize: 30,
            fontWeight: 800,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            color: "#F5F2EB",
            lineHeight: 1.12,
            whiteSpace: "nowrap",
          }}
        >
          {cleanLabel}
        </div>
      </div>
    </div>
  );
};
