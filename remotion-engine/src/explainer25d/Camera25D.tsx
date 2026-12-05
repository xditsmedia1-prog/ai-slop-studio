import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const PERSPECTIVE = 1100;

export interface Camera25DProps {
  x?: number;
  y?: number;
  zoom?: number;
  rotateY?: number;
  rotateX?: number;
  handheld?: number;
  bgColor?: string;
  vignetteOpacity?: number;
  children: React.ReactNode;
}

export const Camera25DStage: React.FC<Camera25DProps> = ({
  x = 0,
  y = 0,
  zoom = 1,
  rotateY = 0,
  rotateX = 0,
  handheld = 1,
  bgColor = "#0D1116",
  vignetteOpacity = 0.52,
  children,
}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;

  // Deterministic subtle handheld breathing drift (zero tripod stiffness)
  const driftX = Math.sin(t * 1.15) * 4.5 * handheld;
  const driftY = Math.cos(t * 0.85) * 3.5 * handheld;
  const driftRot = Math.sin(t * 0.65) * 0.25 * handheld;

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          perspective: PERSPECTIVE,
          perspectiveOrigin: "50% 50%",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            transformStyle: "preserve-3d",
            transform: `translate3d(${-(x + driftX)}px, ${-(y + driftY)}px, 0px) scale(${zoom}) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${driftRot}deg)`,
          }}
        >
          {children}
        </div>
      </div>

      {/* Soft matte vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 48%, rgba(4,6,9,${vignetteOpacity}) 100%)`,
        }}
      />

      {/* Lightweight matte paper sheen (zero per-frame SVG filter overhead) */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          opacity: 0.04,
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.25) 0px, rgba(255,255,255,0.25) 1px, transparent 1px, transparent 4px)",
        }}
      />
    </AbsoluteFill>
  );
};

export interface DepthLayerProps {
  z: number;
  blur?: number;
  opacity?: number;
  children: React.ReactNode;
}

/**
 * Places a 2D matte illustration on a true 3D Z-plane with automatic
 * perspective scale compensation so framing stays intuitive while parallax separates.
 */
export const DepthLayer: React.FC<DepthLayerProps> = ({
  z,
  blur = 0,
  opacity = 1,
  children,
}) => {
  const scaleComp = Math.max(0.25, 1 - z / PERSPECTIVE);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformStyle: "preserve-3d",
        transform: `translateZ(${z}px) scale(${scaleComp})`,
        filter: blur > 0 ? `blur(${blur}px)` : undefined,
        opacity,
        pointerEvents: "none",
      }}
    >
      {children}
    </div>
  );
};

export interface HandDrawnArrowProps {
  startFrame: number;
  label: string;
  x: number;
  y: number;
  curvePath: string;
  tipX: number;
  tipY: number;
  tipAngle: number;
  accentColor?: string;
}

/**
 * Signature minimalist lowercase label + curved hand-drawn white pointer.
 */
export const HandDrawnArrow: React.FC<HandDrawnArrowProps> = ({
  startFrame,
  label,
  x,
  y,
  curvePath,
  tipX,
  tipY,
  tipAngle,
  accentColor = "#F4F6F8",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const prog = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 16, stiffness: 140, mass: 0.8 },
  });

  if (frame < startFrame) return null;

  const dashOffset = interpolate(prog, [0, 1], [320, 0]);
  const textScale = interpolate(prog, [0, 1], [0.85, 1]);

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          color: accentColor,
          fontFamily: "Inter, system-ui, sans-serif",
          fontWeight: 700,
          fontSize: 42,
          letterSpacing: "-0.02em",
          textShadow: "0 6px 24px rgba(0,0,0,0.75)",
          opacity: prog,
          transform: `scale(${textScale})`,
          transformOrigin: "left center",
        }}
      >
        {label}
      </div>

      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, overflow: "visible" }}
      >
        <path
          d={curvePath}
          fill="none"
          stroke={accentColor}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={320}
          strokeDashoffset={dashOffset}
          style={{ filter: "drop-shadow(0px 4px 10px rgba(0,0,0,0.65))" }}
        />
        <g
          transform={`translate(${tipX}, ${tipY}) rotate(${tipAngle}) scale(${prog})`}
          style={{ filter: "drop-shadow(0px 4px 10px rgba(0,0,0,0.65))" }}
        >
          <path
            d="M -20 -13 L 4 0 L -20 13"
            fill="none"
            stroke={accentColor}
            strokeWidth={6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
  );
};