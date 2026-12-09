import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";

export const loreEndCardCtaSchema = z.object({
  durationFrames: z.number().int().min(30).max(300).default(150),
  headline: z.string().min(1).default("WATCH THE FULL STORY"),
  subtitle: z.string().min(1).default("SECRET WARS PART 1 • 13 MIN BREAKDOWN"),
  accentColor: z.string().min(1).default("#10B981"),
  channelLabel: z.string().optional(),
});

export type LoreEndCardCTAProps = z.infer<typeof loreEndCardCtaSchema>;

/**
 * Shared 5-second (150-frame default) blurred end-card funnel CTA for 1080x1920 Shorts.
 * Blurs and darkens the underlying final frame behind a bold headline, colored subtitle,
 * and animated downward arrow positioned safely clear of YouTube Shorts' bottom 20%
 * Related Video button and right 140px action rail.
 */
export const LoreEndCardCTA: React.FC<LoreEndCardCTAProps> = ({
  durationFrames = 150,
  headline = "WATCH THE FULL STORY",
  subtitle = "SECRET WARS PART 1 • 13 MIN BREAKDOWN",
  accentColor = "#10B981",
  channelLabel,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const pop = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 190, mass: 0.65 },
  });

  const arrowBob = Math.sin(frame * 0.22) * 14;
  const arrowPulse = 0.78 + Math.sin(frame * 0.22) * 0.22;
  const blurPx = interpolate(frame, [0, 14], [0, 22], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Keep the CTA box clear of top 13% (>= 250), bottom 20% (<= 1536), and right 140px (<= 940)
  const cardScale = 0.92 + 0.08 * pop;
  const cardSlideY = (1 - pop) * 28;
  const remainingSec = Math.max(0, Math.ceil((durationFrames - frame) / Math.max(1, fps)));

  return (
    <AbsoluteFill
      style={{
        opacity: fadeIn,
        pointerEvents: "none",
        zIndex: 80,
      }}
    >
      {/* Full-bleed frosted darken veil over the final active frame */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 90% 60% at 46% 48%, rgba(7, 9, 14, 0.56) 0%, rgba(4, 6, 10, 0.84) 100%)",
          backdropFilter: `blur(${blurPx.toFixed(1)}px) brightness(0.46)`,
          WebkitBackdropFilter: `blur(${blurPx.toFixed(1)}px) brightness(0.46)`,
        }}
      />

      {/* Safe-zone positioned CTA lockup: centered horizontally within width 780 (x=150..930, clear of right 140px), y=560..1440 (clear of bottom 20%) */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          width: 780,
          top: 560,
          bottom: 440,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          transform: `translate(-50%, ${cardSlideY.toFixed(1)}px) scale(${cardScale.toFixed(4)})`,
        }}
      >
        {channelLabel ? (
          <div
            style={{
              marginBottom: 22,
              padding: "8px 20px",
              borderRadius: 999,
              background: "rgba(11, 15, 22, 0.88)",
              border: `1.5px solid ${accentColor}`,
              fontFamily: "JetBrainsMono, Consolas, monospace",
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: "0.18em",
              color: "#E2E8F0",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            {channelLabel}
          </div>
        ) : null}

        <div
          style={{
            fontFamily: "ArchivoBlack, Anton, Montserrat, sans-serif",
            fontSize: 78,
            fontWeight: 900,
            lineHeight: 1.03,
            letterSpacing: "0.02em",
            textTransform: "uppercase",
            color: "#FFFFFF",
            WebkitTextStroke: "10px #07080D",
            paintOrder: "stroke fill",
            textShadow: `0 12px 34px rgba(0, 0, 0, 0.92), 0 0 38px ${accentColor}55`,
            maxWidth: 820,
          }}
        >
          {headline}
        </div>

        <div
          style={{
            marginTop: 24,
            fontFamily: "Montserrat, Inter, sans-serif",
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: accentColor,
            WebkitTextStroke: "4px #07080D",
            paintOrder: "stroke fill",
            textShadow: `0 6px 20px rgba(0, 0, 0, 0.9), 0 0 24px ${accentColor}66`,
            maxWidth: 780,
          }}
        >
          {subtitle}
        </div>

        {/* Animated Downward White Arrow pointing cleanly toward YouTube's Related Video link */}
        <div
          style={{
            marginTop: 42,
            transform: `translateY(${arrowBob.toFixed(1)}px)`,
            opacity: arrowPulse,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          <svg
            width={108}
            height={118}
            viewBox="0 0 108 118"
            style={{
              filter: `drop-shadow(0 8px 24px rgba(0, 0, 0, 0.92)) drop-shadow(0 0 18px ${accentColor}88)`,
            }}
          >
            <path
              d="M 54 10 L 54 94 M 22 64 L 54 98 L 86 64"
              fill="none"
              stroke="#07080D"
              strokeWidth={22}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 54 10 L 54 94 M 22 64 L 54 98 L 86 64"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={12}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div
            style={{
              fontFamily: "JetBrainsMono, Consolas, monospace",
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: "0.16em",
              color: "rgba(248, 250, 252, 0.78)",
              textTransform: "uppercase",
            }}
          >
            TAP LINK BELOW • {remainingSec}S
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
