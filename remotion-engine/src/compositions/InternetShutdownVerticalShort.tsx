import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  type CalculateMetadataFunction,
} from "remotion";
import { z } from "zod";
import { resolveMediaSrc } from "../explainer25d/IllustratedBeatStage";
import {
  INTERNET_SHUTDOWN_DEFAULT_BEAT_FRAMES,
  INTERNET_SHUTDOWN_SCENE_IDS,
  InternetShutdownSceneRenderer,
  type InternetShutdownSceneId,
} from "../explainer25d/puppets/InternetShutdownScenes";
import { BlackoutTimerHUD } from "../explainer25d/puppets/CinemaFXLayer";
import { loadStudioFonts } from "../theme/palettes";
import { LoreEndCardCTA } from "./LoreEndCardCTA";

export const internetShutdownBeatFramesSchema = z.object({
  hook_blackout: z.number().int().positive(),
  minute_one_freeze: z.number().int().positive(),
  hour_two_gridlock: z.number().int().positive(),
  hour_eight_hospitals: z.number().int().positive(),
  hour_eighteen_grid: z.number().int().positive(),
  hour_thirty_analog: z.number().int().positive(),
  hour_fortytwo_reboot: z.number().int().positive(),
  closing_punch: z.number().int().positive(),
  cta: z.number().int().min(0).max(300).default(0),
});

export type InternetShutdownBeatFrames = z.infer<typeof internetShutdownBeatFramesSchema>;

export const internetShutdownSfxCueSchema = z.object({
  src: z.string().min(1),
  startFrame: z.number().int().nonnegative(),
  volume: z.number().min(0).max(1).default(0.75).optional(),
});

export type InternetShutdownSfxCue = z.infer<typeof internetShutdownSfxCueSchema>;

export const internetShutdownCaptionChunkSchema = z
  .object({
    startFrame: z.number().int().nonnegative(),
    endFrame: z.number().int().positive(),
    words: z.array(z.string().min(1)).min(1).max(4),
    accentWordIndex: z.number().int().nonnegative(),
    accentColor: z.string().min(1).default("#FFD166"),
    y: z.number().min(1200).max(1440).default(1324).optional(),
  })
  .superRefine((c, ctx) => {
    if (c.startFrame >= c.endFrame) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endFrame"],
        message: `caption.endFrame (${c.endFrame}) must be > startFrame (${c.startFrame})`,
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

export type InternetShutdownCaptionChunk = z.infer<typeof internetShutdownCaptionChunkSchema>;

export interface InternetShutdownSceneWindow {
  sceneId: InternetShutdownSceneId;
  startFrame: number;
  durationFrames: number;
  endFrame: number;
}

export interface InternetShutdownTimelineLayout {
  scenes: InternetShutdownSceneWindow[];
  scenesEndFrame: number;
  cta: {
    startFrame: number;
    durationFrames: number;
    endFrame: number;
  };
  totalFrames: number;
}

export const computeInternetShutdownTimeline = (
  beatFrames: InternetShutdownBeatFrames,
  includeEndCard = false
): InternetShutdownTimelineLayout => {
  const scenes: InternetShutdownSceneWindow[] = [];
  let cursor = 0;

  for (const sceneId of INTERNET_SHUTDOWN_SCENE_IDS) {
    const dur = beatFrames[sceneId];
    scenes.push({
      sceneId,
      startFrame: cursor,
      durationFrames: dur,
      endFrame: cursor + dur,
    });
    cursor += dur;
  }

  const ctaDur = includeEndCard ? beatFrames.cta : 0;

  return {
    scenes,
    scenesEndFrame: cursor,
    cta: {
      startFrame: cursor,
      durationFrames: ctaDur,
      endFrame: cursor + ctaDur,
    },
    totalFrames: cursor + ctaDur,
  };
};

export const internetShutdownWatermarkSchema = z.object({
  text: z.string().min(1),
  opacity: z.number().min(0.1).max(0.8).default(0.36),
  y: z.number().min(96).max(220).default(148),
});

export type InternetShutdownWatermark = z.infer<typeof internetShutdownWatermarkSchema>;

export const internetShutdownVerticalShortSchema = z
  .object({
    fps: z.number().int().positive().max(120).default(30),
    includeEndCard: z.boolean().default(false),
    chapterBadge: z.string().min(1).default("42-HOUR INTERNET BLACKOUT"),
    watermark: internetShutdownWatermarkSchema.optional(),
    audioSrc: z.string().optional(),
    bgmSrc: z.string().optional(),
    bgmVolume: z.number().min(0).max(1).default(0.15),
    likePopFrame: z.number().int().nonnegative().default(1470),
    sfxCues: z.array(internetShutdownSfxCueSchema).default([]),
    beatFrames: internetShutdownBeatFramesSchema.default({ ...INTERNET_SHUTDOWN_DEFAULT_BEAT_FRAMES }),
    captions: z.array(internetShutdownCaptionChunkSchema).min(1),
    ctaHeadline: z.string().min(1).default("42 HOURS OFFLINE"),
    ctaSubtitle: z.string().min(1).default("WHAT BREAKS FIRST FOR YOU"),
    ctaAccentColor: z.string().min(1).default("#FF6B6B"),
  })
  .superRefine((val, ctx) => {
    if (val.includeEndCard && val.beatFrames.cta < 30) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["beatFrames", "cta"],
        message: `beatFrames.cta (${val.beatFrames.cta}) must be >= 30 when includeEndCard is true`,
      });
    }

    const timeline = computeInternetShutdownTimeline(val.beatFrames, val.includeEndCard);

    let expectedStart = 0;
    for (let i = 0; i < timeline.scenes.length; i++) {
      const win = timeline.scenes[i];
      if (win.startFrame !== expectedStart || win.durationFrames <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["beatFrames", win.sceneId],
          message: `Scene ${win.sceneId} has invalid contiguous window [${win.startFrame}, ${win.endFrame})`,
        });
      }
      expectedStart = win.endFrame;
    }

    for (let i = 0; i < val.captions.length; i++) {
      const cap = val.captions[i];
      if (cap.endFrame > timeline.scenesEndFrame) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["captions", i, "endFrame"],
          message: `caption.endFrame (${cap.endFrame}) exceeds scenesEndFrame (${timeline.scenesEndFrame})`,
        });
      }
      if (i > 0 && cap.startFrame < val.captions[i - 1].endFrame) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["captions", i, "startFrame"],
          message: `caption[${i}].startFrame (${cap.startFrame}) overlaps previous caption.endFrame (${val.captions[i - 1].endFrame})`,
        });
      }
    }

    for (let i = 0; i < val.sfxCues.length; i++) {
      if (val.sfxCues[i].startFrame >= timeline.totalFrames) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["sfxCues", i, "startFrame"],
          message: `sfxCues[${i}].startFrame (${val.sfxCues[i].startFrame}) must be < totalFrames (${timeline.totalFrames})`,
        });
      }
    }
  });

export type InternetShutdownVerticalShortProps = z.infer<typeof internetShutdownVerticalShortSchema>;

export const calculateInternetShutdownVerticalShortMetadata: CalculateMetadataFunction<
  InternetShutdownVerticalShortProps
> = ({ props }) => {
  const fps = props.fps || 30;
  const timeline = computeInternetShutdownTimeline(props.beatFrames, props.includeEndCard);
  return {
    fps,
    durationInFrames: timeline.totalFrames,
    width: 1080,
    height: 1920,
    props,
  };
};

export const INTERNET_SHUTDOWN_VERTICAL_DEFAULT_PROPS: InternetShutdownVerticalShortProps = {
  fps: 30,
  includeEndCard: false,
  chapterBadge: "42-HOUR INTERNET BLACKOUT",
  watermark: { text: "Sable Explains", opacity: 0.36, y: 148 },
  audioSrc: "audio/internet_shutdown/internet_shutdown_vo_master.wav",
  bgmSrc: "audio/internet_shutdown/internet_shutdown_bgm.wav",
  bgmVolume: 0.15,
  likePopFrame: 1470,
  sfxCues: [],
  beatFrames: { ...INTERNET_SHUTDOWN_DEFAULT_BEAT_FRAMES },
  ctaHeadline: "42 HOURS OFFLINE",
  ctaSubtitle: "WHAT BREAKS FIRST FOR YOU",
  ctaAccentColor: "#FF6B6B",
  captions: [
    { startFrame: 4, endFrame: 34, words: ["IF", "THE", "ENTIRE", "INTERNET"], accentWordIndex: 3, accentColor: "#FF6B6B", y: 1324 },
    { startFrame: 34, endFrame: 83, words: ["DIED", "FOR", "42", "HOURS"], accentWordIndex: 2, accentColor: "#FFD166", y: 1324 },
    { startFrame: 83, endFrame: 111, words: ["RIGHT", "NOW"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1324 },
    { startFrame: 111, endFrame: 137, words: ["CHAOS", "HITS", "FASTER"], accentWordIndex: 0, accentColor: "#FFD166", y: 1324 },
    { startFrame: 137, endFrame: 160, words: ["THAN", "YOU", "THINK"], accentWordIndex: 2, accentColor: "#52E5A8", y: 1324 },
    { startFrame: 164, endFrame: 196, words: ["IN", "60", "SECONDS"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1324 },
    { startFrame: 196, endFrame: 234, words: ["EVERY", "FEED", "FREEZES"], accentWordIndex: 2, accentColor: "#38BDF8", y: 1324 },
    { startFrame: 234, endFrame: 256, words: ["CARD", "READERS", "DECLINE"], accentWordIndex: 2, accentColor: "#FF6B6B", y: 1324 },
    { startFrame: 256, endFrame: 305, words: ["AT", "GROCERY", "REGISTERS"], accentWordIndex: 1, accentColor: "#FFD166", y: 1324 },
    { startFrame: 305, endFrame: 329, words: ["AND", "GPS", "NAVIGATION"], accentWordIndex: 1, accentColor: "#52E5A8", y: 1324 },
    { startFrame: 329, endFrame: 379, words: ["TURNS", "COMPLETELY", "BLIND"], accentWordIndex: 2, accentColor: "#FF6B6B", y: 1324 },
    { startFrame: 383, endFrame: 406, words: ["BY", "HOUR", "TWO"], accentWordIndex: 2, accentColor: "#FFD166", y: 1324 },
    { startFrame: 406, endFrame: 433, words: ["ATMS", "RUN", "DRY"], accentWordIndex: 0, accentColor: "#FF6B6B", y: 1324 },
    { startFrame: 433, endFrame: 479, words: ["FROM", "PANIC", "CASH", "WITHDRAWALS"], accentWordIndex: 2, accentColor: "#FFD166", y: 1324 },
    { startFrame: 479, endFrame: 512, words: ["RIDESHARE", "APPS", "VANISH"], accentWordIndex: 2, accentColor: "#FF6B6B", y: 1324 },
    { startFrame: 512, endFrame: 536, words: ["AND", "AIRLINES", "GROUND"], accentWordIndex: 1, accentColor: "#38BDF8", y: 1324 },
    { startFrame: 536, endFrame: 566, words: ["THOUSANDS", "OF", "FLIGHTS"], accentWordIndex: 2, accentColor: "#FFD166", y: 1324 },
    { startFrame: 566, endFrame: 599, words: ["WITHOUT", "CLOUD", "DISPATCH"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1324 },
    { startFrame: 605, endFrame: 621, words: ["AND", "IT", "GETS", "WORSE"], accentWordIndex: 3, accentColor: "#FF6B6B", y: 1324 },
    { startFrame: 621, endFrame: 658, words: ["BY", "HOUR", "EIGHT"], accentWordIndex: 2, accentColor: "#FFD166", y: 1324 },
    { startFrame: 658, endFrame: 676, words: ["HOSPITALS", "SWITCH", "TO"], accentWordIndex: 0, accentColor: "#38BDF8", y: 1324 },
    { startFrame: 676, endFrame: 718, words: ["EMERGENCY", "PAPER", "CHARTS"], accentWordIndex: 1, accentColor: "#52E5A8", y: 1324 },
    { startFrame: 718, endFrame: 761, words: ["PHARMACY", "SCANNERS", "LOCK", "UP"], accentWordIndex: 2, accentColor: "#FF6B6B", y: 1324 },
    { startFrame: 761, endFrame: 784, words: ["AND", "CARGO", "CRANES"], accentWordIndex: 2, accentColor: "#FFD166", y: 1324 },
    { startFrame: 784, endFrame: 812, words: ["FREEZE", "OVER", "DARK"], accentWordIndex: 0, accentColor: "#38BDF8", y: 1324 },
    { startFrame: 812, endFrame: 830, words: ["SHIPPING", "PORTS"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1324 },
    { startFrame: 830, endFrame: 865, words: ["AT", "HOUR", "18"], accentWordIndex: 2, accentColor: "#FFD166", y: 1324 },
    { startFrame: 865, endFrame: 890, words: ["UTILITY", "CREWS", "SCRAMBLE"], accentWordIndex: 2, accentColor: "#52E5A8", y: 1324 },
    { startFrame: 890, endFrame: 936, words: ["ONTO", "BACKUP", "RADIOS"], accentWordIndex: 2, accentColor: "#FFD166", y: 1324 },
    { startFrame: 936, endFrame: 965, words: ["BECAUSE", "SMART", "POWER", "GRIDS"], accentWordIndex: 2, accentColor: "#FF6B6B", y: 1324 },
    { startFrame: 965, endFrame: 988, words: ["AND", "WATER", "VALVES"], accentWordIndex: 1, accentColor: "#38BDF8", y: 1324 },
    { startFrame: 988, endFrame: 1030, words: ["LOSE", "REMOTE", "FIBER", "SYNC"], accentWordIndex: 2, accentColor: "#FF6B6B", y: 1324 },
    { startFrame: 1033, endFrame: 1054, words: ["BY", "HOUR", "30"], accentWordIndex: 2, accentColor: "#38BDF8", y: 1324 },
    { startFrame: 1054, endFrame: 1099, words: ["SMART", "DOORS", "BEEP", "DEAD"], accentWordIndex: 3, accentColor: "#FF6B6B", y: 1324 },
    { startFrame: 1099, endFrame: 1133, words: ["CITIES", "GO", "EERILY", "QUIET"], accentWordIndex: 3, accentColor: "#38BDF8", y: 1324 },
    { startFrame: 1133, endFrame: 1156, words: ["AND", "NEIGHBORS", "ACTUALLY"], accentWordIndex: 1, accentColor: "#52E5A8", y: 1324 },
    { startFrame: 1156, endFrame: 1185, words: ["STEP", "ONTO", "SIDEWALKS"], accentWordIndex: 2, accentColor: "#FFD166", y: 1324 },
    { startFrame: 1185, endFrame: 1224, words: ["TRADING", "RUMORS", "ON"], accentWordIndex: 1, accentColor: "#FFD166", y: 1324 },
    { startFrame: 1224, endFrame: 1248, words: ["PAPER", "FLYERS"], accentWordIndex: 1, accentColor: "#52E5A8", y: 1324 },
    { startFrame: 1256, endFrame: 1290, words: ["THEN", "AT", "HOUR", "42"], accentWordIndex: 3, accentColor: "#FFD166", y: 1324 },
    { startFrame: 1290, endFrame: 1319, words: ["ENGINEERS", "REBOOT", "THE"], accentWordIndex: 1, accentColor: "#52E5A8", y: 1324 },
    { startFrame: 1319, endFrame: 1351, words: ["UNDERWATER", "BACKBONE"], accentWordIndex: 1, accentColor: "#38BDF8", y: 1324 },
    { startFrame: 1351, endFrame: 1378, words: ["SPARKING", "A", "MASSIVE"], accentWordIndex: 2, accentColor: "#FF6B6B", y: 1324 },
    { startFrame: 1378, endFrame: 1407, words: ["GLOBAL", "TRAFFIC", "SURGE"], accentWordIndex: 2, accentColor: "#FF6B6B", y: 1324 },
    { startFrame: 1407, endFrame: 1433, words: ["THAT", "CRASHES", "HALF"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1324 },
    { startFrame: 1433, endFrame: 1462, words: ["THE", "WEB", "TWICE"], accentWordIndex: 2, accentColor: "#FFD166", y: 1324 },
    { startFrame: 1468, endFrame: 1481, words: ["HIT", "LIKE", "IF"], accentWordIndex: 1, accentColor: "#52E5A8", y: 1324 },
    { startFrame: 1481, endFrame: 1494, words: ["YOU", "COULD", "SURVIVE"], accentWordIndex: 2, accentColor: "#FFD166", y: 1324 },
    { startFrame: 1494, endFrame: 1523, words: ["TWO", "OFFLINE", "DAYS"], accentWordIndex: 1, accentColor: "#38BDF8", y: 1324 },
    { startFrame: 1523, endFrame: 1543, words: ["AND", "COMMENT", "WHAT"], accentWordIndex: 1, accentColor: "#52E5A8", y: 1324 },
    { startFrame: 1543, endFrame: 1588, words: ["BREAKS", "FIRST", "AROUND", "YOU"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1324 },
  ],
};

const InternetShutdownKineticCaptionBar: React.FC<{
  phrase: InternetShutdownCaptionChunk;
  hasImmediateFollower: boolean;
  frame: number;
  fps: number;
}> = ({ phrase, hasImmediateFollower, frame, fps }) => {
  const localF = Math.max(0, frame - phrase.startFrame);
  const totalSpan = Math.max(1, phrase.endFrame - phrase.startFrame);
  const pop = spring({
    frame: localF,
    fps,
    config: { damping: 18, stiffness: 260, mass: 0.72 },
    durationInFrames: 7,
  });
  const fadeOut = hasImmediateFollower
    ? 1
    : interpolate(localF, [Math.max(0, totalSpan - 4), totalSpan], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
  const activeIdx = Math.min(phrase.words.length - 1, Math.floor((localF / totalSpan) * phrase.words.length));
  const yPos = phrase.y ?? 1324;

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        width: 820,
        top: yPos,
        transform: `translate(-50%, -50%) scale(${(0.9 + 0.1 * pop).toFixed(4)})`,
        opacity: fadeOut,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        columnGap: 22,
        rowGap: 6,
        textAlign: "center",
        pointerEvents: "none",
        zIndex: 55,
      }}
    >
      {phrase.words.map((word, idx) => {
        const isAccent = idx === phrase.accentWordIndex;
        const isActive = idx === activeIdx;
        const color = isAccent ? phrase.accentColor : "#FFFFFF";
        const scale = isAccent ? 1.05 : isActive ? 1.02 : 1.0;

        return (
          <span
            key={`${phrase.startFrame}-${idx}-${word}`}
            style={{
              display: "inline-block",
              fontFamily: "ArchivoBlack, Anton, Montserrat, sans-serif",
              fontSize: 56,
              fontWeight: 900,
              lineHeight: 1.06,
              letterSpacing: "0.025em",
              textTransform: "uppercase",
              color,
              WebkitTextStroke: "8px #1A1420",
              paintOrder: "stroke fill",
              textShadow: isAccent
                ? `0 10px 26px rgba(26, 20, 32, 0.92), 0 0 28px ${phrase.accentColor}88`
                : "0 10px 26px rgba(26, 20, 32, 0.92), 0 4px 0 #1A1420",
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
 * 100% Faceless Full-Screen 9:16 (1080x1920, 30fps) Pure-Code Flat-Vector Animated Short:
 * "If the Internet Actually Shut Down for 42 Hours"
 * Uses 8 beats divided into 16 snappy Rover-paced visual cuts, animated Hit Like badge,
 * hard cuts, selective CurvedCalloutLabel, and 60px kinetic captions.
 */
export const InternetShutdownVerticalShort: React.FC<InternetShutdownVerticalShortProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const [fontHandle] = useState(() => delayRender("Load InternetShutdownVerticalShort studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const timeline = computeInternetShutdownTimeline(props.beatFrames, props.includeEndCard);
  const isCtaActive = props.includeEndCard && frame >= timeline.cta.startFrame;
  const activeScene =
    timeline.scenes.find((w) => frame >= w.startFrame && frame < w.endFrame) ??
    timeline.scenes[timeline.scenes.length - 1];

  const activeCaptionIndex = props.captions.findIndex((c) => frame >= c.startFrame && frame < c.endFrame);
  const activeCaption = activeCaptionIndex >= 0 ? props.captions[activeCaptionIndex] : undefined;
  const nextCaption =
    activeCaptionIndex >= 0 && activeCaptionIndex + 1 < props.captions.length
      ? props.captions[activeCaptionIndex + 1]
      : undefined;
  const hasImmediateFollower = Boolean(activeCaption && nextCaption && nextCaption.startFrame - activeCaption.endFrame <= 6);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A", overflow: "hidden" }}>
      {props.audioSrc && props.audioSrc.trim().length > 0 ? <Audio src={resolveMediaSrc(props.audioSrc)} /> : null}

      {props.bgmSrc && props.bgmSrc.trim().length > 0 ? (
        <Audio
          src={resolveMediaSrc(props.bgmSrc)}
          volume={(f) => {
            const fadeIn = interpolate(f, [0, 18], [0, props.bgmVolume], { extrapolateRight: "clamp" });
            const fadeOut = interpolate(
              f,
              [Math.max(0, timeline.totalFrames - 18), timeline.totalFrames],
              [1, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );
            return fadeIn * fadeOut;
          }}
        />
      ) : null}

      {props.sfxCues.map((cue, idx) =>
        cue.src && cue.src.trim().length > 0 ? (
          <Sequence key={`sfx-${idx}-${cue.startFrame}`} from={cue.startFrame} layout="none">
            <Audio src={resolveMediaSrc(cue.src)} volume={cue.volume ?? 0.75} />
          </Sequence>
        ) : null
      )}

      {timeline.scenes.map((win, idx) => {
        const isLastScene = idx === timeline.scenes.length - 1;
        const seqDuration = isLastScene ? win.durationFrames + timeline.cta.durationFrames : win.durationFrames;
        const likePopLocalFrame = Math.max(0, (props.likePopFrame ?? 1470) - win.startFrame);
        return (
          <Sequence key={win.sceneId} from={win.startFrame} durationInFrames={seqDuration}>
            <InternetShutdownSceneRenderer
              sceneId={win.sceneId}
              durationFrames={win.durationFrames}
              likePopLocalFrame={likePopLocalFrame}
              sceneStartFrame={win.startFrame}
              captions={props.captions}
            />
          </Sequence>
        );
      })}

      {!isCtaActive && props.watermark ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: props.watermark.y,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
            zIndex: 45,
          }}
        >
          <span
            style={{
              fontFamily: "InstrumentSans, Inter, Montserrat, sans-serif",
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: "3.5px",
              textTransform: "uppercase",
              color: "#FFFFFF",
              opacity: props.watermark.opacity,
              textShadow: "0 2px 6px rgba(10, 8, 16, 0.55)",
              whiteSpace: "nowrap",
            }}
          >
            {props.watermark.text}
          </span>
        </div>
      ) : null}

      {!isCtaActive ? (
        <BlackoutTimerHUD
          sceneId={activeScene?.sceneId ?? "hook_blackout"}
          localFrame={activeScene ? Math.max(0, frame - activeScene.startFrame) : 0}
        />
      ) : null}

      {!isCtaActive && activeCaption ? (
        <InternetShutdownKineticCaptionBar
          phrase={activeCaption}
          hasImmediateFollower={hasImmediateFollower}
          frame={frame}
          fps={fps}
        />
      ) : null}

      {props.includeEndCard && timeline.cta.durationFrames > 0 ? (
        <Sequence from={timeline.cta.startFrame} durationInFrames={timeline.cta.durationFrames}>
          <LoreEndCardCTA
            durationFrames={timeline.cta.durationFrames}
            headline={props.ctaHeadline}
            subtitle={props.ctaSubtitle}
            accentColor={props.ctaAccentColor}
            channelLabel={props.chapterBadge}
          />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};
