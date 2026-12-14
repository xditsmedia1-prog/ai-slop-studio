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
  BLACK_HOLE_DEFAULT_BEAT_FRAMES,
  BLACK_HOLE_SCENE_IDS,
  BlackHoleSceneRenderer,
  type BlackHoleSceneId,
} from "../explainer25d/puppets/BlackHoleScenes";
import { loadStudioFonts } from "../theme/palettes";
import { LoreEndCardCTA } from "./LoreEndCardCTA";

export const blackHoleBeatFramesSchema = z.object({
  horizon_hook: z.number().int().positive(),
  accretion_ring: z.number().int().positive(),
  event_horizon: z.number().int().positive(),
  space_betrayal: z.number().int().positive(),
  spaghetti_stretch: z.number().int().positive(),
  outside_watchers: z.number().int().positive(),
  red_ghost: z.number().int().positive(),
  universe_end: z.number().int().positive(),
  cta: z.number().int().min(0).max(300).default(0),
});

export type BlackHoleBeatFrames = z.infer<typeof blackHoleBeatFramesSchema>;

export const blackHoleSfxCueSchema = z.object({
  src: z.string().min(1),
  startFrame: z.number().int().nonnegative(),
  volume: z.number().min(0).max(1).default(0.75).optional(),
});

export type BlackHoleSfxCue = z.infer<typeof blackHoleSfxCueSchema>;

export const blackHoleCaptionChunkSchema = z
  .object({
    startFrame: z.number().int().nonnegative(),
    endFrame: z.number().int().positive(),
    words: z.array(z.string().min(1)).min(2).max(4),
    accentWordIndex: z.number().int().nonnegative(),
    accentColor: z.string().min(1).default("#FFD166"),
    y: z.number().min(1200).max(1440).default(1396).optional(),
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

export type BlackHoleCaptionChunk = z.infer<typeof blackHoleCaptionChunkSchema>;

export interface BlackHoleSceneWindow {
  sceneId: BlackHoleSceneId;
  startFrame: number;
  durationFrames: number;
  endFrame: number;
}

export interface BlackHoleTimelineLayout {
  scenes: BlackHoleSceneWindow[];
  scenesEndFrame: number;
  cta: {
    startFrame: number;
    durationFrames: number;
    endFrame: number;
  };
  totalFrames: number;
}

export const computeBlackHoleTimeline = (
  beatFrames: BlackHoleBeatFrames,
  includeEndCard = false
): BlackHoleTimelineLayout => {
  const scenes: BlackHoleSceneWindow[] = [];
  let cursor = 0;

  for (const sceneId of BLACK_HOLE_SCENE_IDS) {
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

export const blackHoleWatermarkSchema = z.object({
  text: z.string().min(1),
  opacity: z.number().min(0.1).max(0.8).default(0.36),
  y: z.number().min(96).max(220).default(148),
});

export type BlackHoleWatermark = z.infer<typeof blackHoleWatermarkSchema>;

export const blackHoleVerticalShortSchema = z
  .object({
    fps: z.number().int().positive().max(120).default(30),
    includeEndCard: z.boolean().default(false),
    chapterBadge: z.string().min(1).default("COSMIC PHYSICS • BLACK HOLE"),
    watermark: blackHoleWatermarkSchema.optional(),
    audioSrc: z.string().optional(),
    bgmSrc: z.string().optional(),
    bgmVolume: z.number().min(0).max(1).default(0.15),
    sfxCues: z.array(blackHoleSfxCueSchema).default([]),
    beatFrames: blackHoleBeatFramesSchema.default({ ...BLACK_HOLE_DEFAULT_BEAT_FRAMES }),
    captions: z.array(blackHoleCaptionChunkSchema).min(1),
    ctaHeadline: z.string().min(1).default("WATCH THE FULL STORY"),
    ctaSubtitle: z.string().min(1).default("MORE COSMIC HORROR SOON"),
    ctaAccentColor: z.string().min(1).default("#FFD166"),
  })
  .superRefine((val, ctx) => {
    if (val.includeEndCard && val.beatFrames.cta < 30) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["beatFrames", "cta"],
        message: `beatFrames.cta (${val.beatFrames.cta}) must be >= 30 when includeEndCard is true`,
      });
    }

    const timeline = computeBlackHoleTimeline(val.beatFrames, val.includeEndCard);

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

export type BlackHoleVerticalShortProps = z.infer<typeof blackHoleVerticalShortSchema>;

export const calculateBlackHoleVerticalShortMetadata: CalculateMetadataFunction<
  BlackHoleVerticalShortProps
> = ({ props }) => {
  const fps = props.fps || 30;
  const timeline = computeBlackHoleTimeline(props.beatFrames, props.includeEndCard);
  return {
    fps,
    durationInFrames: timeline.totalFrames,
    width: 1080,
    height: 1920,
    props,
  };
};

export const BLACK_HOLE_VERTICAL_DEFAULT_PROPS: BlackHoleVerticalShortProps = {
  fps: 30,
  includeEndCard: false,
  chapterBadge: "COSMIC PHYSICS • BLACK HOLE",
  watermark: { text: "Sable Explains", opacity: 0.36, y: 148 },
  audioSrc: "audio/black_hole/black_hole_vo_master.wav",
  bgmSrc: "audio/black_hole/black_hole_bgm.wav",
  bgmVolume: 0.15,
  sfxCues: [],
  beatFrames: { ...BLACK_HOLE_DEFAULT_BEAT_FRAMES },
  ctaHeadline: "WATCH THE FULL STORY",
  ctaSubtitle: "MORE COSMIC HORROR SOON",
  ctaAccentColor: "#FFD166",
  captions: [
    // Beat 1: horizon_hook (0..154f)
    { startFrame: 4, endFrame: 18, words: ["IF", "YOU", "FELL"], accentWordIndex: 0, accentColor: "#FFD166", y: 1396 },
    { startFrame: 18, endFrame: 65, words: ["INTO", "A", "BLACK", "HOLE"], accentWordIndex: 2, accentColor: "#FFD166", y: 1396 },
    { startFrame: 65, endFrame: 98, words: ["IT", "WOULDN'T", "SUCK", "YOU"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 98, endFrame: 115, words: ["IN", "LIKE", "A"], accentWordIndex: 0, accentColor: "#FFD166", y: 1396 },
    { startFrame: 115, endFrame: 154, words: ["COSMIC", "VACUUM"], accentWordIndex: 1, accentColor: "#52E5A8", y: 1396 },

    // Beat 2: accretion_ring (154..396f)
    { startFrame: 166, endFrame: 229, words: ["WORSE", "FIRST"], accentWordIndex: 0, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 229, endFrame: 260, words: ["YOU", "SLAM", "THROUGH"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 260, endFrame: 287, words: ["A", "BLINDING", "RING"], accentWordIndex: 1, accentColor: "#FFD166", y: 1396 },
    { startFrame: 287, endFrame: 338, words: ["OF", "SUPERHEATED", "PLASMA"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 338, endFrame: 365, words: ["WHIPPING", "AROUND", "AT"], accentWordIndex: 0, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 365, endFrame: 396, words: ["NEAR", "LIGHT", "SPEED"], accentWordIndex: 2, accentColor: "#FFD166", y: 1396 },

    // Beat 3: event_horizon (396..629f)
    { startFrame: 407, endFrame: 457, words: ["SURVIVE", "THAT", "HEAT", "AND"], accentWordIndex: 2, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 457, endFrame: 482, words: ["YOU", "SLIP", "PAST"], accentWordIndex: 1, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 482, endFrame: 527, words: ["THE", "EVENT", "HORIZON"], accentWordIndex: 2, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 527, endFrame: 559, words: ["WHERE", "SPACE", "ITSELF"], accentWordIndex: 1, accentColor: "#FFD166", y: 1396 },
    { startFrame: 559, endFrame: 599, words: ["POURS", "INWARD", "FASTER"], accentWordIndex: 2, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 599, endFrame: 629, words: ["THAN", "LIGHT"], accentWordIndex: 1, accentColor: "#FFD166", y: 1396 },

    // Beat 4: space_betrayal (629..848f)
    { startFrame: 643, endFrame: 663, words: ["AND", "THAT'S", "WHEN"], accentWordIndex: 1, accentColor: "#FFD166", y: 1396 },
    { startFrame: 663, endFrame: 718, words: ["SPACE", "ITSELF", "BETRAYS", "YOU"], accentWordIndex: 2, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 718, endFrame: 747, words: ["YOU", "CAN'T", "TURN", "BACK"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 747, endFrame: 790, words: ["BECAUSE", "EVERY", "DIRECTION"], accentWordIndex: 2, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 790, endFrame: 848, words: ["NOW", "POINTS", "STRAIGHT", "DOWN"], accentWordIndex: 3, accentColor: "#FFD166", y: 1396 },

    // Beat 5: spaghetti_stretch (848..1080f)
    { startFrame: 859, endFrame: 886, words: ["GRAVITY", "PULLS"], accentWordIndex: 0, accentColor: "#FFD166", y: 1396 },
    { startFrame: 886, endFrame: 928, words: ["TEN", "THOUSAND", "TIMES"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 928, endFrame: 954, words: ["HARDER", "ON", "YOUR", "BOOTS"], accentWordIndex: 3, accentColor: "#FFD166", y: 1396 },
    { startFrame: 954, endFrame: 993, words: ["THAN", "YOUR", "HELMET"], accentWordIndex: 2, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 993, endFrame: 1031, words: ["STRETCHING", "EVERY", "ATOM"], accentWordIndex: 0, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 1031, endFrame: 1080, words: ["INTO", "A", "GLOWING", "THREAD"], accentWordIndex: 3, accentColor: "#52E5A8", y: 1396 },

    // Beat 6: outside_watchers (1080..1311f)
    { startFrame: 1095, endFrame: 1125, words: ["BUT", "WAIT", "THE"], accentWordIndex: 1, accentColor: "#FFD166", y: 1396 },
    { startFrame: 1125, endFrame: 1162, words: ["STRANGEST", "PART", "HASN'T"], accentWordIndex: 0, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 1162, endFrame: 1205, words: ["EVEN", "HAPPENED", "YET"], accentWordIndex: 2, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 1205, endFrame: 1229, words: ["TO", "ANYONE", "WATCHING"], accentWordIndex: 2, accentColor: "#FFD166", y: 1396 },
    { startFrame: 1229, endFrame: 1266, words: ["FROM", "OUTSIDE"], accentWordIndex: 1, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 1266, endFrame: 1283, words: ["YOU", "NEVER", "FELL"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 1283, endFrame: 1311, words: ["IN", "AT", "ALL"], accentWordIndex: 2, accentColor: "#FF6B6B", y: 1396 },

    // Beat 7: red_ghost (1311..1464f)
    { startFrame: 1324, endFrame: 1361, words: ["TIME", "SLOWS", "SO", "VIOLENTLY"], accentWordIndex: 3, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 1361, endFrame: 1384, words: ["THAT", "YOU", "FREEZE"], accentWordIndex: 2, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 1384, endFrame: 1419, words: ["AT", "THE", "BORDER"], accentWordIndex: 2, accentColor: "#FFD166", y: 1396 },
    { startFrame: 1419, endFrame: 1439, words: ["FADING", "TO", "A"], accentWordIndex: 0, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 1439, endFrame: 1464, words: ["RED", "GHOST"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1396 },

    // Beat 8: universe_end (1464..1624f)
    { startFrame: 1474, endFrame: 1505, words: ["WHILE", "BEHIND", "YOU"], accentWordIndex: 2, accentColor: "#FFD166", y: 1396 },
    { startFrame: 1505, endFrame: 1538, words: ["THE", "ENTIRE", "UNIVERSE"], accentWordIndex: 2, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 1538, endFrame: 1592, words: ["FAST-FORWARDS", "STRAIGHT", "TO"], accentWordIndex: 0, accentColor: "#FFD166", y: 1396 },
    { startFrame: 1592, endFrame: 1624, words: ["ITS", "DYING", "LIGHT"], accentWordIndex: 2, accentColor: "#FF6B6B", y: 1396 },
  ],
};

const BlackHoleKineticCaptionBar: React.FC<{
  phrase: BlackHoleCaptionChunk;
  hasImmediateFollower: boolean;
  frame: number;
  fps: number;
}> = ({ phrase, hasImmediateFollower, frame, fps }) => {
  const localF = Math.max(0, frame - phrase.startFrame);
  const totalSpan = Math.max(1, phrase.endFrame - phrase.startFrame);
  const pop = spring({
    frame: localF,
    fps,
    config: { damping: 16, stiffness: 240, mass: 0.55 },
  });
  const fadeOut = hasImmediateFollower
    ? 1
    : interpolate(frame, [Math.max(phrase.startFrame, phrase.endFrame - 2), phrase.endFrame], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
  const activeIdx = Math.min(
    phrase.words.length - 1,
    Math.floor((localF / totalSpan) * phrase.words.length)
  );
  const yPos = phrase.y ?? 1396;

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        width: 780,
        top: yPos,
        transform: `translate(-50%, -50%) scale(${(0.9 + 0.1 * pop).toFixed(4)})`,
        opacity: fadeOut,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        columnGap: 24,
        rowGap: 8,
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
              fontSize: 60,
              fontWeight: 900,
              lineHeight: 1.08,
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
 * 100% Faceless, Full-Screen 9:16 (1080x1920, 30fps) Pure-Code Flat-Vector Animated Short:
 * "If you fell into a black hole..."
 * Uses 8 distinct bright cosmic worlds with continuous shot camera grammar,
 * hard cuts (fadeInFrames = 0), selective CurvedCalloutLabel, 60px kinetic captions,
 * and clean standalone punchline cut (with optional LoreEndCardCTA support).
 */
export const BlackHoleVerticalShort: React.FC<BlackHoleVerticalShortProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const [fontHandle] = useState(() => delayRender("Load BlackHoleVerticalShort studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const timeline = computeBlackHoleTimeline(props.beatFrames, props.includeEndCard);
  const isCtaActive = props.includeEndCard && frame >= timeline.cta.startFrame;

  const activeCaptionIndex = props.captions.findIndex(
    (c) => frame >= c.startFrame && frame < c.endFrame
  );
  const activeCaption = activeCaptionIndex >= 0 ? props.captions[activeCaptionIndex] : undefined;
  const nextCaption =
    activeCaptionIndex >= 0 && activeCaptionIndex + 1 < props.captions.length
      ? props.captions[activeCaptionIndex + 1]
      : undefined;
  const hasImmediateFollower = Boolean(
    activeCaption && nextCaption && nextCaption.startFrame - activeCaption.endFrame <= 6
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#134E7A", overflow: "hidden" }}>
      {props.audioSrc && props.audioSrc.trim().length > 0 ? (
        <Audio src={resolveMediaSrc(props.audioSrc)} />
      ) : null}

      {props.bgmSrc && props.bgmSrc.trim().length > 0 ? (
        <Audio
          src={resolveMediaSrc(props.bgmSrc)}
          volume={(f) => {
            const fadeIn = interpolate(f, [0, 18], [0, props.bgmVolume], {
              extrapolateRight: "clamp",
            });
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
        const seqDuration = isLastScene
          ? win.durationFrames + timeline.cta.durationFrames
          : win.durationFrames;
        return (
          <Sequence
            key={win.sceneId}
            from={win.startFrame}
            durationInFrames={seqDuration}
          >
            <BlackHoleSceneRenderer
              sceneId={win.sceneId}
              durationFrames={win.durationFrames}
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

      {!isCtaActive && activeCaption ? (
        <BlackHoleKineticCaptionBar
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
