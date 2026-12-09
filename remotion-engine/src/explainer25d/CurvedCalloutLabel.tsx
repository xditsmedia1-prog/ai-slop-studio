import React, { useId } from "react";
import { evolvePath } from "@remotion/paths";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";

export const curvedCalloutSchema = z.object({
  label: z.string().min(1),
  sublabel: z.string().optional(),
  x: z.number(),
  y: z.number(),
  anchorX: z.number(),
  anchorY: z.number(),
  curveBend: z.number().optional(),
  accentColor: z.string().min(1).optional(),
  startFrame: z.number().int().nonnegative().optional(),
  durationFrames: z.number().int().positive().optional(),
  align: z.enum(["left", "center", "right"]).optional(),
});

export type CurvedCalloutProps = z.infer<typeof curvedCalloutSchema> & {
  stageWidth?: number;
  stageHeight?: number;
};

/**
 * Selective clean sans-serif character/location callout with a curved SVG leader arrow.
 * Uses @remotion/paths `evolvePath` for a crisp draw-in entrance, high-contrast dark pill
 * casing, and thick dual-stroke arrow geometry readable down to 320x180 thumbnails.
 */
export const CurvedCalloutLabel: React.FC<CurvedCalloutProps> = ({
  label,
  sublabel,
  x,
  y,
  anchorX,
  anchorY,
  curveBend,
  accentColor = "#F59E0B",
  startFrame = 0,
  durationFrames,
  align,
  stageWidth = 1920,
  stageHeight = 1080,
}) => {
  const uid = useId().replace(/:/g, "");
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = frame - startFrame;
  if (localFrame < 0) return null;
  if (durationFrames !== undefined && localFrame >= durationFrames) return null;

  const enterOpacity = interpolate(localFrame, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const exitOpacity =
    durationFrames !== undefined
      ? interpolate(localFrame, [Math.max(0, durationFrames - 10), durationFrames], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const opacity = enterOpacity * exitOpacity;

  const pillSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 210, mass: 0.6 },
  });

  const drawProgress = interpolate(localFrame, [3, 20], [0.02, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const headProgress = interpolate(drawProgress, [0.76, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Subtle continuous micro-life
  const breathY = Math.sin(localFrame * 0.065) * 2.2;
  const ringPulse = 1 + Math.sin(localFrame * 0.14) * 0.16;

  // Compute curved quadratic Bezier leader from label (x, y) to target (anchorX, anchorY)
  const dx = anchorX - x;
  const dy = anchorY - y;
  const dist = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / dist;
  const ny = dx / dist;

  // Choose an upward-arching bend automatically if curveBend is omitted
  const autoMagnitude = Math.min(115, Math.max(46, dist * 0.26));
  const autoSign = ny <= 0 ? 1 : -1;
  const bend = curveBend !== undefined ? curveBend : autoMagnitude * autoSign;

  const cx = (x + anchorX) * 0.5 + nx * bend;
  const cy = (y + anchorY) * 0.5 + ny * bend;

  const pathD = `M ${x.toFixed(1)} ${y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${anchorX.toFixed(1)} ${anchorY.toFixed(1)}`;
  const evolved = evolvePath(drawProgress, pathD);

  // Tangent at t = 1 for quadratic Bezier is 2 * (P2 - P1)
  const tanX = anchorX - cx;
  const tanY = anchorY - cy;
  const arrowAngleDeg = (Math.atan2(tanY, tanX) * 180) / Math.PI;

  const resolvedAlign =
    align ??
    (x < 280 ? "left" : x > stageWidth - 280 ? "right" : "center");
  const translateX =
    resolvedAlign === "left" ? "0%" : resolvedAlign === "right" ? "-100%" : "-50%";

  const pillScale = 0.9 + 0.1 * pillSpring;
  const pillSlideY = (1 - pillSpring) * 10 + breathY;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        opacity,
        zIndex: 45,
      }}
    >
      {/* Layer A: Curved Leader Arrow & Target Reticle */}
      <svg
        viewBox={`0 0 ${stageWidth} ${stageHeight}`}
        preserveAspectRatio="none"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          overflow: "visible",
          display: "block",
        }}
      >
        <defs>
          <filter id={`calloutGlow-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#000000" floodOpacity="0.72" />
          </filter>
        </defs>

        {/* Dark casing stroke for instant separation on bright or dark illustrations */}
        <path
          d={pathD}
          fill="none"
          stroke="#07080D"
          strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray={evolved.strokeDasharray}
          strokeDashoffset={evolved.strokeDashoffset}
          opacity={0.92}
        />

        {/* Crisp colored leader curve */}
        <path
          d={pathD}
          fill="none"
          stroke={accentColor}
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeDasharray={evolved.strokeDasharray}
          strokeDashoffset={evolved.strokeDashoffset}
          filter={`url(#calloutGlow-${uid})`}
        />

        {/* Arrowhead + target anchor ring */}
        {headProgress > 0.01 ? (
          <g
            transform={`translate(${anchorX.toFixed(1)}, ${anchorY.toFixed(1)})`}
            opacity={headProgress}
          >
            {/* Outer target pulse ring */}
            <circle
              cx={0}
              cy={0}
              r={13 * ringPulse}
              fill="none"
              stroke="#07080D"
              strokeWidth={5}
              opacity={0.75}
            />
            <circle
              cx={0}
              cy={0}
              r={13 * ringPulse}
              fill="none"
              stroke={accentColor}
              strokeWidth={2.5}
              opacity={0.95}
            />
            <circle cx={0} cy={0} r={5} fill="#FFFFFF" stroke="#07080D" strokeWidth={2.5} />

            {/* Crisp chevron arrowhead aligned to curve end tangent */}
            <g transform={`rotate(${arrowAngleDeg.toFixed(2)}) scale(${(0.75 + 0.25 * headProgress).toFixed(3)})`}>
              <path
                d="M -22 -12 L 2 0 L -22 12"
                fill="none"
                stroke="#07080D"
                strokeWidth={10}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M -22 -12 L 2 0 L -22 12"
                fill="none"
                stroke={accentColor}
                strokeWidth={4.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </g>
        ) : null}
      </svg>

      {/* Layer B: High-Contrast Sans-Serif Callout Pill */}
      <div
        style={{
          position: "absolute",
          left: `${(x / stageWidth) * 100}%`,
          top: `${(y / stageHeight) * 100}%`,
          transform: `translate(${translateX}, -50%) translateY(${pillSlideY.toFixed(1)}px) scale(${pillScale.toFixed(4)})`,
          width: "fit-content",
          maxWidth: Math.round(stageWidth * 0.44),
          padding: "11px 22px",
          borderRadius: 14,
          background: "rgba(8, 12, 20, 0.92)",
          border: `2.5px solid ${accentColor}`,
          boxShadow: `0 0 0 3px #07080D, 0 12px 28px rgba(0, 0, 0, 0.72), 0 0 22px ${accentColor}33`,
          display: "flex",
          flexDirection: "column",
          alignItems: resolvedAlign === "right" ? "flex-end" : resolvedAlign === "left" ? "flex-start" : "center",
          textAlign: resolvedAlign,
        }}
      >
        {sublabel ? (
          <div
            style={{
              fontFamily: "JetBrainsMono, InstrumentSans, Inter, sans-serif",
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: accentColor,
              lineHeight: 1.15,
              marginBottom: 3,
              whiteSpace: "nowrap",
            }}
          >
            {sublabel}
          </div>
        ) : null}
        <div
          style={{
            fontFamily: "InstrumentSans, Inter, Montserrat, sans-serif",
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: "0.03em",
            textTransform: "uppercase",
            color: "#F8FAFC",
            lineHeight: 1.12,
            whiteSpace: "nowrap",
            textShadow: "0 2px 6px rgba(0, 0, 0, 0.85)",
          }}
        >
          {label}
        </div>
      </div>
    </div>
  );
};
