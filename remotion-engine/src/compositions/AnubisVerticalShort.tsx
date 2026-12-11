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
  ANUBIS_DEFAULT_BEAT_FRAMES,
  ANUBIS_SCENE_IDS,
  AnubisSceneRenderer,
  type AnubisSceneId,
} from "../explainer25d/puppets/AnubisScenes";
import { loadStudioFonts } from "../theme/palettes";
import { LoreEndCardCTA } from "./LoreEndCardCTA";

export const anubisBeatFramesSchema = z.object({
  scales_hook: z.number().int().positive(),
  osiris_mummy: z.number().int().positive(),
  hall_wide: z.number().int().positive(),
  scales_detail: z.number().int().positive(),
  paradise_gates: z.number().int().positive(),
  ammit_monster: z.number().int().positive(),
  unbribable_close: z.number().int().positive(),
  cta: z.number().int().min(30).max(300),
});

export type AnubisBeatFrames = z.infer<typeof anubisBeatFramesSchema>;

export const anubisSfxCueSchema = z.object({
  src: z.string().min(1),
  startFrame: z.number().int().nonnegative(),
  volume: z.number().min(0).max(1).default(0.75).optional(),
});

export type AnubisSfxCue = z.infer<typeof anubisSfxCueSchema>;

export const anubisCaptionChunkSchema = z
  .object({
    startFrame: z.number().int().nonnegative(),
    endFrame: z.number().int().positive(),
    words: z.array(z.string().min(1)).min(2).max(4),
    accentWordIndex: z.number().int().nonnegative(),
    accentColor: z.string().min(1).default("#FFD166"),
    y: z.number().min(1200).max(1440).default(1330).optional(),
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

export type AnubisCaptionChunk = z.infer<typeof anubisCaptionChunkSchema>;

export interface AnubisSceneWindow {
  sceneId: AnubisSceneId;
  startFrame: number;
  durationFrames: number;
  endFrame: number;
}

export interface AnubisTimelineLayout {
  scenes: AnubisSceneWindow[];
  scenesEndFrame: number;
  cta: {
    startFrame: number;
    durationFrames: number;
    endFrame: number;
  };
  totalFrames: number;
}

export const computeAnubisTimeline = (
  beatFrames: AnubisBeatFrames
): AnubisTimelineLayout => {
  const scenes: AnubisSceneWindow[] = [];
  let cursor = 0;

  for (const sceneId of ANUBIS_SCENE_IDS) {
    const dur = beatFrames[sceneId];
    scenes.push({
      sceneId,
      startFrame: cursor,
      durationFrames: dur,
      endFrame: cursor + dur,
    });
    cursor += dur;
  }

  return {
    scenes,
    scenesEndFrame: cursor,
    cta: {
      startFrame: cursor,
      durationFrames: beatFrames.cta,
      endFrame: cursor + beatFrames.cta,
    },
    totalFrames: cursor + beatFrames.cta,
  };
};

export const anubisWatermarkSchema = z.object({
  text: z.string().min(1),
  opacity: z.number().min(0.1).max(0.8).default(0.36),
  y: z.number().min(96).max(220).default(148),
});

export type AnubisWatermark = z.infer<typeof anubisWatermarkSchema>;

export const anubisVerticalShortSchema = z
  .object({
    fps: z.number().int().positive().max(120).default(30),
    chapterBadge: z.string().min(1).default("EGYPTIAN MYTHOLOGY • ANUBIS"),
    watermark: anubisWatermarkSchema.optional(),
    audioSrc: z.string().optional(),
    bgmSrc: z.string().optional(),
    bgmVolume: z.number().min(0).max(1).default(0.16),
    sfxCues: z.array(anubisSfxCueSchema).default([]),
    beatFrames: anubisBeatFramesSchema.default({ ...ANUBIS_DEFAULT_BEAT_FRAMES }),
    captions: z.array(anubisCaptionChunkSchema).min(1),
    ctaHeadline: z.string().min(1).default("WATCH THE FULL STORY"),
    ctaSubtitle: z.string().min(1).default("MORE MYTHOLOGY SOON"),
    ctaAccentColor: z.string().min(1).default("#F4BE49"),
  })
  .superRefine((val, ctx) => {
    const timeline = computeAnubisTimeline(val.beatFrames);

    // Ensure strict contiguous timeline with zero gaps or overlaps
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

    if (timeline.cta.startFrame !== timeline.scenesEndFrame) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["beatFrames", "cta"],
        message: `CTA startFrame (${timeline.cta.startFrame}) must match scenesEndFrame (${timeline.scenesEndFrame})`,
      });
    }

    // Ensure captions are non-overlapping, monotonically ordered, and inside composition frames
    for (let i = 0; i < val.captions.length; i++) {
      const cap = val.captions[i];
      if (cap.endFrame > timeline.totalFrames) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["captions", i, "endFrame"],
          message: `caption.endFrame (${cap.endFrame}) exceeds totalFrames (${timeline.totalFrames})`,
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

export type AnubisVerticalShortProps = z.infer<typeof anubisVerticalShortSchema>;

export const calculateAnubisVerticalShortMetadata: CalculateMetadataFunction<
  AnubisVerticalShortProps
> = ({ props }) => {
  const fps = props.fps || 30;
  const timeline = computeAnubisTimeline(props.beatFrames);
  return {
    fps,
    durationInFrames: timeline.totalFrames,
    width: 1080,
    height: 1920,
    props,
  };
};

export const ANUBIS_VERTICAL_DEFAULT_PROPS: AnubisVerticalShortProps = {
  fps: 30,
  chapterBadge: "EGYPTIAN MYTHOLOGY • ANUBIS",
  bgmVolume: 0.16,
  sfxCues: [],
  beatFrames: { ...ANUBIS_DEFAULT_BEAT_FRAMES },
  ctaHeadline: "WATCH THE FULL STORY",
  ctaSubtitle: "MORE MYTHOLOGY SOON",
  ctaAccentColor: "#F4BE49",
  captions: [
    // Beat 1 (0..180f)
    { startFrame: 0, endFrame: 24, words: ["IF", "YOU", "WERE"], accentWordIndex: 0, accentColor: "#FFD166", y: 1396 },
    { startFrame: 24, endFrame: 50, words: ["BORN", "AS", "ANUBIS"], accentWordIndex: 2, accentColor: "#FFD166", y: 1396 },
    { startFrame: 50, endFrame: 78, words: ["YOUR", "ENTIRE", "ETERNITY"], accentWordIndex: 2, accentColor: "#FFD166", y: 1396 },
    { startFrame: 78, endFrame: 102, words: ["COMES", "DOWN", "TO"], accentWordIndex: 1, accentColor: "#FFD166", y: 1396 },
    { startFrame: 102, endFrame: 128, words: ["ONE", "JOB", "WEIGHING"], accentWordIndex: 2, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 128, endFrame: 154, words: ["A", "DEAD", "MAN'S", "HEART"], accentWordIndex: 3, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 154, endFrame: 180, words: ["AGAINST", "A", "SINGLE", "FEATHER"], accentWordIndex: 3, accentColor: "#FFD166", y: 1396 },

    // Beat 2 (180..390f)
    { startFrame: 180, endFrame: 208, words: ["YOU", "NEVER", "GOT"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 208, endFrame: 232, words: ["A", "CHILDHOOD"], accentWordIndex: 1, accentColor: "#FFD166", y: 1396 },
    { startFrame: 232, endFrame: 260, words: ["YOUR", "FATHER", "OSIRIS"], accentWordIndex: 2, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 260, endFrame: 286, words: ["WAS", "MURDERED"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 286, endFrame: 312, words: ["AND", "YOU", "HAD", "TO"], accentWordIndex: 2, accentColor: "#FFD166", y: 1396 },
    { startFrame: 312, endFrame: 338, words: ["INVENT", "MUMMIFICATION"], accentWordIndex: 1, accentColor: "#FFD166", y: 1396 },
    { startFrame: 338, endFrame: 364, words: ["JUST", "TO", "STITCH"], accentWordIndex: 2, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 364, endFrame: 390, words: ["HIM", "BACK", "TOGETHER"], accentWordIndex: 2, accentColor: "#52E5A8", y: 1396 },

    // Beat 3 (390..600f)
    { startFrame: 390, endFrame: 422, words: ["NOW", "YOU", "SPEND", "FOREVER"], accentWordIndex: 3, accentColor: "#FFD166", y: 1396 },
    { startFrame: 422, endFrame: 448, words: ["IN", "THE", "HALL"], accentWordIndex: 2, accentColor: "#FFD166", y: 1396 },
    { startFrame: 448, endFrame: 476, words: ["OF", "TWO", "TRUTHS"], accentWordIndex: 2, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 476, endFrame: 506, words: ["LEADING", "TERRIFIED", "KINGS"], accentWordIndex: 2, accentColor: "#FFD166", y: 1396 },
    { startFrame: 506, endFrame: 534, words: ["AND", "BEGGARS", "STRAIGHT"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 534, endFrame: 566, words: ["TO", "A", "SET", "OF"], accentWordIndex: 2, accentColor: "#FFD166", y: 1396 },
    { startFrame: 566, endFrame: 600, words: ["GOLDEN", "SCALES"], accentWordIndex: 0, accentColor: "#FFD166", y: 1396 },

    // Beat 4 (600..675f)
    { startFrame: 602, endFrame: 672, words: ["LIGHTER", "THAN", "THE", "FEATHER?"], accentWordIndex: 0, accentColor: "#52E5A8", y: 1396 },

    // Beat 5 (675..750f)
    { startFrame: 677, endFrame: 748, words: ["THEY", "WALK", "INTO", "PARADISE"], accentWordIndex: 3, accentColor: "#52E5A8", y: 1396 },

    // Beat 6 (750..975f)
    { startFrame: 752, endFrame: 784, words: ["HEAVIER?", "YOU", "FEED"], accentWordIndex: 0, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 784, endFrame: 822, words: ["THEIR", "HEART", "TO", "AMMIT"], accentWordIndex: 3, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 822, endFrame: 866, words: ["A", "CROCODILE-LION", "MONSTER"], accentWordIndex: 2, accentColor: "#FFD166", y: 1396 },
    { startFrame: 866, endFrame: 908, words: ["WAITING", "TO", "ERASE"], accentWordIndex: 2, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 908, endFrame: 972, words: ["THEIR", "SOUL", "FOREVER"], accentWordIndex: 2, accentColor: "#FF6B6B", y: 1396 },

    // Beat 7 (975..1125f)
    { startFrame: 977, endFrame: 1022, words: ["THE", "COLDEST", "PART?"], accentWordIndex: 1, accentColor: "#FFD166", y: 1396 },
    { startFrame: 1022, endFrame: 1072, words: ["EVEN", "THE", "GODS"], accentWordIndex: 2, accentColor: "#FFD166", y: 1396 },
    { startFrame: 1072, endFrame: 1122, words: ["COULDN'T", "BRIBE", "YOU"], accentWordIndex: 1, accentColor: "#52E5A8", y: 1396 },
  ],
};

const AnubisKineticCaptionBar: React.FC<{
  phrase: AnubisCaptionChunk;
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
              fontSize: 62,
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
 * "If you were born as Anubis..."
 * Uses 7 distinct bright mythology worlds with continuous shot camera grammar,
 * hard cuts (fadeInFrames = 0), selective CurvedCalloutLabel, 62px kinetic captions,
 * and shared 5-second LoreEndCardCTA.
 */
export const AnubisVerticalShort: React.FC<AnubisVerticalShortProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const [fontHandle] = useState(() => delayRender("Load AnubisVerticalShort studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const timeline = computeAnubisTimeline(props.beatFrames);
  const isCtaActive = frame >= timeline.cta.startFrame;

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
    <AbsoluteFill style={{ backgroundColor: "#1B5E68", overflow: "hidden" }}>
      {/* Optional Narration Audio */}
      {props.audioSrc && props.audioSrc.trim().length > 0 ? (
        <Audio src={resolveMediaSrc(props.audioSrc)} />
      ) : null}

      {/* Optional Background Music Bed */}
      {props.bgmSrc && props.bgmSrc.trim().length > 0 ? (
        <Audio
          src={resolveMediaSrc(props.bgmSrc)}
          volume={(f) => {
            const fadeIn = interpolate(f, [0, 20], [0, props.bgmVolume], {
              extrapolateRight: "clamp",
            });
            const fadeOut = interpolate(
              f,
              [Math.max(0, timeline.totalFrames - 30), timeline.totalFrames],
              [1, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );
            return fadeIn * fadeOut;
          }}
        />
      ) : null}

      {/* Optional SFX Cues */}
      {props.sfxCues.map((cue, idx) =>
        cue.src && cue.src.trim().length > 0 ? (
          <Sequence key={`sfx-${idx}-${cue.startFrame}`} from={cue.startFrame} layout="none">
            <Audio src={resolveMediaSrc(cue.src)} volume={cue.volume ?? 0.75} />
          </Sequence>
        ) : null
      )}

      {/* 7 Full-Bleed Flat-Vector Animated Scenes (hard cuts; final scene stays alive under blurred CTA) */}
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
            <AnubisSceneRenderer
              sceneId={win.sceneId}
              durationFrames={win.durationFrames}
            />
          </Sequence>
        );
      })}

      {/* Optional Ghosted Text-Only Channel Watermark across active scenes (0..scenesEnd) */}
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

      {/* Word-Timed Kinetic Captions (y = 1320..1410, zero heavy black box) */}
      {!isCtaActive && activeCaption ? (
        <AnubisKineticCaptionBar
          phrase={activeCaption}
          hasImmediateFollower={hasImmediateFollower}
          frame={frame}
          fps={fps}
        />
      ) : null}

      {/* Shared 5-Second Blurred End-Card CTA */}
      <Sequence from={timeline.cta.startFrame} durationInFrames={timeline.cta.durationFrames}>
        <LoreEndCardCTA
          durationFrames={timeline.cta.durationFrames}
          headline={props.ctaHeadline}
          subtitle={props.ctaSubtitle}
          accentColor={props.ctaAccentColor}
          channelLabel={props.chapterBadge}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
