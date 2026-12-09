import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  Series,
  continueRender,
  delayRender,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  type CalculateMetadataFunction,
} from "remotion";
import { z } from "zod";
import {
  IllustratedBeatStage,
  computeHybridShotWindows,
  hybridShotSchema,
  resolveMediaSrc,
  validateHybridShotsTimeline,
  type HybridShot,
} from "../explainer25d/IllustratedBeatStage";
import { loadStudioFonts } from "../theme/palettes";
import { LoreEndCardCTA, loreEndCardCtaSchema } from "./LoreEndCardCTA";

export const HYBRID_SHORT_ACCENTS = {
  crimson: "#E63946",
  emerald: "#10B981",
  gold: "#F59E0B",
} as const;

export type HybridShortAccent = keyof typeof HYBRID_SHORT_ACCENTS;

const resolveAccentColor = (value: string): string => {
  if (value in HYBRID_SHORT_ACCENTS) {
    return HYBRID_SHORT_ACCENTS[value as HybridShortAccent];
  }
  return value;
};

export const hybridKineticCaptionSchema = z
  .object({
    start: z.number().nonnegative(),
    end: z.number().positive(),
    words: z.array(z.string().min(1)).min(1).max(6),
    accentWordIndex: z.number().int().nonnegative(),
    accentColor: z.string().min(1).default("crimson"),
  })
  .superRefine((c, ctx) => {
    if (c.start >= c.end) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["end"],
        message: `caption.end (${c.end}) must be > start (${c.start})`,
      });
    }
    if (c.accentWordIndex >= c.words.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["accentWordIndex"],
        message: `accentWordIndex (${c.accentWordIndex}) must be < words.length (${c.words.length})`,
      });
    }
  });

export type HybridKineticCaption = z.infer<typeof hybridKineticCaptionSchema>;

export const hybridLoreShortSchema = z
  .object({
    fps: z.number().int().positive().max(120).default(30),
    audioDurationSec: z.number().positive(),
    audioSrc: z.string().optional(),
    bgmSrc: z.string().optional(),
    bgmVolume: z.number().min(0).max(1).default(0.18),
    profile: z.enum(["16:9", "9:16"]).default("16:9").optional(),
    framingMode: z.enum(["blurred_backdrop", "full_bleed"]).default("blurred_backdrop"),
    channelMark: z.string().min(1).default("ANTI-SLOP LORE ARCHIVE"),
    hookKicker: z.string().min(1).default("HYBRID LORE • CHAPTER 1"),
    hookTitleLine1: z.string().min(1).default("THE CITADEL"),
    hookTitleLine2: z.string().min(1).default("THAT BROKE TIME"),
    hookAccent: z.enum(["crimson", "emerald", "gold"]).default("crimson"),
    funnelStripText: z.string().min(1).default("Full story • on our channel!"),
    shots: z.array(hybridShotSchema).min(1),
    captions: z.array(hybridKineticCaptionSchema).default([]),
    cta: loreEndCardCtaSchema.default({
      durationFrames: 150,
      headline: "WATCH THE FULL STORY",
      subtitle: "FULL EPISODE BREAKDOWN ON OUR CHANNEL",
      accentColor: "#10B981",
    }),
  })
  .superRefine((val, ctx) => {
    validateHybridShotsTimeline(val, ctx);

    const totalFrames = Math.round(val.audioDurationSec * val.fps);
    if (val.cta.durationFrames >= totalFrames) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cta", "durationFrames"],
        message: `cta.durationFrames (${val.cta.durationFrames}) must be < totalFrames (${totalFrames})`,
      });
    }

    const timeTol = 1 / val.fps + 1e-6;
    for (let i = 0; i < val.captions.length; i++) {
      const cap = val.captions[i];
      if (cap.end > val.audioDurationSec + timeTol) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["captions", i, "end"],
          message: `caption.end (${cap.end}) exceeds audioDurationSec (${val.audioDurationSec})`,
        });
      }
    }
  });

export type HybridLoreShortProps = z.infer<typeof hybridLoreShortSchema>;

export const calculateHybridLoreShortMetadata: CalculateMetadataFunction<
  HybridLoreShortProps
> = ({ props }) => {
  const fps = props.fps || 30;
  const durationInFrames = Math.max(30, Math.round(props.audioDurationSec * fps));
  return {
    fps,
    durationInFrames,
    width: 1080,
    height: 1920,
    props,
  };
};

export const HYBRID_LORE_SHORT_DEFAULT_PROPS: HybridLoreShortProps = {
  fps: 30,
  audioDurationSec: 18,
  bgmVolume: 0.18,
  profile: "16:9",
  framingMode: "blurred_backdrop",
  channelMark: "ANTI-SLOP LORE ARCHIVE",
  hookKicker: "HYBRID LORE • CHAPTER 1",
  hookTitleLine1: "THE CITADEL",
  hookTitleLine2: "THAT BROKE TIME",
  hookAccent: "crimson",
  funnelStripText: "Full story • on our channel!",
  cta: {
    durationFrames: 150,
    headline: "WATCH THE FULL STORY",
    subtitle: "FULL EPISODE BREAKDOWN ON OUR CHANNEL",
    accentColor: "#10B981",
  },
  shots: [
    {
      id: "short_shot_01_citadel",
      kind: "still",
      fallbackScene: "sunlit_citadel",
      end: 4.5,
      motion: "gentle_push",
      ambient: "glow_pulse",
      fadeInFrames: 0,
      callout: {
        label: "SOLAR CITADEL",
        sublabel: "HIGHLAND BASTION",
        x: 360,
        y: 235,
        anchorX: 1050,
        anchorY: 410,
        curveBend: -74,
        accentColor: "#F59E0B",
        startFrame: 6,
        durationFrames: 115,
      },
    },
    {
      id: "short_shot_02_foundry",
      kind: "still",
      fallbackScene: "emerald_foundry",
      end: 9,
      motion: "wide_pan",
      ambient: "fire_embers",
      fadeInFrames: 0,
      callout: {
        label: "THE ARTIFICER",
        sublabel: "CORE KEEPER",
        x: 360,
        y: 235,
        anchorX: 625,
        anchorY: 575,
        curveBend: -68,
        accentColor: "#10B981",
        startFrame: 6,
        durationFrames: 115,
      },
    },
    {
      id: "short_shot_03_observatory",
      kind: "still",
      fallbackScene: "cobalt_observatory",
      end: 13.5,
      motion: "locked",
      ambient: "snow",
      fadeInFrames: 0,
    },
    {
      id: "short_shot_04_arena",
      kind: "video",
      fallbackScene: "crimson_arena",
      end: 18,
      sourceStart: 0,
      sourceEnd: 4.5,
      ambient: "rain",
      fadeInFrames: 0,
    },
  ],
  captions: [
    {
      start: 0.25,
      end: 2.35,
      words: ["HIGH", "ABOVE", "THE", "VALLEY"],
      accentWordIndex: 0,
      accentColor: "gold",
    },
    {
      start: 2.45,
      end: 4.45,
      words: ["A", "FORTRESS", "DEFIED", "TIME"],
      accentWordIndex: 1,
      accentColor: "crimson",
    },
    {
      start: 4.6,
      end: 6.8,
      words: ["ONE", "ARTIFICER", "FORGED"],
      accentWordIndex: 1,
      accentColor: "emerald",
    },
    {
      start: 6.9,
      end: 8.95,
      words: ["THE", "EMERALD", "CORE"],
      accentWordIndex: 1,
      accentColor: "emerald",
    },
    {
      start: 9.1,
      end: 11.4,
      words: ["AND", "SHATTERED", "THE", "SKY"],
      accentWordIndex: 1,
      accentColor: "crimson",
    },
    {
      start: 11.5,
      end: 12.85,
      words: ["BEFORE", "DAWN", "BROKE"],
      accentWordIndex: 2,
      accentColor: "gold",
    },
  ],
};

const adaptShotForFullBleed = (
  shot: HybridShot,
  profile: "16:9" | "9:16"
): HybridShot => {
  if (!shot.callout || profile === "9:16") return shot;
  return {
    ...shot,
    callout: {
      ...shot.callout,
      x: Math.round((shot.callout.x / 1920) * 860 + 60),
      y: Math.round(380 + (shot.callout.y / 1080) * 760),
      anchorX: Math.round((shot.callout.anchorX / 1920) * 860 + 60),
      anchorY: Math.round(380 + (shot.callout.anchorY / 1080) * 760),
    },
  };
};

const InlineKineticCaptionBar: React.FC<{
  caption: HybridKineticCaption;
  frame: number;
  fps: number;
  topY: number;
}> = ({ caption, frame, fps, topY }) => {
  const startFrame = Math.round(caption.start * fps);
  const endFrame = Math.round(caption.end * fps);
  const localFrame = Math.max(0, frame - startFrame);
  const totalSpan = Math.max(1, endFrame - startFrame);

  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 240, mass: 0.55 },
  });
  const fadeOut = interpolate(frame, [endFrame - 4, endFrame], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const activeIdx = Math.min(
    caption.words.length - 1,
    Math.floor((localFrame / totalSpan) * caption.words.length)
  );
  const resolvedAccent = resolveAccentColor(caption.accentColor);

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        width: 780,
        top: topY,
        transform: `translate(-50%, -50%) scale(${(0.9 + 0.1 * pop).toFixed(4)})`,
        opacity: fadeOut,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        columnGap: 26,
        rowGap: 8,
        textAlign: "center",
        pointerEvents: "none",
        zIndex: 45,
      }}
    >
      {caption.words.map((word, idx) => {
        const isAccent = idx === caption.accentWordIndex;
        const isActive = idx === activeIdx;
        const color = isAccent ? resolvedAccent : "#FFFFFF";
        const scale = isAccent ? 1.05 : isActive ? 1.02 : 1.0;

        return (
          <span
            key={`${startFrame}-${idx}-${word}`}
            style={{
              display: "inline-block",
              fontFamily: "ArchivoBlack, Anton, Montserrat, sans-serif",
              fontSize: 64,
              fontWeight: 900,
              lineHeight: 1.06,
              letterSpacing: "0.025em",
              textTransform: "uppercase",
              color,
              WebkitTextStroke: "8px #07080D",
              paintOrder: "stroke fill",
              textShadow: isAccent
                ? `0 10px 26px rgba(0, 0, 0, 0.94), 0 0 28px ${resolvedAccent}88`
                : "0 10px 26px rgba(0, 0, 0, 0.94), 0 4px 0 #07080D",
              transform: `scale(${scale})`,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

/**
 * Track 7 Flat-Vector Illustrated Hybrid (Tier 2) 9:16 Short Composition.
 * Supports "blurred_backdrop" (centered 1080x608 16:9 stage + top hook + funnel strip)
 * and "full_bleed" (full-height 1080x1920 staging), inline 64px kinetic captions,
 * and shared 5-second (150-frame) LoreEndCardCTA.
 */
export const HybridLoreShort: React.FC<HybridLoreShortProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const [fontHandle] = useState(() => delayRender("Load HybridLoreShort studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const windows = computeHybridShotWindows(props.shots, fps, durationInFrames);
  const accentHex = HYBRID_SHORT_ACCENTS[props.hookAccent];

  const titlePop = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 185, mass: 0.7 },
  });
  const titleBreath = 1 + Math.sin(frame * 0.045) * 0.012;
  const funnelPulse = 0.78 + Math.sin(frame * 0.16) * 0.22;

  const ctaStart = Math.max(0, durationInFrames - props.cta.durationFrames);
  const isCtaActive = frame >= ctaStart;

  const currentSec = frame / Math.max(1, fps);
  const activeCaption = props.captions.find(
    (c) => currentSec >= c.start && currentSec <= c.end
  );

  const profile = props.profile ?? "16:9";

  return (
    <AbsoluteFill style={{ backgroundColor: "#07090E", overflow: "hidden" }}>
      {props.audioSrc && props.audioSrc.trim().length > 0 ? (
        <Audio src={resolveMediaSrc(props.audioSrc)} />
      ) : null}

      {props.bgmSrc && props.bgmSrc.trim().length > 0 ? (
        <Audio
          src={resolveMediaSrc(props.bgmSrc)}
          volume={(f) => {
            const fadeIn = interpolate(f, [0, 20], [0, props.bgmVolume], {
              extrapolateRight: "clamp",
            });
            const fadeOut = interpolate(
              f,
              [Math.max(0, durationInFrames - 30), durationInFrames],
              [1, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );
            return fadeIn * fadeOut;
          }}
        />
      ) : null}

      {props.framingMode === "blurred_backdrop" ? (
        <>
          {/* 1. FULL-BLEED BLURRED & DARKENED 16:9 MIRROR BACKDROP */}
          <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: 1920,
                height: 1080,
                transform: "translate(-50%, -50%) scale(1.88)",
                filter: "blur(28px) brightness(0.42)",
                WebkitFilter: "blur(28px) brightness(0.42)",
              }}
            >
              <Series>
                {windows.map((win) => (
                  <Series.Sequence
                    key={`mirror-${win.shot.id}`}
                    durationInFrames={win.durationInFrames}
                  >
                    <IllustratedBeatStage
                      shot={win.shot}
                      durationInFrames={win.durationInFrames}
                      stageWidth={1920}
                      stageHeight={1080}
                      hideOverlays={true}
                      muted={true}
                    />
                  </Series.Sequence>
                ))}
              </Series>
            </div>
            <AbsoluteFill
              style={{
                background:
                  "radial-gradient(ellipse 90% 70% at 50% 50%, transparent 38%, rgba(4, 6, 10, 0.68) 100%)",
              }}
            />
          </AbsoluteFill>

          {/* 2. TOP HEADER HOOK (y = 245..545, strictly clear of top 13% Shorts UI) */}
          <div
            style={{
              position: "absolute",
              left: 56,
              right: 56,
              top: 245,
              height: 300,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              pointerEvents: "none",
              transform: `scale(${((0.92 + 0.08 * titlePop) * titleBreath).toFixed(4)}) translateY(${((1 - titlePop) * 18).toFixed(1)}px)`,
              zIndex: 25,
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                padding: "7px 18px",
                borderRadius: 999,
                background: "rgba(9, 12, 18, 0.8)",
                border: `1.5px solid ${accentHex}88`,
                marginBottom: 16,
              }}
            >
              <span
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: 99,
                  background: accentHex,
                  boxShadow: `0 0 12px ${accentHex}`,
                }}
              />
              <span
                style={{
                  fontFamily: "JetBrainsMono, Consolas, monospace",
                  fontSize: 16,
                  fontWeight: 700,
                  letterSpacing: "0.18em",
                  color: "#E2E8F0",
                  textTransform: "uppercase",
                  whiteSpace: "nowrap",
                }}
              >
                {props.channelMark}
              </span>
            </div>

            <div
              style={{
                fontFamily: "Montserrat, Inter, sans-serif",
                fontSize: 25,
                fontWeight: 800,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                color: "#F8FAFC",
                WebkitTextStroke: "4px #07080D",
                paintOrder: "stroke fill",
                textShadow: "0 4px 14px rgba(0, 0, 0, 0.85)",
                marginBottom: 6,
              }}
            >
              {props.hookKicker}
            </div>

            <div
              style={{
                fontFamily: "ArchivoBlack, Anton, Montserrat, sans-serif",
                fontSize: 80,
                fontWeight: 900,
                lineHeight: 0.98,
                letterSpacing: "0.02em",
                textTransform: "uppercase",
                color: "#FFFFFF",
                WebkitTextStroke: "11px #07080D",
                paintOrder: "stroke fill",
                textShadow: `0 10px 28px rgba(0,0,0,0.92), 0 0 28px ${accentHex}AA`,
              }}
            >
              {props.hookTitleLine1}
            </div>
            <div
              style={{
                fontFamily: "ArchivoBlack, Anton, Montserrat, sans-serif",
                fontSize: 84,
                fontWeight: 900,
                lineHeight: 0.98,
                letterSpacing: "0.02em",
                textTransform: "uppercase",
                color: accentHex,
                WebkitTextStroke: "11px #07080D",
                paintOrder: "stroke fill",
                textShadow: `0 12px 30px rgba(0,0,0,0.94), 0 0 36px ${accentHex}AA`,
              }}
            >
              {props.hookTitleLine2}
            </div>
          </div>

          {/* 3. CENTERED CRISP 1080x608 (16:9) STAGE AT y = 595 */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 595,
              width: 1080,
              height: 608,
              overflow: "hidden",
              backgroundColor: "#0F172A",
              boxShadow: `0 24px 70px rgba(0, 0, 0, 0.82), 0 0 32px ${accentHex}33`,
              borderTop: "2px solid rgba(255, 255, 255, 0.24)",
              borderBottom: `2px solid ${accentHex}99`,
              zIndex: 20,
            }}
          >
            <div
              style={{
                width: 1920,
                height: 1080,
                transform: "scale(0.5625, 0.563)",
                transformOrigin: "top left",
              }}
            >
              <Series>
                {windows.map((win) => (
                  <Series.Sequence key={win.shot.id} durationInFrames={win.durationInFrames}>
                    <IllustratedBeatStage
                      shot={win.shot}
                      durationInFrames={win.durationInFrames}
                      stageWidth={1920}
                      stageHeight={1080}
                      muted={true}
                    />
                  </Series.Sequence>
                ))}
              </Series>
            </div>
          </div>

          {/* 4. FUNNEL STRIP ABOVE BOTTOM 20% SAFE LINE (y = 1425, clear of right 140px rail) */}
          {!isCtaActive ? (
            <div
              style={{
                position: "absolute",
                left: "50%",
                width: 780,
                transform: "translateX(-50%)",
                top: 1425,
                display: "flex",
                justifyContent: "center",
                pointerEvents: "none",
                zIndex: 25,
              }}
            >
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "10px 24px",
                  borderRadius: 999,
                  background: "rgba(9, 12, 18, 0.84)",
                  border: `1.5px solid ${accentHex}99`,
                  boxShadow: `0 10px 28px rgba(0,0,0,0.65), 0 0 20px ${accentHex}28`,
                }}
              >
                <span
                  style={{
                    width: 0,
                    height: 0,
                    borderTop: "7px solid transparent",
                    borderBottom: "7px solid transparent",
                    borderLeft: `12px solid ${accentHex}`,
                    opacity: funnelPulse,
                  }}
                />
                <span
                  style={{
                    fontFamily: "Montserrat, Inter, sans-serif",
                    fontSize: 22,
                    fontWeight: 800,
                    letterSpacing: "0.05em",
                    color: "#F8FAFC",
                    whiteSpace: "nowrap",
                  }}
                >
                  {props.funnelStripText}
                </span>
              </div>
            </div>
          ) : null}
        </>
      ) : (
        <>
          {/* FULL-BLEED 1080x1920 STAGING */}
          <AbsoluteFill>
            <Series>
              {windows.map((win) => (
                <Series.Sequence key={win.shot.id} durationInFrames={win.durationInFrames}>
                  <IllustratedBeatStage
                    shot={adaptShotForFullBleed(win.shot, profile)}
                    durationInFrames={win.durationInFrames}
                    stageWidth={1080}
                    stageHeight={1920}
                    muted={true}
                  />
                </Series.Sequence>
              ))}
            </Series>
          </AbsoluteFill>

          {/* Top safe-zone chapter badge (y = 258, clear of top 13% Shorts UI) */}
          <div
            style={{
              position: "absolute",
              left: 56,
              top: 258,
              width: "fit-content",
              padding: "8px 18px",
              borderRadius: 999,
              background: "rgba(9, 12, 18, 0.82)",
              border: `1.5px solid ${accentHex}99`,
              pointerEvents: "none",
              zIndex: 30,
            }}
          >
            <span
              style={{
                fontFamily: "JetBrainsMono, Consolas, monospace",
                fontSize: 16,
                fontWeight: 700,
                letterSpacing: "0.18em",
                color: "#F8FAFC",
                textTransform: "uppercase",
                whiteSpace: "nowrap",
              }}
            >
              {props.hookKicker}
            </span>
          </div>
        </>
      )}

      {/* 5. INLINE KINETIC CAPTIONS (64px heavy uppercase white sans + accent word, zero black box) */}
      {!isCtaActive && activeCaption ? (
        <InlineKineticCaptionBar
          caption={activeCaption}
          frame={frame}
          fps={fps}
          topY={props.framingMode === "blurred_backdrop" ? 1310 : 1340}
        />
      ) : null}

      {/* 6. SHARED 5-SECOND (150-FRAME) BLURRED END-CARD CTA */}
      <Sequence from={ctaStart} durationInFrames={props.cta.durationFrames}>
        <LoreEndCardCTA {...props.cta} channelLabel={props.channelMark} />
      </Sequence>
    </AbsoluteFill>
  );
};
