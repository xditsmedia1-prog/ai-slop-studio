import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export interface ParallaxStage25DProps {
  /** Camera push/zoom multiplier (default 1). */
  zoom?: number;
  /** World pan X in px (bg moves 0.5x, mid moves 1.0x, fg moves 1.35x). */
  panX?: number;
  /** World pan Y in px (bg moves 0.5x, mid moves 1.0x, fg moves 1.35x). */
  panY?: number;
  /** Background depth-of-field blur in px (4px–7px recommended). */
  bgBlur?: number;
  /** Background cinema grade brightness (default 0.78). */
  bgBrightness?: number;
  /** Background cinema grade contrast (default 1.08). */
  bgContrast?: number;
  /** Foreground character depth softness blur in px (default 1.5). */
  fgBlur?: number;
  /** Subtle ambient floating bunker dust motes (default 18). */
  dustCount?: number;
  /** Vignette edge darkness opacity (default 0.62). */
  vignetteOpacity?: number;
  /** Subtle animated film grain opacity (default 0.045). */
  grainOpacity?: number;
  /** Optional colored rim/environment light wash (e.g. emerald sigil glow). */
  rimWashColor?: string;
  /** Optional stage base background color. */
  baseBgColor?: string;
  bgLayer?: React.ReactNode;
  midLayer?: React.ReactNode;
  fgLayer?: React.ReactNode;
  overlayLayer?: React.ReactNode;
}

/**
 * True 3-plane Z-depth camera stage (0.5x BG / 1.0x Mid / 1.35x FG) built for
 * Hybrid 2.5D illustrated cutouts via Remotion <Img> + HTML/CSS transforms.
 */
export const ParallaxStage25D: React.FC<ParallaxStage25DProps> = ({
  zoom = 1,
  panX = 0,
  panY = 0,
  bgBlur = 5.5,
  bgBrightness = 0.78,
  bgContrast = 1.08,
  fgBlur = 1.5,
  dustCount = 18,
  vignetteOpacity = 0.62,
  grainOpacity = 0.045,
  rimWashColor,
  baseBgColor = "#06090D",
  bgLayer,
  midLayer,
  fgLayer,
  overlayLayer,
}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;

  // Deterministic subtle breathing drift + film grain jitter
  const driftX = Math.sin(t * 0.9) * 3.5;
  const driftY = Math.cos(t * 0.75) * 2.5;
  const grainShiftX = ((frame * 37) % 19) - 9;
  const grainShiftY = ((frame * 53) % 17) - 8;

  const camX = panX + driftX;
  const camY = panY + driftY;

  return (
    <AbsoluteFill style={{ backgroundColor: baseBgColor, overflow: "hidden" }}>
      {/* Plane 1 — Background (0.5x pan speed, DoF blur + dark cinema grade) */}
      <AbsoluteFill
        style={{
          transform: `translate3d(${-camX * 0.5}px, ${-camY * 0.5}px, 0) scale(${1.12 * (0.98 + zoom * 0.02 + (zoom - 1) * 0.45)})`,
          filter: `blur(${bgBlur}px) brightness(${bgBrightness}) contrast(${bgContrast}) saturate(0.88)`,
          transformOrigin: "50% 50%",
        }}
      >
        {bgLayer}
      </AbsoluteFill>

      {/* Plane 2 — Midground (1.0x pan speed, crisp primary character + floor elements) */}
      <AbsoluteFill
        style={{
          transform: `translate3d(${-camX}px, ${-camY}px, 0) scale(${zoom})`,
          transformOrigin: "50% 55%",
        }}
      >
        {midLayer}
      </AbsoluteFill>

      {/* Optional Atmospheric Color Wash (e.g. emerald sigil bounce light) */}
      {rimWashColor && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            background: `radial-gradient(ellipse at 50% 72%, ${rimWashColor} 0%, rgba(0,0,0,0) 68%)`,
            mixBlendMode: "screen",
          }}
        />
      )}

      {/* Plane 3 — Foreground (1.35x pan speed, subtle 1.5px DoF softness + dust motes) */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          transform: `translate3d(${-camX * 1.35}px, ${-camY * 1.35}px, 0) scale(${1 + (zoom - 1) * 1.25})`,
          transformOrigin: "50% 55%",
        }}
      >
        {fgLayer && (
          <AbsoluteFill style={{ filter: fgBlur > 0 ? `blur(${fgBlur}px)` : undefined }}>
            {fgLayer}
          </AbsoluteFill>
        )}

        {dustCount > 0 && (
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            {Array.from({ length: dustCount }).map((_, idx) => {
              const bx = (idx * 137 + 90) % 1920;
              const by = (idx * 223 + 60) % 1080;
              const speedY = 0.55 + (idx % 4) * 0.3;
              const cx = bx + Math.sin(frame * 0.03 + idx) * 24;
              const cy = ((by - frame * speedY) % 1120 + 1120) % 1120 - 20;
              const r = 1.6 + (idx % 3) * 1.1;
              return (
                <circle
                  key={idx}
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill="#B7D7CA"
                  opacity={0.14 + (idx % 3) * 0.07}
                />
              );
            })}
          </svg>
        )}
      </AbsoluteFill>

      {/* Dark Graphic-Novel Vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 44%, rgba(3,5,8,${vignetteOpacity}) 100%)`,
        }}
      />

      {/* Lightweight Animated Film Grain Overlay (zero SVG filter lag) */}
      {grainOpacity > 0 && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            opacity: grainOpacity,
            transform: `translate(${grainShiftX}px, ${grainShiftY}px)`,
            backgroundImage:
              "repeating-radial-gradient(circle at 20% 35%, rgba(255,255,255,0.22) 0, rgba(255,255,255,0.22) 1px, transparent 1px, transparent 5px), repeating-linear-gradient(90deg, rgba(0,0,0,0.28) 0, rgba(0,0,0,0.28) 1px, transparent 1px, transparent 4px)",
          }}
        />
      )}

      {/* HUD / Typography Layer (sharp above vignette & camera DoF) */}
      {overlayLayer}
    </AbsoluteFill>
  );
};

export interface ParallaxCharacterProps {
  /** Path relative to remotion-engine/public/ (rendered via staticFile + <Img>). */
  src: string;
  /** Horizontal center or left anchor offset in px inside 1920x1080. */
  left: number;
  /** Vertical anchor offset in px inside 1920x1080. */
  top: number;
  /** Display width in px (height preserves cutout aspect ratio). */
  width: number;
  scale?: number;
  opacity?: number;
  /** Grounded floor shadow ellipse below the feet. */
  showContactShadow?: boolean;
  shadowWidth?: number;
  shadowOffsetY?: number;
  /** Subtle breathing amplitude in px. */
  breathAmp?: number;
  breathSpeed?: number;
  /** Optional deterministic rumble jitter in px (e.g. Hulk rage / containment shake). */
  rumblePx?: number;
  /** Optional extra CSS filter (e.g. emerald rim-glow drop-shadow). */
  extraFilter?: string;
}

/**
 * Grounded character cutout wrapper with soft elliptical floor shadow, CSS drop-shadow,
 * breathing micro-life, and optional rage rumble.
 */
export const ParallaxCharacter: React.FC<ParallaxCharacterProps> = ({
  src,
  left,
  top,
  width,
  scale = 1,
  opacity = 1,
  showContactShadow = true,
  shadowWidth,
  shadowOffsetY = 14,
  breathAmp = 4,
  breathSpeed = 2.0,
  rumblePx = 0,
  extraFilter,
}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const breathY = Math.sin(t * breathSpeed) * breathAmp;
  const breathScale = 1 + Math.sin(t * breathSpeed) * 0.008;
  const rx = rumblePx > 0 ? Math.sin(frame * 2.3) * rumblePx : 0;
  const ry = rumblePx > 0 ? Math.cos(frame * 3.1) * rumblePx * 0.7 : 0;

  const sWidth = shadowWidth ?? width * 0.72;
  const baseShadow = "drop-shadow(0px 22px 38px rgba(0, 0, 0, 0.82))";
  const filter = extraFilter ? `${baseShadow} ${extraFilter}` : baseShadow;

  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width,
        opacity,
        transform: `translate(${rx}px, ${ry}px) scale(${scale})`,
        transformOrigin: "50% 100%",
        pointerEvents: "none",
      }}
    >
      {showContactShadow && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: -shadowOffsetY,
            width: sWidth,
            height: sWidth * 0.16,
            transform: "translateX(-50%)",
            borderRadius: "50%",
            background:
              "radial-gradient(ellipse at center, rgba(2, 4, 6, 0.85) 0%, rgba(2, 4, 6, 0.45) 48%, rgba(2, 4, 6, 0) 78%)",
          }}
        />
      )}
      <div
        style={{
          transform: `translateY(${breathY}px) scaleY(${breathScale})`,
          transformOrigin: "50% 100%",
          filter,
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            width: "100%",
            height: "auto",
            display: "block",
          }}
        />
      </div>
    </div>
  );
};

export interface EditorialCalloutProps {
  /** Micro telemetry eyebrow (rendered in JetBrainsMono). */
  kicker: string;
  /** Primary display title (rendered in Inter Bold). */
  title: string;
  /** Corner anchor top offset in px (default 72). */
  top?: number;
  /** Anchor horizontally via right offset (default 72). */
  right?: number;
  /** Or anchor horizontally via left offset. */
  left?: number;
  /** Left accent bar hex (default emerald #10F59A). */
  accentColor?: string;
  /** Local animation delay frame (default 6). */
  startFrame?: number;
  /** Optional fade-out frame relative to sequence/composition. */
  exitFrame?: number;
}

/**
 * Clean HTML/CSS dark frosted-glass documentary callout (`width: fit-content`, zero text overflow).
 */
export const EditorialCallout: React.FC<EditorialCalloutProps> = ({
  kicker,
  title,
  top = 72,
  right = 72,
  left,
  accentColor = "#10F59A",
  startFrame = 6,
  exitFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: { damping: 16, stiffness: 170, mass: 0.78 },
  });
  const fadeIn = interpolate(frame, [startFrame, startFrame + 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut =
    typeof exitFrame === "number"
      ? interpolate(frame, [exitFrame - 10, exitFrame], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const alpha = fadeIn * fadeOut;
  if (alpha <= 0.01) return null;

  const slideDir = typeof left === "number" ? -1 : 1;
  const slideX = interpolate(enter, [0, 1], [34 * slideDir, 0]);

  return (
    <div
      style={{
        position: "absolute",
        top,
        ...(typeof left === "number" ? { left } : { right }),
        width: "fit-content",
        maxWidth: 680,
        boxSizing: "border-box",
        padding: "16px 26px 16px 22px",
        backgroundColor: "rgba(9, 13, 18, 0.84)",
        backdropFilter: "blur(12px)",
        borderRadius: 8,
        border: "1px solid rgba(255, 255, 255, 0.14)",
        borderLeft: `4px solid ${accentColor}`,
        boxShadow: "0 16px 40px rgba(0, 0, 0, 0.56)",
        opacity: alpha,
        transform: `translateX(${slideX}px)`,
        display: "flex",
        flexDirection: "column",
        gap: 4,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: "JetBrainsMono, monospace",
          fontSize: 15,
          fontWeight: 700,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: accentColor,
          lineHeight: 1.2,
          whiteSpace: "nowrap",
        }}
      >
        {kicker}
      </div>
      <div
        style={{
          fontFamily: "Inter, system-ui, sans-serif",
          fontSize: 34,
          fontWeight: 900,
          letterSpacing: "-0.015em",
          textTransform: "uppercase",
          color: "#F4F6F8",
          lineHeight: 1.12,
          whiteSpace: "nowrap",
        }}
      >
        {title}
      </div>
    </div>
  );
};
